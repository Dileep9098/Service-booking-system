import React from 'react'

export default function TopNav() {
  return (
    <>
    <header className="desktop-header">
                    <div className="container header-inner">
                        <a className="brand" href="#" aria-label="LocalNest home">
                            <span className="brand-mark">
                                <i data-lucide="home" />
                            </span>
                            <span>
                                Local<span>Nest</span>
                            </span>
                        </a>
                        <button className="location-pill" type="button" data-location-trigger="">
                            <i data-lucide="map-pin" />
                            <span>
                                <small>Your location</small>
                                <strong id="desktopLocation">Mumbai, Maharashtra</strong>
                            </span>
                            <i data-lucide="chevron-down" />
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
                            <a
                                className="profile-button"
                                href="pages/profile.html"
                                aria-label="Open profile"
                            >
                                <i data-lucide="user-round" />
                            </a>
                        </nav>
                    </div>
                </header>
                <header className="mobile-header">
                    <button
                        className="mobile-menu-button"
                        type="button"
                        id="menuButton"
                        aria-label="Open navigation"
                        aria-controls="mobileDrawer"
                        aria-expanded="false"
                    >
                        <i data-lucide="menu" />
                    </button>
                    <a className="brand mobile-brand" href="#" aria-label="LocalNest home">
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
                        data-location-trigger=""
                        aria-label="Change location"
                    >
                        <i data-lucide="map-pin" />
                        <span id="mobileLocation">Mumbai</span>
                        <i data-lucide="chevron-down" />
                    </button>
                </header>

                            <div className="drawer-overlay" id="drawerOverlay" aria-hidden="true" />
<aside
                className="mobile-drawer"
                id="mobileDrawer"
                aria-label="Mobile navigation"
                aria-hidden="true"
            >
                <div className="drawer-top">
                    <a className="brand" href="#">
                        <span className="brand-mark">
                            <i data-lucide="home" />
                        </span>
                        <span>
                            Local<span>Nest</span>
                        </span>
                    </a>
                    <button type="button" id="drawerClose" aria-label="Close navigation">
                        <i data-lucide="x" />
                    </button>
                </div>
                <div className="drawer-profile">
                    <span>
                        <i data-lucide="user-round" />
                    </span>
                    <div>
                        <strong>Hello, welcome!</strong>
                        <small>Login for a better experience</small>
                    </div>
                </div>
                <nav className="drawer-nav">
                    <a href="#top" data-drawer-link="">
                        <i data-lucide="home" />
                        Home
                    </a>
                    <a href="pages/services.html" data-drawer-link="">
                        <i data-lucide="layout-grid" />
                        All services
                    </a>
                    <a href="#popular" data-drawer-link="">
                        <i data-lucide="sparkles" />
                        Popular near you
                    </a>
                    <a href="#how-it-works" data-drawer-link="">
                        <i data-lucide="circle-play" />
                        How it works
                    </a>
                    <a href="#testimonials" data-drawer-link="">
                        <i data-lucide="message-circle-heart" />
                        Customer reviews
                    </a>
                    <a href="#faq" data-drawer-link="">
                        <i data-lucide="circle-help" />
                        FAQs
                    </a>
                </nav>
                <div className="drawer-help">
                    <i data-lucide="headphones" />
                    <div>
                        <small>Need help?</small>
                        <strong>+91 98765 43210</strong>
                    </div>
                </div>
            </aside>
      
    </>
  )
}
