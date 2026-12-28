(() => {
  "use strict";

  const pageTitle = document.body.dataset.pageTitle || "LocalNest";
  const currentPage = document.body.dataset.page || "home";
  const appHeader = document.querySelector("[data-app-header]");
  const appFooter = document.querySelector("[data-app-footer]");

  const pageLinks = {
    home: "../index.html",
    services: "services.html",
    bookings: "my-bookings.html",
    profile: "profile.html"
  };

  const headerMarkup = `
    <header class="desktop-header">
      <div class="container header-inner">
        <a class="brand" href="${pageLinks.home}">
          <span class="brand-mark"><i data-lucide="home"></i></span>
          <span>Local<span>Nest</span></span>
        </a>
        <button class="location-pill" type="button" data-location-trigger>
          <i data-lucide="map-pin"></i>
          <span><small>Your location</small><strong id="desktopLocation">Mumbai, Maharashtra</strong></span>
          <i data-lucide="chevron-down"></i>
        </button>
        <form class="header-search" data-page-search>
          <i data-lucide="search"></i>
          <input type="search" aria-label="Search services" placeholder="Search for a service">
          <button type="submit">Search</button>
        </form>
        <nav class="desktop-nav" aria-label="Primary navigation">
          <a href="${pageLinks.services}">Services</a>
          <a href="booking.html">Book now</a>
          <a href="${pageLinks.bookings}">My bookings</a>
          <a href="${pageLinks.profile}">Profile</a>
        </nav>
      </div>
    </header>
    <header class="mobile-header">
      <button class="mobile-menu-button" type="button" id="menuButton" aria-label="Open navigation" aria-controls="mobileDrawer" aria-expanded="false"><i data-lucide="menu"></i></button>
      <span class="mobile-page-title">${pageTitle}</span>
      <button class="mobile-location" type="button" data-location-trigger aria-label="Change location"><i data-lucide="map-pin"></i><span id="mobileLocation">Mumbai</span><i data-lucide="chevron-down"></i></button>
    </header>
    <div class="drawer-overlay" id="drawerOverlay" aria-hidden="true"></div>
    <aside class="mobile-drawer" id="mobileDrawer" aria-label="Mobile navigation" aria-hidden="true">
      <div class="drawer-top">
        <a class="brand" href="${pageLinks.home}"><span class="brand-mark"><i data-lucide="home"></i></span><span>Local<span>Nest</span></span></a>
        <button type="button" id="drawerClose" aria-label="Close navigation"><i data-lucide="x"></i></button>
      </div>
      <div class="drawer-profile"><span><i data-lucide="user-round"></i></span><div><strong>Hello, welcome!</strong><small>Login for a better experience</small></div></div>
      <nav class="drawer-nav">
        <a href="${pageLinks.home}" data-drawer-link><i data-lucide="home"></i>Home</a>
        <a href="${pageLinks.services}" data-drawer-link><i data-lucide="layout-grid"></i>All services</a>
        <a href="${pageLinks.bookings}" data-drawer-link><i data-lucide="calendar-days"></i>My bookings</a>
        <a href="${pageLinks.profile}" data-drawer-link><i data-lucide="user-round"></i>My profile</a>
        <a href="auth.html" data-drawer-link><i data-lucide="log-in"></i>Login / Register</a>
      </nav>
      <div class="drawer-help"><i data-lucide="headphones"></i><div><small>Need help?</small><strong>+91 98765 43210</strong></div></div>
    </aside>
    <nav class="mobile-bottom-nav" aria-label="Mobile navigation">
      <a href="${pageLinks.home}" class="${currentPage === "home" ? "active" : ""}"><i data-lucide="home"></i><span>Home</span></a>
      <a href="${pageLinks.services}" class="${currentPage === "services" ? "active" : ""}"><i data-lucide="layout-grid"></i><span>Services</span></a>
      <a href="${pageLinks.bookings}" class="${currentPage === "bookings" ? "active" : ""}"><i data-lucide="calendar-days"></i><span>Bookings</span></a>
      <a href="${pageLinks.profile}" class="${currentPage === "profile" ? "active" : ""}"><i data-lucide="user-round"></i><span>Profile</span></a>
    </nav>
  `;

  const footerMarkup = `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand"><a class="brand" href="${pageLinks.home}"><span class="brand-mark"><i data-lucide="home"></i></span><span>Local<span>Nest</span></span></a><p>Trusted local professionals for all your home service needs.</p></div>
        <div><h3>Explore</h3><a href="${pageLinks.services}">All services</a><a href="booking.html">Book a service</a><a href="${pageLinks.bookings}">My bookings</a></div>
        <div><h3>Account</h3><a href="auth.html">Login / Register</a><a href="${pageLinks.profile}">My profile</a><a href="quotation.html">Quotation</a></div>
        <div><h3>Support</h3><a href="tel:+919876543210">+91 98765 43210</a><a href="mailto:hello@localnest.in">hello@localnest.in</a><span>8 AM – 10 PM, 7 days</span></div>
      </div>
      <div class="container footer-bottom"><span>© 2026 LocalNest. All rights reserved.</span><div><a href="#">Privacy</a><a href="#">Terms</a></div></div>
    </footer>
  `;

  const locationMarkup = `
    <div class="modal fade" id="locationModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content location-modal">
          <div class="modal-header"><div><span class="modal-kicker">Your location</span><h2 class="modal-title">Where do you need service?</h2></div><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
          <div class="modal-body">
            <div class="current-location"><i data-lucide="navigation"></i><div><strong>Use current location</strong><span>Allow location access for accurate availability</span></div><i data-lucide="chevron-right"></i></div>
            <label class="location-search"><i data-lucide="search"></i><input type="search" placeholder="Search city or area" id="locationSearch"></label>
            <p>Popular cities</p>
            <div class="location-list">
              <button type="button" data-location="Mumbai, Maharashtra">Mumbai <span>Maharashtra</span></button>
              <button type="button" data-location="Delhi, NCR">Delhi <span>NCR</span></button>
              <button type="button" data-location="Bengaluru, Karnataka">Bengaluru <span>Karnataka</span></button>
              <button type="button" data-location="Pune, Maharashtra">Pune <span>Maharashtra</span></button>
              <button type="button" data-location="Hyderabad, Telangana">Hyderabad <span>Telangana</span></button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="toast-container position-fixed bottom-0 end-0 p-3">
      <div id="appToast" class="toast" role="status" aria-live="polite" aria-atomic="true"><div class="toast-body"><span class="toast-icon"><i data-lucide="check"></i></span><div><strong id="toastTitle">Done</strong><span id="toastMessage">Action completed successfully.</span></div><button type="button" data-bs-dismiss="toast" aria-label="Close"><i data-lucide="x"></i></button></div></div>
    </div>
  `;

  appHeader?.insertAdjacentHTML("afterend", headerMarkup);
  appFooter?.insertAdjacentHTML("afterend", footerMarkup);
  document.body.insertAdjacentHTML("beforeend", locationMarkup);

  const refreshIcons = () => window.lucide?.createIcons();
  const showToast = (message, title = "Done") => {
    const toastElement = document.getElementById("appToast");
    if (!toastElement || !window.bootstrap) return;
    document.getElementById("toastTitle").textContent = title;
    document.getElementById("toastMessage").textContent = message;
    bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 3000 }).show();
  };

  const menuButton = document.getElementById("menuButton");
  const drawer = document.getElementById("mobileDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const closeDrawer = () => {
    drawer?.classList.remove("open");
    drawerOverlay?.classList.remove("open");
    drawer?.setAttribute("aria-hidden", "true");
    drawerOverlay?.setAttribute("aria-hidden", "true");
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
  };

  menuButton?.addEventListener("click", () => {
    drawer?.classList.add("open");
    drawerOverlay?.classList.add("open");
    drawer?.setAttribute("aria-hidden", "false");
    drawerOverlay?.setAttribute("aria-hidden", "false");
    menuButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
  });
  document.getElementById("drawerClose")?.addEventListener("click", closeDrawer);
  drawerOverlay?.addEventListener("click", closeDrawer);
  document.querySelectorAll("[data-drawer-link]").forEach((link) => link.addEventListener("click", closeDrawer));

  document.querySelectorAll("[data-location-trigger]").forEach((button) => {
    button.addEventListener("click", () => bootstrap.Modal.getOrCreateInstance(document.getElementById("locationModal")).show());
  });
  document.querySelectorAll("[data-location]").forEach((button) => {
    button.addEventListener("click", () => {
      const location = button.dataset.location;
      document.getElementById("desktopLocation").textContent = location;
      document.getElementById("mobileLocation").textContent = location.split(",")[0];
      bootstrap.Modal.getInstance(document.getElementById("locationModal"))?.hide();
      showToast(`Services will now show for ${location}.`, "Location updated");
    });
  });
  document.querySelector(".current-location")?.addEventListener("click", () => {
    bootstrap.Modal.getInstance(document.getElementById("locationModal"))?.hide();
    showToast("Current location selected.", "Location updated");
  });
  document.getElementById("locationSearch")?.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll("[data-location]").forEach((button) => {
      button.hidden = !button.textContent.toLowerCase().includes(query);
    });
  });

  document.querySelectorAll("[data-page-search]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = form.querySelector("input").value.trim();
      window.location.href = `services.html${query ? `?search=${encodeURIComponent(query)}` : ""}`;
    });
  });

  document.querySelectorAll("[data-service-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.serviceFilter;
      document.querySelectorAll("[data-service-filter]").forEach((item) => item.classList.toggle("active", item === button));
      document.querySelectorAll("[data-service-card]").forEach((card) => {
        card.classList.toggle("hidden", category !== "all" && card.dataset.category !== category);
      });
      document.querySelector(".empty-state")?.classList.toggle("show", category !== "all" && !document.querySelector(`[data-service-card][data-category="${category}"]:not(.hidden)`));
    });
  });

  document.getElementById("serviceSearch")?.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll("[data-service-card]").forEach((card) => {
      const visible = card.textContent.toLowerCase().includes(query);
      card.classList.toggle("hidden", !visible);
      if (visible) count += 1;
    });
    document.querySelector(".empty-state")?.classList.toggle("show", count === 0);
  });

  const initialSearch = new URLSearchParams(window.location.search).get("search");
  const serviceSearch = document.getElementById("serviceSearch");
  if (initialSearch && serviceSearch) {
    serviceSearch.value = initialSearch;
    serviceSearch.dispatchEvent(new Event("input", { bubbles: true }));
  }

  document.querySelectorAll("[data-auth-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-auth-tab]").forEach((item) => item.classList.toggle("active", item === button));
      document.querySelectorAll("[data-auth-form]").forEach((form) => form.classList.toggle("active", form.dataset.authForm === button.dataset.authTab));
    });
  });

  document.querySelectorAll("[data-booking-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      const tab = button.dataset.bookingTab;
      document.querySelectorAll("[data-booking-tab]").forEach((item) => item.classList.toggle("active", item === button));
      document.querySelectorAll("[data-booking-card]").forEach((card) => card.classList.toggle("hidden", tab !== "all" && card.dataset.bookingStatus !== tab));
    });
  });

  document.querySelectorAll("[data-payment-method]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-payment-method]").forEach((item) => item.classList.toggle("active", item === button));
      showToast(`${button.dataset.paymentMethod} selected.`, "Payment method");
    });
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "approve") {
        showToast("Quotation approved. Payment can now continue.", "Quotation approved");
        window.setTimeout(() => {
          window.location.href = "payment.html";
        }, 650);
      }
      if (action === "reject") showToast("Quotation rejected. The provider will be notified.", "Quotation rejected");
      if (action === "pay") showToast("Payment request is ready for secure checkout.", "Ready to pay");
      if (action === "save") showToast("Your changes have been saved.", "Profile updated");
      if (action === "logout") showToast("You have been signed out.", "Signed out");
    });
  });

  document.querySelectorAll("[data-form-submit]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showToast("Your request has been submitted successfully.", "Request received");
    });

    document.querySelectorAll("[data-profile-target]").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-profile-target]").forEach((item) => item.classList.toggle("active", item === button));
        document.getElementById(button.dataset.profileTarget)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  });

  refreshIcons();
})();
