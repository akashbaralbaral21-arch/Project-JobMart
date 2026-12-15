/**
 * Jobmart Nepal vanilla JS interactions:
 * - Light/dark theme toggle
 * - Mobile menu toggle
 * - Expandable circular match breakdown toggles
 * - Async save/unsave & notification read-all with CSRF header
 * - Form submit loading indicators & accessible confirmation modal
 */

(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "jobmart_theme";

  function applyTheme(theme) {
    const chosen = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", chosen);
    try {
      localStorage.setItem(THEME_KEY, chosen);
    } catch (_err) {}
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", chosen === "dark" ? "true" : "false");
      btn.textContent = chosen === "dark" ? "Light mode" : "Dark mode";
    }
  }

  // Initialize theme
  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || "light";
  } catch (_err) {}
  applyTheme(savedTheme);

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  // Mobile navigation toggle
  const menuBtn = document.getElementById("mobile-menu-toggle");
  const navLinks = document.getElementById("primary-nav");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  // Dismiss toast alerts
  document.querySelectorAll("[data-dismiss-toast]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const toast = btn.closest(".toast");
      if (toast) toast.remove();
    });
  });

  // Expandable circular match score breakdowns
  document.querySelectorAll("[data-match-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetId = btn.getAttribute("data-match-toggle");
      const panel = document.getElementById(targetId);
      if (!panel) return;
      const willOpen = panel.hasAttribute("hidden");
      if (willOpen) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  });

  // Async save/unsave bookmark buttons (progressively enhances POST form)
  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrfToken = csrfMeta ? csrfMeta.getAttribute("content") : "";

  document.querySelectorAll("[data-async-save]").forEach(function (btn) {
    btn.addEventListener("click", async function (event) {
      event.preventDefault();
      const jobId = btn.getAttribute("data-async-save");
      btn.disabled = true;
      try {
        const res = await fetch("/api/jobs/" + encodeURIComponent(jobId) + "/save", {
          method: "POST",
          headers: {
            "X-CSRF-Token": csrfToken,
            "Accept": "application/json",
          },
        });
        if (res.ok) {
          const data = await res.json();
          btn.textContent = data.saved ? "Saved" : "Save job";
          btn.setAttribute("aria-pressed", data.saved ? "true" : "false");
        }
      } catch (_err) {
        // Fallback: submit parent form if network error
        const form = btn.closest("form");
        if (form) form.submit();
      } finally {
        btn.disabled = false;
      }
    });
  });

  // Submit loading state on forms marked data-loading-form
  document.querySelectorAll("form[data-loading-form]").forEach(function (form) {
    form.addEventListener("submit", function () {
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.classList.add("is-loading");
        submitBtn.disabled = true;
        const loadingText = submitBtn.getAttribute("data-loading-text");
        if (loadingText) {
          submitBtn.textContent = loadingText;
        }
      }
    });
  });

  // Accessible confirmation modal for destructive actions
  const modal = document.getElementById("confirm-modal");
  const modalMsg = document.getElementById("confirm-modal-message");
  const modalCancel = document.getElementById("confirm-modal-cancel");
  const modalProceed = document.getElementById("confirm-modal-proceed");
  let pendingForm = null;

  document.querySelectorAll("form[data-confirm]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      if (form.getAttribute("data-confirmed") === "true") {
        return;
      }
      event.preventDefault();
      pendingForm = form;
      if (modal && modalMsg) {
        modalMsg.textContent = form.getAttribute("data-confirm") || "Are you sure?";
        modal.removeAttribute("hidden");
        if (modalProceed) modalProceed.focus();
      }
    });
  });

  if (modalCancel && modal) {
    modalCancel.addEventListener("click", function () {
      modal.setAttribute("hidden", "");
      pendingForm = null;
    });
  }
  if (modalProceed && modal) {
    modalProceed.addEventListener("click", function () {
      if (pendingForm) {
        pendingForm.setAttribute("data-confirmed", "true");
        pendingForm.submit();
      }
    });
  }
})();
