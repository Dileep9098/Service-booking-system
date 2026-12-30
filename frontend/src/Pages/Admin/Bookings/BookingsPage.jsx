import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../ApiHandler/axiosInstance";
import Config from "../../../Config/Config";
import "../adminOperations.css";

const STATUS_OPTIONS = [
  "PENDING_ADMIN_REVIEW",
  "APPROVED",
  "REJECTED",
  "AWAITING_PROVIDER",
  "PROVIDER_ASSIGNED",
  "PROVIDER_ACCEPTED",
  "INSPECTION_SCHEDULED",
  "INSPECTION_COMPLETED",
  "QUOTATION_PENDING",
  "QUOTATION_SUBMITTED",
  "QUOTATION_APPROVED",
  "WORK_IN_PROGRESS",
  "WORK_COMPLETED",
  "CUSTOMER_CONFIRMED",
  "CANCELLED"
];

const formatStatus = (value = "") =>
  value.toLowerCase().split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.GET_ALL_BOOKINGS, { withCredentials: true });
      setBookings(response.data?.data || []);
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

  return (
    <main className="operations-page">
      <header className="operations-header">
        <div>
          <span className="operations-kicker">Operations</span>
          <h1>Bookings</h1>
          <p>Review customer requests and manage booking progress.</p>
        </div>
        <button type="button" className="operations-secondary" onClick={loadBookings}>Refresh</button>
      </header>

      <section className="operations-stat-grid">
        <div className="operations-stat"><span>Total bookings</span><strong>{bookings.length}</strong></div>
        <div className="operations-stat"><span>Pending review</span><strong>{bookings.filter(item => item.status === "PENDING_ADMIN_REVIEW").length}</strong></div>
        <div className="operations-stat"><span>In progress</span><strong>{bookings.filter(item => ["WORK_IN_PROGRESS", "INSPECTION_SCHEDULED", "PROVIDER_ASSIGNED"].includes(item.status)).length}</strong></div>
        <div className="operations-stat"><span>Completed</span><strong>{bookings.filter(item => item.status === "WORK_COMPLETED" || item.status === "CUSTOMER_CONFIRMED").length}</strong></div>
      </section>

      <section className="operations-card">
        <div className="operations-card-head">
          <h2>All bookings</h2>
          <div className="operations-filter-row">
            <input className="operations-input" style={{ minWidth: 220 }} value={search} onChange={event => setSearch(event.target.value)} placeholder="Search booking or customer" />
            <select className="operations-select" style={{ width: 190 }} value={status} onChange={event => setStatus(event.target.value)}>
              <option value="ALL">All statuses</option>
              {STATUS_OPTIONS.map(option => <option key={option} value={option}>{formatStatus(option)}</option>)}
            </select>
          </div>
        </div>

        <div className="operations-table-wrap">
          <table className="operations-table">
            <thead>
              <tr>
                <th>Booking</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Preferred visit</th>
                <th>Status</th>
                <th>Change status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6"><div className="operations-empty">Loading bookings...</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="6"><div className="operations-empty">No bookings found.</div></td></tr>
              ) : filtered.map((booking) => (
                <tr key={booking._id}>
                  <td><strong>{booking.bookingNumber || `#${booking._id?.slice(-6)}`}</strong></td>
                  <td>{booking.snapshot?.customerName || "-"}</td>
                  <td>{booking.snapshot?.serviceName || booking.service?.name || "-"}</td>
                  <td>{booking.preferredVisitAt ? new Date(booking.preferredVisitAt).toLocaleString("en-IN") : "-"}</td>
                  <td><span className={`operations-status ${statusClass(booking.status)}`}>{formatStatus(booking.status)}</span></td>
                  <td>
                    <select
                      className="operations-select"
                      style={{ minWidth: 170 }}
                      value={booking.status}
                      onChange={event => updateStatus(booking, event.target.value)}
                    >
                      {STATUS_OPTIONS.map(option => <option key={option} value={option}>{formatStatus(option)}</option>)}
                    </select>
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
