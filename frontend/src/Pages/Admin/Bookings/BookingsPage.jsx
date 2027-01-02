import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../ApiHandler/axiosInstance";
import Config from "../../../Config/Config";
import "../adminOperations.css";
import OperationsModal from "../OperationsModal";
import { useTranslation } from "react-i18next";

const STATUS_OPTIONS = [
  "PENDING_ADMIN_REVIEW",
  "APPROVED",
  "READY_FOR_ASSIGNMENT",
  "PROVIDER_ASSIGNED",
  "PROVIDER_ACCEPTED",
  "PROVIDER_REJECTED",
  "VISIT_SCHEDULED",
  "ON_THE_WAY",
  "INSPECTION_SCHEDULED",
  "INSPECTION_COMPLETED",
  "QUOTATION_PENDING",
  "QUOTATION_SUBMITTED",
  "AWAITING_APPROVAL",
  "QUOTATION_APPROVED",
  "WORK_SCHEDULED",
  "WORK_IN_PROGRESS",
  "WORK_COMPLETED",
  "CUSTOMER_CONFIRMED",
  "CANCELLED",
  "DISPUTED"
];

const formatStatus = (value = "") =>
  value.toLowerCase().split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

export default function BookingsPage() {
  const { t, i18n } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [providers, setProviders] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [providerId, setProviderId] = useState("");
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [communicationChannel, setCommunicationChannel] = useState("APP");
  const [communicationLanguage, setCommunicationLanguage] = useState("hi");
  const [communicationPreview, setCommunicationPreview] = useState("");
  const [communication, setCommunication] = useState({ logs: [], assignments: [] });
  const [recordResponse, setRecordResponse] = useState("ACCEPTED");
  const [rejectionReason, setRejectionReason] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.GET_ALL_BOOKINGS, { withCredentials: true });
      setBookings(response.data?.data || []);
      const providerResponse = await axiosInstance.get(Config.END_POINT_LIST.GET_PROVIDERS, { withCredentials: true });
      setProviders((providerResponse.data?.data || []).filter((provider) =>
        provider.verificationStatus === "VERIFIED" && provider.isActive !== false
      ));
    } catch (error) {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filtered = useMemo(() => bookings.filter((booking) => {
    const text = [
      booking.bookingNumber,
      booking.snapshot?.customerName,
      booking.snapshot?.customerPhone,
      booking.snapshot?.serviceName,
      booking.service?.name
    ].join(" ").toLowerCase();

    return text.includes(search.toLowerCase()) && (status === "ALL" || booking.status === status);
  }), [bookings, search, status]);

  const updateStatus = async (booking, nextStatus) => {
    try {
      await axiosInstance.patch(
        `${Config.END_POINT_LIST.GET_ALL_BOOKINGS}/${booking._id}/status`,
        { status: nextStatus },
        { withCredentials: true }
      );
      await loadBookings();
    } catch (error) {
      console.error("Unable to update booking status:", error);
    }
  };

  const statusClass = (value) => {
    const normalized = String(value || "").toLowerCase();
    if (["approved", "provider_assigned", "provider_accepted", "work_completed", "customer_confirmed"].includes(normalized)) return "success";
    if (["rejected", "cancelled", "disputed"].includes(normalized)) return "danger";
    if (normalized === "pending_admin_review" || normalized.includes("pending")) return "warning";
    return "";
  };

  const openAssignment = (booking) => {
    setSelectedBooking(booking);
    setProviderId("");
    setActionError("");
    setCommunicationPreview("");
    axiosInstance.get(`/api/v1/bookings/${booking._id}/provider-suggestions`, { withCredentials: true })
      .then((response) => setProviders(response.data?.data || []))
      .catch(() => {});
    axiosInstance.get(`/api/v1/bookings/${booking._id}/communication`, { withCredentials: true })
      .then((response) => setCommunication(response.data?.data || { logs: [], assignments: [] }))
      .catch(() => setCommunication({ logs: [], assignments: [] }));
  };

  const assignProvider = async () => {
    if (!selectedBooking || !providerId) {
      setActionError("Please select a provider.");
      return;
    }
    setAssignmentLoading(true);
    setActionError("");
    try {
      await axiosInstance.post(
        `${Config.END_POINT_LIST.GET_ALL_BOOKINGS}/${selectedBooking._id}/assign-provider`,
        { providerId, communicationChannel },
        { withCredentials: true }
      );
      setSelectedBooking(null);
      await loadBookings();
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to assign provider.");
    } finally {
      setAssignmentLoading(false);
    }
  };

  const previewCommunication = async () => {
    if (!selectedBooking || !providerId) {
      setActionError("Select a provider before previewing the message.");
      return;
    }
    try {
      const provider = providers.find((item) => item._id === providerId);
      const providerName = provider?.displayName || provider?.user?.name || "Provider";
      const language = communicationLanguage;
      const city = selectedBooking.city?.name || "";
      const serviceName = selectedBooking.snapshot?.serviceName || selectedBooking.service?.name || "Service";
      const customerName = selectedBooking.snapshot?.customerName || "Customer";
      const address = selectedBooking.snapshot?.addressLine || "";
      setCommunicationPreview(language === "hi"
        ? `नमस्ते ${providerName} जी!\n\nआपके लिए ${city ? `${city} में ` : ""}एक नई ${serviceName} की बुकिंग आई है।\n\nग्राहक: ${customerName}\nस्थान: ${address}\nसेवा: ${serviceName}\n\nक्या आप यह काम स्वीकार कर सकते हैं?\n\nकृपया जवाब दें:\n1. हाँ, काम स्वीकार है।\n2. नहीं, अभी उपलब्ध नहीं हूँ।`
        : `Hello ${providerName},\n\nA new ${serviceName} booking is available${city ? ` in ${city}` : ""}.\n\nCustomer: ${customerName}\nLocation: ${address}\n\nPlease confirm whether you can accept this assignment.`);
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to preview communication.");
    }
  };

  const openWhatsApp = async () => {
    const provider = providers.find((item) => item._id === providerId);
    const number = String(provider?.whatsappNumber || provider?.phone || provider?.user?.phone || "").replace(/\D/g, "");
    if (!number) {
      setActionError("Provider WhatsApp number is not available.");
      return;
    }
    const assignment = communication.assignments?.find((item) => String(item.provider?._id) === String(providerId));
    if (assignment?._id) {
      axiosInstance.post(
        `/api/v1/bookings/${selectedBooking._id}/assignments/${assignment._id}/whatsapp-opened`,
        { message: communicationPreview, language: communicationLanguage },
        { withCredentials: true }
      ).catch(() => {});
    }
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(communicationPreview)}`, "_blank", "noopener,noreferrer");
  };

  const recordProviderResponse = async (assignment) => {
    if (!selectedBooking || !assignment?._id) return;
    if (recordResponse === "REJECTED" && !rejectionReason.trim()) {
      setActionError("Rejection reason is required.");
      return;
    }
    try {
      await axiosInstance.post(
        `/api/v1/bookings/${selectedBooking._id}/assignments/${assignment._id}/record-response`,
        { response: recordResponse, rejectionReason, adminNotes },
        { withCredentials: true }
      );
      setRejectionReason("");
      setAdminNotes("");
      await loadBookings();
      const response = await axiosInstance.get(`/api/v1/bookings/${selectedBooking._id}/communication`, { withCredentials: true });
      setCommunication(response.data?.data || { logs: [], assignments: [] });
    } catch (error) {
      setActionError(error.response?.data?.message || "Unable to record provider response.");
    }
  };

  return (
    <main className="operations-page">
      <header className="operations-header">
        <div>
          <span className="operations-kicker">{t("admin.operations")}</span>
          <h1>{t("admin.bookings")}</h1>
          <p>{t("admin.bookingsText")}</p>
        </div>
        <button type="button" className="operations-secondary" onClick={loadBookings}>{t("common.refresh")}</button>
      </header>

      <section className="operations-stat-grid">
        <div className="operations-stat"><span>{t("admin.totalBookings")}</span><strong>{bookings.length}</strong></div>
        <div className="operations-stat"><span>{t("admin.pendingReview")}</span><strong>{bookings.filter(item => item.status === "PENDING_ADMIN_REVIEW").length}</strong></div>
        <div className="operations-stat"><span>{t("admin.inProgress")}</span><strong>{bookings.filter(item => ["WORK_IN_PROGRESS", "INSPECTION_SCHEDULED", "PROVIDER_ASSIGNED"].includes(item.status)).length}</strong></div>
        <div className="operations-stat"><span>{t("admin.completed")}</span><strong>{bookings.filter(item => item.status === "WORK_COMPLETED" || item.status === "CUSTOMER_CONFIRMED").length}</strong></div>
      </section>

      <section className="operations-card">
        <div className="operations-card-head">
          <h2>{t("admin.allBookings")}</h2>
          <div className="operations-filter-row">
            <input className="operations-input" style={{ minWidth: 220 }} value={search} onChange={event => setSearch(event.target.value)} placeholder={t("admin.searchBooking")} />
            <select className="operations-select" style={{ width: 190 }} value={status} onChange={event => setStatus(event.target.value)}>
              <option value="ALL">{t("admin.allStatuses")}</option>
              {STATUS_OPTIONS.map(option => <option key={option} value={option}>{t(`status.${option}`, { defaultValue: formatStatus(option) })}</option>)}
            </select>
          </div>
        </div>

        <div className="operations-table-wrap">
          <table className="operations-table">
            <thead>
              <tr>
                <th>{t("admin.booking")}</th>
                <th>{t("admin.customer")}</th>
                <th>{t("home.service")}</th>
                <th>{t("home.preferredVisit")}</th>
                <th>{t("admin.status")}</th>
                <th>{t("admin.changeStatus")}</th>
                <th>{t("admin.provider")}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7"><div className="operations-empty">{t("common.loading")}</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="7"><div className="operations-empty">{t("admin.noBookings")}</div></td></tr>
              ) : filtered.map((booking) => (
                <tr key={booking._id}>
                  <td><strong>{booking.bookingNumber || `#${booking._id?.slice(-6)}`}</strong></td>
                  <td>{booking.snapshot?.customerName || "-"}</td>
                  <td>{booking.snapshot?.serviceName || booking.service?.name || "-"}</td>
                  <td>{booking.preferredVisitAt ? new Date(booking.preferredVisitAt).toLocaleString(i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN") : "-"}</td>
                  <td><span className={`operations-status ${statusClass(booking.status)}`}>{t(`status.${booking.status}`, { defaultValue: formatStatus(booking.status) })}</span></td>
                  <td>
                    <select
                      className="operations-select"
                      style={{ minWidth: 170 }}
                      value={booking.status}
                      onChange={event => updateStatus(booking, event.target.value)}
                    >
                      {STATUS_OPTIONS.map(option => <option key={option} value={option}>{t(`status.${option}`, { defaultValue: formatStatus(option) })}</option>)}
                    </select>
                  </td>
                  <td>
                    <button type="button" className="operations-icon-button" onClick={() => openAssignment(booking)}>
                      {t("common.assign")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {actionError && (
        <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 1200, maxWidth: 360, padding: "12px 14px", color: "#991b1b", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, fontSize: 12 }}>
          {actionError}
        </div>
      )}

      <OperationsModal
        open={Boolean(selectedBooking)}
        title={t("admin.assignProvider")}
        subtitle={selectedBooking ? `${selectedBooking.bookingNumber} • ${selectedBooking.snapshot?.serviceName || selectedBooking.service?.name || t("home.service")}` : ""}
        onClose={() => setSelectedBooking(null)}
        footer={
          <>
            <button type="button" className="operations-secondary" onClick={() => setSelectedBooking(null)}>{t("common.cancel")}</button>
            <button type="button" className="operations-primary" onClick={assignProvider} disabled={assignmentLoading || !providerId}>
              {assignmentLoading ? t("admin.assigning") : t("admin.assignProvider")}
            </button>
          </>
        }
      >
        <div className="operations-grid">
          <div className="operations-field full">
            <label>{t("admin.eligibleProviders")}</label>
            <select className="operations-select" value={providerId} onChange={(event) => setProviderId(event.target.value)}>
              <option value="">{t("admin.selectProvider")}</option>
              {providers.map((provider) => (
                <option key={provider._id} value={provider._id}>
                  {provider.displayName || provider.user?.name || t("admin.provider")} — {provider.experienceYears || 0} {t("admin.years")}
                </option>
              ))}
            </select>
            {providers.length === 0 && (
              <small style={{ display: "block", marginTop: 8, color: "#718096" }}>No verified and active providers are available.</small>
            )}
          </div>
          <div className="operations-field">
            <label>{t("admin.channel")}</label>
            <select className="operations-select" value={communicationChannel} onChange={(event) => setCommunicationChannel(event.target.value)}>
              <option value="APP">{t("common.app")}</option>
              <option value="PHONE">{t("common.phone")}</option>
              <option value="WHATSAPP">{t("common.whatsapp")}</option>
            </select>
          </div>
          <div className="operations-field">
            <label>{t("admin.messageLanguage")}</label>
            <select className="operations-select" value={communicationLanguage} onChange={(event) => setCommunicationLanguage(event.target.value)}>
              <option value="hi">हिन्दी</option>
              <option value="en">English</option>
            </select>
          </div>
          {providerId && (
            <div className="operations-field full">
              <button type="button" className="operations-secondary" onClick={previewCommunication}>{t("admin.preview")}</button>
              {communicationPreview && (
                <>
                  <textarea className="operations-input" style={{ marginTop: 8, minHeight: 150, width: "100%" }} value={communicationPreview} onChange={(event) => setCommunicationPreview(event.target.value)} />
                  {communicationChannel === "WHATSAPP" && (
                    <button type="button" className="operations-primary" style={{ marginTop: 8 }} onClick={openWhatsApp}>{t("admin.openWhatsapp")}</button>
                  )}
                </>
              )}
            </div>
          )}
          {communication.assignments?.length > 0 && (
            <div className="operations-field full">
              <label>{t("admin.history")}</label>
              {communication.assignments.map((assignment) => (
                <div key={assignment._id} style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: 10, marginBottom: 8 }}>
                  <strong>{assignment.provider?.displayName || assignment.provider?.user?.name || t("admin.provider")}</strong>
                  <div>{t(`status.${assignment.status}`, { defaultValue: assignment.status })} • {assignment.communicationChannel} • {t(`common.${String(assignment.response || "noResponse").toLowerCase()}`, { defaultValue: assignment.response || t("admin.noResponseRecorded") })}</div>
                  {assignment.isFinal && assignment.status === "ASSIGNED" && (
                    <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                      <select className="operations-select" value={recordResponse} onChange={(event) => setRecordResponse(event.target.value)}>
                        <option value="ACCEPTED">{t("common.accepted")}</option>
                        <option value="REJECTED">{t("common.rejected")}</option>
                        <option value="NO_RESPONSE">{t("common.noResponse")}</option>
                      </select>
                      {recordResponse === "REJECTED" && (
                        <input className="operations-input" value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder={t("provider.rejectionReason")} />
                      )}
                      <input className="operations-input" value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} placeholder={t("admin.adminNotes")} />
                      <button type="button" className="operations-primary" onClick={() => recordProviderResponse(assignment)}>{t("admin.recordResponse")}</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </OperationsModal>
    </main>
  );
}
