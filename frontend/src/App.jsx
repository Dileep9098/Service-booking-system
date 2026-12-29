import React from 'react'

export default function App() {
    return (
        <>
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
                <main id="top">
                    <section className="hero-section">
                        <div className="container hero-grid">
                            <div className="hero-copy">
                                <span className="eyebrow">
                                    <i data-lucide="shield-check" /> Trusted by 50,000+ happy homes
                                </span>
                                <div className="mobile-hero-heading">
                                    <span>
                                        <i data-lucide="sparkles" /> Welcome to LocalNest
                                    </span>
                                    <h1>
                                        All your services
                                        <br />
                                        in one place.
                                    </h1>
                                    <p>Trusted professionals, just a tap away.</p>
                                </div>
                                <h1>
                                    Reliable home services,
                                    <br />
                                    <span>right at your doorstep.</span>
                                </h1>
                                <p>
                                    Book verified professionals for cleaning, repairs, beauty and more —
                                    with transparent pricing and on-time service.
                                </p>
                                <form className="hero-search" data-search-form="">
                                    <div className="search-field">
                                        <i data-lucide="search" />
                                        <input
                                            type="search"
                                            aria-label="What service do you need?"
                                            placeholder="What service do you need?"
                                            data-search-input=""
                                        />
                                    </div>
                                    <button type="submit">
                                        Find services <i data-lucide="arrow-right" />
                                    </button>
                                </form>
                                <div className="popular-searches">
                                    <span>Popular:</span>
                                    <button type="button" data-search-term="AC repair">
                                        AC repair
                                    </button>
                                    <button type="button" data-search-term="Home cleaning">
                                        Home cleaning
                                    </button>
                                    <button type="button" data-search-term="Salon">
                                        Salon
                                    </button>
                                </div>
                                <div className="hero-trust">
                                    <div className="avatar-stack">
                                        <img
                                            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                                            alt=""
                                        />
                                        <img
                                            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80"
                                            alt=""
                                        />
                                        <img
                                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
                                            alt=""
                                        />
                                    </div>
                                    <div>
                                        <strong>
                                            4.8 <i data-lucide="star" />
                                        </strong>
                                        <span>from 12k+ reviews</span>
                                    </div>
                                </div>
                            </div>
                            <div className="hero-visual" aria-label="Professional home services">
                                <div className="hero-image-main">
                                    <img
                                        src="https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=900"
                                        alt="Professional cleaner at work"
                                    />
                                </div>
                                <div className="hero-image-small hero-image-top">
                                    <img
                                        src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=550&q=88"
                                        alt="Certified technician"
                                    />
                                </div>
                                <div className="hero-image-small hero-image-bottom">
                                    <img
                                        src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=550&q=88"
                                        alt="Salon professional"
                                    />
                                </div>
                                <div className="hero-badge hero-badge-top">
                                    <i data-lucide="badge-check" />
                                    <span>
                                        <strong>100% verified</strong>
                                        <small>Background checked</small>
                                    </span>
                                </div>
                                <div className="hero-badge hero-badge-bottom">
                                    <i data-lucide="clock-3" />
                                    <span>
                                        <strong>On-time service</strong>
                                        <small>We value your time</small>
                                    </span>
                                </div>
                                <span className="hero-dots" />
                                <div className="mobile-hero-promo">
                                    <span>
                                        <i data-lucide="badge-check" /> Top-rated help
                                    </span>
                                    <strong>Trusted experts at your door</strong>
                                    <small>Verified professionals • Transparent pricing</small>
                                </div>
                            </div>
                        </div>
                    </section>
                    <section className="section categories-section" id="categories">
                        <div className="container">
                            <div className="section-heading">
                                <div>
                                    <span className="section-kicker">Explore services</span>
                                    <h2>What do you need today?</h2>
                                </div>
                                <a href="#popular">
                                    View all services <i data-lucide="arrow-right" />
                                </a>
                            </div>
                            <div className="mobile-section-heading">
                                <h2>Category</h2>
                                <a href="#popular">
                                    See all <i data-lucide="arrow-right" />
                                </a>
                            </div>
                            <div className="category-scroll" aria-label="Service categories">
                                <button
                                    className="category-card active"
                                    type="button"
                                    data-category-filter="all"
                                >
                                    <span className="category-image">
                                        <img
                                            src="https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=400"
                                            alt=""
                                        />
                                    </span>
                                    <strong>All services</strong>
                                    <small>View everything</small>
                                </button>
                                <button
                                    className="category-card"
                                    type="button"
                                    data-category-filter="cleaning"
                                >
                                    <span className="category-image">
                                        <img
                                            src="https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=400"
                                            alt=""
                                        />
                                    </span>
                                    <strong>Cleaning</strong>
                                    <small>Deep &amp; regular</small>
                                </button>
                                <button
                                    className="category-card"
                                    type="button"
                                    data-category-filter="repair"
                                >
                                    <span className="category-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=400&q=85"
                                            alt=""
                                        />
                                    </span>
                                    <strong>Repairs</strong>
                                    <small>AC, plumbing &amp; more</small>
                                </button>
                                <button
                                    className="category-card"
                                    type="button"
                                    data-category-filter="beauty"
                                >
                                    <span className="category-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=400&q=85"
                                            alt=""
                                        />
                                    </span>
                                    <strong>Salon &amp; beauty</strong>
                                    <small>At-home care</small>
                                </button>
                                <button
                                    className="category-card"
                                    type="button"
                                    data-category-filter="painting"
                                >
                                    <span className="category-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=400&q=85"
                                            alt=""
                                        />
                                    </span>
                                    <strong>Painting</strong>
                                    <small>Fresh look for home</small>
                                </button>
                                <button
                                    className="category-card"
                                    type="button"
                                    data-category-filter="pest"
                                >
                                    <span className="category-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=400&q=85"
                                            alt=""
                                        />
                                    </span>
                                    <strong>Pest control</strong>
                                    <small>Safe &amp; effective</small>
                                </button>
                            </div>
                        </div>
                    </section>
                    <section className="section service-section" id="popular">
                        <div className="container">
                            <div className="mobile-section-heading mobile-specialty-heading">
                                <h2>Specialty services</h2>
                                <a href="#popular">
                                    See all <i data-lucide="arrow-right" />
                                </a>
                            </div>
                            <div className="section-heading">
                                <div>
                                    <span className="section-kicker">Most booked</span>
                                    <h2>Popular services near you</h2>
                                </div>
                                <div className="filter-pills" aria-label="Filter services">
                                    <button type="button" className="active" data-category-filter="all">
                                        All
                                    </button>
                                    <button type="button" data-category-filter="cleaning">
                                        Cleaning
                                    </button>
                                    <button type="button" data-category-filter="repair">
                                        Repairs
                                    </button>
                                    <button type="button" data-category-filter="beauty">
                                        Beauty
                                    </button>
                                </div>
                            </div>
                            <div className="service-grid" id="serviceGrid">
                                <article
                                    className="service-card"
                                    data-category="cleaning"
                                    data-name="Full home deep cleaning"
                                >
                                    <div className="service-image">
                                        <img
                                            src="https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=700"
                                            alt="Full home deep cleaning"
                                        />
                                        <span className="service-badge">Bestseller</span>
                                        <button
                                            type="button"
                                            className="favorite-button"
                                            aria-label="Add Full home deep cleaning to favorites"
                                        >
                                            <i data-lucide="heart" />
                                        </button>
                                    </div>
                                    <div className="service-content">
                                        <div className="service-meta">
                                            <span>
                                                <i data-lucide="star" /> 4.9 (2.8k)
                                            </span>
                                            <span>45–90 min</span>
                                        </div>
                                        <h3>Full home deep cleaning</h3>
                                        <p>Complete cleaning for every room, kitchen and bathroom.</p>
                                        <div className="service-footer">
                                            <div>
                                                <small>Starts at</small>
                                                <strong>₹1,499</strong>
                                            </div>
                                            <button
                                                type="button"
                                                data-book-service="Full home deep cleaning"
                                            >
                                                Book now
                                            </button>
                                        </div>
                                    </div>
                                </article>
                                <article
                                    className="service-card"
                                    data-category="repair"
                                    data-name="AC repair and service"
                                >
                                    <div className="service-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=700&q=85"
                                            alt="AC repair and service"
                                        />
                                        <span className="service-badge green">Top rated</span>
                                        <button
                                            type="button"
                                            className="favorite-button"
                                            aria-label="Add AC repair to favorites"
                                        >
                                            <i data-lucide="heart" />
                                        </button>
                                    </div>
                                    <div className="service-content">
                                        <div className="service-meta">
                                            <span>
                                                <i data-lucide="star" /> 4.8 (1.9k)
                                            </span>
                                            <span>60 min</span>
                                        </div>
                                        <h3>AC repair &amp; service</h3>
                                        <p>Diagnosis, foam wash and performance check by experts.</p>
                                        <div className="service-footer">
                                            <div>
                                                <small>Starts at</small>
                                                <strong>₹499</strong>
                                            </div>
                                            <button type="button" data-book-service="AC repair and service">
                                                Book now
                                            </button>
                                        </div>
                                    </div>
                                </article>
                                <article
                                    className="service-card"
                                    data-category="beauty"
                                    data-name="Salon at home"
                                >
                                    <div className="service-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=700&q=85"
                                            alt="Salon at home"
                                        />
                                        <span className="service-badge purple">At home</span>
                                        <button
                                            type="button"
                                            className="favorite-button"
                                            aria-label="Add Salon at home to favorites"
                                        >
                                            <i data-lucide="heart" />
                                        </button>
                                    </div>
                                    <div className="service-content">
                                        <div className="service-meta">
                                            <span>
                                                <i data-lucide="star" /> 4.9 (3.1k)
                                            </span>
                                            <span>60–120 min</span>
                                        </div>
                                        <h3>Salon at home</h3>
                                        <p>Premium beauty and grooming services in your comfort.</p>
                                        <div className="service-footer">
                                            <div>
                                                <small>Starts at</small>
                                                <strong>₹699</strong>
                                            </div>
                                            <button type="button" data-book-service="Salon at home">
                                                Book now
                                            </button>
                                        </div>
                                    </div>
                                </article>
                                <article
                                    className="service-card"
                                    data-category="repair"
                                    data-name="Electrician services"
                                >
                                    <div className="service-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=700&q=85"
                                            alt="Electrician services"
                                        />
                                        <span className="service-badge">Quick booking</span>
                                        <button
                                            type="button"
                                            className="favorite-button"
                                            aria-label="Add Electrician services to favorites"
                                        >
                                            <i data-lucide="heart" />
                                        </button>
                                    </div>
                                    <div className="service-content">
                                        <div className="service-meta">
                                            <span>
                                                <i data-lucide="star" /> 4.8 (1.4k)
                                            </span>
                                            <span>30–60 min</span>
                                        </div>
                                        <h3>Electrician services</h3>
                                        <p>Safe repairs, installations and electrical troubleshooting.</p>
                                        <div className="service-footer">
                                            <div>
                                                <small>Starts at</small>
                                                <strong>₹249</strong>
                                            </div>
                                            <button type="button" data-book-service="Electrician services">
                                                Book now
                                            </button>
                                        </div>
                                    </div>
                                </article>
                                <article
                                    className="service-card"
                                    data-category="painting"
                                    data-name="Interior painting"
                                >
                                    <div className="service-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=700&q=85"
                                            alt="Interior painting"
                                        />
                                        <span className="service-badge green">Free estimate</span>
                                        <button
                                            type="button"
                                            className="favorite-button"
                                            aria-label="Add Interior painting to favorites"
                                        >
                                            <i data-lucide="heart" />
                                        </button>
                                    </div>
                                    <div className="service-content">
                                        <div className="service-meta">
                                            <span>
                                                <i data-lucide="star" /> 4.7 (990)
                                            </span>
                                            <span>1–3 days</span>
                                        </div>
                                        <h3>Interior painting</h3>
                                        <p>Neat, dust-free painting with premium quality colours.</p>
                                        <div className="service-footer">
                                            <div>
                                                <small>Starts at</small>
                                                <strong>₹6,999</strong>
                                            </div>
                                            <button type="button" data-book-service="Interior painting">
                                                Book now
                                            </button>
                                        </div>
                                    </div>
                                </article>
                                <article
                                    className="service-card"
                                    data-category="pest"
                                    data-name="Pest control"
                                >
                                    <div className="service-image">
                                        <img
                                            src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=700&q=85"
                                            alt="Pest control"
                                        />
                                        <span className="service-badge purple">Safe treatment</span>
                                        <button
                                            type="button"
                                            className="favorite-button"
                                            aria-label="Add Pest control to favorites"
                                        >
                                            <i data-lucide="heart" />
                                        </button>
                                    </div>
                                    <div className="service-content">
                                        <div className="service-meta">
                                            <span>
                                                <i data-lucide="star" /> 4.8 (1.2k)
                                            </span>
                                            <span>90 min</span>
                                        </div>
                                        <h3>Pest control</h3>
                                        <p>Odourless, family-safe protection for your complete home.</p>
                                        <div className="service-footer">
                                            <div>
                                                <small>Starts at</small>
                                                <strong>₹799</strong>
                                            </div>
                                            <button type="button" data-book-service="Pest control">
                                                Book now
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            </div>
                            <div className="no-results" id="noResults">
                                <i data-lucide="search-x" />
                                <strong>No services found</strong>
                                <span>Try another search or category.</span>
                            </div>
                        </div>
                    </section>
                    <section className="container promo-section">
                        <div className="promo-card">
                            <div className="promo-copy">
                                <span>New customer offer</span>
                                <h2>Get 20% off your first service</h2>
                                <p>
                                    Use code <strong>WELCOME20</strong> on your first booking. Limited
                                    time only.
                                </p>
                                <button type="button" data-toast-message="Code WELCOME20 copied!">
                                    Claim offer <i data-lucide="arrow-right" />
                                </button>
                            </div>
                            <div className="promo-image">
                                <img
                                    src="https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=900"
                                    alt="Professional home cleaner"
                                />
                            </div>
                        </div>
                    </section>
                    <section className="section how-section" id="how-it-works">
                        <div className="container">
                            <div className="center-heading">
                                <span className="section-kicker">Simple &amp; seamless</span>
                                <h2>How LocalNest works</h2>
                                <p>Three easy steps from search to spotless service.</p>
                            </div>
                            <div className="steps-grid">
                                <article>
                                    <span>
                                        <i data-lucide="search" />
                                    </span>
                                    <small>Step 01</small>
                                    <h3>Choose a service</h3>
                                    <p>Browse trusted services and pick what your home needs.</p>
                                </article>
                                <article>
                                    <span>
                                        <i data-lucide="calendar-check" />
                                    </span>
                                    <small>Step 02</small>
                                    <h3>Book a time slot</h3>
                                    <p>Select a convenient date and time that works for you.</p>
                                </article>
                                <article>
                                    <span>
                                        <i data-lucide="sparkles" />
                                    </span>
                                    <small>Step 03</small>
                                    <h3>Relax, we’re on it</h3>
                                    <p>A verified expert arrives and gets the job done.</p>
                                </article>
                            </div>
                        </div>
                    </section>
                    <section className="section why-section">
                        <div className="container why-grid">
                            <div className="why-visual">
                                <img
                                    src="https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=900"
                                    alt="Trusted professional cleaning a home"
                                />
                                <div className="experience-card">
                                    <strong>8+</strong>
                                    <span>
                                        Years of
                                        <br />
                                        trusted care
                                    </span>
                                </div>
                            </div>
                            <div className="why-copy">
                                <span className="section-kicker">Why choose us</span>
                                <h2>Home care you can trust, every single time.</h2>
                                <p>
                                    Every LocalNest professional is carefully selected, trained and
                                    monitored so you receive a dependable experience from booking to
                                    completion.
                                </p>
                                <div className="why-list">
                                    <article>
                                        <span>
                                            <i data-lucide="badge-check" />
                                        </span>
                                        <div>
                                            <h3>Verified professionals</h3>
                                            <p>Background checked, skill tested and customer rated.</p>
                                        </div>
                                    </article>
                                    <article>
                                        <span>
                                            <i data-lucide="receipt-text" />
                                        </span>
                                        <div>
                                            <h3>Transparent pricing</h3>
                                            <p>Clear rates before booking. No surprise charges.</p>
                                        </div>
                                    </article>
                                    <article>
                                        <span>
                                            <i data-lucide="shield-check" />
                                        </span>
                                        <div>
                                            <h3>LocalNest guarantee</h3>
                                            <p>We make every service right, or we make it right.</p>
                                        </div>
                                    </article>
                                </div>
                            </div>
                        </div>
                    </section>
                    <section className="section testimonial-section" id="testimonials">
                        <div className="container">
                            <div className="section-heading">
                                <div>
                                    <span className="section-kicker">Real stories</span>
                                    <h2>Loved by homes across the city</h2>
                                </div>
                                <div className="rating-summary">
                                    <strong>4.8</strong>
                                    <span>
                                        <i data-lucide="star" />
                                        <i data-lucide="star" />
                                        <i data-lucide="star" />
                                        <i data-lucide="star" />
                                        <i data-lucide="star" />
                                        <small>12,000+ verified reviews</small>
                                    </span>
                                </div>
                            </div>
                            <div className="testimonial-grid">
                                <article>
                                    <div className="quote-icon">
                                        <i data-lucide="quote" />
                                    </div>
                                    <p>
                                        “The cleaner arrived exactly on time and did an amazing job. The
                                        booking experience was simple, and the pricing was completely
                                        transparent.”
                                    </p>
                                    <div className="reviewer">
                                        <img
                                            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=85"
                                            alt=""
                                        />
                                        <div>
                                            <strong>Priya Sharma</strong>
                                            <span>Full home cleaning · Mumbai</span>
                                        </div>
                                    </div>
                                </article>
                                <article>
                                    <div className="quote-icon">
                                        <i data-lucide="quote" />
                                    </div>
                                    <p>
                                        “My AC was fixed in one visit. The technician was polite,
                                        explained the issue clearly and kept my home tidy throughout the
                                        work.”
                                    </p>
                                    <div className="reviewer">
                                        <img
                                            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=85"
                                            alt=""
                                        />
                                        <div>
                                            <strong>Rahul Mehta</strong>
                                            <span>AC service · Pune</span>
                                        </div>
                                    </div>
                                </article>
                                <article>
                                    <div className="quote-icon">
                                        <i data-lucide="quote" />
                                    </div>
                                    <p>
                                        “I booked a salon service for my mother and was impressed by the
                                        professionalism. It was comfortable, safe and convenient.”
                                    </p>
                                    <div className="reviewer">
                                        <img
                                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=85"
                                            alt=""
                                        />
                                        <div>
                                            <strong>Ananya Rao</strong>
                                            <span>Salon at home · Bengaluru</span>
                                        </div>
                                    </div>
                                </article>
                            </div>
                        </div>
                    </section>
                    <section className="section faq-section" id="faq">
                        <div className="container faq-grid">
                            <div>
                                <span className="section-kicker">Questions?</span>
                                <h2>Frequently asked questions</h2>
                                <p>Everything you need to know before booking your service.</p>
                                <a href="tel:+919876543210">
                                    <i data-lucide="phone" /> Talk to support
                                </a>
                            </div>
                            <div className="accordion" id="faqAccordion">
                                <div className="accordion-item">
                                    <h3>
                                        <button
                                            className="accordion-button"
                                            type="button"
                                            data-bs-toggle="collapse"
                                            data-bs-target="#faqOne"
                                        >
                                            How do I book a service?
                                            <i data-lucide="chevron-down" />
                                        </button>
                                    </h3>
                                    <div
                                        id="faqOne"
                                        className="accordion-collapse collapse show"
                                        data-bs-parent="#faqAccordion"
                                    >
                                        <div className="accordion-body">
                                            Choose a service, select your preferred date and time, add your
                                            address and confirm the booking. You’ll receive a confirmation
                                            instantly.
                                        </div>
                                    </div>
                                </div>
                                <div className="accordion-item">
                                    <h3>
                                        <button
                                            className="accordion-button collapsed"
                                            type="button"
                                            data-bs-toggle="collapse"
                                            data-bs-target="#faqTwo"
                                        >
                                            Are your professionals verified?
                                            <i data-lucide="chevron-down" />
                                        </button>
                                    </h3>
                                    <div
                                        id="faqTwo"
                                        className="accordion-collapse collapse"
                                        data-bs-parent="#faqAccordion"
                                    >
                                        <div className="accordion-body">
                                            Yes. Every professional completes identity, address and
                                            background checks, plus skill and customer service evaluations.
                                        </div>
                                    </div>
                                </div>
                                <div className="accordion-item">
                                    <h3>
                                        <button
                                            className="accordion-button collapsed"
                                            type="button"
                                            data-bs-toggle="collapse"
                                            data-bs-target="#faqThree"
                                        >
                                            What if I need to reschedule?
                                            <i data-lucide="chevron-down" />
                                        </button>
                                    </h3>
                                    <div
                                        id="faqThree"
                                        className="accordion-collapse collapse"
                                        data-bs-parent="#faqAccordion"
                                    >
                                        <div className="accordion-body">
                                            You can reschedule from your bookings page up to two hours
                                            before the appointment without any extra fee.
                                        </div>
                                    </div>
                                </div>
                                <div className="accordion-item">
                                    <h3>
                                        <button
                                            className="accordion-button collapsed"
                                            type="button"
                                            data-bs-toggle="collapse"
                                            data-bs-target="#faqFour"
                                        >
                                            Is there a service guarantee?
                                            <i data-lucide="chevron-down" />
                                        </button>
                                    </h3>
                                    <div
                                        id="faqFour"
                                        className="accordion-collapse collapse"
                                        data-bs-parent="#faqAccordion"
                                    >
                                        <div className="accordion-body">
                                            Our LocalNest guarantee covers service quality. If something is
                                            not right, contact support and we will help resolve it promptly.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
                <footer className="site-footer">
                    <div className="container footer-grid">
                        <div className="footer-brand">
                            <a className="brand" href="#">
                                <span className="brand-mark">
                                    <i data-lucide="home" />
                                </span>
                                <span>
                                    Local<span>Nest</span>
                                </span>
                            </a>
                            <p>Trusted local professionals for all your home service needs.</p>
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
                            <h3>Company</h3>
                            <a href="#">About us</a>
                            <a href="#">Careers</a>
                            <a href="#">Partner with us</a>
                            <a href="#">Blog</a>
                        </div>
                        <div>
                            <h3>For customers</h3>
                            <a href="#categories">Book a service</a>
                            <a href="#how-it-works">How it works</a>
                            <a href="#faq">Help centre</a>
                            <a href="#">My bookings</a>
                        </div>
                        <div>
                            <h3>Popular services</h3>
                            <a href="#">Home cleaning</a>
                            <a href="#">AC repair</a>
                            <a href="#">Salon at home</a>
                            <a href="#">Electrician</a>
                        </div>
                        <div className="footer-contact">
                            <h3>Contact us</h3>
                            <a href="tel:+919876543210">
                                <i data-lucide="phone" /> +91 98765 43210
                            </a>
                            <a href="mailto:hello@localnest.in">
                                <i data-lucide="mail" /> hello@localnest.in
                            </a>
                            <span>
                                <i data-lucide="clock-3" /> 7 days, 8 AM – 10 PM
                            </span>
                        </div>
                    </div>
                    <div className="container footer-bottom">
                        <span>© 2026 LocalNest. All rights reserved.</span>
                        <div>
                            <a href="#">Privacy</a>
                            <a href="#">Terms</a>
                        </div>
                    </div>
                </footer>
                <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
                    <a href="#top" className="active">
                        <i data-lucide="home" />
                        <span>Home</span>
                    </a>
                    <a href="pages/services.html">
                        <i data-lucide="layout-grid" />
                        <span>Services</span>
                    </a>
                    <a href="pages/my-bookings.html">
                        <i data-lucide="calendar-days" />
                        <span>Bookings</span>
                    </a>
                    <a href="pages/profile.html">
                        <i data-lucide="user-round" />
                        <span>Profile</span>
                    </a>
                </nav>
                <div
                    className="modal fade"
                    id="locationModal"
                    tabIndex={-1}
                    aria-labelledby="locationModalLabel"
                    aria-hidden="true"
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content location-modal">
                            <div className="modal-header">
                                <div>
                                    <span className="modal-kicker">Your location</span>
                                    <h2 className="modal-title" id="locationModalLabel">
                                        Where do you need service?
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close"
                                    data-bs-dismiss="modal"
                                    aria-label="Close"
                                />
                            </div>
                            <div className="modal-body">
                                <div className="current-location">
                                    <i data-lucide="navigation" />
                                    <div>
                                        <strong>Use current location</strong>
                                        <span>Allow location access for accurate availability</span>
                                    </div>
                                    <i data-lucide="chevron-right" />
                                </div>
                                <label className="location-search">
                                    <i data-lucide="search" />
                                    <input
                                        type="search"
                                        placeholder="Search city or area"
                                        id="locationSearch"
                                    />
                                </label>
                                <p>Popular cities</p>
                                <div className="location-list">
                                    <button type="button" data-location="Mumbai, Maharashtra">
                                        Mumbai <span>Maharashtra</span>
                                    </button>
                                    <button type="button" data-location="Delhi, NCR">
                                        Delhi <span>NCR</span>
                                    </button>
                                    <button type="button" data-location="Bengaluru, Karnataka">
                                        Bengaluru <span>Karnataka</span>
                                    </button>
                                    <button type="button" data-location="Pune, Maharashtra">
                                        Pune <span>Maharashtra</span>
                                    </button>
                                    <button type="button" data-location="Hyderabad, Telangana">
                                        Hyderabad <span>Telangana</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="toast-container position-fixed bottom-0 end-0 p-3">
                    <div
                        id="appToast"
                        className="toast"
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                    >
                        <div className="toast-body">
                            <span className="toast-icon">
                                <i data-lucide="check" />
                            </span>
                            <div>
                                <strong id="toastTitle">Done</strong>
                                <span id="toastMessage">Action completed successfully.</span>
                            </div>
                            <button type="button" data-bs-dismiss="toast" aria-label="Close">
                                <i data-lucide="x" />
                            </button>
                        </div>
                    </div>
                </div>
            </>


        </>
    )
}
