import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, BriefcaseBusiness, ChevronRight, ShieldCheck } from "lucide-react";
import axiosInstance from "../../ApiHandler/axiosInstance";
import Config from "../../Config/Config";
import "./provider.css";
import { useTranslation } from "react-i18next";
import LanguageSelector from "../../Componants/LanguageSelector";

export default function ProviderRegister() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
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

  useEffect(() => {
    Promise.all([
      axiosInstance.get(Config.END_POINT_LIST.GET_SERVICE_CATEGORIES),
      axiosInstance.get(Config.END_POINT_LIST.GET_SERVICES),
      axiosInstance.get("/api/v1/service-areas")
    ]).then(([categoryResponse, serviceResponse, areaResponse]) => {
      setCategories(categoryResponse.data?.data || []);
      setServices(serviceResponse.data?.data || []);
      setAreas(areaResponse.data?.data || []);
    }).catch(() => null);
  }, []);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const toggle = (field, id) => {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(id)
        ? current[field].filter((item) => item !== id)
        : [...current[field], id]
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await axiosInstance.post(Config.END_POINT_LIST.REGISTER_PROVIDER, {
        ...form,
        experienceYears: Number(form.experienceYears) || 0
      });
      setSuccess(response.data?.message || "Registration submitted for Admin verification.");
      setForm({
        name: "", email: "", phone: "", password: "", displayName: "",
        experienceYears: "", bio: "", categoryIds: [], serviceIds: [], serviceAreaIds: []
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit provider registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="provider-register-page">
      <section className="provider-register-shell">
        <div className="provider-register-intro">
          <div style={{ marginBottom: 12 }}><LanguageSelector /></div>
          <span><ShieldCheck size={16} /> {t("provider.partner")}</span>
          <h1>{t("provider.register")}</h1>
          <p>{t("provider.registerText")}</p>
          <div>
            <small><BriefcaseBusiness size={16} /> {t("provider.shareSkills")}</small>
            <small><BadgeCheck size={16} /> {t("provider.adminVerification")}</small>
          </div>
          <Link to="/login">{t("provider.alreadyRegistered")}</Link>
        </div>
        <form className="provider-register-form" onSubmit={submit}>
          {error && <div className="provider-error">{error}</div>}
          {success && <div className="provider-success">{success}</div>}
          <div className="provider-form-grid">
            <label>{t("provider.fullName")} *<input name="name" value={form.name} onChange={update} required /></label>
            <label>{t("provider.displayName")}<input name="displayName" value={form.displayName} onChange={update} /></label>
            <label>{t("provider.email")} *<input name="email" type="email" value={form.email} onChange={update} required /></label>
            <label>{t("provider.mobile")} *<input name="phone" value={form.phone} onChange={update} required pattern="[0-9]{10}" /></label>
            <label>{t("provider.password")} *<input name="password" type="password" value={form.password} onChange={update} required minLength={6} /></label>
            <label>{t("provider.experience")}<input name="experienceYears" type="number" min="0" value={form.experienceYears} onChange={update} /></label>
            <label className="provider-form-full">{t("provider.aboutWork")}<textarea name="bio" value={form.bio} onChange={update} rows={3} /></label>
          </div>

          <fieldset>
            <legend>{t("provider.categories")} *</legend>
            <div className="provider-choice-grid">
              {categories.map((category) => (
                <button type="button" key={category._id} className={form.categoryIds.includes(category._id) ? "active" : ""} onClick={() => toggle("categoryIds", category._id)}>{t(`categories.${category.name}`, { defaultValue: category.name })}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("provider.services")}</legend>
            <div className="provider-choice-grid">
              {services.map((service) => (
                <button type="button" key={service._id} className={form.serviceIds.includes(service._id) ? "active" : ""} onClick={() => toggle("serviceIds", service._id)}>{t(`services.${service.name}`, { defaultValue: service.name })}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("provider.serviceAreas")}</legend>
            <div className="provider-choice-grid">
              {areas.map((area) => (
                <button type="button" key={area._id} className={form.serviceAreaIds.includes(area._id) ? "active" : ""} onClick={() => toggle("serviceAreaIds", area._id)}>{area.name}</button>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="provider-register-submit" disabled={loading}>
            {loading ? t("home.submitting") : t("provider.submitRegistration")} <ChevronRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}
