(() => {
  "use strict";

  const sidebar = document.getElementById("adminSidebar");
  const overlay = document.getElementById("adminOverlay");
  const menuButton = document.getElementById("adminMenuButton");
  const toast = document.getElementById("adminToast");
  const toastMessage = document.getElementById("adminToastMessage");

  const refreshIcons = () => window.lucide?.createIcons();

  const showToast = (message) => {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
  };

  const closeSidebar = () => {
    sidebar?.classList.remove("open");
    overlay?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("admin-sidebar-open");
  };

  menuButton?.addEventListener("click", () => {
    sidebar?.classList.add("open");
    overlay?.classList.add("open");
    menuButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("admin-sidebar-open");
  });

  overlay?.addEventListener("click", closeSidebar);
  document.querySelectorAll("[data-admin-nav]").forEach((link) => link.addEventListener("click", closeSidebar));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSidebar();
  });

  document.querySelectorAll("[data-chart-period]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-chart-period]").forEach((item) => item.classList.toggle("active", item === button));
      const heights = button.dataset.chartPeriod === "week"
        ? [38, 55, 46, 72, 63, 88, 76]
        : button.dataset.chartPeriod === "month"
          ? [45, 68, 52, 82, 74, 93, 84]
          : [32, 48, 62, 55, 78, 70, 86];
      document.querySelectorAll(".chart-bar").forEach((bar, index) => {
        bar.style.setProperty("--height", `${heights[index] || 50}%`);
      });
      showToast(`${button.textContent.trim()} earnings view selected.`);
    });
  });

  document.querySelectorAll("[data-admin-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.adminAction;
      if (action === "notifications") showToast("You have 3 new booking notifications.");
      if (action === "search") showToast("Search is ready — enter a customer or booking.");
      if (action === "export") showToast("Dashboard report is ready to export.");
      if (action === "new-booking") showToast("New booking form opened.");
      if (action === "view-all") showToast("Showing all recent bookings.");
      if (action === "row") showToast("Booking details opened.");
    });
  });

  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const visible = input.type === "text";
      input.type = visible ? "password" : "text";
      button.setAttribute("aria-label", visible ? "Show password" : "Hide password");
      button.innerHTML = visible ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
      refreshIcons();
    });
  });

  document.querySelectorAll("[data-admin-auth-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const error = form.querySelector("[data-auth-error]");
      const password = form.querySelector("[data-password]");
      const confirm = form.querySelector("[data-confirm-password]");

      if (password && confirm && password.value !== confirm.value) {
        error?.classList.add("show");
        if (error) error.textContent = "Passwords do not match.";
        return;
      }

      if (error) error.classList.remove("show");
      showToast(form.dataset.adminAuthForm === "signup" ? "Account created successfully." : "Login successful.");
      window.setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 700);
    });
  });

  document.querySelectorAll("[data-admin-search]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = form.querySelector("input")?.value.trim();
      showToast(query ? `Searching dashboard for "${query}".` : "Enter a search term.");
    });
  });

  refreshIcons();
})();
