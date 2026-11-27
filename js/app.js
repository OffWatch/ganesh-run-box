/**
 * ============================================================================
 * COACH GANESH — INTERACTIVE FRONTEND LOGIC
 * ============================================================================
 * Handles:
 *  - Hydrating contact links & brand details from SITE_CONFIG
 *  - Fetching live Schedule & Plans from Ganesh's Google Sheet (with instant
 *    fallback rendering so page paint is immediate)
 *  - Schedule category filtering + dynamic Google Maps embed & directions
 *  - Lead capture form -> Google Apps Script (Google Sheet + Email) + WhatsApp
 */

(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const CACHE_KEY = "ganesh_live_sheet_cache_v1";
  const DEMO_LEADS_KEY = "ganesh_demo_leads_v1";

  const state = {
    plans: Array.isArray(CFG.defaultPlans) ? CFG.defaultPlans : [],
    schedule: Array.isArray(CFG.defaultSchedule) ? CFG.defaultSchedule : [],
    activeFilter: "ALL",
    selectedSessionId: null,
    isLiveSheetConnected: false,
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeExternalUrl(url) {
    const trimmed = String(url || "").trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function buildWhatsAppUrl(message) {
    const number = String(CFG.contact?.whatsappNumber || "").replace(/[^\d]/g, "");
    if (!number) return "#join";
    const text = message ? "?text=" + encodeURIComponent(message) : "";
    return "https://wa.me/" + number + text;
  }

  function buildGoogleMapsSearchUrl(session) {
    const custom = safeExternalUrl(session.mapsLink);
    if (custom) return custom;
    const query = session.mapQuery || session.meetupSpot || "Chennai, Tamil Nadu";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
  }

  function buildGoogleMapsEmbedUrl(session) {
    const query = session.mapQuery || session.meetupSpot || "Chennai, Tamil Nadu";
    return (
      "https://maps.google.com/maps?q=" +
      encodeURIComponent(query) +
      "&t=&z=15&ie=UTF8&iwloc=&output=embed"
    );
  }

  function normalizeCategory(cat) {
    const lower = String(cat || "").toLowerCase();
    if (lower.includes("box")) return "Boxing 1-on-1";
    if (lower.includes("run")) return "Run Club";
    return cat || "Run Club";
  }

  // ── Hydrate Brand & Contact Info ──────────────────────────────────────────
  function hydrateStaticConfig() {
    const brandNameEl = document.getElementById("brand-name");
    const brandSubEl = document.getElementById("brand-sub");
    const coordsEl = document.getElementById("hero-coords");
    const yearEl = document.getElementById("footer-year");

    if (brandNameEl && CFG.brand?.name) brandNameEl.textContent = CFG.brand.name;
    if (brandSubEl && CFG.brand?.subName) brandSubEl.textContent = CFG.brand.subName;
    if (coordsEl && CFG.brand?.coordinates) {
      coordsEl.textContent = `${(CFG.brand.city || "CHENNAI").toUpperCase()}, TN • ${CFG.brand.coordinates}`;
    }
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const defaultWaMsg = "Hey Coach Ganesh! I saw your website and want to know more about training in Chennai.";
    const waUrl = buildWhatsAppUrl(defaultWaMsg);

    const waContact = document.getElementById("contact-whatsapp");
    const floatingWa = document.getElementById("floating-whatsapp");
    const phoneDisplay = document.getElementById("contact-phone-display");
    const igLink = document.getElementById("contact-instagram");
    const igDisplay = document.getElementById("contact-ig-display");
    const emailLink = document.getElementById("contact-email");
    const emailDisplay = document.getElementById("contact-email-display");

    if (waContact) waContact.href = waUrl;
    if (floatingWa) floatingWa.href = waUrl;
    if (phoneDisplay && CFG.contact?.phoneDisplay) {
      phoneDisplay.textContent = CFG.contact.phoneDisplay;
    }
    if (igLink && CFG.contact?.instagramUrl) {
      igLink.href = safeExternalUrl(CFG.contact.instagramUrl) || "#";
    }
    if (igDisplay && CFG.contact?.instagramHandle) {
      igDisplay.textContent = CFG.contact.instagramHandle;
    }
    if (emailLink && CFG.contact?.email) {
      emailLink.href = "mailto:" + CFG.contact.email;
    }
    if (emailDisplay && CFG.contact?.email) {
      emailDisplay.textContent = CFG.contact.email;
    }
  }

  // ── Render Training Plans ─────────────────────────────────────────────────
  function renderPlans() {
    const grid = document.getElementById("plans-grid");
    if (!grid) return;

    if (!state.plans.length) {
      grid.innerHTML = `<div class="empty-state">Training plans will appear here shortly.</div>`;
      return;
    }

    grid.innerHTML = state.plans
      .map((plan) => {
        const featuredClass = plan.featured ? "is-featured" : "";
        const badgeClass = plan.featured ? "badge badge-accent" : "badge";
        const btnClass = plan.featured ? "btn btn-primary btn-full" : "btn btn-outline btn-full";
        const featuresHtml = (plan.features || [])
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("");

        return `
          <article class="plan-card ${featuredClass}">
            <div class="plan-top">
              <span class="badge mono">${escapeHtml(plan.category)}</span>
              ${plan.badge ? `<span class="${badgeClass} mono">${escapeHtml(plan.badge)}</span>` : ""}
            </div>
            <h3 class="plan-name">${escapeHtml(plan.name)}</h3>
            <div class="plan-price-row">
              <span class="plan-price">${escapeHtml(plan.price)}</span>
              <span class="plan-cadence mono">${escapeHtml(plan.cadence)}</span>
            </div>
            <p class="plan-desc">${escapeHtml(plan.description)}</p>
            <ul class="bullet-list">${featuresHtml}</ul>
            <a
              href="#join"
              class="${btnClass}"
              data-select-interest="${escapeHtml(plan.interestValue || plan.name)}"
            >
              ${escapeHtml(plan.ctaText || "Register Interest")}
            </a>
          </article>
        `;
      })
      .join("");
  }

  // ── Render Schedule & Sync Map ────────────────────────────────────────────
  function getFilteredSchedule() {
    if (state.activeFilter === "ALL") return state.schedule;
    return state.schedule.filter(
      (item) => normalizeCategory(item.category) === state.activeFilter
    );
  }

  function updateFilterCounts() {
    const allCount = state.schedule.length;
    const runCount = state.schedule.filter((s) => normalizeCategory(s.category) === "Run Club").length;
    const boxCount = state.schedule.filter((s) => normalizeCategory(s.category) === "Boxing 1-on-1").length;

    const counts = {
      ALL: allCount,
      "Run Club": runCount,
      "Boxing 1-on-1": boxCount,
    };

    Object.entries(counts).forEach(([key, val]) => {
      const el = document.querySelector(`[data-count="${key}"]`);
      if (el) el.textContent = String(val);
    });
  }

  function renderSchedule() {
    const listEl = document.getElementById("schedule-list");
    if (!listEl) return;

    updateFilterCounts();
    const filtered = getFilteredSchedule();

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state">No sessions listed under this category yet. Message Coach Ganesh for custom slots.</div>`;
      return;
    }

    // Ensure a valid session is selected
    const currentValid = filtered.some((s) => s.id === state.selectedSessionId);
    if (!currentValid) {
      state.selectedSessionId = filtered[0].id;
    }

    listEl.innerHTML = filtered
      .map((session) => {
        const isActive = session.id === state.selectedSessionId;
        const cat = normalizeCategory(session.category);
        const badgeClass = cat === "Boxing 1-on-1" ? "badge badge-accent mono" : "badge mono";
        const directionsUrl = buildGoogleMapsSearchUrl(session);

        return `
          <article
            class="schedule-card ${isActive ? "is-active" : ""}"
            data-session-id="${escapeHtml(session.id)}"
            tabindex="0"
            role="button"
            aria-pressed="${isActive ? "true" : "false"}"
          >
            <div class="sched-top">
              <div class="sched-when mono">
                <span class="sched-day">${escapeHtml(session.day)}</span>
                <span aria-hidden="true">•</span>
                <span>${escapeHtml(session.time)}</span>
              </div>
              <span class="${badgeClass}">${escapeHtml(session.category)}</span>
            </div>

            <h3 class="sched-title">${escapeHtml(session.title)}</h3>

            <p class="sched-spot">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${escapeHtml(session.meetupSpot)}</span>
            </p>

            ${session.notes ? `<p class="sched-notes">${escapeHtml(session.notes)}</p>` : ""}

            <div class="sched-actions">
              <span class="sched-level mono">${escapeHtml(session.level || "Open Session")}</span>
              <div class="sched-btns">
                <a
                  href="${escapeHtml(directionsUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="chip-btn"
                  data-stop-card-click="true"
                >
                  Directions ↗
                </a>
                <a
                  href="#join"
                  class="chip-btn chip-btn-accent"
                  data-stop-card-click="true"
                  data-select-interest="${escapeHtml(cat === "Boxing 1-on-1" ? "Boxing 1-on-1" : "Running Club")}"
                  data-prefill-note="${escapeHtml(`Interested in: ${session.title} (${session.day}, ${session.time} — ${session.meetupSpot})`)}"
                >
                  Join Slot
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    const activeSession = filtered.find((s) => s.id === state.selectedSessionId) || filtered[0];
    if (activeSession) {
      updateMapPanel(activeSession);
    }
  }

  function updateMapPanel(session) {
    const catEl = document.getElementById("map-category");
    const timeEl = document.getElementById("map-time");
    const titleEl = document.getElementById("map-title");
    const spotEl = document.getElementById("map-spot-text");
    const notesEl = document.getElementById("map-notes");
    const iframeEl = document.getElementById("google-map-iframe");
    const dirLink = document.getElementById("map-directions-link");
    const copyBtn = document.getElementById("copy-spot-btn");

    if (catEl) catEl.textContent = session.category || "MEETUP";
    if (timeEl) timeEl.textContent = `${session.day || ""} • ${session.time || ""}`;
    if (titleEl) titleEl.textContent = session.title || "Meetup Location";
    if (spotEl) spotEl.textContent = session.meetupSpot || "Chennai";
    if (notesEl) {
      notesEl.textContent = session.notes || "";
      notesEl.hidden = !session.notes;
    }

    const embedUrl = buildGoogleMapsEmbedUrl(session);
    if (iframeEl && iframeEl.dataset.currentUrl !== embedUrl) {
      iframeEl.src = embedUrl;
      iframeEl.dataset.currentUrl = embedUrl;
    }

    if (dirLink) {
      dirLink.href = buildGoogleMapsSearchUrl(session);
    }

    if (copyBtn) {
      copyBtn.dataset.copyValue = `${session.meetupSpot} (${buildGoogleMapsSearchUrl(session)})`;
    }
  }

  // ── Live Google Sheets Sync ───────────────────────────────────────────────
  function loadCachedSheetData() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return;
      const cached = JSON.parse(raw);
      if (Array.isArray(cached.schedule) && cached.schedule.length) {
        state.schedule = cached.schedule;
      }
      if (Array.isArray(cached.plans) && cached.plans.length) {
        state.plans = cached.plans;
      }
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  async function syncFromGoogleSheet() {
    const endpoint = String(CFG.appsScriptUrl || "").trim();
    if (!endpoint) return;

    try {
      const res = await fetch(endpoint, { method: "GET", redirect: "follow" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!data || !data.ok) return;

      let changed = false;
      if (Array.isArray(data.schedule) && data.schedule.length) {
        state.schedule = data.schedule;
        changed = true;
      }
      if (Array.isArray(data.plans) && data.plans.length) {
        state.plans = data.plans;
        changed = true;
      }

      state.isLiveSheetConnected = true;
      showLiveSyncBadges();

      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ schedule: state.schedule, plans: state.plans })
        );
      } catch (_) {
        // Ignore quota errors
      }

      if (changed) {
        renderPlans();
        renderSchedule();
      }
    } catch (err) {
      console.warn("[Coach Ganesh] Could not sync live Google Sheet, using fallback data:", err);
    }
  }

  function showLiveSyncBadges() {
    const pBadge = document.getElementById("plans-sync-status");
    const sBadge = document.getElementById("schedule-sync-status");
    if (pBadge) pBadge.hidden = false;
    if (sBadge) sBadge.hidden = false;
  }

  // ── Prefill Lead Form from Plan or Schedule CTAs ──────────────────────────
  function selectInterestInForm(interestValue, prefillNote) {
    const interestSelect = document.getElementById("lead-interest");
    const notesField = document.getElementById("lead-notes");
    const nameField = document.getElementById("lead-name");

    if (interestSelect && interestValue) {
      const normalized = interestValue.toLowerCase();
      let matched = false;
      for (const opt of interestSelect.options) {
        if (
          opt.value.toLowerCase() === normalized ||
          (normalized.includes("both") && opt.value.toLowerCase().includes("both")) ||
          (normalized.includes("hybrid") && opt.value.toLowerCase().includes("both")) ||
          (normalized.includes("box") && !normalized.includes("run") && opt.value.toLowerCase().includes("box")) ||
          (normalized.includes("run") && !normalized.includes("box") && opt.value.toLowerCase().includes("run"))
        ) {
          interestSelect.value = opt.value;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const customOpt = document.createElement("option");
        customOpt.value = interestValue;
        customOpt.textContent = interestValue;
        interestSelect.appendChild(customOpt);
        interestSelect.value = interestValue;
      }
    }

    if (notesField && prefillNote) {
      notesField.value = prefillNote;
    }

    // Reset success state if user clicks a new plan CTA
    const formEl = document.getElementById("lead-form");
    const successEl = document.getElementById("form-success");
    if (formEl && successEl && !successEl.hidden) {
      successEl.hidden = true;
      formEl.hidden = false;
    }

    if (nameField) {
      setTimeout(() => nameField.focus({ preventScroll: true }), 450);
    }
  }

  // ── Lead Form Submission (Google Sheets + Email via Apps Script) ──────────
  function initLeadForm() {
    const form = document.getElementById("lead-form");
    const errorEl = document.getElementById("form-error");
    const submitBtn = document.getElementById("submit-btn");
    const successEl = document.getElementById("form-success");
    const successHeading = document.getElementById("success-heading");
    const successMessage = document.getElementById("success-message");
    const demoNotice = document.getElementById("demo-notice");
    const successWaBtn = document.getElementById("success-whatsapp-btn");
    const resetBtn = document.getElementById("reset-form-btn");

    if (!form) return;

    function setLoading(isLoading) {
      submitBtn.disabled = isLoading;
      const label = submitBtn.querySelector(".btn-label");
      const spinner = submitBtn.querySelector(".btn-spinner");
      if (label) label.textContent = isLoading ? "Saving to Roster..." : "Register Interest";
      if (spinner) spinner.hidden = !isLoading;
    }

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    function clearError() {
      errorEl.textContent = "";
      errorEl.hidden = true;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearError();

      const formData = new FormData(form);
      const payload = {
        name: String(formData.get("name") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        interest: String(formData.get("interest") || "Running Club").trim(),
        experience: String(formData.get("experience") || "Complete Beginner").trim(),
        notes: String(formData.get("notes") || "").trim(),
        website: String(formData.get("website") || "").trim(), // Honeypot
      };

      if (!payload.name) {
        showError("Please enter your name.");
        document.getElementById("lead-name")?.focus();
        return;
      }

      const digits = payload.phone.replace(/[^\d]/g, "");
      if (digits.length < 8) {
        showError("Please enter a valid phone or WhatsApp number.");
        document.getElementById("lead-phone")?.focus();
        return;
      }

      if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        showError("Please enter a valid email address (or leave it blank).");
        document.getElementById("lead-email")?.focus();
        return;
      }

      setLoading(true);
      const endpoint = String(CFG.appsScriptUrl || "").trim();
      let isDemoMode = !endpoint;

      try {
        if (endpoint) {
          // text/plain avoids CORS preflight OPTIONS on Google Apps Script while still sending JSON
          const res = await fetch(endpoint, {
            method: "POST",
            redirect: "follow",
            headers: {
              "Content-Type": "text/plain;charset=utf-8",
            },
            body: JSON.stringify(payload),
          });

          if (!res.ok) {
            throw new Error("Server returned HTTP " + res.status);
          }

          const result = await res.json();
          if (result && result.ok === false) {
            throw new Error(result.error || "Could not save your registration.");
          }
        } else {
          // Local preview mode (before Google Apps Script URL is connected)
          await new Promise((resolve) => setTimeout(resolve, 450));
          try {
            const existing = JSON.parse(localStorage.getItem(DEMO_LEADS_KEY) || "[]");
            existing.push({ ...payload, submittedAt: new Date().toISOString() });
            localStorage.setItem(DEMO_LEADS_KEY, JSON.stringify(existing));
          } catch (_) {
            // Ignore storage errors
          }
        }

        // Show confirmation state
        const firstName = payload.name.split(/\s+/)[0];
        if (successHeading) {
          successHeading.textContent = `You're on the list, ${firstName}.`;
        }
        if (successMessage) {
          successMessage.textContent = `Registered for ${payload.interest} (${payload.experience}). Coach Ganesh will reach out on ${payload.phone} with your meetup pin or 1-on-1 slot.`;
        }
        if (demoNotice) {
          demoNotice.hidden = !isDemoMode;
        }
        if (successWaBtn) {
          const waText = `Hey Coach Ganesh! I'm ${payload.name}. I just registered on your site for ${payload.interest} (${payload.experience}).${payload.notes ? " Notes: " + payload.notes : ""}`;
          successWaBtn.href = buildWhatsAppUrl(waText);
        }

        form.hidden = true;
        successEl.hidden = false;
      } catch (err) {
        console.error("[Coach Ganesh] Lead submit failed:", err);
        showError(
          "Could not submit right now. Please try again or tap WhatsApp to message Coach Ganesh directly."
        );
      } finally {
        setLoading(false);
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        clearError();
        successEl.hidden = true;
        form.hidden = false;
      });
    }
  }

  // ── UI Event Delegation & Navigation ──────────────────────────────────────
  function initInteractions() {
    // Mobile menu drawer
    const menuBtn = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const expanded = menuBtn.getAttribute("aria-expanded") === "true";
        menuBtn.setAttribute("aria-expanded", String(!expanded));
        drawer.hidden = expanded;
      });

      drawer.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
          menuBtn.setAttribute("aria-expanded", "false");
          drawer.hidden = true;
        }
      });
    }

    // Filter tabs
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "ALL";
        state.activeFilter = filter;
        document.querySelectorAll(".filter-btn").forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle("active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        renderSchedule();
      });
    });

    // Click / keyboard selection on schedule cards
    const scheduleList = document.getElementById("schedule-list");
    if (scheduleList) {
      const handleCardActivate = (card, scrollMapOnMobile) => {
        const id = card.dataset.sessionId;
        if (!id) return;
        state.selectedSessionId = id;
        renderSchedule();

        if (scrollMapOnMobile && window.innerWidth <= 1024) {
          const mapPanel = document.getElementById("map-panel");
          if (mapPanel) {
            mapPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
      };

      scheduleList.addEventListener("click", (e) => {
        if (e.target.closest('[data-stop-card-click="true"]')) return;
        const card = e.target.closest(".schedule-card");
        if (card) handleCardActivate(card, true);
      });

      scheduleList.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        if (e.target.closest('[data-stop-card-click="true"]')) return;
        const card = e.target.closest(".schedule-card");
        if (card) {
          e.preventDefault();
          handleCardActivate(card, false);
        }
      });
    }

    // Copy meetup spot button
    const copyBtn = document.getElementById("copy-spot-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const value = copyBtn.dataset.copyValue || "";
        if (!value) return;
        const span = copyBtn.querySelector("span");
        const original = span ? span.textContent : "Copy Meetup Spot";
        try {
          await navigator.clipboard.writeText(value);
          if (span) span.textContent = "Copied!";
          setTimeout(() => {
            if (span) span.textContent = original;
          }, 1800);
        } catch (_) {
          // Fallback if clipboard unavailable
          window.prompt("Copy meetup spot:", value);
        }
      });
    }

    // Global delegated clicks for plan CTAs & discipline schedule filter jumps
    document.addEventListener("click", (e) => {
      const interestEl = e.target.closest("[data-select-interest]");
      if (interestEl) {
        selectInterestInForm(
          interestEl.dataset.selectInterest,
          interestEl.dataset.prefillNote || ""
        );
      }

      const filterJumpEl = e.target.closest("[data-filter-jump]");
      if (filterJumpEl) {
        const targetFilter = filterJumpEl.dataset.filterJump;
        const matchingBtn = document.querySelector(`.filter-btn[data-filter="${targetFilter}"]`);
        if (matchingBtn) matchingBtn.click();
      }
    });
  }

  // ── Scroll Reveal Observer (Only animates strictly offscreen elements) ───
  function initScrollReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(document.querySelectorAll(".reveal"));
    const viewportHeight = window.innerHeight || 900;

    // Never hide above-the-fold hero content or anything currently in view
    const offscreenItems = items.filter((el) => {
      if (el.closest(".hero")) return false;
      const rect = el.getBoundingClientRect();
      return rect.top > viewportHeight * 0.95;
    });

    if (!offscreenItems.length) return;

    offscreenItems.forEach((el) => el.classList.add("is-pending"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-pending");
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    offscreenItems.forEach((el) => observer.observe(el));
  }

  // ── Boot ──────────────────────────────────────────────────────────────────
  document.addEventListener("DOMContentLoaded", () => {
    hydrateStaticConfig();
    loadCachedSheetData();
    renderPlans();
    renderSchedule();
    initLeadForm();
    initInteractions();
    initScrollReveal();
    syncFromGoogleSheet();
  });
})();
