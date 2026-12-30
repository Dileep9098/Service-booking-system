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

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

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

  const filtered = useMemo(() =>
    services.filter(service =>
      `${service.name || ""} ${service.category?.name || ""} ${service.description || ""}`
        .toLowerCase().includes(search.toLowerCase())
    ), [services, search]);

  const updateForm = (event) => {
    const { name, value, type, checked } = event.target;
    setForm(current => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const createService = async (event) => {
    event.preventDefault();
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
          <div className="operations-grid">
            <div className="operations-field">
              <label>Service name</label>
              <input className="operations-input" name="name" value={form.name} onChange={updateForm} required placeholder="Electrician" />
            </div>
            <div className="operations-field">
              <label>Category</label>
              <select className="operations-select" name="category" value={form.category} onChange={updateForm} required>
                <option value="">Select category</option>
                {categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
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
          <input className="operations-input" style={{ width: 240 }} value={search} onChange={event => setSearch(event.target.value)} placeholder="Search services" />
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
