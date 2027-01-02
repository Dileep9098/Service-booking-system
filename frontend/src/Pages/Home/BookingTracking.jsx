import React, { useState } from "react";
import { CheckCircle2, Clock3, Search, ShieldCheck } from "lucide-react";
import axiosInstance from "../../ApiHandler/axiosInstance";
import Config from "../../Config/Config";
import "./damoh-home.css";
import { useTranslation } from "react-i18next";

const formatStatus = (value = "") =>
  value.toLowerCase().split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

export default function BookingTracking() {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lastDamohBooking") || "null");
      return { bookingNumber: saved?.bookingNumber || "", phone: saved?.phone || "" };
    } catch {
      return { bookingNumber: "", phone: "" };
    }
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.TRACK_PUBLIC_BOOKING, {
        params: {
          bookingNumber: form.bookingNumber.trim(),
          phone: form.phone.trim()
        }
      });
      setResult(response.data?.data || null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("tracking.findError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="damoh-tracking-page">
      <section className="damoh-container damoh-tracking-shell">
        <div className="damoh-tracking-intro">
          <span><ShieldCheck size={16} /> {t("tracking.secureLookup")}</span>
          <h1>{t("tracking.title")}</h1>
          <p>{t("tracking.subtitle")}</p>
        </div>

        <form className="damoh-tracking-form" onSubmit={submit}>
          <label>{t("tracking.bookingId")}<input value={form.bookingNumber} onChange={(event) => setForm((current) => ({ ...current, bookingNumber: event.target.value }))} required /></label>
          <label>{t("home.mobileNumber")}<input value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} pattern="[0-9]{10}" required /></label>
          <button type="submit" disabled={loading}><Search size={18} /> {loading ? t("tracking.checking") : t("home.trackBooking")}</button>
        </form>

        {error && <div className="damoh-error damoh-tracking-error">{error}</div>}

        {result?.booking && (
          <section className="damoh-tracking-result">
            <div className="damoh-tracking-status">
              <div><CheckCircle2 size={24} /><span>{t("tracking.currentStatus")}</span></div>
              <strong>{t(`status.${result.booking.status}`, { defaultValue: formatStatus(result.booking.status) })}</strong>
            </div>
            <div className="damoh-tracking-details">
              <div><span>{t("tracking.bookingId")}</span><strong>{result.booking.bookingNumber}</strong></div>
              <div><span>{t("tracking.bookingType")}</span><strong>{result.booking.bookingType === "INSPECTION" ? t("home.inspectionBooking") : t("home.directBooking")}</strong></div>
              <div><span>{t("home.service")}</span><strong>{result.booking.serviceName || "-"}</strong></div>
              <div><span>{t("tracking.paymentStatus")}</span><strong>{formatStatus(result.booking.paymentStatus)}</strong></div>
            </div>
            {result.history?.length > 0 && (
              <div className="damoh-tracking-history">
                <h2>{t("tracking.recentUpdates")}</h2>
                {result.history.slice(0, 6).map((item, index) => (
                  <article key={`${item.createdAt}-${index}`}>
                    <Clock3 size={16} />
                    <div><strong>{t(`status.${item.toStatus}`, { defaultValue: formatStatus(item.toStatus) })}</strong><span>{item.reason || t("tracking.statusUpdated")} • {new Date(item.createdAt).toLocaleString(i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN")}</span></div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
