import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock3,
  HardHat,
  Home as HomeIcon,
  IndianRupee,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  Zap
} from "lucide-react";
import axiosInstance from "../../ApiHandler/axiosInstance";
import Config from "../../Config/Config";
import { useTranslation } from "react-i18next";
import "./damoh-home.css";

const categories = [
  { name: "Electrician", icon: Zap, services: ["Fan & light repair", "Switch & MCB", "Wiring"] },
  { name: "Plumber", icon: Wrench, services: ["Leakage repair", "Tap & fitting", "Bathroom work"] },
  { name: "AC / Appliance", icon: HomeIcon, services: ["AC service", "Fridge repair", "Appliance repair"] },
  { name: "Home Cleaning", icon: Sparkles, services: ["Bathroom cleaning", "Kitchen cleaning", "Full home"] },
  { name: "Carpenter", icon: HardHat, services: ["Door repair", "Furniture", "Bed & fitting"] }
];

export default function Home() {
  const { t } = useTranslation();
  const categoryLabel = (name) => t(`categories.${name}`, { defaultValue: name });
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingType, setBookingType] = useState("DIRECT");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    categoryName: "Electrician",
    serviceName: "Fan & light repair",
    address: "",
    pincode: "",
    description: "",
    preferredDate: "",
    preferredTime: "",
    photoUrl: ""
  });

  useEffect(() => {
    // Warm the public service catalogue; errors are handled without blocking the landing page.
    axiosInstance.get(Config.END_POINT_LIST.GET_SERVICES).catch(() => null);
  }, []);

  const openBooking = (categoryName = "", serviceName = "") => {
    setSuccess("");
    setError("");
    if (categoryName) {
      setForm((current) => ({
        ...current,
        categoryName,
        serviceName: serviceName || categories.find((item) => item.name === categoryName)?.services[0] || ""
      }));
    }
    setBookingOpen(true);
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const response = await axiosInstance.post(Config.END_POINT_LIST.CREATE_PUBLIC_BOOKING, {
        ...form,
        bookingType
      });
      const bookingNumber = response.data?.data?.bookingNumber;
      if (bookingNumber) {
        localStorage.setItem("lastDamohBooking", JSON.stringify({ bookingNumber, phone: form.phone }));
      }
      setSuccess(`${t("home.requestSubmitted")} ${bookingNumber || t("home.pendingConfirmation")}.`);
      setForm((current) => ({ ...current, description: "", preferredDate: "", preferredTime: "" }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || t("home.submitError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="damoh-home">
      <section className="damoh-hero">
        <div className="damoh-container damoh-hero-grid">
          <div className="damoh-hero-copy">
            <div className="damoh-eyebrow"><ShieldCheck size={16} /> {t("home.eyebrow")}</div>
            <h1>{t("home.heroTitle")} <span>{t("home.heroHighlight")}</span></h1>
            <p>{t("home.heroDescription")}</p>

            <div className="damoh-booking-actions">
              <button type="button" className="damoh-primary" onClick={() => openBooking()}>
                {t("home.bookDirect")} <ChevronRight size={18} />
              </button>
              <button type="button" className="damoh-secondary" onClick={() => { setBookingType("INSPECTION"); openBooking(); }}>
                <Search size={18} /> {t("home.requestInspection")}
              </button>
            </div>

            <div className="damoh-trust-row">
              <span><CheckCircle2 size={16} /> {t("home.verifiedProviders")}</span>
              <span><Clock3 size={16} /> {t("home.flexibleSlots")}</span>
              <span><IndianRupee size={16} /> {t("home.transparentPricing")}</span>
            </div>
          </div>

          <div className="damoh-hero-card" aria-label="Damoh Home Services booking summary">
            <div className="damoh-card-top">
              <span>Damoh Home Services</span>
              <BadgeCheck size={22} />
            </div>
            <h2>{t("home.helpWith")}</h2>
            <div className="damoh-service-list">
              {categories.slice(0, 4).map((category) => {
                const Icon = category.icon;
                return (
                  <button type="button" key={category.name} onClick={() => openBooking(category.name)}>
                    <span><Icon size={20} /></span>
                    <strong>{categoryLabel(category.name)}</strong>
                    <ChevronRight size={17} />
                  </button>
                );
              })}
            </div>
            <div className="damoh-card-footer">
              <div className="damoh-rating"><strong>4.8</strong><Star size={14} fill="currentColor" /></div>
              <span>{t("home.customerSatisfaction")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="damoh-proof-strip" aria-label="Damoh Home Services highlights">
        <div className="damoh-container damoh-proof-grid">
          <article><strong>500+</strong><span>{t("home.bookingsCompleted")}</span></article>
          <article><strong>25+</strong><span>{t("home.verifiedProfessionals")}</span></article>
          <article><strong>4.8★</strong><span>{t("home.customerRating")}</span></article>
          <article><strong>7 days</strong><span>{t("home.supportAvailable")}</span></article>
        </div>
      </section>

      <section className="damoh-section" id="categories">
        <div className="damoh-container">
          <div className="damoh-section-head">
            <div><span>{t("home.popular")}</span><h2>{t("home.chooseCategory")}</h2></div>
            <button type="button" onClick={() => openBooking()}>{t("home.viewOptions")} <ChevronRight size={17} /></button>
          </div>
          <div className="damoh-category-grid">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <article className="damoh-category-card" key={category.name}>
                  <div className="damoh-category-icon"><Icon size={25} /></div>
                  <h3>{categoryLabel(category.name)}</h3>
                  <ul>{category.services.map((service) => <li key={service}>{t(`services.${service}`, { defaultValue: service })}</li>)}</ul>
                  <button type="button" onClick={() => openBooking(category.name, category.services[0])}>{t("home.bookNow")} <ChevronRight size={16} /></button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="damoh-how" id="how-it-works">
        <div className="damoh-container">
          <div className="damoh-section-head">
            <div><span>{t("home.simpleProcess")}</span><h2>{t("home.bookingWorks")}</h2></div>
          </div>
          <div className="damoh-steps">
            <article><b>1</b><CalendarClock size={24} /><h3>{t("home.submitRequest")}</h3><p>{t("home.submitRequestText")}</p></article>
            <article><b>2</b><ShieldCheck size={24} /><h3>{t("home.assignProvider")}</h3><p>{t("home.assignProviderText")}</p></article>
            <article><b>3</b><Wrench size={24} /><h3>{t("home.workApproval")}</h3><p>{t("home.workApprovalText")}</p></article>
            <article><b>4</b><BadgeCheck size={24} /><h3>{t("home.confirmPay")}</h3><p>{t("home.confirmPayText")}</p></article>
          </div>
        </div>
      </section>

      <section className="damoh-trust-section">
        <div className="damoh-container damoh-trust-grid">
          <div className="damoh-trust-copy">
            <span>{t("home.builtFor")}</span>
            <h2>{t("home.trustTitle")}</h2>
            <p>{t("home.trustText")}</p>
          </div>
          <div className="damoh-trust-cards">
            <article><ShieldCheck size={23} /><h3>{t("home.providerVerification")}</h3><p>{t("home.providerVerificationText")}</p></article>
            <article><IndianRupee size={23} /><h3>{t("home.transparentPricing")}</h3><p>{t("home.transparentPricingText")}</p></article>
            <article><BadgeCheck size={23} /><h3>{t("home.approvedScope")}</h3><p>{t("home.approvedScopeText")}</p></article>
            <article><Clock3 size={23} /><h3>{t("home.trackedClosure")}</h3><p>{t("home.trackedClosureText")}</p></article>
          </div>
        </div>
      </section>

      <section className="damoh-testimonials">
        <div className="damoh-container">
          <div className="damoh-section-head">
            <div><span>{t("home.customerStories")}</span><h2>{t("home.customerStoriesTitle")}</h2></div>
          </div>
          <div className="damoh-testimonial-grid">
            <article>
              <div className="damoh-testimonial-rating" aria-label="5 stars">★★★★★</div>
              <p>{t("home.testimonialOne")}</p>
              <div className="damoh-testimonial-person"><span>RS</span><div><strong>{t("home.testimonialOneName")}</strong><small>{t("home.damohCustomer")}</small></div></div>
            </article>
            <article>
              <div className="damoh-testimonial-rating" aria-label="5 stars">★★★★★</div>
              <p>{t("home.testimonialTwo")}</p>
              <div className="damoh-testimonial-person"><span>AK</span><div><strong>{t("home.testimonialTwoName")}</strong><small>{t("home.damohCustomer")}</small></div></div>
            </article>
            <article>
              <div className="damoh-testimonial-rating" aria-label="5 stars">★★★★★</div>
              <p>{t("home.testimonialThree")}</p>
              <div className="damoh-testimonial-person"><span>NP</span><div><strong>{t("home.testimonialThreeName")}</strong><small>{t("home.damohCustomer")}</small></div></div>
            </article>
          </div>
        </div>
      </section>

      <section className="damoh-policies">
        <div className="damoh-container damoh-policies-grid">
          <article>
            <span>{t("home.customerSupport")}</span>
            <h2>{t("home.supportQuestion")}</h2>
            <p>{t("home.supportText")}</p>
          </article>
          <div className="damoh-policy-actions">
            <button type="button" onClick={() => openBooking()}>{t("home.createBooking")}</button>
            <a href="tel:+919876543210">{t("home.callSupport")}</a>
            <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer">{t("home.whatsappUs")}</a>
          </div>
        </div>
      </section>

      <section className="damoh-faq" id="faq">
        <div className="damoh-container">
          <div className="damoh-section-head">
            <div><span>{t("home.usefulInfo")}</span><h2>{t("home.faq")}</h2></div>
          </div>
          <div className="damoh-faq-grid">
            <details open><summary>{t("home.faqChoose")}</summary><p>{t("home.faqChooseText")}</p></details>
            <details><summary>{t("home.faqPrice")}</summary><p>{t("home.faqPriceText")}</p></details>
            <details><summary>{t("home.faqVerify")}</summary><p>{t("home.faqVerifyText")}</p></details>
            <details><summary>{t("home.faqAreas")}</summary><p>{t("home.faqAreasText")}</p></details>
          </div>
        </div>
      </section>

      <div className="damoh-mobile-action-bar" aria-label="Quick booking actions">
        <button type="button" onClick={() => openBooking()}>
          <Wrench size={18} />
          <span>{t("home.bookNow")}</span>
        </button>
        <Link to="/track-booking">
          <Clock3 size={18} />
          <span>{t("home.trackBooking")}</span>
        </Link>
      </div>

      {bookingOpen && (
        <div className="damoh-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setBookingOpen(false);
        }}>
          <section className="damoh-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
            <button type="button" className="damoh-modal-close" onClick={() => setBookingOpen(false)} aria-label="Close">×</button>
            <span className="damoh-modal-kicker">Damoh Home Services</span>
            <h2 id="booking-title">{t("home.bookingRequest")}</h2>

            <div className="damoh-type-switch">
              <button type="button" className={bookingType === "DIRECT" ? "active" : ""} onClick={() => setBookingType("DIRECT")}>
                <strong>{t("home.directBooking")}</strong><small>{t("home.directBookingText")}</small>
              </button>
              <button type="button" className={bookingType === "INSPECTION" ? "active" : ""} onClick={() => setBookingType("INSPECTION")}>
                <strong>{t("home.inspectionBooking")}</strong><small>{t("home.inspectionBookingText")}</small>
              </button>
            </div>

            {success && (
              <div className="damoh-success">
                {success}
                <a href="/track-booking" style={{ display: "inline-block", marginLeft: 6, fontWeight: 800 }}>{t("home.trackBooking")}</a>
              </div>
            )}
            {error && <div className="damoh-error">{error}</div>}

            <form className="damoh-booking-form" onSubmit={submitBooking}>
              <div className="damoh-form-row">
                <label>{t("home.fullName")}<input name="name" value={form.name} onChange={updateForm} required placeholder={t("home.fullName")} /></label>
                <label>{t("home.mobileNumber")}<input name="phone" value={form.phone} onChange={updateForm} required pattern="[0-9]{10}" placeholder={t("home.mobileNumber")} /></label>
              </div>
              <div className="damoh-form-row">
                <label>{t("home.category")}
                  <select name="categoryName" value={form.categoryName} onChange={updateForm}>
                    {categories.map((category) => <option key={category.name}>{categoryLabel(category.name)}</option>)}
                  </select>
                </label>
                <label>{t("home.service")}<input name="serviceName" value={form.serviceName} onChange={updateForm} required /></label>
              </div>
              <label>{t("home.serviceAddress")}<input name="address" value={form.address} onChange={updateForm} required /></label>
              <div className="damoh-form-row">
                <label>{t("home.pincode")}<input name="pincode" value={form.pincode} onChange={updateForm} /></label>
                <label>{t("home.preferredDate")}<input type="date" name="preferredDate" value={form.preferredDate} onChange={updateForm} /></label>
                <label>{t("home.preferredTime")}<input type="time" name="preferredTime" value={form.preferredTime} onChange={updateForm} /></label>
              </div>
              <label>{t("home.describeIssue")}<textarea name="description" value={form.description} onChange={updateForm} required rows={3} /></label>
              <label>{t("home.photoLink")} <small>({t("home.optional")})</small><input type="url" name="photoUrl" value={form.photoUrl} onChange={updateForm} /></label>
              {bookingType === "INSPECTION" && <p className="damoh-fee-note">{t("home.inspectionFeeNote")}</p>}
              <button type="submit" className="damoh-primary damoh-submit" disabled={submitting}>{submitting ? t("home.submitting") : t("home.submitBooking")} <ChevronRight size={18} /></button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
