import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../ApiHandler/axiosInstance";
import Config from "../../../Config/Config";
import "../adminOperations.css";
import OperationsModal from "../OperationsModal";

const STATUS_OPTIONS = ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"];

export default function ProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [actionError, setActionError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [areas, setAreas] = useState([]);
  const [providerForm, setProviderForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    displayName: "",
    experienceYears: "",
    bio: "",
    categoryIds: [],
    serviceIds: [],
    serviceAreaIds: []
  });
  const [providerDocuments, setProviderDocuments] = useState([]);
  const [checklist, setChecklist] = useState({});

  const loadProviders = async () => {
    setLoading(true);
    try {
      const [response, categoryResponse, serviceResponse, areaResponse] = await Promise.all([
        axiosInstance.get(Config.END_POINT_LIST.GET_PROVIDERS, { withCredentials: true }),
        axiosInstance.get(Config.END_POINT_LIST.GET_SERVICE_CATEGORIES, { withCredentials: true }),
        axiosInstance.get(Config.END_POINT_LIST.GET_SERVICES, { withCredentials: true }),
        axiosInstance.get("/api/v1/service-areas", { withCredentials: true })
      ]);
      setProviders(response.data?.data || []);
      setCategories(categoryResponse.data?.data || []);
      setServices(serviceResponse.data?.data || []);
      setAreas(areaResponse.data?.data || []);
    } catch (error) {
      setProviders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProviders(); }, []);

  const filtered = useMemo(() => providers.filter(provider => {
    const text = [
      provider.displayName,
      provider.user?.name,
      provider.user?.email,
      provider.user?.phone
    ].join(" ").toLowerCase();
    return text.includes(search.toLowerCase()) &&
      (status === "ALL" || provider.verificationStatus === status);
  }), [providers, search, status]);

  const updateStatus = async (provider, nextStatus) => {
    try {
      let rejectionReason;
      if (nextStatus === "REJECTED") {
        rejectionReason = window.prompt("Enter the rejection reason:");
        if (!rejectionReason?.trim()) return;
      }
      await axiosInstance.patch(
        `${Config.END_POINT_LIST.UPDATE_PROVIDER_STATUS}/${provider._id}/verification`,
        { status: nextStatus, rejectionReason },
        { withCredentials: true }
      );
      await loadProviders();
      setActionError("");
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to update provider status.");
    }
  };

  const toggleActive = async (provider) => {
    try {
      await axiosInstance.patch(
        `${Config.END_POINT_LIST.UPDATE_PROVIDER_STATUS}/${provider._id}/status`,
        { isActive: !provider.isActive },
        { withCredentials: true }
      );
      await loadProviders();
      setActionError("");
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to change provider status.");
    }
  };

  const openProviderDetails = async (provider) => {
    setSelectedProvider(provider);
    setChecklist(provider.verificationChecklist || {});
    try {
      const response = await axiosInstance.get(
        `/api/v1/providers/${provider._id}/documents`,
        { withCredentials: true }
      );
      setProviderDocuments(response.data?.data || []);
    } catch {
      setProviderDocuments([]);
    }
  };

  const reviewDocument = async (document, reviewStatus) => {
    let reviewReason = "";
    if (reviewStatus === "REJECTED") {
      reviewReason = window.prompt("Enter the document rejection reason:");
      if (!reviewReason?.trim()) return;
    }
    try {
      await axiosInstance.patch(
        `/api/v1/provider-documents/${document._id}/review`,
        { reviewStatus, reviewReason },
        { withCredentials: true }
      );
      await openProviderDetails(selectedProvider);
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to review document.");
    }
  };

  const saveChecklist = async () => {
    try {
      await axiosInstance.patch(
        `/api/v1/providers/${selectedProvider._id}/checklist`,
        checklist,
        { withCredentials: true }
      );
      await loadProviders();
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to save verification checklist.");
    }
  };

  const updateProviderForm = (event) => {
    const { name, value } = event.target;
    setProviderForm((current) => ({ ...current, [name]: value }));
  };

  const toggleFormArray = (field, id) => {
    setProviderForm((current) => ({
      ...current,
      [field]: current[field].includes(id)
        ? current[field].filter((item) => item !== id)
        : [...current[field], id]
    }));
  };

  const createProvider = async (event) => {
    event.preventEventDefault?.();
    event.preventDefault();
    setCreateLoading(true);
    setActionError("");
    try {
      await axiosInstance.post(
        Config.END_POINT_LIST.CREATE_PROVIDER,
        {
          ...providerForm,
          experienceYears: Number(providerForm.experienceYears) || 0
        },
        { withCredentials: true }
      );
      setProviderForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        displayName: "",
        experienceYears: "",
        bio: "",
        categoryIds: [],
        serviceIds: [],
        serviceAreaIds: []
      });
      setShowCreate(false);
      await loadProviders();
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to create provider.");
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <main className="operations-page">
      <header className="operations-header">
        <div>
          <span className="operations-kicker">Marketplace</span>
          <h1>Service Providers</h1>
          <p>Review provider profiles and manage verification status.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="operations-secondary" onClick={loadProviders}>Refresh</button>
          <button type="button" className="operations-primary" onClick={() => setShowCreate(true)}>+ Add provider</button>
        </div>
      </header>

      <section className="operations-stat-grid">
        <div className="operations-stat"><span>Total providers</span><strong>{providers.length}</strong></div>
        <div className="operations-stat"><span>Verified</span><strong>{providers.filter(item => item.verificationStatus === "VERIFIED").length}</strong></div>
        <div className="operations-stat"><span>Pending</span><strong>{providers.filter(item => item.verificationStatus === "PENDING").length}</strong></div>
        <div className="operations-stat"><span>Suspended</span><strong>{providers.filter(item => item.verificationStatus === "SUSPENDED").length}</strong></div>
      </section>

      {actionError && (
        <div style={{ marginBottom: 14, padding: "10px 12px", color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, fontSize: 13 }}>
          {actionError}
        </div>
      )}

      <section className="operations-card">
        <div className="operations-card-head">
          <h2>Provider directory</h2>
          <div className="operations-filter-row">
            <input className="operations-input" style={{ minWidth: 220 }} value={search} onChange={event => setSearch(event.target.value)} placeholder="Search provider" />
            <select className="operations-select" style={{ width: 170 }} value={status} onChange={event => setStatus(event.target.value)}>
              <option value="ALL">All statuses</option>
              {STATUS_OPTIONS.map(option => <option key={option} value={option}>{option.charAt(0) + option.slice(1).toLowerCase()}</option>)}
            </select>
          </div>
        </div>

        <div className="operations-table-wrap">
          <table className="operations-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Contact</th>
                <th>Experience</th>
                <th>Services</th>
                <th>Status</th>
                <th>Verification</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7"><div className="operations-empty">Loading providers...</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="7"><div className="operations-empty">No providers found.</div></td></tr>
              ) : filtered.map(provider => (
                <tr key={provider._id}>
                  <td><strong>{provider.displayName || provider.user?.name || "Unnamed provider"}</strong></td>
                  <td>
                    <div>{provider.user?.email || "-"}</div>
                    <small style={{ color: "#718096" }}>{provider.user?.phone || "-"}</small>
                  </td>
                  <td>{provider.experienceYears || 0} years</td>
                  <td>{provider.services?.length || 0}</td>
                  <td><span className={`operations-status ${provider.verificationStatus?.toLowerCase()}`}>{provider.verificationStatus || "PENDING"}</span></td>
                  <td>
                    <select
                      className="operations-select"
                      style={{ minWidth: 150 }}
                      value={provider.verificationStatus || "PENDING"}
                      onChange={event => updateStatus(provider, event.target.value)}
                    >
                      {STATUS_OPTIONS.map(option => <option key={option} value={option}>{option.charAt(0) + option.slice(1).toLowerCase()}</option>)}
                    </select>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="operations-icon-button" onClick={() => openProviderDetails(provider)}>View</button>
                      <button type="button" className="operations-icon-button" onClick={() => toggleActive(provider)}>
                        {provider.isActive === false ? "Activate" : "Suspend"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <OperationsModal
        open={showCreate}
        title="Add new provider"
        subtitle="Create login credentials and the provider profile used for assignments."
        onClose={() => setShowCreate(false)}
        size="large"
        footer={
          <>
            <button type="button" className="operations-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            <button type="submit" form="create-provider-form" className="operations-primary" disabled={createLoading}>
              {createLoading ? "Creating..." : "Create provider"}
            </button>
          </>
        }
      >
        <form id="create-provider-form" onSubmit={createProvider}>
          <div className="operations-grid">
            <div className="operations-field">
              <label>Full name *</label>
              <input className="operations-input" name="name" value={providerForm.name} onChange={updateProviderForm} required />
            </div>
            <div className="operations-field">
              <label>Display name</label>
              <input className="operations-input" name="displayName" value={providerForm.displayName} onChange={updateProviderForm} placeholder="Defaults to full name" />
            </div>
            <div className="operations-field">
              <label>Email *</label>
              <input className="operations-input" name="email" type="email" value={providerForm.email} onChange={updateProviderForm} required />
            </div>
            <div className="operations-field">
              <label>Mobile number</label>
              <input className="operations-input" name="phone" value={providerForm.phone} onChange={updateProviderForm} placeholder="10-digit mobile" />
            </div>
            <div className="operations-field">
              <label>Password *</label>
              <input className="operations-input" name="password" type="password" value={providerForm.password} onChange={updateProviderForm} required minLength={6} />
            </div>
            <div className="operations-field">
              <label>Experience (years)</label>
              <input className="operations-input" name="experienceYears" type="number" min="0" value={providerForm.experienceYears} onChange={updateProviderForm} />
            </div>
            <div className="operations-field full">
              <label>Profile / verification notes</label>
              <textarea className="operations-textarea" name="bio" value={providerForm.bio} onChange={updateProviderForm} placeholder="Skills, references, trial work or verification notes" />
            </div>
            <div className="operations-field full">
              <label>Categories</label>
              <div className="suggestion-chips">
                {categories.map((category) => (
                  <button type="button" key={category._id} className={`suggestion-chip ${providerForm.categoryIds.includes(category._id) ? "active" : ""}`} onClick={() => toggleFormArray("categoryIds", category._id)}>
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="operations-field full">
              <label>Services</label>
              <div className="suggestion-chips">
                {services.map((service) => (
                  <button type="button" key={service._id} className={`suggestion-chip ${providerForm.serviceIds.includes(service._id) ? "active" : ""}`} onClick={() => toggleFormArray("serviceIds", service._id)}>
                    {service.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="operations-field full">
              <label>Service areas</label>
              <div className="suggestion-chips">
                {areas.map((area) => (
                  <button type="button" key={area._id} className={`suggestion-chip ${providerForm.serviceAreaIds.includes(area._id) ? "active" : ""}`} onClick={() => toggleFormArray("serviceAreaIds", area._id)}>
                    {area.name}
                  </button>
                ))}
                {areas.length === 0 && <span style={{ color: "#718096", fontSize: 12 }}>No service areas configured yet.</span>}
              </div>
            </div>
          </div>
        </form>
      </OperationsModal>

      <OperationsModal
        open={Boolean(selectedProvider)}
        title={selectedProvider?.displayName || selectedProvider?.user?.name || "Provider details"}
        subtitle="Provider verification and service coverage review"
        onClose={() => setSelectedProvider(null)}
        size="large"
        footer={<button type="button" className="operations-secondary" onClick={() => setSelectedProvider(null)}>Close</button>}
      >
        {selectedProvider && (
          <div className="operations-grid">
            <div className="operations-field">
              <label>Contact</label>
              <strong>{selectedProvider.user?.email || "-"}</strong>
              <div style={{ color: "#718096", marginTop: 4 }}>{selectedProvider.user?.phone || "-"}</div>
            </div>
            <div className="operations-field">
              <label>Experience</label>
              <strong>{selectedProvider.experienceYears || 0} years</strong>
            </div>
            <div className="operations-field">
              <label>Verification status</label>
              <strong>{selectedProvider.verificationStatus || "PENDING"}</strong>
              {selectedProvider.rejectionReason && (
                <div style={{ color: "#b91c1c", marginTop: 6 }}>{selectedProvider.rejectionReason}</div>
              )}
            </div>
            <div className="operations-field">
              <label>Active for assignments</label>
              <strong>{selectedProvider.isActive !== false ? "Yes" : "No"}</strong>
            </div>
            <div className="operations-field full">
              <label>Categories</label>
              <strong>{selectedProvider.categories?.map((item) => item.name).filter(Boolean).join(", ") || "-"}</strong>
            </div>
            <div className="operations-field full">
              <label>Services</label>
              <strong>{selectedProvider.services?.map((item) => item.name).filter(Boolean).join(", ") || "-"}</strong>
            </div>
            <div className="operations-field full">
              <label>Profile / verification notes</label>
              <div style={{ color: "#718096", lineHeight: 1.7 }}>{selectedProvider.bio || "No provider notes recorded."}</div>
            </div>
            <div className="operations-field full">
              <label>Uploaded documents</label>
              {providerDocuments.length === 0 ? (
                <div style={{ color: "#718096" }}>No documents uploaded.</div>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {providerDocuments.map((document) => (
                    <div key={document._id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", alignItems: "center", gap: 8, padding: 10, border: "1px solid #edf1f6", borderRadius: 8 }}>
                      <div><strong>{document.documentType.replaceAll("_", " ")}</strong><div style={{ color: "#718096", fontSize: 11 }}>{document.fileName || "Document"}</div></div>
                      <a href={document.fileUrl} target="_blank" rel="noreferrer" style={{ color: "#2563eb", fontWeight: 800 }}>View</a>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button type="button" className="operations-icon-button" disabled={document.reviewStatus === "APPROVED"} onClick={() => reviewDocument(document, "APPROVED")}>Approve</button>
                        <button type="button" className="operations-danger" disabled={document.reviewStatus === "REJECTED"} onClick={() => reviewDocument(document, "REJECTED")} style={{ minHeight: 34 }}>Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="operations-field full">
              <label>Provider verification checklist</label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                {[
                  ["fullNameAndMobileVerified", "Full name and mobile verified"],
                  ["identityDocumentViewed", "Identity document viewed"],
                  ["identityDocumentConsent", "Identity document consent recorded"],
                  ["categorySkillsChecked", "Category and practical skills checked"],
                  ["experienceReferencesChecked", "Experience and references checked"],
                  ["serviceAreaAvailabilityRecorded", "Service area and availability recorded"],
                  ["pricingTermsAgreed", "Visit, labour and material pricing agreed"],
                  ["commissionPayoutTermsAgreed", "Commission and payout terms agreed"],
                  ["cancellationComplaintReworkExplained", "Cancellation, complaint and rework rules explained"],
                  ["partnerAgreementConsentRecorded", "Partner agreement/consent recorded"],
                  ["trialWorkCompleted", "Trial work completed"]
                ].map(([key, label]) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: 7, margin: 0 }}>
                    <input type="checkbox" checked={Boolean(checklist[key])} onChange={(event) => setChecklist((current) => ({ ...current, [key]: event.target.checked }))} />
                    {label}
                  </label>
                ))}
              </div>
              <button type="button" className="operations-primary" style={{ marginTop: 12 }} onClick={saveChecklist}>Save checklist</button>
            </div>
          </div>
        )}
      </OperationsModal>
    </main>
  );
}
