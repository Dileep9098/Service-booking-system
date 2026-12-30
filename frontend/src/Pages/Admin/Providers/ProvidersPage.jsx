import React, { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../ApiHandler/axiosInstance";
import Config from "../../../Config/Config";
import "../adminOperations.css";

const STATUS_OPTIONS = ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"];

export default function ProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const loadProviders = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.GET_PROVIDERS, { withCredentials: true });
      setProviders(response.data?.data || []);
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
      await axiosInstance.patch(
        `${Config.END_POINT_LIST.UPDATE_PROVIDER_STATUS}/${provider._id}/verification`,
        { status: nextStatus },
        { withCredentials: true }
      );
      await loadProviders();
    } catch (error) {
      console.error("Unable to update provider status:", error);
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
        <button type="button" className="operations-secondary" onClick={loadProviders}>Refresh</button>
      </header>

      <section className="operations-stat-grid">
        <div className="operations-stat"><span>Total providers</span><strong>{providers.length}</strong></div>
        <div className="operations-stat"><span>Verified</span><strong>{providers.filter(item => item.verificationStatus === "VERIFIED").length}</strong></div>
        <div className="operations-stat"><span>Pending</span><strong>{providers.filter(item => item.verificationStatus === "PENDING").length}</strong></div>
        <div className="operations-stat"><span>Suspended</span><strong>{providers.filter(item => item.verificationStatus === "SUSPENDED").length}</strong></div>
      </section>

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
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6"><div className="operations-empty">Loading providers...</div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="6"><div className="operations-empty">No providers found.</div></td></tr>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
