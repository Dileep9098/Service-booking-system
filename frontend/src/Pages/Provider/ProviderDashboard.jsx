import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  CircleX,
  Clock3,
  LogOut,
  MapPin,
  RefreshCw,
  Wrench
} from "lucide-react";
import axiosInstance from "../../ApiHandler/axiosInstance";
import Config from "../../Config/Config";
import "../Admin/adminOperations.css";
import "./provider.css";
import LanguageSelector from "../../Componants/LanguageSelector";
import { useTranslation } from "react-i18next";

const formatStatus = (value = "") =>
  String(value).toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) || "-";

export default function ProviderDashboard() {
  const { t, i18n } = useTranslation();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState("");
  const [activeTab, setActiveTab] = useState("assignments");
  const [profile, setProfile] = useState(null);
  const [availability, setAvailability] = useState({ workingDays: [], timeSlots: [], isAvailableForAssignment: true });
  const [documents, setDocuments] = useState([]);
  const [profileSaving, setProfileSaving] = useState(false);
  const [documentType, setDocumentType] = useState("IDENTITY");
  const [documentFile, setDocumentFile] = useState(null);

  const loadAssignments = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/api/v1/provider/assignments", { withCredentials: true });
      setAssignments(response.data?.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load assignments.");
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssignments();
    Promise.all([
      axiosInstance.get(Config.END_POINT_LIST.PROVIDER_PROFILE, { withCredentials: true }).catch(() => null),
      axiosInstance.get(Config.END_POINT_LIST.PROVIDER_AVAILABILITY, { withCredentials: true }).catch(() => null),
      axiosInstance.get(Config.END_POINT_LIST.PROVIDER_DOCUMENTS, { withCredentials: true }).catch(() => null)
    ]).then(([profileResponse, availabilityResponse, documentResponse]) => {
      if (profileResponse?.data?.data) setProfile(profileResponse.data.data);
      if (availabilityResponse?.data?.data) setAvailability(availabilityResponse.data.data);
      if (documentResponse?.data?.data) setDocuments(documentResponse.data.data);
    });
  }, []);

  const respond = async (bookingId, status) => {
    let reason = "";
    if (status === "REJECTED") {
      reason = window.prompt("Enter the reason for rejecting this booking:");
      if (!reason?.trim()) return;
    }
    setActingId(`${bookingId}-${status}`);
    setError("");
    try {
      await axiosInstance.patch(
        `/api/v1/bookings/${bookingId}/assignment-response`,
        { status, reason: reason.trim() },
        { withCredentials: true }
      );
      await loadAssignments();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update assignment.");
    } finally {
      setActingId("");
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    setError("");
    try {
      const response = await axiosInstance.put(
        Config.END_POINT_LIST.PROVIDER_PROFILE,
        {
          displayName: profile?.displayName,
          bio: profile?.bio,
          experienceYears: Number(profile?.experienceYears) || 0,
          phone: profile?.phone,
          visitFeePaise: Number(profile?.visitFeePaise) || 0,
          labourRatePaise: Number(profile?.labourRatePaise) || 0,
          emergencyChargesPaise: Number(profile?.emergencyChargesPaise) || 0,
          materialHandlingNotes: profile?.materialHandlingNotes,
          payoutCycle: profile?.payoutCycle,
          tools: profile?.tools || [],
          references: profile?.references || [],
          preferredLanguage: profile?.preferredLanguage || "hi",
          supportedLanguages: profile?.supportedLanguages || ["hi", "en"],
          preferredCommunication: profile?.preferredCommunication || "HYBRID",
          whatsappNumber: profile?.whatsappNumber,
          phoneNumberVerified: Boolean(profile?.phoneNumberVerified),
          appAccessEnabled: profile?.appAccessEnabled !== false
        },
        { withCredentials: true }
      );
      setProfile(response.data?.data || profile);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save provider profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const saveAvailability = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await axiosInstance.put(
        Config.END_POINT_LIST.PROVIDER_AVAILABILITY,
        availability,
        { withCredentials: true }
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save availability.");
    }
  };

  const uploadDocument = async (event) => {
    event.preventDefault();
    if (!documentFile) {
      setError("Please choose a document file.");
      return;
    }
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", documentFile);
      formData.append("documentType", documentType);
      await axiosInstance.post(
        Config.END_POINT_LIST.PROVIDER_DOCUMENTS,
        formData,
        { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
      );
      setDocumentFile(null);
      const response = await axiosInstance.get(Config.END_POINT_LIST.PROVIDER_DOCUMENTS, { withCredentials: true });
      setDocuments(response.data?.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to upload document.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    window.location.href = "/login";
  };

  return (
    <main className="provider-dashboard">
      <header className="provider-topbar">
        <Link className="provider-brand" to="/">
          <span><Wrench size={20} /></span>
          <strong>Damoh <em>Provider</em></strong>
        </Link>
        <LanguageSelector compact />
        <button type="button" onClick={logout}><LogOut size={17} /> {t("provider.logout")}</button>
      </header>

      <div className="provider-content">
        <header className="provider-header">
          <div>
            <span>{t("provider.workspace")}</span>
            <h1>{t("provider.myBookings")}</h1>
            <p>{t("provider.simpleInstructions")}</p>
          </div>
          <button type="button" onClick={loadAssignments} disabled={loading}>
            <RefreshCw size={17} /> {t("common.refresh")}
          </button>
        </header>

        {error && <div className="provider-error">{error}</div>}

        <section className="provider-stats">
          <article><CalendarDays size={20} /><strong>{assignments.length}</strong><span>{t("provider.totalAssignments")}</span></article>
          <article><Clock3 size={20} /><strong>{assignments.filter((item) => item.status === "ASSIGNED").length}</strong><span>{t("common.awaiting")}</span></article>
          <article><CheckCircle2 size={20} /><strong>{assignments.filter((item) => item.status === "ACCEPTED").length}</strong><span>{t("common.accepted")}</span></article>
        </section>

        <nav className="provider-tabs" aria-label="Provider sections">
          <button type="button" className={activeTab === "assignments" ? "active" : ""} onClick={() => setActiveTab("assignments")}>{t("admin.bookings")}</button>
          <button type="button" className={activeTab === "profile" ? "active" : ""} onClick={() => setActiveTab("profile")}>{t("provider.profile")}</button>
          <button type="button" className={activeTab === "availability" ? "active" : ""} onClick={() => setActiveTab("availability")}>{t("provider.availability")}</button>
          <button type="button" className={activeTab === "documents" ? "active" : ""} onClick={() => setActiveTab("documents")}>{t("provider.documents")}</button>
        </nav>

        {activeTab === "profile" && (
          <section className="provider-panel">
            {profile ? (
              <form className="provider-profile-form" onSubmit={saveProfile}>
                <label>{t("provider.displayName")}<input value={profile.displayName || ""} onChange={(event) => setProfile((current) => ({ ...current, displayName: event.target.value }))} /></label>
                <label>{t("provider.mobile")}<input value={profile.phone || ""} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} /></label>
                <label>{t("provider.experience")}<input type="number" min="0" value={profile.experienceYears || 0} onChange={(event) => setProfile((current) => ({ ...current, experienceYears: event.target.value }))} /></label>
                <label>{t("provider.visitFee")}<input type="number" min="0" value={(profile.visitFeePaise || 0) / 100} onChange={(event) => setProfile((current) => ({ ...current, visitFeePaise: Math.round(Number(event.target.value) * 100) }))} /></label>
                <label>{t("provider.labourRate")}<input type="number" min="0" value={(profile.labourRatePaise || 0) / 100} onChange={(event) => setProfile((current) => ({ ...current, labourRatePaise: Math.round(Number(event.target.value) * 100) }))} /></label>
                <label>{t("provider.emergencyCharge")}<input type="number" min="0" value={(profile.emergencyChargesPaise || 0) / 100} onChange={(event) => setProfile((current) => ({ ...current, emergencyChargesPaise: Math.round(Number(event.target.value) * 100) }))} /></label>
                <label>{t("provider.payoutCycle")}<select value={profile.payoutCycle || "WEEKLY"} onChange={(event) => setProfile((current) => ({ ...current, payoutCycle: event.target.value }))}><option>DAILY</option><option>WEEKLY</option><option>FORTNIGHTLY</option><option>MONTHLY</option></select></label>
                <label>{t("common.language")}<select value={profile.preferredLanguage || "hi"} onChange={(event) => setProfile((current) => ({ ...current, preferredLanguage: event.target.value, languagePreference: event.target.value }))}><option value="hi">हिन्दी</option><option value="en">English</option></select></label>
                <label>{t("provider.communicationPreference")}<select value={profile.preferredCommunication || "HYBRID"} onChange={(event) => setProfile((current) => ({ ...current, preferredCommunication: event.target.value }))}><option value="PHONE">{t("common.phone")}</option><option value="WHATSAPP">{t("common.whatsapp")}</option><option value="APP">{t("common.app")}</option><option value="HYBRID">Hybrid</option></select></label>
                <label>{t("provider.whatsappNumber")}<input value={profile.whatsappNumber || ""} onChange={(event) => setProfile((current) => ({ ...current, whatsappNumber: event.target.value }))} /></label>
                <label className="provider-form-full">{t("provider.profileDetails")}<textarea rows={3} value={profile.bio || ""} onChange={(event) => setProfile((current) => ({ ...current, bio: event.target.value }))} /></label>
                <label className="provider-form-full">{t("provider.materialNotes")}<textarea rows={2} value={profile.materialHandlingNotes || ""} onChange={(event) => setProfile((current) => ({ ...current, materialHandlingNotes: event.target.value }))} /></label>
                <button type="submit" className="provider-save" disabled={profileSaving}>{profileSaving ? t("common.loading") : t("provider.saveProfile")}</button>
              </form>
            ) : (
              <div className="provider-empty">No provider profile found.</div>
            )}
          </section>
        )}

        {activeTab === "availability" && (
          <section className="provider-panel">
            <form className="provider-availability-form" onSubmit={saveAvailability}>
              <label className="provider-active-check"><input type="checkbox" checked={availability.isAvailableForAssignment !== false} onChange={(event) => setAvailability((current) => ({ ...current, isAvailableForAssignment: event.target.checked }))} /> {t("provider.availableAssignments")}</label>
              <fieldset>
                <legend>{t("provider.workingDays")}</legend>
                <div className="provider-choice-grid">
                  {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, index) => (
                    <button type="button" key={day} className={(availability.workingDays || []).includes(index) ? "active" : ""} onClick={() => setAvailability((current) => ({
                      ...current,
                      workingDays: (current.workingDays || []).includes(index) ? current.workingDays.filter((item) => item !== index) : [...(current.workingDays || []), index]
                    }))}>{t(`provider.days.${day}`)}</button>
                  ))}
                </div>
              </fieldset>
              <div className="provider-slot-row">
                <label>{t("provider.startTime")}<input type="time" value={availability.timeSlots?.[0]?.startTime || ""} onChange={(event) => setAvailability((current) => ({ ...current, timeSlots: [{ startTime: event.target.value, endTime: current.timeSlots?.[0]?.endTime || "", isAvailable: true }] }))} /></label>
                <label>{t("provider.endTime")}<input type="time" value={availability.timeSlots?.[0]?.endTime || ""} onChange={(event) => setAvailability((current) => ({ ...current, timeSlots: [{ startTime: current.timeSlots?.[0]?.startTime || "", endTime: event.target.value, isAvailable: true }] }))} /></label>
              </div>
              <button type="submit" className="provider-save">{t("provider.saveAvailability")}</button>
            </form>
          </section>
        )}

        {activeTab === "documents" && (
          <section className="provider-panel">
            <form className="provider-document-form" onSubmit={uploadDocument}>
              <label>{t("provider.documentType")}<select value={documentType} onChange={(event) => setDocumentType(event.target.value)}><option value="IDENTITY">{t("provider.identity")}</option><option value="ADDRESS">{t("provider.addressProof")}</option><option value="SKILL_CERTIFICATE">{t("provider.skillCertificate")}</option><option value="BUSINESS_REGISTRATION">{t("provider.businessRegistration")}</option><option value="OTHER">{t("provider.other")}</option></select></label>
              <label>{t("provider.chooseFile")}<input type="file" accept="image/*,.pdf" onChange={(event) => setDocumentFile(event.target.files?.[0] || null)} /></label>
              <button type="submit" className="provider-save">{t("provider.uploadDocument")}</button>
            </form>
            <div className="provider-document-list">
              {documents.map((document) => (
                <article key={document._id}><div><strong>{document.documentType.replaceAll("_", " ")}</strong><span>{document.fileName || "Document"}</span></div><a href={document.fileUrl} target="_blank" rel="noreferrer">View</a><b className={document.reviewStatus.toLowerCase()}>{document.reviewStatus}</b></article>
              ))}
              {documents.length === 0 && <div className="provider-empty">{t("provider.noDocuments")}</div>}
            </div>
          </section>
        )}

        {activeTab === "assignments" && <section className="provider-bookings">
          {loading ? (
            <div className="provider-empty">{t("common.loading")}</div>
          ) : assignments.length === 0 ? (
            <div className="provider-empty">{t("provider.noAssignments")}</div>
          ) : assignments.map((assignment) => {
            const booking = assignment.booking;
            return (
              <article className="provider-booking-card" key={assignment._id}>
                <div className="provider-booking-top">
                  <div>
                    <span>{booking?.bookingNumber || `#${booking?._id?.slice(-6)}`}</span>
                    <h2>{booking?.snapshot?.serviceName || booking?.service?.name || "Service request"}</h2>
                  </div>
                  <strong className={`provider-assignment-status ${String(assignment.status).toLowerCase()}`}>{t(`status.${assignment.status}`, { defaultValue: formatStatus(assignment.status) })}</strong>
                </div>
                <div className="provider-booking-info">
                  <div><Wrench size={16} /><span>{booking?.bookingType === "INSPECTION" ? t("home.inspectionBooking") : t("home.directBooking")}</span></div>
                  <div><MapPin size={16} /><span>{booking?.snapshot?.addressLine || booking?.address?.addressLine || t("provider.addressPending")}</span></div>
                  <div><Clock3 size={16} /><span>{booking?.preferredVisitAt ? new Date(booking.preferredVisitAt).toLocaleString(i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN") : t("provider.visitPending")}</span></div>
                </div>
                {assignment.status === "ASSIGNED" && (
                  <div className="provider-actions">
                    <button
                      type="button"
                      className="provider-accept"
                      disabled={Boolean(actingId)}
                      onClick={() => respond(booking._id, "ACCEPTED")}
                    >
                      <CheckCircle2 size={17} /> {t("provider.accept")}
                    </button>
                    <button
                      type="button"
                      className="provider-reject"
                      disabled={Boolean(actingId)}
                      onClick={() => respond(booking._id, "REJECTED")}
                    >
                      <CircleX size={17} /> {t("provider.reject")}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
        }
      </div>
    </main>
  );
}
