import React from 'react'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()
  return (
    <>
        
            <footer className="site-footer">
                <div className="container footer-grid">
                    <div className="footer-brand">
                        <a className="brand" href="#">
                            <span className="brand-mark">
                                <i data-lucide="home" />
                            </span>
                            <span>
                                Damoh <span>Home Services</span>
                            </span>
                        </a>
                        <p>{t("home.heroDescription")}</p>
                        <div className="social-links">
                            <a href="#" aria-label="Instagram">
                                <i data-lucide="instagram" />
                            </a>
                            <a href="#" aria-label="Facebook">
                                <i data-lucide="facebook" />
                            </a>
                            <a href="#" aria-label="YouTube">
                                <i data-lucide="youtube" />
                            </a>
                        </div>
                    </div>
                    <div>
                        <h3>{t("footer.company")}</h3>
                        <a href="#">{t("footer.about")}</a>
                        <a href="#">{t("footer.careers")}</a>
                        <a href="#">{t("footer.partner")}</a>
                        <a href="#">{t("footer.blog")}</a>
                    </div>
                    <div>
                        <h3>{t("footer.customers")}</h3>
                        <a href="#categories">{t("footer.bookService")}</a>
                        <a href="#how-it-works">{t("nav.howItWorks")}</a>
                        <a href="#faq">{t("footer.help")}</a>
                        <a href="/track-booking">{t("nav.track")}</a>
                    </div>
                    <div>
                        <h3>{t("home.popular")}</h3>
                        <a href="#categories">{t("categories.Home Cleaning")}</a>
                        <a href="#categories">{t("categories.AC / Appliance")}</a>
                        <a href="#categories">{t("categories.Plumber")}</a>
                        <a href="#categories">{t("categories.Electrician")}</a>
                    </div>
                    <div className="footer-contact">
                        <h3>{t("footer.contact")}</h3>
                        <a href="tel:+919876543210">
                            <i data-lucide="phone" /> +91 98765 43210
                        </a>
                        <a href="mailto:hello@localnest.in">
                            <i data-lucide="mail" /> hello@localnest.in
                        </a>
                        <span>
                            <i data-lucide="clock-3" /> {t("footer.hours")}
                        </span>
                    </div>
                </div>
                <div className="container footer-bottom">
                    <span>© 2027 Damoh Home Services. All rights reserved.</span>
                    <div>
                        <a href="#">{t("footer.privacy")}</a>
                        <a href="#">{t("footer.terms")}</a>
                    </div>
                </div>
            </footer>
    </>
  )
}
