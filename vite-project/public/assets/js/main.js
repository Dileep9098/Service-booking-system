const initAppInteractions = () => {
  "use strict";

  const menuButton = document.getElementById("menuButton");
  const drawer = document.getElementById("mobileDrawer");
  const drawerClose = document.getElementById("drawerClose");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const drawerLinks = document.querySelectorAll("[data-drawer-link]");
  const toastElement = document.getElementById("appToast");
  const toastTitle = document.getElementById("toastTitle");
  const toastMessage = document.getElementById("toastMessage");
  const locationModalElement = document.getElementById("locationModal");
  const locationModal = locationModalElement ? bootstrap.Modal.getOrCreateInstance(locationModalElement) : null;
  const serviceCards = [...document.querySelectorAll(".service-card")];
  const filterButtons = [...document.querySelectorAll("[data-category-filter]")];
  const noResults = document.getElementById("noResults");

  const refreshIcons = () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  };

  const showToast = (message, title = "Done") => {
    if (!toastElement || !window.bootstrap) return;
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 3000 }).show();
  };

  const openDrawer = () => {
    if (!drawer || !drawerOverlay) return;
    drawer.classList.add("open");
    drawerOverlay.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    drawerOverlay.setAttribute("aria-hidden", "false");
    menuButton?.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
  };

  const closeDrawer = () => {
    if (!drawer || !drawerOverlay) return;
    drawer.classList.remove("open");
    drawerOverlay.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawerOverlay.setAttribute("aria-hidden", "true");
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
  };

  menuButton?.addEventListener("click", openDrawer);
  drawerClose?.addEventListener("click", closeDrawer);
  drawerOverlay?.addEventListener("click", closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener("click", closeDrawer));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer?.classList.contains("open")) {
      closeDrawer();
    }
  });

  document.querySelectorAll("[data-location-trigger]").forEach((button) => {
    button.addEventListener("click", () => locationModal?.show());
  });

  document.querySelectorAll("[data-location]").forEach((button) => {
    button.addEventListener("click", () => {
      const location = button.dataset.location;
      const desktopLocation = document.getElementById("desktopLocation");
      const mobileLocation = document.getElementById("mobileLocation");
      if (desktopLocation) desktopLocation.textContent = location;
      if (mobileLocation) mobileLocation.textContent = location.split(",")[0];
      locationModal?.hide();
      showToast(`Services will now show for ${location}.`, "Location updated");
    });
  });

  document.querySelector(".current-location")?.addEventListener("click", () => {
    locationModal?.hide();
    showToast("Current location selected.", "Location updated");
  });

  const locationSearch = document.getElementById("locationSearch");
  locationSearch?.addEventListener("input", () => {
    const query = locationSearch.value.trim().toLowerCase();
    document.querySelectorAll("[data-location]").forEach((button) => {
      button.hidden = !button.textContent.toLowerCase().includes(query);
    });
  });

  const applyCategoryFilter = (category) => {
    let visibleCount = 0;
    serviceCards.forEach((card) => {
      const visible = category === "all" || card.dataset.category === category;
      card.classList.toggle("hidden", !visible);
      if (visible) visibleCount += 1;
    });

    filterButtons.forEach((button) => {
      const isActive = button.dataset.categoryFilter === category;
      button.classList.toggle("active", isActive);
    });

    noResults?.classList.toggle("show", visibleCount === 0);
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyCategoryFilter(button.dataset.categoryFilter);
      if (button.closest(".category-scroll")) {
        document.getElementById("popular")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const searchServices = (query) => {
    const normalized = query.trim().toLowerCase();
    let visibleCount = 0;

    serviceCards.forEach((card) => {
      const searchable = `${card.dataset.name} ${card.dataset.category} ${card.textContent}`.toLowerCase();
      const visible = !normalized || searchable.includes(normalized);
      card.classList.toggle("hidden", !visible);
      if (visible) visibleCount += 1;
    });

    filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.categoryFilter === "all"));
    noResults?.classList.toggle("show", visibleCount === 0);
    document.getElementById("popular")?.scrollIntoView({ behavior: "smooth", block: "start" });

    if (normalized) {
      showToast(visibleCount ? `${visibleCount} service${visibleCount === 1 ? "" : "s"} found.` : "Try another service name.", visibleCount ? "Search complete" : "No results");
    }
  };

  document.querySelectorAll("[data-search-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("[data-search-input]");
      searchServices(input?.value || "");
    });
  });

  document.querySelectorAll("[data-search-term]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.querySelector(".hero-search [data-search-input]");
      if (input) input.value = button.dataset.searchTerm;
      searchServices(button.dataset.searchTerm);
    });
  });

  document.querySelectorAll("[data-book-service]").forEach((button) => {
    button.addEventListener("click", () => {
      window.location.href = `pages/service-details.html?service=${encodeURIComponent(button.dataset.bookService)}`;
    });
  });

  document.querySelectorAll(".favorite-button").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.toggle("active");
      const active = button.classList.contains("active");
      showToast(active ? "Saved to your favorites." : "Removed from favorites.", active ? "Favorite added" : "Favorite removed");
    });
  });

  document.querySelectorAll("[data-toast-message]").forEach((button) => {
    button.addEventListener("click", () => showToast(button.dataset.toastMessage));
  });

  document.querySelectorAll(".mobile-bottom-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".mobile-bottom-nav a").forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
    });
  });

  refreshIcons();
};

const startAppInteractions = () => {
  window.setTimeout(initAppInteractions, 0);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startAppInteractions, { once: true });
} else {
  startAppInteractions();
}
