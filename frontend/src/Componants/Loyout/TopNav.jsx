import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LocationModal from './LocationModal'
import {
    MapPin,
   
    Home,
    ChevronDown
} from "lucide-react";
export default function TopNav() {

    const [city, setCity] = useState("Select Location")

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

                    <a className="brand" href="#" aria-label="LocalNest home">
                        <span className="brand-mark">
                            <Home  size={24} />

                        </span>
                        <span>
                            Local<span>Nest</span>
                        </span>
                    </a>

                    <button
                        className="location-pill"
                        type="button"
                        onClick={handleLocationClick}
                    >
                        <MapPin  size={24} />

                        <span>
                            <small>Your location</small>
                            <strong id="desktopLocation">{city}</strong>
                        </span>

                        <ChevronDown  size={24} />
                    </button>

                    <form className="header-search" data-search-form="">
                        <i data-lucide="search" />

                        <input
                            type="search"
                            aria-label="Search services"
                            placeholder="Search for a service"
                            data-search-input=""
                        />

                        <button type="submit">Search</button>
                    </form>

                    <nav className="desktop-nav" aria-label="Primary navigation">
                        <a href="pages/services.html">Services</a>
                        <a href="#how-it-works">How it works</a>
                        <a href="#testimonials">Reviews</a>

                        <a
                            className="icon-button"
                            href="pages/my-bookings.html"
                            aria-label="View bookings"
                        >
                            <i data-lucide="calendar-days" />
                        </a>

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
                >
                    <i data-lucide="menu" />
                </button>

                <a className="brand mobile-brand" href="#">
                    <span className="brand-mark">
                        <i data-lucide="home" />
                    </span>
                    <span>
                        Local<span>Nest</span>
                    </span>
                </a>

                <button
                    className="mobile-location"
                    type="button"
                    onClick={handleLocationClick}
                    aria-label="Change location"
                >
                    <i data-lucide="map-pin" />
                    <span id="mobileLocation">{city}</span>
                    <i data-lucide="chevron-down" />
                </button>

            </header>

            {/* Existing mobile drawer */}
            <div className="drawer-overlay" id="drawerOverlay" aria-hidden="true" />

            <aside
                className="mobile-drawer"
                id="mobileDrawer"
                aria-label="Mobile navigation"
                aria-hidden="true"
            >
                {/* Keep your existing drawer content here */}
            </aside>


        </>
    )
}