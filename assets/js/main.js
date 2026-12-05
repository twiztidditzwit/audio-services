(function () {
  "use strict";

  // Mobile navigation toggle
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navLinks = document.querySelector("[data-nav-links]");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Before/after A/B audio comparison toggles (supports multiple cards)
  document.querySelectorAll(".ab-toggle").forEach(function (abToggle) {
    const compareWrap = abToggle.closest(".audio-compare");
    if (!compareWrap) return;
    const abAudio = compareWrap.querySelector("audio");
    const abLabel = compareWrap.querySelector("[data-ab-label-text]");
    if (!abAudio) return;

    abToggle.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-ab-src]");
      if (!btn) return;
      const wasPlaying = !abAudio.paused;
      const position = abAudio.currentTime;
      const resume = function () {
        try { abAudio.currentTime = position; } catch (_e) {}
        if (wasPlaying) abAudio.play().catch(function () {});
        abAudio.removeEventListener("loadedmetadata", resume);
      };
      abAudio.addEventListener("loadedmetadata", resume);
      abAudio.src = btn.getAttribute("data-ab-src");
      abAudio.load();
      if (abLabel) abLabel.textContent = btn.getAttribute("data-ab-label");
      abToggle.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
    });
  });

  // Exclusive audio & video playback + animated card playing indicator
  const mediaEls = Array.from(document.querySelectorAll("audio, video"));
  if (mediaEls.length > 0) {
    const syncPlayingState = function () {
      document.querySelectorAll(".card.is-playing").forEach(function (card) {
        card.classList.remove("is-playing");
      });
      mediaEls.forEach(function (el) {
        if (!el.paused && !el.ended) {
          const card = el.closest(".card");
          if (card) card.classList.add("is-playing");
        }
      });
    };

    mediaEls.forEach(function (mediaEl) {
      mediaEl.addEventListener("play", function () {
        mediaEls.forEach(function (other) {
          if (other !== mediaEl && !other.paused) {
            other.pause();
          }
        });
        syncPlayingState();
      });
      mediaEl.addEventListener("pause", syncPlayingState);
      mediaEl.addEventListener("ended", syncPlayingState);
    });
  }

  // Interactive 5-graphic switcher (Social Media Graphics card)
  document.querySelectorAll("[data-gfx-viewer]").forEach(function (viewer) {
    const stageBtn = viewer.querySelector("[data-gfx-stage]");
    const stageImg = viewer.querySelector("[data-gfx-img]");
    const stageLabel = viewer.querySelector("[data-gfx-label]");
    const thumbBtns = Array.from(viewer.querySelectorAll("[data-gfx-thumb]"));
    if (!stageBtn || !stageImg || thumbBtns.length === 0) return;

    thumbBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const src = btn.getAttribute("data-gfx-src");
        const title = btn.getAttribute("data-gfx-title") || "";
        const desc = btn.getAttribute("data-gfx-desc") || "";
        if (!src) return;

        stageImg.src = src;
        stageImg.alt = title;
        stageBtn.setAttribute("data-lightbox-src", src);
        stageBtn.setAttribute("data-lightbox-title", title);
        stageBtn.setAttribute("data-lightbox-desc", desc);
        if (stageLabel) stageLabel.textContent = title;

        thumbBtns.forEach(function (t) {
          t.setAttribute("aria-pressed", String(t === btn));
        });
      });
    });
  });

  // Portfolio category filtering
  const filterButtons = Array.from(document.querySelectorAll("[data-portfolio-filter]"));
  const portfolioCards = Array.from(document.querySelectorAll("[data-categories]"));
  const filterCountEl = document.querySelector("[data-filter-count]");
  const portfolioSections = Array.from(document.querySelectorAll("[data-portfolio-section]"));

  if (filterButtons.length > 0 && portfolioCards.length > 0) {
    const applyFilter = function (filterKey) {
      let visibleCount = 0;

      portfolioCards.forEach(function (card) {
        const categories = (card.getAttribute("data-categories") || "").split(/\s+/);
        const matches = filterKey === "all" || categories.includes(filterKey);
        card.classList.toggle("is-hidden", !matches);
        if (matches) visibleCount += 1;
      });

      portfolioSections.forEach(function (section) {
        const hasVisibleCard = section.querySelector("[data-categories]:not(.is-hidden)") !== null;
        section.hidden = !hasVisibleCard;
      });

      filterButtons.forEach(function (btn) {
        const active = btn.getAttribute("data-portfolio-filter") === filterKey;
        btn.setAttribute("aria-pressed", String(active));
      });

      if (filterCountEl) {
        filterCountEl.textContent = "Showing " + visibleCount + " of " + portfolioCards.length + " showcase items";
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-portfolio-filter") || "all");
      });
    });

    applyFilter("all");
  }

  // Comic Promo Art Lightbox
  const lightbox = document.getElementById("art-lightbox");
  const lightboxImg = document.getElementById("art-lightbox-img");
  const lightboxTitle = document.getElementById("art-lightbox-title");
  const lightboxDesc = document.getElementById("art-lightbox-desc");
  const lightboxClose = document.getElementById("art-lightbox-close");
  let lastTrigger = null;

  if (lightbox && lightboxImg && lightboxClose) {
    const closeLightbox = function () {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
      lastTrigger = null;
    };

    const openLightbox = function (trigger) {
      lastTrigger = trigger;
      const src = trigger.getAttribute("data-lightbox-src");
      if (!src) return;
      lightboxImg.src = src;
      lightboxImg.alt = trigger.getAttribute("data-lightbox-title") || "DiTZW!T artwork";
      if (lightboxTitle) lightboxTitle.textContent = trigger.getAttribute("data-lightbox-title") || "";
      if (lightboxDesc) lightboxDesc.textContent = trigger.getAttribute("data-lightbox-desc") || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      lightboxClose.focus();
    };

    document.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-lightbox-src]");
      if (trigger) {
        event.preventDefault();
        openLightbox(trigger);
        return;
      }
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightboxClose.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    });
  }

  // Contact / Project Inquiry Local Workflow
  const form = document.getElementById("inquiry-form");
  if (!form) return;

  const resultBox = document.getElementById("inquiry-result");
  const submitBtn = form.querySelector('button[type="submit"]');
  const config = window.STUDIO_CONFIG || {};

  function buildPayload(formElement) {
    const data = new FormData(formElement);
    return {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      division: String(data.get("division") || "").trim(),
      service: String(data.get("service") || "").trim(),
      timeline: String(data.get("timeline") || "").trim(),
      asset_link: String(data.get("asset_link") || "").trim(),
      notes: String(data.get("notes") || "").trim(),
      submitted_at_client: new Date().toISOString()
    };
  }

  function formatPlainSummary(payload) {
    return [
      "PROJECT INQUIRY BRIEF (" + (config.studioName || "TwizTiDDiTzwiT Audio Services") + ")",
      "--------------------------------------------------",
      "Name: " + payload.name,
      "Reply Email: " + payload.email,
      "Division: " + payload.division,
      "Service Interest: " + payload.service,
      "Target Timeline: " + (payload.timeline || "Not specified"),
      "Sample / Asset Link: " + (payload.asset_link || "None provided"),
      "",
      "Project Notes:",
      payload.notes
    ].join("\n");
  }

  function downloadJsonFile(payload, filename) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function renderResult(mode, message, payload, serverReceipt) {
    if (!resultBox) return;
    resultBox.innerHTML = "";
    resultBox.classList.add("is-visible");

    const title = document.createElement("strong");
    title.textContent = mode === "saved"
      ? "Saved to Local Inquiry Queue"
      : "Your Inquiry Brief Is Ready";

    const desc = document.createElement("p");
    desc.style.margin = "0.4rem 0 0";
    desc.textContent = message;

    resultBox.appendChild(title);
    resultBox.appendChild(desc);

    if (serverReceipt && serverReceipt.id) {
      const meta = document.createElement("p");
      meta.style.margin = "0.4rem 0 0";
      meta.style.fontFamily = "var(--font-mono)";
      meta.style.fontSize = "0.82rem";
      meta.textContent = "Reference ID: " + serverReceipt.id + " | Stored at: " + serverReceipt.saved_to;
      resultBox.appendChild(meta);
    }

    const actions = document.createElement("div");
    actions.className = "form-result__actions";

    const downloadBtn = document.createElement("button");
    downloadBtn.type = "button";
    downloadBtn.className = "btn btn--secondary btn--sm";
    downloadBtn.textContent = "Download Inquiry JSON";
    downloadBtn.addEventListener("click", function () {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      downloadJsonFile(payload, "inquiry-" + stamp + ".json");
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn--secondary btn--sm";
    copyBtn.textContent = "Copy Inquiry Brief";
    copyBtn.addEventListener("click", function () {
      const text = formatPlainSummary(payload);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = "Copied to Clipboard";
        });
      } else {
        copyBtn.textContent = "Clipboard Unavailable — Use Download";
      }
    });

    actions.appendChild(downloadBtn);
    actions.appendChild(copyBtn);

    if (config.studioEmail) {
      const mailLink = document.createElement("a");
      mailLink.className = "btn btn--primary btn--sm";
      const subject = encodeURIComponent(
        "Project Inquiry: " + payload.service + " — " + payload.name
      );
      const body = encodeURIComponent(formatPlainSummary(payload));
      mailLink.href = "mailto:" + config.studioEmail + "?subject=" + subject + "&body=" + body;
      mailLink.textContent = "Open in Email App (" + config.studioEmail + ")";
      actions.appendChild(mailLink);
    }

    resultBox.appendChild(actions);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const payload = buildPayload(form);
    if (submitBtn) submitBtn.disabled = true;

    // 1. If owner configured an external endpoint (e.g., Formspree), post there
    if (config.contactDestination) {
      try {
        const res = await fetch(config.contactDestination, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          renderResult(
            "saved",
            "Your inquiry was delivered to the configured external destination.",
            payload,
            null
          );
          form.reset();
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
      } catch (_err) {
        // Fall through to local/offline handling
      }
    }

    // 2. Try local Python dev server endpoint (/api/inquiries)
    if (window.location.protocol.startsWith("http") && config.localInquiryEndpoint) {
      try {
        const res = await fetch(config.localInquiryEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const receipt = await res.json();
          renderResult(
            "saved",
            "Saved locally by the TwizTiDDiTzwiT Audio Services dev server. No external email was sent because external delivery is not connected yet.",
            payload,
            receipt
          );
          form.reset();
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
      } catch (_err) {
        // Fall through to static/offline fallback
      }
    }

    // 3. Honest static fallback (file:// or static host without backend)
    try {
      const existing = JSON.parse(localStorage.getItem("twiztidditzwit_draft_inquiries") || "[]");
      existing.push(payload);
      localStorage.setItem("twiztidditzwit_draft_inquiries", JSON.stringify(existing));
    } catch (_err) {
      // Ignore storage restrictions
    }

    renderResult(
      "offline",
      "Your brief hasn't been sent automatically. Use the buttons below to open it in your email app and send it to the studio, or download a copy for your records.",
      payload,
      null
    );
    if (submitBtn) submitBtn.disabled = false;
  });
})();
