/* Jan Sahayak (जन सहायक) — Interactive Application Logic */

(function () {
  const DATA = window.JAN_SAHAYAK_DATA;
  const SUPA = window.JAN_SAHAYAK_SUPABASE;

  const state = {
    activeView: "home",
    district: "Sitamarhi",
    persona: "all", // 'all' | 'Students' | 'Farmers' | 'Common People' | 'Business'
    schemeFilter: "All",
    schemeSearch: "",
    officeFilter: "All",
    officeSearch: "",
    featuredIndex: 0,
    locationGranted: false,
    selectedComplaintCategory: DATA.complaintCategories[0],
    complaintStep: 1,
    complaintTrackerMode: false,
    complaints: [...DATA.sampleComplaints],
    notifications: DATA.notifications.map((n) => ({ ...n })),
    chatMessages: []
  };

  let carouselTimer = null;

  /* ---------- DOM Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- Responsive AI Widget Mount (Desktop Split vs Mobile Tab) ---------- */
  function syncAiMount() {
    const widget = $("#aiAssistantWidget");
    const desktopPane = $("#desktopAiPane");
    const mobileMount = $("#mobileAiMount");
    if (!widget || !desktopPane || !mobileMount) return;

    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      if (widget.parentElement !== desktopPane) {
        desktopPane.appendChild(widget);
      }
      if (state.activeView === "ai") {
        switchView("home");
      }
    } else {
      if (widget.parentElement !== mobileMount) {
        mobileMount.appendChild(widget);
      }
    }
  }

  /* ---------- Navigation & View Switching (SPA Routing) ---------- */
  const ROUTE_TO_VIEW = {
    "/": "home",
    "/index.html": "home",
    "/home": "home",
    "/services": "services",
    "/schemes": "services",
    "/complaints": "complaints",
    "/offices": "offices",
    "/ai": "ai"
  };

  const VIEW_TO_ROUTE = {
    home: "/",
    services: "/services",
    complaints: "/complaints",
    offices: "/offices",
    ai: "/ai"
  };

  function resolveInitialViewFromUrl() {
    if (window.location.protocol === "file:") return "home";
    const path = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
    return ROUTE_TO_VIEW[path] || "home";
  }

  function switchView(viewName, options = {}) {
    const pushState = options.pushState !== false;

    if (viewName === "ai" && window.innerWidth >= 1024) {
      // On desktop, AI Sahayak is always open in split screen; focus its input
      const input = $("#aiChatInput");
      if (input) input.focus();
      return;
    }

    state.activeView = viewName;

    $$(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });

    $$(".nav-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    $$(".mq-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    $$(".bottom-nav-item").forEach((btn) => {
      const target = btn.dataset.view;
      const isActive =
        target === viewName ||
        (target === "services" && (viewName === "complaints" || viewName === "offices"));
      btn.classList.toggle("active", isActive);
    });

    if (pushState && window.location.protocol !== "file:") {
      const targetUrl = VIEW_TO_ROUTE[viewName] || "/";
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({ view: viewName }, "", targetUrl);
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- District & Persona Sync ---------- */
  function setDistrict(districtName) {
    if (!DATA.districts[districtName]) return;
    state.district = districtName;

    const select = $("#districtSelect");
    if (select && select.value !== districtName) select.value = districtName;

    const mobileLabel = $("#mobileDistrictLabel");
    if (mobileLabel) mobileLabel.textContent = districtName;

    const heroDistrict = $("#heroDistrictName");
    if (heroDistrict) heroDistrict.textContent = districtName;

    $$(".js-district-text").forEach((el) => {
      el.textContent = districtName;
    });

    renderNearbyHelp();
    renderOffices();
    if (state.activeView === "complaints" || !state.complaintTrackerMode) {
      renderComplaintWorkspace();
    }
  }

  function setPersona(persona) {
    state.persona = persona;

    const iconMap = {
      all: "✨",
      Students: "🎓",
      Farmers: "🌾",
      "Common People": "👥",
      Business: "🏪"
    };

    const labelText = persona === "all" ? "All Citizens" : persona;
    const iconEl = $("#activePersonaIcon");
    const labelEl = $("#activePersonaLabel");
    const mobileBadge = $("#mobilePersonaBadge");
    if (iconEl) iconEl.textContent = iconMap[persona] || "👤";
    if (labelEl) labelEl.textContent = labelText;
    if (mobileBadge) mobileBadge.textContent = `Profile: ${persona === "all" ? "All" : persona}`;

    $$("#inlinePersonaRow .persona-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.persona === persona);
    });

    // Also align scheme filter if user picks a specific persona
    state.schemeFilter = persona === "all" ? "All" : persona;
    $$("#schemeFilterTabs .filter-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.category === state.schemeFilter);
    });

    // Jump featured banner to matching persona if applicable
    if (persona !== "all") {
      const idx = DATA.featuredBanners.findIndex((b) => b.persona === persona);
      if (idx >= 0) {
        state.featuredIndex = idx;
        renderFeaturedBanner();
      }
    }

    const heading = $("#homeSchemesHeading");
    if (heading) {
      heading.textContent =
        persona === "all"
          ? "Recommended Schemes & Services"
          : `Recommended for ${persona}`;
    }

    renderHomeSchemes();
    renderSchemesDirectory();
  }

  /* ---------- Notifications ---------- */
  function renderNotifications() {
    const list = $("#notifList");
    const badge = $("#notifBadge");
    if (!list || !badge) return;

    const unreadCount = state.notifications.filter((n) => n.unread).length;
    badge.textContent = unreadCount;
    badge.classList.toggle("hidden", unreadCount === 0);

    list.innerHTML = state.notifications
      .map(
        (n) => `
        <li class="notif-item ${n.unread ? "unread" : ""}" data-notif-id="${escapeHtml(n.id)}">
          <strong>${escapeHtml(n.title)}</strong>
          <div>${escapeHtml(n.detail)}</div>
          <span>${escapeHtml(n.time)}</span>
        </li>
      `
      )
      .join("");

    $$(".notif-item", list).forEach((item) => {
      item.addEventListener("click", () => {
        const id = item.dataset.notifId;
        const found = state.notifications.find((n) => n.id === id);
        if (found) {
          found.unread = false;
          renderNotifications();
          $("#notifDropdown").classList.add("hidden");
          if (found.schemeId) {
            openSchemeModal(found.schemeId);
          } else if (found.targetView) {
            switchView(found.targetView);
          }
        }
      });
    });
  }

  /* ---------- Featured Banner Carousel ---------- */
  function renderFeaturedBanner() {
    const container = $("#featuredBanner");
    const dotsWrap = $("#carouselDots");
    if (!container || !dotsWrap) return;

    const item = DATA.featuredBanners[state.featuredIndex];
    container.innerHTML = `
      <div>
        <span class="featured-badge">${escapeHtml(item.badge)}</span>
        <h2>${escapeHtml(item.title)}</h2>
        <p>${escapeHtml(item.subtitle)}</p>
        <button class="featured-cta" id="featuredBannerCta" type="button">${escapeHtml(item.ctaText)}</button>
      </div>
      <div class="featured-art" aria-hidden="true">${item.icon}</div>
    `;

    $("#featuredBannerCta").addEventListener("click", () => {
      openSchemeModal(item.schemeId);
    });

    dotsWrap.innerHTML = DATA.featuredBanners
      .map(
        (b, i) => `
        <button class="carousel-dot ${i === state.featuredIndex ? "active" : ""}" data-slide="${i}" type="button" aria-label="Show ${escapeHtml(b.title)}"></button>
      `
      )
      .join("");

    $$(".carousel-dot", dotsWrap).forEach((dot) => {
      dot.addEventListener("click", () => {
        state.featuredIndex = Number(dot.dataset.slide);
        renderFeaturedBanner();
        restartCarousel();
      });
    });
  }

  function restartCarousel() {
    if (carouselTimer) clearInterval(carouselTimer);
    carouselTimer = setInterval(() => {
      state.featuredIndex = (state.featuredIndex + 1) % DATA.featuredBanners.length;
      renderFeaturedBanner();
    }, 6000);
  }

  /* ---------- Global Search & Simulated Voice Input ---------- */
  function handleGlobalSearch(query) {
    const dropdown = $("#homeSearchResults");
    if (!dropdown) return;
    const q = query.trim().toLowerCase();

    if (!q) {
      dropdown.classList.add("hidden");
      dropdown.innerHTML = "";
      return;
    }

    const schemeMatches = DATA.schemes
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.shortDesc.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((s) => ({
        kind: "Scheme",
        title: s.title,
        sub: s.shortDesc,
        action: () => openSchemeModal(s.id)
      }));

    const officeMatches = DATA.publicOffices
      .filter(
        (o) =>
          o.district === state.district &&
          (o.name.toLowerCase().includes(q) ||
            o.type.toLowerCase().includes(q) ||
            o.address.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .map((o) => ({
        kind: "Office",
        title: o.name,
        sub: o.address,
        action: () => {
          switchView("offices");
          openOfficeDirectionsModal(o.id);
        }
      }));

    const results = [
      ...schemeMatches,
      ...officeMatches,
      {
        kind: "Ask AI",
        title: `Ask AI Sahayak: "${query.trim()}"`,
        sub: "Get step-by-step guidance, required documents & official portal",
        action: () => {
          dropdown.classList.add("hidden");
          sendUserChatMessage(query.trim(), "search");
          if (window.innerWidth < 1024) switchView("ai");
        }
      }
    ];

    dropdown.innerHTML = results
      .map(
        (r, idx) => `
        <div class="search-result-row" data-sr-idx="${idx}" tabindex="0">
          <div>
            <strong>${escapeHtml(r.title)}</strong>
            <div style="font-size:0.77rem;color:var(--text-secondary)">${escapeHtml(r.sub)}</div>
          </div>
          <span class="search-result-meta">${escapeHtml(r.kind)}</span>
        </div>
      `
      )
      .join("");

    dropdown.classList.remove("hidden");

    $$(".search-result-row", dropdown).forEach((row) => {
      const idx = Number(row.dataset.srIdx);
      row.addEventListener("click", () => {
        dropdown.classList.add("hidden");
        results[idx].action();
      });
    });
  }

  function triggerVoiceSimulation(targetInputSelector, onTranscript) {
    const toast = $("#voiceToast");
    const toastText = $("#voiceToastText");
    const btn = targetInputSelector === "#globalSearchInput" ? $("#homeVoiceBtn") : $("#aiVoiceBtn");

    const sampleQueries = [
      "Am I eligible for a scholarship?",
      "How to apply for a caste/income certificate?",
      "PM-KISAN & farmer subsidy help",
      "Sitamarhi Police Station contact"
    ];

    if (btn) btn.classList.add("listening");
    if (toast && toastText) {
      toastText.textContent = "Listening... Speak in English or Hindi";
      toast.classList.remove("hidden");
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = "en-IN";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        let finished = false;

        rec.onresult = (event) => {
          finished = true;
          const transcript = event.results[0][0].transcript;
          cleanupVoice(transcript);
        };
        rec.onerror = () => {
          if (!finished) {
            finished = true;
            const fallback = sampleQueries[Math.floor(Math.random() * sampleQueries.length)];
            cleanupVoice(fallback);
          }
        };
        rec.start();
        setTimeout(() => {
          if (!finished) {
            try { rec.stop(); } catch (_) {}
            finished = true;
            const fallback = sampleQueries[Math.floor(Math.random() * sampleQueries.length)];
            cleanupVoice(fallback);
          }
        }, 2800);
        return;
      } catch (_) {
        // Fall through to simulated voice capture
      }
    }

    setTimeout(() => {
      const picked = sampleQueries[Math.floor(Math.random() * sampleQueries.length)];
      cleanupVoice(picked);
    }, 1500);

    function cleanupVoice(text) {
      if (btn) btn.classList.remove("listening");
      if (toastText) toastText.textContent = `Heard: "${text}"`;
      const input = $(targetInputSelector);
      if (input) input.value = text;
      if (onTranscript) onTranscript(text);
      setTimeout(() => {
        if (toast) toast.classList.add("hidden");
      }, 1300);
    }
  }

  /* ---------- Schemes & Services Rendering ---------- */
  function createSchemeCardHtml(s) {
    const catClass = s.category === "Common People" ? "cat-Common" : `cat-${s.category}`;
    return `
      <article class="scheme-card">
        <div>
          <div class="scheme-card-top">
            <div class="scheme-icon-box ${catClass}" aria-hidden="true">${s.icon}</div>
            <div>
              <h3 class="scheme-card-title">${escapeHtml(s.title)}</h3>
              <p class="scheme-card-sub">${escapeHtml(s.shortDesc)}</p>
            </div>
          </div>
          <div class="scheme-tags-row" style="margin-top:10px;">
            <span class="scheme-tag">${escapeHtml(s.category)}</span>
            ${s.tags.map((t) => `<span class="scheme-tag">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
        <div class="scheme-card-actions">
          <a
            href="${escapeHtml(s.portalUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="scheme-verified-mini"
            style="text-decoration:none;"
          >✓ Official Portal ↗</a>
          <button
            class="${s.ctaPrimary ? "btn-primary-pill" : "btn-outline-pill"} js-scheme-detail-btn"
            data-scheme-id="${escapeHtml(s.id)}"
            type="button"
          >${escapeHtml(s.ctaLabel)}</button>
        </div>
      </article>
    `;
  }

  function renderHomeSchemes() {
    const grid = $("#homeSchemesGrid");
    if (!grid) return;

    const list =
      state.persona === "all"
        ? DATA.schemes.slice(0, 4)
        : DATA.schemes.filter((s) => s.category === state.persona).slice(0, 4);

    grid.innerHTML = list.map(createSchemeCardHtml).join("");
    bindSchemeCardButtons(grid);
  }

  function renderSchemesDirectory() {
    const grid = $("#schemesDirectoryGrid");
    const empty = $("#schemesEmptyState");
    if (!grid || !empty) return;

    const q = state.schemeSearch.trim().toLowerCase();
    const filtered = DATA.schemes.filter((s) => {
      const catOk = state.schemeFilter === "All" || s.category === state.schemeFilter;
      const searchOk =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.shortDesc.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && searchOk;
    });

    if (filtered.length === 0) {
      grid.innerHTML = "";
      empty.classList.remove("hidden");
    } else {
      empty.classList.add("hidden");
      grid.innerHTML = filtered.map(createSchemeCardHtml).join("");
      bindSchemeCardButtons(grid);
    }
  }

  function bindSchemeCardButtons(root) {
    $$(".js-scheme-detail-btn", root).forEach((btn) => {
      btn.addEventListener("click", () => openSchemeModal(btn.dataset.schemeId));
    });
  }

  function openSchemeModal(schemeId) {
    const s = DATA.schemes.find((item) => item.id === schemeId);
    if (!s) return;

    const modal = $("#detailModal");
    const content = $("#detailModalContent");
    content.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
        <div class="scheme-icon-box ${s.category === "Common People" ? "cat-Common" : `cat-${s.category}`}">${s.icon}</div>
        <div>
          <span class="scheme-tag">${escapeHtml(s.category)} • Official Portal</span>
          <h2 id="detailModalTitle" style="margin:4px 0 0;font-size:1.2rem;">${escapeHtml(s.title)}</h2>
        </div>
      </div>
      <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:0;">${escapeHtml(s.shortDesc)}</p>

      <div style="background:var(--green-soft);padding:8px 12px;border-radius:10px;font-size:0.78rem;color:var(--green-deep);font-weight:700;margin-bottom:14px;">
        ✓ Official link • Source checked • Last verified: ${escapeHtml(s.lastVerified)}
      </div>

      <h3 style="font-size:0.92rem;margin:12px 0 6px;">Eligibility Criteria</h3>
      <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--text-secondary);">
        ${s.eligibility.map((e) => `<li style="margin-bottom:4px;">${escapeHtml(e)}</li>`).join("")}
      </ul>

      <h3 style="font-size:0.92rem;margin:14px 0 6px;">Required Documents</h3>
      <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--text-secondary);">
        ${s.documents.map((d) => `<li style="margin-bottom:4px;">${escapeHtml(d)}</li>`).join("")}
      </ul>

      <h3 style="font-size:0.92rem;margin:14px 0 6px;">Step-by-Step Application</h3>
      <ol style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--text-secondary);">
        ${s.steps.map((st) => `<li style="margin-bottom:5px;">${escapeHtml(st)}</li>`).join("")}
      </ol>

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--border-subtle);">
        <a href="${escapeHtml(s.portalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary-pill" style="text-decoration:none;">
          Visit ${escapeHtml(s.portalName)} ↗
        </a>
        <button id="askAiSchemeBtn" class="btn-outline-pill" type="button">Ask AI Sahayak</button>
        <button id="toggleSchemeHelpBtn" class="btn-outline-pill" type="button">Request Help / Inquiry</button>
      </div>

      <div id="schemeInquiryDrawer" class="hidden" style="margin-top:14px;padding:14px;background:var(--bg-page);border:1px solid var(--border-subtle);border-radius:12px;">
        <h4 style="margin:0 0 8px;font-size:0.92rem;color:var(--green-deep);">Request District Help Desk Assistance (${escapeHtml(state.district)})</h4>
        <form id="modalSchemeInquiryForm" class="form-grid">
          <div class="form-field">
            <label for="modInqName">Full Name *</label>
            <input id="modInqName" type="text" required placeholder="Your full name" />
          </div>
          <div class="form-field">
            <label for="modInqMobile">Mobile Number *</label>
            <input id="modInqMobile" type="tel" required pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile" />
          </div>
          <div class="form-field full-span">
            <label for="modInqNotes">What help do you need for ${escapeHtml(s.title)}? *</label>
            <textarea id="modInqNotes" rows="2" required placeholder="e.g. Eligibility check, RTPS document checklist, or form guidance..."></textarea>
          </div>
          <div class="form-field full-span" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <span style="font-size:0.75rem;color:var(--text-muted);">Saved to Jan Sahayak Supabase Backend</span>
            <button id="modInqSubmitBtn" type="submit" class="btn-primary-pill">Save Inquiry</button>
          </div>
        </form>
        <div id="modInqResult" class="hidden" style="margin-top:10px;font-size:0.84rem;font-weight:700;color:var(--green-deep);"></div>
      </div>
    `;

    modal.classList.remove("hidden");

    $("#askAiSchemeBtn").addEventListener("click", () => {
      modal.classList.add("hidden");
      sendUserChatMessage(`Tell me about ${s.title}`, "chip");
      if (window.innerWidth < 1024) switchView("ai");
    });

    $("#toggleSchemeHelpBtn").addEventListener("click", () => {
      $("#schemeInquiryDrawer").classList.toggle("hidden");
    });

    $("#modalSchemeInquiryForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = $("#modInqSubmitBtn");
      const resultBox = $("#modInqResult");
      const name = $("#modInqName").value.trim();
      const mobile = $("#modInqMobile").value.trim();
      const notes = $("#modInqNotes").value.trim();
      const code = state.district.slice(0, 3).toUpperCase();
      const inquiryRef = `INQ-${code}-2026-${Math.floor(10000 + Math.random() * 89999)}`;

      submitBtn.disabled = true;
      submitBtn.textContent = "Saving...";
      resultBox.classList.add("hidden");

      try {
        await SUPA.insertRecord("scheme_inquiries", {
          inquiry_ref: inquiryRef,
          scheme_id: s.id,
          scheme_title: s.title,
          persona: state.persona,
          district: state.district,
          citizen_name: name,
          mobile,
          notes
        });
        resultBox.style.color = "var(--green-deep)";
        resultBox.textContent = `✓ Inquiry saved! Reference ID: ${inquiryRef} (${state.district} Help Desk).`;
        resultBox.classList.remove("hidden");
        $("#modalSchemeInquiryForm").reset();
      } catch (err) {
        resultBox.style.color = "var(--danger-text)";
        resultBox.textContent = `Could not save inquiry: ${err.message}`;
        resultBox.classList.remove("hidden");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Save Inquiry";
      }
    });
  }

  /* ---------- Nearby Help & Public Offices ---------- */
  function getDistrictOffices(district) {
    const list = DATA.publicOffices.filter((o) => o.district === district);
    if (list.length > 0) return list;
    // Fallback to Sitamarhi with district context if a smaller district has fewer entries
    return DATA.publicOffices.filter((o) => o.district === "Sitamarhi");
  }

  function getGoogleMapsUrl(office) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${office.name}, ${office.address}`
    )}`;
  }

  function renderNearbyHelp() {
    const promptState = $("#nearbyPromptState");
    const resolvedState = $("#nearbyResolvedState");
    if (!promptState || !resolvedState) return;

    if (!state.locationGranted) {
      promptState.classList.remove("hidden");
      resolvedState.classList.add("hidden");
      return;
    }

    promptState.classList.add("hidden");
    resolvedState.classList.remove("hidden");

    const offices = getDistrictOffices(state.district);
    const nearestPolice = offices.find((o) => o.type === "Police Station") || offices[0];
    const nearestBlock = offices.find((o) => o.type === "Block Office") || offices[1] || offices[0];

    resolvedState.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong style="font-size:0.86rem;color:var(--green-deep);">📍 Location active for ${escapeHtml(state.district)}, Bihar</strong>
        <button class="text-link-btn" id="jumpAllOfficesBtn" type="button">See all offices →</button>
      </div>
      <div class="nearby-resolved-grid">
        ${[nearestPolice, nearestBlock]
          .filter(Boolean)
          .map(
            (o) => `
          <div class="nearby-mini-office">
            <div>
              <strong>${escapeHtml(o.name)}</strong>
              <span>${escapeHtml(o.distanceKm)} away • ${escapeHtml(o.phone)}</span>
            </div>
            <a class="btn-primary-pill" href="${getGoogleMapsUrl(o)}" target="_blank" rel="noopener noreferrer" style="padding:7px 12px;font-size:0.76rem;text-decoration:none;">Directions ↗</a>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    $("#jumpAllOfficesBtn").addEventListener("click", () => switchView("offices"));
  }

  function handleAllowLocation() {
    const btn = $("#allowLocationBtn");
    if (btn) btn.textContent = "Locating...";

    const finishGrant = () => {
      state.locationGranted = true;
      renderNearbyHelp();
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => finishGrant(),
        () => finishGrant(),
        { timeout: 2000 }
      );
    } else {
      finishGrant();
    }
  }

  function buildMiniMapSvg(office) {
    return `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="120" height="120" fill="#E9F2EA"/>
        <path d="M0 30 L120 42 M0 82 L120 70 M38 0 L48 120 M86 0 L78 120" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M0 30 L120 42 M38 0 L48 120" stroke="#C5D8CB" stroke-width="2" stroke-dasharray="4 3"/>
        <rect x="14" y="48" width="18" height="14" rx="2" fill="#D4E4D8"/>
        <rect x="60" y="14" width="20" height="16" rx="2" fill="#D4E4D8"/>
        <circle cx="62" cy="58" r="14" fill="rgba(11,79,50,0.14)"/>
        <path d="M62 38 C54 38 48 44 48 52 C48 62 62 76 62 76 C62 76 76 62 76 52 C76 44 70 38 62 38 Z" fill="#D9383A"/>
        <circle cx="62" cy="52" r="5" fill="#FFFFFF"/>
        <rect x="6" y="96" width="108" height="18" rx="4" fill="rgba(255,255,255,0.9)"/>
        <text x="60" y="108" text-anchor="middle" font-size="8" font-weight="700" fill="#0B4F32">${escapeHtml(office.distanceKm)} • ${escapeHtml(office.district)}</text>
      </svg>
    `;
  }

  function renderOffices() {
    const grid = $("#officesGrid");
    if (!grid) return;

    const q = state.officeSearch.trim().toLowerCase();
    const baseList = getDistrictOffices(state.district);
    const filtered = baseList.filter((o) => {
      const typeOk = state.officeFilter === "All" || o.type === state.officeFilter;
      const searchOk =
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.officer.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q);
      return typeOk && searchOk;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p>No offices found matching that filter in ${escapeHtml(state.district)}.</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (o) => `
        <article class="office-card">
          <div class="office-info">
            <span class="office-badge">${escapeHtml(o.type)} • Verified Contact</span>
            <h3>${escapeHtml(o.name)}</h3>
            <p class="office-meta"><strong>Officer:</strong> ${escapeHtml(o.officer)}</p>
            <p class="office-meta">📍 ${escapeHtml(o.address)}</p>
            <p class="office-meta">🕒 ${escapeHtml(o.hours)}</p>
            <div class="office-actions">
              <a class="btn-primary-pill" href="${getGoogleMapsUrl(o)}" target="_blank" rel="noopener noreferrer" style="padding:7px 14px;font-size:0.78rem;text-decoration:none;">Get Directions ↗</a>
              <button class="btn-outline-pill js-office-dir-btn" data-office-id="${escapeHtml(o.id)}" type="button" style="padding:6px 12px;font-size:0.76rem;">Map Preview</button>
              <a class="call-chip" href="tel:${escapeHtml(o.phone)}">📞 ${escapeHtml(o.phone)}</a>
            </div>
          </div>
          <div class="mini-map-preview js-office-dir-btn" data-office-id="${escapeHtml(o.id)}" role="button" tabindex="0" aria-label="Preview map for ${escapeHtml(o.name)}">
            ${buildMiniMapSvg(o)}
          </div>
        </article>
      `
      )
      .join("");

    $$(".js-office-dir-btn", grid).forEach((el) => {
      el.addEventListener("click", () => openOfficeDirectionsModal(el.dataset.officeId));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openOfficeDirectionsModal(el.dataset.officeId);
        }
      });
    });
  }

  function openOfficeDirectionsModal(officeId) {
    const office = DATA.publicOffices.find((o) => o.id === officeId);
    if (!office) return;

    const mapsUrl = getGoogleMapsUrl(office);

    const modal = $("#detailModal");
    const content = $("#detailModalContent");
    content.innerHTML = `
      <span class="office-badge">${escapeHtml(office.type)} • ${escapeHtml(office.district)}</span>
      <h2 id="detailModalTitle" style="margin:6px 0 4px;font-size:1.18rem;">${escapeHtml(office.name)}</h2>
      <p style="margin:0 0 12px;color:var(--text-secondary);font-size:0.86rem;">📍 ${escapeHtml(office.address)}</p>

      <div style="border-radius:14px;overflow:hidden;border:1px solid var(--border-subtle);margin-bottom:14px;background:#E9F2EA;">
        <svg viewBox="0 0 460 180" style="width:100%;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg">
          <rect width="460" height="180" fill="#EAF3EC"/>
          <path d="M0 50 L460 72 M0 132 L460 118 M110 0 L135 180 M310 0 L285 180" stroke="#FFFFFF" stroke-width="10"/>
          <path d="M60 140 Q180 120 290 76" fill="none" stroke="#0B4F32" stroke-width="4" stroke-dasharray="7 5"/>
          <circle cx="60" cy="140" r="8" fill="#195BB5"/>
          <text x="60" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="#195BB5">Your Area</text>
          <path d="M290 42 C278 42 268 52 268 64 C268 80 290 100 290 100 C290 100 312 80 312 64 C312 52 302 42 290 42 Z" fill="#D9383A"/>
          <circle cx="290" cy="64" r="7" fill="#FFFFFF"/>
          <rect x="200" y="108" width="180" height="26" rx="13" fill="#0B4F32"/>
          <text x="290" y="125" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">${escapeHtml(office.distanceKm)} • Approx. 8–12 mins</text>
        </svg>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.84rem;margin-bottom:16px;">
        <div style="background:var(--bg-page);padding:10px;border-radius:10px;">
          <strong>Landline</strong><br/>
          <a href="tel:${escapeHtml(office.phone)}">${escapeHtml(office.phone)}</a>
        </div>
        <div style="background:var(--bg-page);padding:10px;border-radius:10px;">
          <strong>Helpline / Mobile</strong><br/>
          <a href="tel:${escapeHtml(office.mobile)}">${escapeHtml(office.mobile)}</a>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary-pill" style="text-decoration:none;">
          Open in Google Maps ↗
        </a>
        <a href="tel:${escapeHtml(office.phone)}" class="btn-outline-pill" style="text-decoration:none;">
          Call Office Now
        </a>
      </div>
    `;
    modal.classList.remove("hidden");
  }

  /* ---------- Complaint Center & Grievance Tracker ---------- */
  function updateComplaintStepper(stepNumber) {
    state.complaintStep = stepNumber;
    const badge = $("#currentStepBadge");
    if (badge) badge.textContent = `Step ${stepNumber} of 4`;

    $$("#complaintStepper .step-item").forEach((el) => {
      const s = Number(el.dataset.step);
      el.classList.toggle("active", s === stepNumber);
      el.classList.toggle("completed", s < stepNumber);
    });
  }

  function renderComplaintCategories() {
    const list = $("#complaintCategoryList");
    if (!list) return;

    list.innerHTML = DATA.complaintCategories
      .map(
        (cat) => `
        <button
          class="category-row-btn ${state.selectedComplaintCategory.id === cat.id ? "selected" : ""}"
          data-cat-id="${escapeHtml(cat.id)}"
          type="button"
        >
          <div class="cat-row-left">
            <span class="cat-row-icon" aria-hidden="true">${cat.icon}</span>
            <div>
              <strong>${escapeHtml(cat.title)}</strong>
              <small>${escapeHtml(cat.subtitle)}</small>
            </div>
          </div>
          <span aria-hidden="true">›</span>
        </button>
      `
      )
      .join("");

    const portalBtn = $("#goOfficialPortalBtn");
    if (portalBtn && state.selectedComplaintCategory) {
      portalBtn.href = state.selectedComplaintCategory.portalUrl;
      portalBtn.textContent = `Go to ${state.selectedComplaintCategory.title} Portal →`;
    }

    $$(".category-row-btn", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = DATA.complaintCategories.find((c) => c.id === btn.dataset.catId);
        if (found) {
          state.selectedComplaintCategory = found;
          state.complaintTrackerMode = false;
          updateComplaintStepper(2);
          renderComplaintCategories();
          renderComplaintWorkspace();
        }
      });
    });
  }

  function renderComplaintWorkspace(activeTicket = null) {
    const workspace = $("#complaintWorkspace");
    if (!workspace) return;

    if (state.complaintTrackerMode || activeTicket) {
      updateComplaintStepper(4);
      const ticketToShow = activeTicket || state.complaints[0];
      workspace.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <h3 style="margin:0;">Track Grievance Status</h3>
          <button id="backToNewComplaintBtn" class="text-link-btn" type="button">+ Register New Complaint</button>
        </div>

        <form id="trackLookupForm" style="display:flex;gap:8px;margin-bottom:14px;">
          <input id="trackIdInput" type="text" placeholder="Enter Tracking ID (e.g. BIH-STM-2026-41082)" value="${escapeHtml(ticketToShow ? ticketToShow.id : "")}" style="flex:1;border:1px solid var(--border-strong);border-radius:10px;padding:8px 12px;" />
          <button class="btn-primary-pill" type="submit">Track</button>
        </form>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
          <span style="font-size:0.76rem;color:var(--text-muted);">Quick lookup:</span>
          ${state.complaints
            .slice(0, 3)
            .map(
              (c) => `<button type="button" class="prompt-chip js-sample-ticket-btn" data-ticket-id="${escapeHtml(c.id)}">${escapeHtml(c.id)}</button>`
            )
            .join("")}
        </div>

        <div id="trackerResultArea">
          ${ticketToShow ? renderTrackingTicketHtml(ticketToShow) : ""}
        </div>
      `;

      $("#backToNewComplaintBtn").addEventListener("click", () => {
        state.complaintTrackerMode = false;
        updateComplaintStepper(2);
        renderComplaintWorkspace();
      });

      $$(".js-sample-ticket-btn", workspace).forEach((b) => {
        b.addEventListener("click", async () => {
          $("#trackIdInput").value = b.dataset.ticketId;
          await performComplaintLookup(b.dataset.ticketId);
        });
      });

      $("#trackLookupForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const val = $("#trackIdInput").value.trim().toUpperCase();
        if (!val) return;
        await performComplaintLookup(val);
      });
      return;
    }

    async function performComplaintLookup(trackingId) {
      const resultArea = $("#trackerResultArea");
      if (!resultArea) return;
      resultArea.innerHTML = `<div class="empty-state"><p>Checking live status for <strong>${escapeHtml(trackingId)}</strong>...</p></div>`;

      try {
        const remote = await SUPA.trackComplaint(trackingId);
        if (remote) {
          const normalized = {
            id: remote.tracking_id,
            category: remote.category,
            department: remote.department,
            block: `${remote.block}`,
            summary: remote.summary,
            status: remote.status,
            submittedOn: new Date(remote.created_at).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            }),
            steps: Array.isArray(remote.steps) ? remote.steps : []
          };
          resultArea.innerHTML = renderTrackingTicketHtml(normalized);
          return;
        }
      } catch (_) {
        // Fallback to in-memory records if offline
      }

      const found = state.complaints.find((c) => c.id.toUpperCase() === trackingId.toUpperCase());
      resultArea.innerHTML = found
        ? renderTrackingTicketHtml(found)
        : `<div class="empty-state"><p>No record found for <strong>${escapeHtml(trackingId)}</strong>. Try one of the sample IDs above or register a new complaint.</p></div>`;
    }

    const cat = state.selectedComplaintCategory;
    const blocks = (DATA.districts[state.district] || DATA.districts.Sitamarhi).blocks;

    workspace.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;">
        <div>
          <span class="office-badge">${cat.icon} ${escapeHtml(cat.title)} • SLA: ${escapeHtml(cat.slaDays)}</span>
          <h3 style="margin:4px 0 2px;">Submit Grievance to ${escapeHtml(state.district)} Department</h3>
          <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);"><strong>Routed Department:</strong> ${escapeHtml(cat.department)}</p>
        </div>
      </div>

      <form id="complaintSubmitForm" class="form-grid">
        <div class="form-field">
          <label for="cmpName">Citizen Full Name *</label>
          <input id="cmpName" type="text" required placeholder="e.g. Ramesh Kumar" />
        </div>
        <div class="form-field">
          <label for="cmpPhone">Mobile Number *</label>
          <input id="cmpPhone" type="tel" required pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile number" />
        </div>
        <div class="form-field">
          <label for="cmpBlock">Block / Urban Area (${escapeHtml(state.district)})</label>
          <select id="cmpBlock">
            ${blocks.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("")}
          </select>
        </div>
        <div class="form-field">
          <label for="cmpRef">Application / Ration / Case No. (Optional)</label>
          <input id="cmpRef" type="text" placeholder="e.g. BRCCO/2026/12345" />
        </div>
        <div class="form-field full-span">
          <label for="cmpSummary">Describe Your Issue *</label>
          <textarea id="cmpSummary" rows="3" required placeholder="Explain the issue, date, and office/shop details clearly..."></textarea>
        </div>
        <div class="form-field full-span" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
          <span id="cmpSubmitStatus" style="font-size:0.76rem;color:var(--text-muted);">✓ Saves to Supabase &amp; generates instant Tracking ID</span>
          <button id="cmpSubmitBtn" type="submit" class="btn-primary-pill">Submit Complaint &amp; Generate ID</button>
        </div>
      </form>
    `;

    $$("#complaintSubmitForm input, #complaintSubmitForm textarea").forEach((el) => {
      el.addEventListener("focus", () => updateComplaintStepper(3));
    });

    $("#complaintSubmitForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = $("#cmpSubmitBtn");
      const statusEl = $("#cmpSubmitStatus");
      const name = $("#cmpName").value.trim();
      const mobile = $("#cmpPhone").value.trim();
      const block = $("#cmpBlock").value;
      const referenceNo = $("#cmpRef").value.trim();
      const summary = $("#cmpSummary").value.trim();
      const code = state.district.slice(0, 3).toUpperCase();
      const randomNum = Math.floor(10000 + Math.random() * 89999);
      const newId = `BIH-${code}-2026-${randomNum}`;
      const stepsPayload = [
        { label: "Complaint Registered via Jan Sahayak", time: "Just now" },
        { label: `Assigned to ${cat.department}`, time: "Automated Routing" },
        { label: `Expected SLA: ${cat.slaDays}`, time: "Pending officer review" }
      ];

      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
      statusEl.textContent = "Saving grievance to Jan Sahayak backend...";

      try {
        await SUPA.insertRecord("complaints", {
          tracking_id: newId,
          category: cat.title,
          department: `${cat.department} (${state.district})`,
          district: state.district,
          block: `${block}, ${state.district}`,
          citizen_name: name,
          mobile,
          reference_no: referenceNo || null,
          summary,
          status: "Registered — Routed to Nodal Officer",
          sla_days: cat.slaDays,
          steps: stepsPayload
        });

        const newTicket = {
          id: newId,
          category: cat.title,
          department: `${cat.department} (${state.district})`,
          citizenName: name,
          block: `${block}, ${state.district}`,
          summary,
          status: "Registered — Saved in Backend",
          submittedOn: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }),
          steps: stepsPayload
        };

        state.complaints.unshift(newTicket);
        state.complaintTrackerMode = true;
        renderComplaintWorkspace(newTicket);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Complaint & Generate ID";
        statusEl.style.color = "var(--danger-text)";
        statusEl.textContent = `Submission failed: ${err.message}`;
      }
    });
  }

  function renderTrackingTicketHtml(ticket) {
    return `
      <div class="tracking-ticket-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <strong>${escapeHtml(ticket.category)} • ${escapeHtml(ticket.block)}</strong>
          <span class="step-status-pill">${escapeHtml(ticket.status)}</span>
        </div>
        <div class="tracking-id-box">
          <span>Tracking ID: ${escapeHtml(ticket.id)}</span>
          <span style="font-size:0.75rem;font-family:var(--font-sans);">Filed: ${escapeHtml(ticket.submittedOn)}</span>
        </div>
        <p style="margin:6px 0;font-size:0.84rem;"><strong>Department:</strong> ${escapeHtml(ticket.department)}</p>
        <p style="margin:4px 0;font-size:0.84rem;color:var(--text-secondary);"><strong>Issue:</strong> ${escapeHtml(ticket.summary)}</p>
        <ul class="timeline-list">
          ${ticket.steps
            .map(
              (st) => `<li><strong>${escapeHtml(st.label)}</strong><div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(st.time)}</div></li>`
            )
            .join("")}
        </ul>
      </div>
    `;
  }

  function openEscalationModal() {
    const cat = state.selectedComplaintCategory;
    const modal = $("#detailModal");
    const content = $("#detailModalContent");
    const latestTicketId = state.complaints[0] ? state.complaints[0].id : "";
    content.innerHTML = `
      <span class="office-badge" style="background:var(--danger-soft);color:var(--danger-text);">Escalation Channel • Bihar Lok Shikayat</span>
      <h2 id="detailModalTitle" style="margin:6px 0;font-size:1.18rem;">Escalate Unresolved Complaint</h2>
      <p style="font-size:0.86rem;color:var(--text-secondary);">
        If your ${escapeHtml(cat.title)} grievance has exceeded the SLA (${escapeHtml(cat.slaDays)}), escalate directly to the appellate authority in <strong>${escapeHtml(state.district)}</strong>:
      </p>
      <div style="background:var(--bg-page);border:1px solid var(--border-subtle);border-radius:12px;padding:12px;margin:12px 0;font-size:0.86rem;">
        <div><strong>Appellate Officer:</strong> ${escapeHtml(cat.escalationOfficer)}</div>
        <div style="margin-top:4px;"><strong>District Helpline:</strong> ${(DATA.districts[state.district] || DATA.districts.Sitamarhi).helpline}</div>
        <div style="margin-top:4px;"><strong>State Lok Shikayat Toll-Free:</strong> 1800-345-6284</div>
      </div>

      <form id="escalationSubmitForm" class="form-grid" style="margin-top:12px;">
        <div class="form-field">
          <label for="escName">Citizen Name *</label>
          <input id="escName" type="text" required placeholder="Full name" />
        </div>
        <div class="form-field">
          <label for="escMobile">Mobile Number *</label>
          <input id="escMobile" type="tel" required pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile" />
        </div>
        <div class="form-field full-span">
          <label for="escTracking">Tracking ID (Optional)</label>
          <input id="escTracking" type="text" value="${escapeHtml(latestTicketId)}" placeholder="e.g. BIH-STM-2026-41082" />
        </div>
        <div class="form-field full-span">
          <label for="escReason">Reason for Escalation *</label>
          <textarea id="escReason" rows="2" required placeholder="e.g. No action taken within SLA, urgent intervention requested..."></textarea>
        </div>
        <div class="form-field full-span" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button id="escalateConfirmBtn" class="btn-primary-pill" type="submit">Log Escalation Request</button>
          <a href="https://lokshikayat.bihar.gov.in/" target="_blank" rel="noopener noreferrer" class="btn-outline-pill" style="text-decoration:none;">
            Bihar Lok Shikayat Portal ↗
          </a>
        </div>
      </form>
      <p id="escalateFeedback" class="hidden" style="margin-top:12px;color:var(--green-deep);font-weight:700;font-size:0.85rem;"></p>
    `;
    modal.classList.remove("hidden");

    $("#escalationSubmitForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#escalateConfirmBtn");
      const fb = $("#escalateFeedback");
      btn.disabled = true;
      btn.textContent = "Logging...";
      fb.classList.add("hidden");

      try {
        await SUPA.insertRecord("complaint_escalations", {
          tracking_id: $("#escTracking").value.trim() || null,
          category: cat.title,
          district: state.district,
          appellate_officer: cat.escalationOfficer,
          citizen_name: $("#escName").value.trim(),
          mobile: $("#escMobile").value.trim(),
          reason: $("#escReason").value.trim()
        });
        fb.style.color = "var(--green-deep)";
        fb.textContent = `✓ Escalation saved in Supabase and flagged for ${cat.escalationOfficer} (${state.district}).`;
        fb.classList.remove("hidden");
        $("#escalationSubmitForm").reset();
      } catch (err) {
        fb.style.color = "var(--danger-text)";
        fb.textContent = `Failed to log escalation: ${err.message}`;
        fb.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Log Escalation Request";
      }
    });
  }

  /* ---------- AI Sahayak Chat Engine ---------- */
  const AI_QUICK_SUGGESTIONS = [
    { label: "Scholarships & Eligibility", prompt: "Am I eligible for a scholarship?" },
    { label: "Caste / Income / Residence Cert", prompt: "How to apply for a caste/income certificate?" },
    { label: "PM-KISAN & Seed Subsidy", prompt: "PM-KISAN & farmer subsidy help" },
    { label: "Student Credit Card & Loans", prompt: "Student Credit Card & Mudra loan" },
    { label: "Ration Card & Pension", prompt: "Ration card & old age pension eligibility" },
    { label: "File FIR / Complaint", prompt: "How to register a complaint or police FIR?" }
  ];

  function seedInitialChat() {
    state.chatMessages = [
      {
        role: "bot",
        type: "plain",
        text: "Hello! I am your AI Sahayak. Ask me anything about government schemes, certificates, farmer subsidies, loans, ration cards, or complaints."
      },
      {
        role: "user",
        text: "Am I eligible for a scholarship?"
      },
      {
        role: "bot",
        type: "structured",
        data: DATA.aiKnowledgeBase[0]
      }
    ];
    renderChatMessages();
  }

  function renderInlineChipsHtml(chips) {
    return `
      <div class="bot-inline-chips">
        ${chips
          .map(
            (c) =>
              `<button type="button" class="prompt-chip js-inline-prompt-chip" data-inline-prompt="${escapeHtml(
                c.prompt
              )}">${escapeHtml(c.label)}</button>`
          )
          .join("")}
      </div>
    `;
  }

  function renderChatMessages() {
    const area = $("#aiMessagesArea");
    if (!area) return;

    area.innerHTML = state.chatMessages
      .map((msg) => {
        if (msg.role === "user") {
          return `
            <div class="chat-row user">
              <div class="chat-bubble">${escapeHtml(msg.text)}</div>
            </div>
          `;
        }

        if (msg.type === "typing") {
          return `
            <div class="chat-row bot" aria-label="AI Sahayak is typing">
              <div class="chat-bot-badge" aria-hidden="true">🤖</div>
              <div class="chat-bubble">
                <div class="bot-typing-dots"><span></span><span></span><span></span></div>
              </div>
            </div>
          `;
        }

        if (msg.type === "structured" && msg.data) {
          const d = msg.data;
          return `
            <div class="chat-row bot">
              <div class="chat-bot-badge" aria-hidden="true">🤖</div>
              <div class="chat-bubble">
                <div>${escapeHtml(d.intro)}</div>
                <ul class="bot-checklist">
                  <li>✅ <strong>Step-by-step guidance:</strong> ${escapeHtml(d.steps)}</li>
                  <li>✅ <strong>Required documents:</strong> ${escapeHtml(d.documents)}</li>
                  <li>✅ <strong>Official portal:</strong> ${escapeHtml(d.portalLabel)}</li>
                </ul>
                <div class="bot-verified-strip">Last verified: ${escapeHtml(d.verifiedDate)}</div>
                <a class="bot-portal-link" href="${escapeHtml(d.portalUrl)}" target="_blank" rel="noopener noreferrer">
                  View Official Portal → ↗
                </a>
              </div>
            </div>
          `;
        }

        if (msg.type === "chips") {
          return `
            <div class="chat-row bot">
              <div class="chat-bot-badge" aria-hidden="true">🤖</div>
              <div class="chat-bubble">
                <div>${escapeHtml(msg.text)}</div>
                ${renderInlineChipsHtml(msg.chips || AI_QUICK_SUGGESTIONS)}
              </div>
            </div>
          `;
        }

        return `
          <div class="chat-row bot">
            <div class="chat-bot-badge" aria-hidden="true">🤖</div>
            <div class="chat-bubble">${escapeHtml(msg.text)}</div>
          </div>
        `;
      })
      .join("");

    $$(".js-inline-prompt-chip", area).forEach((chip) => {
      chip.addEventListener("click", () => {
        sendUserChatMessage(chip.dataset.inlinePrompt, "chip");
      });
    });

    area.scrollTop = area.scrollHeight;
  }

  function matchesTerm(normalizedText, term) {
    const t = term.toLowerCase();
    // Use substring for non-ASCII (Devanagari) or multi-word phrases, strict word boundary for ASCII words
    if (/[^\x00-\x7F]/.test(t) || t.includes(" ") || t.includes("-") || t.includes("/")) {
      return normalizedText.includes(t);
    }
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(normalizedText);
  }

  function scoreKnowledgeEntry(normalizedText, entry) {
    let score = 0;
    if (Array.isArray(entry.phrases)) {
      for (const phrase of entry.phrases) {
        if (matchesTerm(normalizedText, phrase)) score += 5;
      }
    }
    if (Array.isArray(entry.keywords)) {
      for (const kw of entry.keywords) {
        if (matchesTerm(normalizedText, kw)) score += 2;
      }
    }
    return score;
  }

  function findAiResponse(userText) {
    const raw = userText.trim();
    const q = raw.toLowerCase().replace(/\s+/g, " ");

    // 1. Score all domain knowledge intents first
    let bestEntry = null;
    let bestScore = 0;
    for (const entry of DATA.aiKnowledgeBase) {
      const s = scoreKnowledgeEntry(q, entry);
      if (s > bestScore) {
        bestScore = s;
        bestEntry = entry;
      }
    }

    // 2. Check for Nearby Public Office / District Help Desk intent
    const officeTerms = ["office", "offices", "help desk", "collectorate", "directions", "nearest", "nearby", "location", "address", "contact", "phone", "sitamarhi", "muzaffarpur", "sheohar", "darbhanga", "madhubani", "patna"];
    const officeScore = officeTerms.reduce((acc, term) => (matchesTerm(q, term) ? acc + 2 : acc), 0);

    if (officeScore > bestScore && officeScore > 0) {
      const offices = getDistrictOffices(state.district);
      const policeOff = offices.find((o) => o.type === "Police Station") || offices[0];
      const blockOff = offices.find((o) => o.type === "Block Office") || offices[1] || offices[0];
      return {
        role: "bot",
        type: "structured",
        data: {
          intro: `Here are verified public office contacts for ${state.district}, Bihar:`,
          steps: `Nearest Police Station: ${policeOff.name} (${policeOff.phone}). Block Office: ${blockOff.name} (${blockOff.phone}). Open the Nearby Offices tab for Google Maps directions.`,
          documents: `Carry Aadhaar Card & any RTPS / application receipt when visiting (${policeOff.address}).`,
          portalLabel: `${state.district} District Administration Portal`,
          portalUrl: "https://sitamarhi.nic.in/",
          verifiedDate: DATA.lastUpdated
        }
      };
    }

    // 3. Return highest-scoring verified scheme/service intent
    if (bestEntry && bestScore > 0) {
      if (bestEntry.id === "police_complaints" && !matchesTerm(q, "police") && !matchesTerm(q, "fir") && !matchesTerm(q, "cyber")) {
        return {
          role: "bot",
          type: "structured",
          data: {
            ...bestEntry,
            portalLabel: "Bihar Lok Shikayat Nivaran Portal",
            portalUrl: "https://lokshikayat.bihar.gov.in/"
          }
        };
      }
      return { role: "bot", type: "structured", data: bestEntry };
    }

    // 4. Greetings, Thanks & General Help (when no specific scheme was matched)
    const thankTerms = ["thanks", "thank you", "thankyou", "thx", "dhanyawad", "shukriya"];
    if (thankTerms.some((t) => matchesTerm(q, t))) {
      return {
        role: "bot",
        type: "chips",
        text: `You're welcome! Let me know if you need help with any Bihar government service in ${state.district}. You can also pick a quick topic below:`,
        chips: AI_QUICK_SUGGESTIONS.slice(0, 4)
      };
    }

    const greetTerms = ["hi", "hello", "hey", "namaste", "good morning", "good afternoon", "good evening", "help", "who are you", "what can you do", "menu", "options"];
    if (greetTerms.some((t) => matchesTerm(q, t))) {
      return {
        role: "bot",
        type: "chips",
        text: `Namaste! I am AI Sahayak for ${state.district}, Bihar. I can guide you on eligibility, required documents, and official portals. Choose a topic or type your question:`,
        chips: AI_QUICK_SUGGESTIONS
      };
    }

    // 5. Smart Polite Fallback (no match found)
    return {
      role: "bot",
      type: "chips",
      text: `I couldn't find an exact government scheme or service matching "${raw}". Try rephrasing with a topic like scholarships, RTPS certificates, PM-KISAN, loans, ration card, or complaints — or select one below:`,
      chips: AI_QUICK_SUGGESTIONS
    };
  }

  let aiReplyTimer = null;

  function sendUserChatMessage(text, channel = "chat") {
    const trimmed = text.trim();
    if (!trimmed) return;

    // Remove any lingering typing indicator before appending user message
    state.chatMessages = state.chatMessages.filter((m) => m.type !== "typing");
    state.chatMessages.push({ role: "user", text: trimmed });
    state.chatMessages.push({ role: "bot", type: "typing" });
    renderChatMessages();

    const reply = findAiResponse(trimmed);
    const matchedTopic =
      reply && reply.data
        ? reply.data.portalLabel
        : reply.type === "chips"
        ? "Greeting / Topic Suggestions"
        : null;
    const portalUrl = reply && reply.data ? reply.data.portalUrl : null;

    SUPA.insertRecord("ai_inquiries", {
      district: state.district,
      persona: state.persona,
      query_text: trimmed,
      matched_topic: matchedTopic,
      portal_url: portalUrl,
      channel
    }).catch(() => {});

    if (aiReplyTimer) clearTimeout(aiReplyTimer);
    aiReplyTimer = setTimeout(() => {
      state.chatMessages = state.chatMessages.filter((m) => m.type !== "typing");
      state.chatMessages.push(reply);
      renderChatMessages();
    }, 450);
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    window.addEventListener("resize", syncAiMount);

    // Top Nav & Mobile Bottom Nav & Jump buttons
    $$("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    $$("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.jump));
    });

    window.addEventListener("popstate", () => {
      const targetView = resolveInitialViewFromUrl();
      switchView(targetView, { pushState: false });
    });

    $("#brandHomeBtn").addEventListener("click", () => switchView("home"));
    $("#brandHomeBtn").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        switchView("home");
      }
    });

    // District Selector
    $("#districtSelect").addEventListener("change", (e) => setDistrict(e.target.value));
    $("#mobileLocTrigger").addEventListener("click", () => {
      const districts = Object.keys(DATA.districts);
      const next = districts[(districts.indexOf(state.district) + 1) % districts.length];
      setDistrict(next);
    });

    function dismissWelcomeModal() {
      $("#welcomeModal").classList.add("hidden");
      try { localStorage.setItem("jan_sahayak_welcomed", "1"); } catch (_) {}
    }

    // Welcome Modal & Persona Switchers
    $$("[data-select-persona]").forEach((tile) => {
      tile.addEventListener("click", () => {
        setPersona(tile.dataset.selectPersona);
        dismissWelcomeModal();
      });
    });

    $("#continueAllBtn").addEventListener("click", () => {
      setPersona("all");
      dismissWelcomeModal();
    });

    $("#closeWelcomeModalBtn").addEventListener("click", dismissWelcomeModal);

    $("#openWelcomeModalBtn").addEventListener("click", () => {
      $("#welcomeModal").classList.remove("hidden");
    });

    $("#personaSwitchBtn").addEventListener("click", () => {
      $("#welcomeModal").classList.remove("hidden");
    });

    $("#mobilePersonaBtn").addEventListener("click", () => {
      $("#welcomeModal").classList.remove("hidden");
    });

    $$("#inlinePersonaRow .persona-pill").forEach((pill) => {
      pill.addEventListener("click", () => setPersona(pill.dataset.persona));
    });

    // Notifications Dropdown
    $("#notifBellBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const dd = $("#notifDropdown");
      const hidden = dd.classList.toggle("hidden");
      $("#notifBellBtn").setAttribute("aria-expanded", String(!hidden));
    });

    $("#markReadBtn").addEventListener("click", () => {
      state.notifications.forEach((n) => (n.unread = false));
      renderNotifications();
    });

    document.addEventListener("click", (e) => {
      const dd = $("#notifDropdown");
      if (dd && !dd.classList.contains("hidden") && !e.target.closest(".notif-wrapper")) {
        dd.classList.add("hidden");
      }
      const sr = $("#homeSearchResults");
      if (sr && !sr.classList.contains("hidden") && !e.target.closest(".home-hero-top")) {
        sr.classList.add("hidden");
      }
    });

    // Search & Voice
    $("#globalSearchInput").addEventListener("input", (e) => handleGlobalSearch(e.target.value));
    $("#homeVoiceBtn").addEventListener("click", () => {
      triggerVoiceSimulation("#globalSearchInput", (text) => handleGlobalSearch(text));
    });

    // Carousel Controls
    $("#prevSlideBtn").addEventListener("click", () => {
      state.featuredIndex =
        (state.featuredIndex - 1 + DATA.featuredBanners.length) % DATA.featuredBanners.length;
      renderFeaturedBanner();
      restartCarousel();
    });
    $("#nextSlideBtn").addEventListener("click", () => {
      state.featuredIndex = (state.featuredIndex + 1) % DATA.featuredBanners.length;
      renderFeaturedBanner();
      restartCarousel();
    });

    // Quick Actions
    $("#seeAllServicesBtn").addEventListener("click", () => switchView("services"));
    $$(".quick-action-card").forEach((card) => {
      card.addEventListener("click", () => {
        const action = card.dataset.action;
        if (action === "find-scheme") {
          state.schemeFilter = state.persona === "all" ? "All" : state.persona;
          renderSchemesDirectory();
          switchView("services");
        } else if (action === "apply-docs") {
          state.schemeFilter = "Common People";
          state.schemeSearch = "";
          $$("#schemeFilterTabs .filter-tab").forEach((t) =>
            t.classList.toggle("active", t.dataset.category === "Common People")
          );
          renderSchemesDirectory();
          switchView("services");
          openSchemeModal("sch-certificates");
        } else if (action === "register-complaint") {
          switchView("complaints");
        }
      });
    });

    // Nearby Help Allow Location
    $("#allowLocationBtn").addEventListener("click", handleAllowLocation);

    // Schemes Filters
    $$("#schemeFilterTabs .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.schemeFilter = tab.dataset.category;
        $$("#schemeFilterTabs .filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        renderSchemesDirectory();
      });
    });

    $("#schemesSearchInput").addEventListener("input", (e) => {
      state.schemeSearch = e.target.value;
      renderSchemesDirectory();
    });

    $("#resetSchemeFiltersBtn").addEventListener("click", () => {
      state.schemeFilter = "All";
      state.schemeSearch = "";
      $("#schemesSearchInput").value = "";
      $$("#schemeFilterTabs .filter-tab").forEach((t) =>
        t.classList.toggle("active", t.dataset.category === "All")
      );
      renderSchemesDirectory();
    });

    // Offices Filters
    $$("#officeFilterPills .filter-tab").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.officeFilter = pill.dataset.officeType;
        $$("#officeFilterPills .filter-tab").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        renderOffices();
      });
    });

    $("#officeSearchInput").addEventListener("input", (e) => {
      state.officeSearch = e.target.value;
      renderOffices();
    });

    // Complaint Center Controls
    $("#toggleTrackerModeBtn").addEventListener("click", () => {
      state.complaintTrackerMode = !state.complaintTrackerMode;
      renderComplaintWorkspace();
    });
    $("#escalateComplaintBtn").addEventListener("click", openEscalationModal);

    // AI Chat Controls
    $("#aiChatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#aiChatInput");
      if (!input.value.trim()) return;
      sendUserChatMessage(input.value);
      input.value = "";
    });

    $("#aiVoiceBtn").addEventListener("click", () => {
      triggerVoiceSimulation("#aiChatInput", (text) => {
        sendUserChatMessage(text, "voice");
        $("#aiChatInput").value = "";
      });
    });

    $$("#aiSuggestedChips .prompt-chip").forEach((chip) => {
      chip.addEventListener("click", () => sendUserChatMessage(chip.dataset.prompt, "chip"));
    });

    // Home Citizen Help & Scheme Inquiry Form
    const citizenForm = $("#citizenInquiryForm");
    if (citizenForm) {
      citizenForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = $("#inqSubmitBtn");
        const box = $("#inqConfirmationBox");
        const name = $("#inqName").value.trim();
        const mobile = $("#inqMobile").value.trim();
        const topic = $("#inqTopic").value;
        const email = $("#inqEmail").value.trim();
        const notes = $("#inqNotes").value.trim();
        const code = state.district.slice(0, 3).toUpperCase();
        const inquiryRef = `INQ-${code}-2026-${Math.floor(10000 + Math.random() * 89999)}`;

        btn.disabled = true;
        btn.textContent = "Saving...";
        box.classList.add("hidden");

        try {
          await SUPA.insertRecord("scheme_inquiries", {
            inquiry_ref: inquiryRef,
            scheme_title: topic,
            persona: state.persona,
            district: state.district,
            citizen_name: name,
            mobile,
            email: email || null,
            notes
          });

          box.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <strong>✓ Inquiry Saved to Supabase Backend</strong>
              <span class="step-status-pill">Assigned to ${escapeHtml(state.district)} Help Desk</span>
            </div>
            <div class="tracking-id-box">
              <span>Inquiry Ref: ${escapeHtml(inquiryRef)}</span>
              <span style="font-size:0.75rem;font-family:var(--font-sans);">${escapeHtml(topic)}</span>
            </div>
            <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">Thank you, <strong>${escapeHtml(name)}</strong>. Your inquiry has been recorded.</p>
          `;
          box.classList.remove("hidden");
          citizenForm.reset();
        } catch (err) {
          box.innerHTML = `<p style="margin:0;color:var(--danger-text);font-weight:700;font-size:0.84rem;">Could not save inquiry: ${escapeHtml(err.message)}</p>`;
          box.classList.remove("hidden");
        } finally {
          btn.disabled = false;
          btn.textContent = "Submit Inquiry";
        }
      });
    }

    $("#clearChatBtn").addEventListener("click", seedInitialChat);

    // Detail Modal Close
    $("#closeDetailModalBtn").addEventListener("click", () => {
      $("#detailModal").classList.add("hidden");
    });
    $("#detailModal").addEventListener("click", (e) => {
      if (e.target.id === "detailModal") $("#detailModal").classList.add("hidden");
    });
    $("#welcomeModal").addEventListener("click", (e) => {
      if (e.target.id === "welcomeModal") {
        $("#welcomeModal").classList.add("hidden");
        try { localStorage.setItem("jan_sahayak_welcomed", "1"); } catch (_) {}
      }
    });
  }

  /* ---------- Init ---------- */
  function init() {
    syncAiMount();
    renderNotifications();
    renderFeaturedBanner();
    restartCarousel();
    renderHomeSchemes();
    renderSchemesDirectory();
    renderNearbyHelp();
    renderOffices();
    renderComplaintCategories();
    updateComplaintStepper(1);
    renderComplaintWorkspace();
    seedInitialChat();
    bindEvents();

    const initialView = resolveInitialViewFromUrl();
    if (initialView !== "home") {
      switchView(initialView, { pushState: false });
    } else {
      let alreadyWelcomed = false;
      try { alreadyWelcomed = localStorage.getItem("jan_sahayak_welcomed") === "1"; } catch (_) {}
      if (!alreadyWelcomed) {
        $("#welcomeModal").classList.remove("hidden");
      }
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
