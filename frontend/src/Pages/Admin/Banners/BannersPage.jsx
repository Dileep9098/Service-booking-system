import React, { useEffect, useState } from "react";
import axiosInstance from "../../../ApiHandler/axiosInstance";
import Config from "../../../Config/Config";
import "../adminOperations.css";
import OperationsModal from "../OperationsModal";

const INITIAL_FORM = {
  mainHead: "",
  subHead: "",
  status: "Active",
  file: null
};

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get(Config.END_POINT_LIST.GET_ALL_MAIN_BANNERS);
      setBanners(response.data?.banners || []);
    } catch (error) {
      setBanners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBanners(); }, []);

  const updateForm = (event) => {
    const { name, value, files } = event.target;
    setForm(current => ({
      ...current,
      [name]: files ? files[0] : value
    }));
  };

  const submitBanner = async (event) => {
    event.preventDefault();

    const payload = new FormData();
    payload.append("mainHead", form.mainHead);
    payload.append("subHead", form.subHead);
    payload.append("status", form.status);
    if (form.file) payload.append("file", form.file);

    try {
      if (editing) {
        await axiosInstance.put(
          `${Config.END_POINT_LIST.UPDATE_MAIN_BANNER}/${editing._id}`,
          payload,
          { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
        );
      } else {
        await axiosInstance.post(
          Config.END_POINT_LIST.ADD_MAIN_BANNER,
          payload,
          { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
        );
      }
      setForm(INITIAL_FORM);
      setEditing(null);
      setShowForm(false);
      await loadBanners();
    } catch (error) {
      console.error("Unable to save banner:", error);
    }
  };

  const editBanner = (banner) => {
    setEditing(banner);
    setForm({
      mainHead: banner.mainHead || "",
      subHead: banner.subHead || "",
      status: banner.status || "Active",
      file: null
    });
    setShowForm(true);
  };

  const deleteBanner = async (banner) => {
    if (!window.confirm(`Delete banner "${banner.mainHead || "Untitled"}"?`)) return;
    try {
      await axiosInstance.delete(
        `${Config.END_POINT_LIST.DELETE_MAIN_BANNER}/${banner._id}`,
        { withCredentials: true }
      );
      await loadBanners();
    } catch (error) {
      console.error("Unable to delete banner:", error);
    }
  };

  return (
    <main className="operations-page">
      <header className="operations-header">
        <div>
          <span className="operations-kicker">Website content</span>
          <h1>Banners</h1>
          <p>Manage homepage hero banners and promotion content.</p>
        </div>
        <button type="button" className="operations-primary" onClick={() => {
          setEditing(null);
          setForm(INITIAL_FORM);
          setShowForm(true);
        }}>
          + Add banner
        </button>
      </header>

      <section className="operations-stat-grid">
        <div className="operations-stat"><span>Total banners</span><strong>{banners.length}</strong></div>
        <div className="operations-stat"><span>Active</span><strong>{banners.filter(item => item.status === "Active").length}</strong></div>
        <div className="operations-stat"><span>Inactive</span><strong>{banners.filter(item => item.status === "Inactive").length}</strong></div>
        <div className="operations-stat"><span>Latest</span><strong>{banners.length ? new Date(banners[0].createdAt).toLocaleDateString("en-IN") : "-"}</strong></div>
      </section>

      <OperationsModal
        open={showForm}
        title={editing ? "Edit banner" : "Add new banner"}
        subtitle={editing ? "Update banner content and image." : "Upload a homepage banner with supporting text."}
        onClose={() => {
          setShowForm(false);
          setEditing(null);
          setForm(INITIAL_FORM);
        }}
        size="large"
        footer={
          <>
            <button type="button" className="operations-secondary" onClick={() => {
              setShowForm(false);
              setEditing(null);
              setForm(INITIAL_FORM);
            }}>Cancel</button>
            <button type="submit" form="banner-form" className="operations-primary">{editing ? "Save changes" : "Add banner"}</button>
          </>
        }
      >
        <form id="banner-form" onSubmit={submitBanner}>
          <div className="operations-grid">
            <div className="operations-field">
              <label>Main heading</label>
              <input className="operations-input" name="mainHead" value={form.mainHead} onChange={updateForm} required placeholder="Enter banner heading" />
            </div>
            <div className="operations-field">
              <label>Status</label>
              <select className="operations-select" name="status" value={form.status} onChange={updateForm}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="operations-field full">
              <label>Sub heading</label>
              <textarea className="operations-textarea" name="subHead" value={form.subHead} onChange={updateForm} placeholder="Enter supporting text" />
            </div>
            <div className="operations-field full">
              <label>Banner image {editing ? "(leave empty to keep current image)" : ""}</label>
              <input className="operations-input" name="file" type="file" accept="image/*" onChange={updateForm} required={!editing} />
            </div>
          </div>
        </form>
      </OperationsModal>

      <section className="operations-card">
        <div className="operations-card-head"><h2>Banner gallery</h2></div>
        {loading ? (
          <div className="operations-empty">Loading banners...</div>
        ) : banners.length === 0 ? (
          <div className="operations-empty">No banners found.</div>
        ) : (
          <div className="operations-banner-grid">
            {banners.map(banner => (
              <article className="operations-banner" key={banner._id}>
                {banner.file && <img src={banner.file} alt={banner.mainHead || "Banner"} />}
                <div className="operations-banner-body">
                  <span className={`operations-status ${banner.status === "Active" ? "active" : "inactive"}`}>{banner.status}</span>
                  <h3>{banner.mainHead || "Untitled banner"}</h3>
                  <p>{banner.subHead || "No supporting text"}</p>
                  <div className="operations-actions">
                    <button type="button" className="operations-icon-button" onClick={() => editBanner(banner)}>Edit</button>
                    <button type="button" className="operations-danger" onClick={() => deleteBanner(banner)}>Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
