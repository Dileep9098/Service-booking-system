import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LocationModal from './LocationModal'
import {
    MapPin,
    Home,
    ChevronDown,
    Menu,
    X,
    CalendarDays,
    Wrench,
    UserRound,
    Headphones,
    Search,
    BriefcaseBusiness
} from "lucide-react";
import LanguageSelector from "../LanguageSelector";
import { useTranslation } from "react-i18next";
export default function TopNav() {
    const { t } = useTranslation()

    const [city, setCity] = useState("Select Location")
    const [drawerOpen, setDrawerOpen] = useState(false)

    useEffect(() => {
        document.body.classList.toggle("drawer-open", drawerOpen)
        return () => document.body.classList.remove("drawer-open")
    }, [drawerOpen])

    useEffect(() => {

        // LOAD SAVED LOCATION
        const loadLocation = () => {
            const savedLocation = localStorage.getItem('customerLocation');

            if (savedLocation) {
                try {
                    const location = JSON.parse(savedLocation);
                    setCity(location.city || "Select Location");
                } catch (error) {
                    console.error("Location parsing error:", error);
                }
            }
        };

        loadLocation();

        // LISTEN FOR LOCATION UPDATE
        window.addEventListener(
            "customerLocationUpdated",
            (event) => {
                setCity(event.detail?.city || "Select Location");
            }
        );

        return () => {
            window.removeEventListener(
                "customerLocationUpdated",
                loadLocation
            );
        };

    }, [city]);

    // OPEN LOCATION MODAL
    const handleLocationClick = () => {
        const modalElement = document.getElementById("locationModal");

        if (modalElement) {
            import("bootstrap").then(({ Modal }) => {
                Modal.getOrCreateInstance(modalElement).show();
            });
        }
    };

    return (
        <>
            <header className="desktop-header">
                <div className="container header-inner">

                    <a className="brand" href="/" aria-label="Karigars Home Services">
                        <span className="brand-mark">
                            <Home  size={24} />

                        </span>
                        <span>
                            Kari<span>gers</span>
                        </span>
                    </a>

                    <button
                        className="location-pill"
                        type="button"
                        onClick={handleLocationClick}
                    >
                        <MapPin  size={24} />

                        <span>
                            <small>{t("location.yourLocation")}</small>
                            <strong id="desktopLocation">{city}</strong>
                        </span>

                        <ChevronDown  size={24} />
                    </button>

                    <form className="header-search" data-search-form="">
                        <i data-lucide="search" />

                        <input
                            type="search"
                            aria-label="Search services"
                            placeholder={t("nav.searchService")}
                            data-search-input=""
                        />

                        <button type="submit">Search</button>
                    </form>

                    <nav className="desktop-nav" aria-label="Primary navigation">
                        <LanguageSelector compact />
                        <a href="pages/services.html">{t("nav.services")}</a>
                        <a href="#how-it-works">{t("nav.howItWorks")}</a>
                        <a href="#testimonials">{t("nav.reviews")}</a>
                        <Link to="/provider/register">{t("nav.provider")}</Link>

                        <Link
                            className="icon-button"
                            to="/track-booking"
                            aria-label="Track booking"
                        >
                            <CalendarDays size={19} />
                        </Link>

                        <Link
                            className="profile-button"
                            to="/login"
                            aria-label="Open profile"
                        >
                            <i data-lucide="user-round" />
                        </Link>
                    </nav>

                </div>
            </header>

            <header className="mobile-header">

                <button
                    className="mobile-menu-button"
                    type="button"
                    id="menuButton"
                    aria-label="Open navigation"
                    onClick={() => setDrawerOpen(true)}
                >
                    <Menu size={21} />
                </button>

                <a className="brand mobile-brand" href="/">
                    <span className="brand-mark">
                        <i data-lucide="home" />
                    </span>
                    <span>
                        Kari <span>gars</span>
                    </span>
                </a>

                <div className="mobile-language-control">
                    <LanguageSelector compact />
                </div>

                <button
                    className="mobile-location"
                    type="button"
                    onClick={handleLocationClick}
                    aria-label="Change location"
                >
                    <MapPin size={14} />
                    <span id="mobileLocation">{city}</span>
                    <ChevronDown size={14} />
                </button>

            </header>

            {/* Existing mobile drawer */}
            <div
                className={`drawer-overlay${drawerOpen ? " open" : ""}`}
                id="drawerOverlay"
                aria-hidden={!drawerOpen}
                onClick={() => setDrawerOpen(false)}
            />

            <aside
                className={`mobile-drawer${drawerOpen ? " open" : ""}`}
                id="mobileDrawer"
                aria-label="Mobile navigation"
                aria-hidden={!drawerOpen}
            >
                <div className="drawer-top">
                    <Link className="brand" to="/" onClick={() => setDrawerOpen(false)}>
                        <span className="brand-mark"><Home size={18} /></span>
                        <span>Kari<span>gars</span></span>
                    </Link>
                    <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close navigation"><X size={20} /></button>
                </div>
                <Link className="drawer-profile" to="/login" onClick={() => setDrawerOpen(false)}>
                    <span><UserRound size={21} /></span>
                    <div><strong>{t("nav.loginAccount")}</strong><small>{t("auth.signInText")}</small></div>
                </Link>
                <nav className="drawer-nav">
                    <Link to="/" onClick={() => setDrawerOpen(false)}><Home size={19} /> {t("nav.home")}</Link>
                    <a href="/#categories" onClick={() => setDrawerOpen(false)}><Wrench size={19} /> {t("nav.services")}</a>
                    <a href="/#how-it-works" onClick={() => setDrawerOpen(false)}><Search size={19} /> {t("nav.howItWorks")}</a>
                    <Link to="/track-booking" onClick={() => setDrawerOpen(false)}><CalendarDays size={19} /> {t("nav.track")}</Link>
                    <Link to="/provider/register" onClick={() => setDrawerOpen(false)}><BriefcaseBusiness size={19} /> {t("nav.provider")}</Link>
                </nav>
                <a className="drawer-help" href="tel:+919876543210">
                    <Headphones size={21} />
                    <div><small>{t("nav.needAssistance")}</small><strong>{t("nav.callSupport")}</strong></div>
                </a>
            </aside>


        </>
    )
}