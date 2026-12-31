import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../ApiHandler/axiosInstance";
import Config from "../../../Config/Config";
import "../adminOperations.css";
import OperationsModal from "../OperationsModal";

const INITIAL_FORM = {
  name: "",
  description: "",
  category: "",
  image: "",
  pricingModel: "FIXED",
  initialEstimatePaise: "",
  inspectionFeePaise: "",
  hourlyRatePaise: "",
  advancePercentage: 20,
  isActive: true
};
const CATEGORY_SUGGESTIONS = [
  "Home Cleaning",
  "Electrician",
  "Plumbing",
  "Appliance Repair",
  "AC Repair & Service",
  "Carpentry",
  "Painting",
  "Pest Control",
  "RO & Water Purifier",
  "Beauty & Salon",
  "Laundry",
  "Packers & Movers",
  "Vehicle Repair",
  "Computer & IT Repair",
  "CCTV & Security",
];

const SERVICE_SUGGESTIONS = {
  "home cleaning": [
    "Full Home Cleaning",
    "Bathroom Cleaning",
    "Kitchen Deep Cleaning",
    "Sofa Cleaning",
    "Carpet Cleaning",
    "Floor Cleaning",
    "Water Tank Cleaning",
  ],

  "electrician": [
    "Fan Installation",
    "Light Installation",
    "Switchboard Repair",
    "Wiring Installation",
    "MCB Repair",
    "Electrical Inspection",
    "Inverter Installation",
  ],

  "plumbing": [
    "Tap Repair",
    "Bathroom Plumbing",
    "Water Leakage Repair",
    "Pipe Installation",
    "Washbasin Installation",
    "Toilet Repair",
    "Water Tank Installation",
  ],

  "appliance repair": [
    "Washing Machine Repair",
    "Refrigerator Repair",
    "Microwave Repair",
    "TV Repair",
    "Geyser Repair",
    "Dishwasher Repair",
  ],

  "ac repair & service": [
    "AC Installation",
    "AC Uninstallation",
    "AC General Service",
    "AC Gas Refilling",
    "AC Repair",
    "AC Deep Cleaning",
  ],

  "carpentry": [
    "Furniture Repair",
    "Door Repair",
    "Door Lock Installation",
    "Bed Assembly",
    "Wardrobe Repair",
    "Furniture Installation",
  ],

  "painting": [
    "Full Home Painting",
    "Single Room Painting",
    "Wall Painting",
    "Texture Painting",
    "Waterproofing",
  ],

  "pest control": [
    "Cockroach Control",
    "Termite Control",
    "Mosquito Control",
    "Rat Control",
    "General Pest Control",
  ],

  "ro & water purifier": [
    "RO Installation",
    "RO Repair",
    "RO Filter Replacement",
    "RO General Service",
  ],

  "beauty & salon": [
    "Haircut at Home",
    "Facial",
    "Hair Spa",
    "Bridal Makeup",
    "Manicure",
    "Pedicure",
  ],

  "laundry": [
    "Wash & Fold",
    "Dry Cleaning",
    "Ironing Service",
    "Shoe Cleaning",
  ],

  "packers & movers": [
    "Home Shifting",
    "Office Shifting",
    "Furniture Shifting",
    "Packing Service",
    "Loading & Unloading",
  ],

  "vehicle repair": [
    "Bike Repair",
    "Car Repair",
    "Vehicle Servicing",
    "Battery Replacement",
    "Tyre Repair",
  ],

  "computer & it repair": [
    "Laptop Repair",
    "Desktop Repair",
    "Windows Installation",
    "Computer Hardware Repair",
    "Printer Repair",
  ],

  "cctv & security": [
    "CCTV Installation",
    "CCTV Repair",
    "CCTV Maintenance",
    "Smart Door Lock Installation",
  ],
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [serviceResponse, categoryResponse] = await Promise.all([
        axiosInstance.get(Config.END_POINT_LIST.GET_SERVICES, { withCredentials: true }),
        axiosInstance.get(Config.END_POINT_LIST.GET_SERVICE_CATEGORIES, { withCredentials: true })
      ]);
      setServices(serviceResponse.data?.data || []);
      setCategories(categoryResponse.data?.data || []);
    } catch (error) {
      setServices([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const selectedCategory = categories.find(
    category => category._id === form.category
  );

  const serviceSuggestions = useMemo(() => {
    if (!selectedCategory?.name) return [];
    const catName = selectedCategory.name.trim().toLowerCase();
    if (SERVICE_SUGGESTIONS[catName]) {
      return SERVICE_SUGGESTIONS[catName];
    }
    const matchedKey = Object.keys(SERVICE_SUGGESTIONS).find(
      key => catName.includes(key) || key.includes(catName)
    );
    return matchedKey ? SERVICE_SUGGESTIONS[matchedKey] : [];
  }, [selectedCategory]);

  const filtered = useMemo(() =>
    services.filter(service => {
      const matchesCategory = !categoryFilter || service.category?._id === categoryFilter;
      const matchesSearch = `${service.name || ""} ${service.category?.name || ""} ${service.description || ""}`
        .toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    }), [services, search, categoryFilter]);

  const updateForm = (event) => {
    const { name, value, type, checked } = event.target;
    setForm(current => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const createService = async (event) => {
    event.preventDefault();
    setFormError("");
    try {
      await axiosInstance.post(
        Config.END_POINT_LIST.CREATE_SERVICE,
        {
          ...form,
          initialEstimatePaise: form.initialEstimatePaise ? Number(form.initialEstimatePaise) : undefined,
          inspectionFeePaise: form.inspectionFeePaise ? Number(form.inspectionFeePaise) : undefined,
          hourlyRatePaise: form.hourlyRatePaise ? Number(form.hourlyRatePaise) : undefined,
          advancePercentage: Number(form.advancePercentage)
        },
        { withCredentials: true }
      );
      setForm(INITIAL_FORM);
      setShowForm(false);
      await loadData();
    } catch (error) {
      console.error("Unable to create service:", error);
      setFormError(error.response?.data?.message || "Unable to create service. Please try again.");
    }
  };

  return (
    <main className="operations-page">
      <header className="operations-header">
        <div>
          <span className="operations-kicker">Catalog</span>
          <h1>Services</h1>
          <p>Manage marketplace services, pricing and active status.</p>
        </div>
        <button type="button" className="operations-primary" onClick={() => setShowForm(true)}>
          + Add service
        </button>
      </header>

      <section className="operations-stat-grid">
        <div className="operations-stat"><span>Total services</span><strong>{services.length}</strong></div>
        <div className="operations-stat"><span>Active</span><strong>{services.filter(item => item.isActive).length}</strong></div>
        <div className="operations-stat"><span>Categories</span><strong>{categories.length}</strong></div>
        <div className="operations-stat"><span>Fixed pricing</span><strong>{services.filter(item => item.pricingModel === "FIXED").length}</strong></div>
      </section>

      <OperationsModal
        open={showForm}
        title="Add new service"
        subtitle="Create a marketplace service and choose its pricing model."
        onClose={() => setShowForm(false)}
        size="large"
        footer={
          <>
            <button type="button" className="operations-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" form="create-service-form" className="operations-primary">Create service</button>
          </>
        }
      >
        <form id="create-service-form" onSubmit={createService}>
          {formError && (
            <div style={{ color: "#e53e3e", background: "#fff5f5", padding: "10px 12px", borderRadius: 8, marginBottom: 14, fontSize: 13 }}>
              {formError}
            </div>
          )}
          <div className="operations-grid">
            <div className="operations-field">
              <label>Category</label>

              <select
                className="operations-select"
                name="category"
                value={form.category}
                onChange={updateForm}
                required
              >
                <option value="">{categories.length === 0 ? "No categories available" : "Select category"}</option>

                {categories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <div className="suggestion-box">
                <small>Category ideas</small>

                <div className="suggestion-chips">
                  {CATEGORY_SUGGESTIONS.map(item => {
                    const matchedCategory = categories.find(
                      category =>
                        category.name?.toLowerCase() === item.toLowerCase()
                    );

                    return matchedCategory ? (
                      <button
                        key={item}
                        type="button"
                        className={`suggestion-chip available ${form.category === matchedCategory._id ? "active" : ""}`}
                        title="Select this category"
                        onClick={() =>
                          setForm(current => ({
                            ...current,
                            category: matchedCategory._id
                          }))
                        }
                      >
                        {item} ✓
                      </button>
                    ) : (
                      <span
                        key={item}
                        className="suggestion-chip"
                        title="Add this category from Category Management"
                      >
                        {item}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="operations-field">
              <label>Service name</label>

              <input
                className="operations-input"
                name="name"
                value={form.name}
                onChange={updateForm}
                required
                placeholder="Enter service name"
              />

              {serviceSuggestions.length > 0 && (
                <div className="suggestion-box">
                  <small>Suggested services</small>

                  <div className="suggestion-chips">
                    {serviceSuggestions.map(item => (
                      <button
                        key={item}
                        type="button"
                        className="suggestion-chip"
                        onClick={() =>
                          setForm(current => ({
                            ...current,
                            name: item
                          }))
                        }
                      >
                        + {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="operations-field">
              <label>Pricing model</label>
              <select className="operations-select" name="pricingModel" value={form.pricingModel} onChange={updateForm}>
                <option value="FIXED">Fixed</option>
                <option value="INSPECTION_FEE">Inspection fee</option>
                <option value="HOURLY">Hourly</option>
                <option value="QUOTATION_BASED">Quotation based</option>
              </select>
            </div>
            <div className="operations-field">
              <label>Initial estimate (paise)</label>
              <input className="operations-input" name="initialEstimatePaise" type="number" min="0" value={form.initialEstimatePaise} onChange={updateForm} />
            </div>
            <div className="operations-field">
              <label>Inspection fee (paise)</label>
              <input className="operations-input" name="inspectionFeePaise" type="number" min="0" value={form.inspectionFeePaise} onChange={updateForm} />
            </div>
            <div className="operations-field">
              <label>Hourly rate (paise)</label>
              <input className="operations-input" name="hourlyRatePaise" type="number" min="0" value={form.hourlyRatePaise} onChange={updateForm} />
            </div>
            <div className="operations-field full">
              <label>Image URL</label>
              <input className="operations-input" name="image" value={form.image} onChange={updateForm} placeholder="https://..." />
            </div>
            <div className="operations-field full">
              <label>Description</label>
              <textarea className="operations-textarea" name="description" value={form.description} onChange={updateForm} placeholder="Describe this service" />
            </div>
            <div className="operations-field full operations-actions">
              <label style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
                <input type="checkbox" name="isActive" checked={form.isActive} onChange={updateForm} /> Active
              </label>
            </div>
          </div>
        </form>
      </OperationsModal>

      <section className="operations-card">
        <div className="operations-card-head">
          <h2>Service catalog</h2>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <select
              className="operations-select"
              style={{ width: 200 }}
              value={categoryFilter}
              onChange={event => setCategoryFilter(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map(category => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
            <input className="operations-input" style={{ width: 240 }} value={search} onChange={event => setSearch(event.target.value)} placeholder="Search services" />
          </div>
        </div>
        <div className="operations-table-wrap">
          <table className="operations-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Pricing</th>
                <th>Estimate</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5"><div className="operations-empty">Loading services...</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="5"><div className="operations-empty">No services found.</div></td></tr>
              ) : filtered.map(service => (
                <tr key={service._id}>
                  <td>
                    <strong>{service.name}</strong>
                    {service.description && <div style={{ color: "#718096", fontSize: 12, marginTop: 3 }}>{service.description}</div>}
                  </td>
                  <td>{service.category?.name || "-"}</td>
                  <td>{service.pricingModel?.replaceAll("_", " ")}</td>
                  <td>{service.initialEstimatePaise ? `₹${(service.initialEstimatePaise / 100).toFixed(2)}` : "-"}</td>
                  <td><span className={`operations-status ${service.isActive ? "active" : "inactive"}`}>{service.isActive ? "Active" : "Inactive"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
