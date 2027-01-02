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

const formatPaise = (paise) =>
  paise ? `₹${(Number(paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "-";

const getServicePrice = (service) => {
  if (service.pricingModel === "INSPECTION_FEE") return formatPaise(service.inspectionFeePaise);
  if (service.pricingModel === "HOURLY") return `${formatPaise(service.hourlyRatePaise)} / hour`;
  if (service.pricingModel === "QUOTATION_BASED") return "Quotation";
  return formatPaise(service.initialEstimatePaise);
};
const CATEGORY_SUGGESTIONS = [
  "Home Cleaning",
  "Electrician",
  "Plumber",
  "AC / Appliance Repair",
  "Carpenter",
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
  "carpenter": [
    "Door Repair",
    "Bed Assembly",
    "Furniture Repair",
    "Door Lock Installation",
    "Wardrobe Repair",
    "Furniture Installation",
  ],
  "plumber": [
    "Tap Repair",
    "Water Leakage Repair",
    "Pipe Installation",
    "Bathroom Plumbing",
    "Flush Repair",
    "Bathroom Fitting",
  ],
  "ac / appliance repair": [
    "AC General Service",
    "AC Repair",
    "AC Gas Refilling",
    "AC Installation",
    "Cooler Repair",
    "Fridge Repair",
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
  const [editingService, setEditingService] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
    if (!form.category) {
      setFormError("Please select or create a category.");
      return;
    }
    if (!form.name.trim()) {
      setFormError("Please enter a service name.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        initialEstimatePaise: form.initialEstimatePaise ? Math.round(Number(form.initialEstimatePaise) * 100) : undefined,
        inspectionFeePaise: form.inspectionFeePaise ? Math.round(Number(form.inspectionFeePaise) * 100) : undefined,
        hourlyRatePaise: form.hourlyRatePaise ? Math.round(Number(form.hourlyRatePaise) * 100) : undefined,
        advancePercentage: Number(form.advancePercentage)
      };
      if (form.pricingModel !== "FIXED") payload.initialEstimatePaise = undefined;
      if (form.pricingModel !== "INSPECTION_FEE") payload.inspectionFeePaise = undefined;
      if (form.pricingModel !== "HOURLY") payload.hourlyRatePaise = undefined;
      if (editingService) {
        await axiosInstance.put(
          `${Config.END_POINT_LIST.CREATE_SERVICE}/${editingService._id}`,
          payload,
          { withCredentials: true }
        );
      } else {
        await axiosInstance.post(
          Config.END_POINT_LIST.CREATE_SERVICE,
          payload,
          { withCredentials: true }
        );
      }
      setForm(INITIAL_FORM);
      setEditingService(null);
      setShowForm(false);
      await loadData();
    } catch (error) {
      console.error("Unable to create service:", error);
      setFormError(error.response?.data?.message || "Unable to create service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (service) => {
    setEditingService(service);
    setForm({
      name: service.name || "",
      description: service.description || "",
      category: service.category?._id || "",
      image: service.image || "",
      pricingModel: service.pricingModel || "FIXED",
      initialEstimatePaise: service.initialEstimatePaise ? (service.initialEstimatePaise / 100).toString() : "",
      inspectionFeePaise: service.inspectionFeePaise ? (service.inspectionFeePaise / 100).toString() : "",
      hourlyRatePaise: service.hourlyRatePaise ? (service.hourlyRatePaise / 100).toString() : "",
      advancePercentage: service.advancePercentage ?? 20,
      isActive: service.isActive !== false
    });
    setFormError("");
    setShowForm(true);
  };

  const toggleStatus = async (service) => {
    try {
      await axiosInstance.patch(
        `${Config.END_POINT_LIST.UPDATE_SERVICE_STATUS}/${service._id}/status`,
        { isActive: !service.isActive },
        { withCredentials: true }
      );
      await loadData();
    } catch (error) {
      setFormError(error.response?.data?.message || "Unable to change service status.");
    }
  };

  const deleteService = async (service) => {
    if (!window.confirm(`Delete "${service.name}"? This may affect existing provider or booking records.`)) return;
    try {
      await axiosInstance.delete(
        `${Config.END_POINT_LIST.CREATE_SERVICE}/${service._id}`,
        { withCredentials: true }
      );
      await loadData();
    } catch (error) {
      setFormError(error.response?.data?.message || "Unable to delete service.");
    }
  };

  const createCategory = async () => {
    const name = categoryName.trim();
    if (!name) return;
    setCategoryLoading(true);
    setFormError("");
    try {
      const response = await axiosInstance.post(
        Config.END_POINT_LIST.CREATE_CATEGORY,
        { name, isActive: true },
        { withCredentials: true }
      );
      const category = response.data?.data;
      if (category?._id) {
        setCategories((current) => [...current, category].sort((a, b) => a.name.localeCompare(b.name)));
        setForm((current) => ({ ...current, category: category._id }));
      }
      setCategoryName("");
    } catch (error) {
      setFormError(error.response?.data?.message || "Unable to create category.");
    } finally {
      setCategoryLoading(false);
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
        <button type="button" className="operations-primary" onClick={() => {
          setEditingService(null);
          setForm(INITIAL_FORM);
          setFormError("");
          setShowForm(true);
        }}>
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
        title={editingService ? "Edit service" : "Add new service"}
        subtitle="Create or update a marketplace service and choose its pricing model."
        onClose={() => {
          setShowForm(false);
          setEditingService(null);
        }}
        size="large"
        footer={
          <>
            <button type="button" className="operations-secondary" onClick={() => {
              setShowForm(false);
              setEditingService(null);
            }}>Cancel</button>
            <button type="submit" form="create-service-form" className="operations-primary" disabled={submitting}>
              {submitting ? "Saving..." : editingService ? "Save changes" : "Create service"}
            </button>
          </>
        }
      >
        <form id="create-service-form" onSubmit={createService}>
          {formError && (
            <div style={{ color: "#e53e3e", background: "#fff5f5", padding: "10px 12px", borderRadius: 8, marginBottom: 14, fontSize: 13 }}>
              {formError}
            </div>
          )}
          <div className="operations-grid service-form-grid">
            <section className="service-form-section">
              <div className="service-form-section-head">
                <span>01</span>
                <div><h3>Service details</h3><p>Choose a category and enter the customer-facing name.</p></div>
              </div>
              <div className="operations-field">
                <label>Category <span className="required-mark">*</span></label>
                <select className="operations-select" name="category" value={form.category} onChange={updateForm} required>
                  <option value="">{categories.length === 0 ? "No categories available" : "Select category"}</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                  ))}
                </select>
              </div>
              <div className="category-create-row">
                <small>Category not available?</small>
                <div className="category-create-controls">
                  <input className="operations-input" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Create category, e.g. Painter" />
                  <button type="button" className="operations-secondary" onClick={createCategory} disabled={categoryLoading || !categoryName.trim()}>
                    {categoryLoading ? "Creating..." : "Create"}
                  </button>
                </div>
              </div>
              <div className="operations-field">
                <label>Service name <span className="required-mark">*</span></label>
                <input className="operations-input" name="name" value={form.name} onChange={updateForm} required placeholder="Enter the service name" />
                {serviceSuggestions.length > 0 && (
                  <div className="suggestion-box">
                    <small>Suggested names</small>
                    <div className="suggestion-chips">
                      {serviceSuggestions.map((item) => (
                        <button key={item} type="button" className="suggestion-chip" onClick={() => setForm((current) => ({ ...current, name: item }))}>+ {item}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="service-form-section">
              <div className="service-form-section-head">
                <span>02</span>
                <div><h3>Pricing</h3><p>Choose how this service is priced.</p></div>
              </div>
              <div className="operations-field">
                <label>Pricing model <span className="required-mark">*</span></label>
                <select className="operations-select" name="pricingModel" value={form.pricingModel} onChange={updateForm}>
                  <option value="FIXED">Fixed price</option>
                  <option value="INSPECTION_FEE">Inspection fee</option>
                  <option value="HOURLY">Hourly rate</option>
                  <option value="QUOTATION_BASED">Quotation based</option>
                </select>
              </div>
              {form.pricingModel === "FIXED" && (
                <div className="service-price-grid">
                  <div className="operations-field">
                    <label>Fixed estimate (₹)</label>
                    <input className="operations-input" name="initialEstimatePaise" type="number" min="0" step="0.01" value={form.initialEstimatePaise} onChange={updateForm} placeholder="0.00" />
                  </div>
                  <div className="operations-field">
                    <label>Advance (%)</label>
                    <input className="operations-input" name="advancePercentage" type="number" min="0" max="100" value={form.advancePercentage} onChange={updateForm} />
                  </div>
                </div>
              )}
              {form.pricingModel === "INSPECTION_FEE" && (
                <div className="operations-field">
                  <label>Inspection fee (₹)</label>
                  <input className="operations-input" name="inspectionFeePaise" type="number" min="0" step="0.01" value={form.inspectionFeePaise} onChange={updateForm} placeholder="0.00" />
                </div>
              )}
              {form.pricingModel === "HOURLY" && (
                <div className="operations-field">
                  <label>Hourly rate (₹)</label>
                  <input className="operations-input" name="hourlyRatePaise" type="number" min="0" step="0.01" value={form.hourlyRatePaise} onChange={updateForm} placeholder="0.00" />
                </div>
              )}
              {form.pricingModel === "QUOTATION_BASED" && (
                <div className="pricing-info-note">The provider or Admin will prepare and send a separate quotation for approval.</div>
              )}
            </section>

            <section className="service-form-section service-form-section-full">
              <div className="service-form-section-head">
                <span>03</span>
                <div><h3>Content & visibility</h3><p>Add optional image and description.</p></div>
              </div>
              <div className="service-content-grid">
                <div className="operations-field">
                  <label>Service image URL</label>
                  <input className="operations-input" name="image" value={form.image} onChange={updateForm} placeholder="https://..." />
                  {form.image && (
                    <img className="service-image-preview" src={form.image} alt="Service preview" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                  )}
                </div>
                <div className="operations-field">
                  <label>Description</label>
                  <textarea className="operations-textarea" name="description" value={form.description} onChange={updateForm} placeholder="Describe what is included in this service" />
                  <label className="service-active-toggle">
                    <input type="checkbox" name="isActive" checked={form.isActive} onChange={updateForm} />
                    <span>Active and visible</span>
                  </label>
                </div>
              </div>
            </section>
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6"><div className="operations-empty">Loading services...</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="6"><div className="operations-empty">No services found.</div></td></tr>
              ) : filtered.map(service => (
                <tr key={service._id}>
                  <td>
                    <strong>{service.name}</strong>
                    {service.description && <div style={{ color: "#718096", fontSize: 12, marginTop: 3 }}>{service.description}</div>}
                  </td>
                  <td>{service.category?.name || "-"}</td>
                  <td>{service.pricingModel?.replaceAll("_", " ")}</td>
                  <td>{getServicePrice(service)}</td>
                  <td><span className={`operations-status ${service.isActive ? "active" : "inactive"}`}>{service.isActive ? "Active" : "Inactive"}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="operations-icon-button" onClick={() => openEdit(service)}>Edit</button>
                      <button type="button" className="operations-icon-button" onClick={() => toggleStatus(service)}>{service.isActive ? "Deactivate" : "Activate"}</button>
                      <button type="button" className="operations-danger" onClick={() => deleteService(service)} style={{ minHeight: 34, padding: "6px 10px" }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
