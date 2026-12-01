// Travel With Manish — Interactive Travel Planner Logic
(function () {
  "use strict";

  const PLANS = window.TWM_PLANS || [];
  const ROUTES = window.TWM_ROUTES || {};
  const STORAGE_KEY = "twm_custom_timings_v1";

  let activePlanId = "option2"; // Highlight Option 2 (Recommended) by default
  let activeMapPlanId = "option2";
  let selectedCtaPlanId = "option2";
  let comparedPlanId = null;
  let editTimingsMode = false;
  let customTimings = loadCustomTimings();

  // Leaflet map state
  let mapInstance = null;
  let mapLayerGroup = null;

  function loadCustomTimings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveCustomTimings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customTimings));
    } catch (e) {
      // ignore storage errors
    }
  }

  function formatINR(amount) {
    return "₹" + Math.round(amount).toLocaleString("en-IN");
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // ==================== 1. RENDER 3 PLAN CARDS ====================
  function renderPlanCards() {
    const container = document.getElementById("plans-grid");
    if (!container) return;

    container.innerHTML = PLANS.map((plan) => {
      const snowDots = Array.from({ length: 5 }, (_, idx) =>
        `<span class="snow-dot ${idx < plan.snowLevel ? "filled" : ""}" aria-hidden="true"></span>`
      ).join("");

      const badgeHtml = plan.badges
        .map((b) => {
          const cls =
            b === "Recommended Plan" || b === "Best for Snow"
              ? "badge-gold"
              : b === "Less Road Travel"
              ? "badge-teal"
              : "badge-slate";
          return `<span class="badge-pill ${cls}">${b}</span>`;
        })
        .join("");

      const highlightsHtml = plan.highlights
        .map((h) => `<span class="highlight-chip">${h}</span>`)
        .join("");

      const isCompared = comparedPlanId === plan.id;

      return `
        <article class="plan-card ${plan.recommended ? "recommended" : ""}" data-plan-id="${plan.id}">
          <div class="plan-media">
            <img src="${plan.image}" alt="${plan.imageAlt}" loading="lazy" width="1000" height="562" />
            <div class="plan-media-badges">
              <span class="option-chip">${plan.number}</span>
              <div class="tag-badges">${badgeHtml}</div>
            </div>
          </div>

          <div class="plan-body">
            <h3 class="plan-title">${plan.title}</h3>
            <p class="plan-desc">${plan.shortDescription}</p>

            <div class="highlights-list" aria-label="Destination highlights">
              ${highlightsHtml}
            </div>

            <div class="plan-metrics">
              <div class="metric-item">
                <span class="metric-label">Approx. Distance</span>
                <span class="metric-val">${plan.distance}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">Destinations</span>
                <span class="metric-val">${plan.destinationsCount}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">Snow Priority</span>
                <span class="metric-val">${plan.snowIndicator}</span>
                <div class="snow-meter" title="${plan.snowIndicator}">${snowDots}</div>
              </div>
              <div class="metric-item">
                <span class="metric-label">Road Intensity</span>
                <span class="metric-val">${plan.intensity}</span>
              </div>
              <div class="metric-item full">
                <span class="metric-label">Recommended Stays</span>
                <span class="metric-val">${plan.stays}</span>
              </div>
              <div class="metric-item full">
                <span class="metric-label">Estimated Travel Time</span>
                <span class="metric-val">${plan.travelTime}</span>
              </div>
            </div>

            <div class="plan-actions">
              <button type="button" class="btn ${plan.recommended ? "btn-gold" : "btn-primary"} btn-sm js-view-itinerary" data-plan="${plan.id}">
                View Full Itinerary
              </button>
              <button type="button" class="btn btn-outline btn-sm js-compare-plan ${isCompared ? "active-compare" : ""}" data-plan="${plan.id}">
                ${isCompared ? "Comparing ✓" : "Compare Plan"}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    container.querySelectorAll(".js-view-itinerary").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-plan");
        setActivePlan(id);
        setActiveMapPlan(id);
        document.getElementById("itineraries").scrollIntoView({ behavior: "smooth" });
      });
    });

    container.querySelectorAll(".js-compare-plan").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-plan");
        comparedPlanId = comparedPlanId === id ? null : id;
        renderPlanCards();
        highlightComparisonColumn(comparedPlanId);
        document.getElementById("compare").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ==================== 2. DETAILED DAY-WISE ITINERARY ====================
  function setActivePlan(planId) {
    activePlanId = planId;
    document.querySelectorAll(".js-itinerary-tab").forEach((tab) => {
      const isMatch = tab.getAttribute("data-plan") === planId;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    renderItineraryPanel();
  }

  function renderItineraryPanel() {
    const panel = document.getElementById("itinerary-panel");
    const plan = PLANS.find((p) => p.id === activePlanId);
    if (!panel || !plan) return;

    const daysHtml = plan.days
      .map((day, dIdx) => {
        const itemsHtml = day.schedule
          .map((item, sIdx) => {
            const key = `${plan.id}_d${dIdx}_s${sIdx}`;
            const displayTime = !item.fixed && customTimings[key] ? customTimings[key] : item.time;

            const timeControl =
              editTimingsMode && !item.fixed
                ? `<input type="text" class="time-edit-input js-time-input" data-key="${key}" value="${displayTime.replace(/"/g, "&quot;")}" aria-label="Edit time for ${item.activity}" />`
                : `<span class="timeline-time">${displayTime}</span>`;

            const badge = item.fixed
              ? `<span class="fixed-tag">Fixed Train</span>`
              : `<span class="indicative-tag">Indicative</span>`;

            return `
              <li class="timeline-item ${item.fixed ? "fixed-item" : ""}">
                <div class="timeline-time-row">
                  ${timeControl}
                  ${badge}
                </div>
                <p class="timeline-text">${item.activity}</p>
              </li>
            `;
          })
          .join("");

        return `
          <div class="day-card">
            <div class="day-header">
              <span class="day-pill">${day.dayLabel}</span>
              <h4 class="day-date">${day.date}</h4>
              <div class="day-route"><strong>Route:</strong> ${day.route}</div>
            </div>
            <ul class="timeline">${itemsHtml}</ul>
          </div>
        `;
      })
      .join("");

    const notesHtml = plan.importantNotes.map((n) => `<li>${n}</li>`).join("");

    panel.innerHTML = `
      <div class="itinerary-head">
        <div>
          <span class="option-chip" style="background: var(--accent);">${plan.number}${plan.recommended ? " • Recommended Plan" : ""}</span>
          <h3>${plan.title}</h3>
          <p><strong>Travel Theme:</strong> ${plan.theme}</p>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-end;">
          <span class="badge-pill badge-slate" style="border:1px solid var(--border-strong);">Estimated Road Distance: <strong>${plan.distance}</strong></span>
          <a href="#maps" class="btn btn-outline btn-sm js-jump-map" data-plan="${plan.id}">View Route on Map ↓</a>
        </div>
      </div>

      <div class="days-grid">${daysHtml}</div>

      <div class="notes-box" role="note">
        <h4>Important Notes &amp; December Weather Conditions (${plan.number})</h4>
        <ul>${notesHtml}</ul>
      </div>
    `;

    // Wire inline time editors
    panel.querySelectorAll(".js-time-input").forEach((input) => {
      input.addEventListener("input", () => {
        const key = input.getAttribute("data-key");
        customTimings[key] = input.value;
        saveCustomTimings();
      });
    });

    const jumpBtn = panel.querySelector(".js-jump-map");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        setActiveMapPlan(plan.id);
      });
    }
  }

  function setupItineraryControls() {
    document.querySelectorAll(".js-itinerary-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const id = tab.getAttribute("data-plan");
        setActivePlan(id);
        setActiveMapPlan(id);
      });
    });

    const toggleEditBtn = document.getElementById("toggle-edit-timings");
    const resetTimingsBtn = document.getElementById("reset-timings");

    if (toggleEditBtn) {
      toggleEditBtn.addEventListener("click", () => {
        editTimingsMode = !editTimingsMode;
        toggleEditBtn.textContent = editTimingsMode ? "Done Editing Timings ✓" : "Customize Indicative Timings";
        toggleEditBtn.classList.toggle("btn-primary", editTimingsMode);
        toggleEditBtn.classList.toggle("btn-outline", !editTimingsMode);
        renderItineraryPanel();
      });
    }

    if (resetTimingsBtn) {
      resetTimingsBtn.addEventListener("click", () => {
        customTimings = {};
        saveCustomTimings();
        renderItineraryPanel();
        showToast("Timings reset to default indicative schedule.");
      });
    }
  }

  // ==================== 3. INTERACTIVE LEAFLET ROUTE MAPS ====================
  function initMap() {
    const mapEl = document.getElementById("route-map");
    if (!mapEl || typeof L === "undefined") return;

    mapInstance = L.map("route-map", {
      scrollWheelZoom: false
    }).setView([33.45, 74.95], 8);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors • Road geometry via OSRM"
    }).addTo(mapInstance);

    mapLayerGroup = L.layerGroup().addTo(mapInstance);
    renderMapRoute(activeMapPlanId);
  }

  function setActiveMapPlan(planId) {
    activeMapPlanId = planId;
    document.querySelectorAll(".js-map-tab").forEach((tab) => {
      const isMatch = tab.getAttribute("data-plan") === planId;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    renderMapRoute(planId);
  }

  function renderMapRoute(planId) {
    const plan = PLANS.find((p) => p.id === planId);
    const routeData = ROUTES[planId];
    if (!plan || !routeData) return;

    // Update sidebar route overview
    const sidebar = document.getElementById("route-sidebar");
    if (sidebar) {
      const stopsListHtml = plan.routeOverview
        .map(
          (leg, idx) => `
          <li class="stop-row">
            <span class="stop-num">${idx + 1}</span>
            <div>
              <div class="stop-leg-title">${leg.from} → ${leg.to}</div>
              <div class="stop-leg-note">${leg.note}</div>
            </div>
            <span class="stop-km">${leg.approxKm}</span>
          </li>
        `
        )
        .join("");

      sidebar.innerHTML = `
        <span class="option-chip" style="align-self:flex-start; margin-bottom:10px; background:${plan.recommended ? "var(--gold)" : "var(--accent)"};">${plan.number} Route Overview</span>
        <h3>${plan.shortName}</h3>
        <p class="route-dist-note">Estimated full road circuit: <strong>${plan.distance}</strong> (approximate, depends on hotel location &amp; winter diversions).</p>
        <ul class="stops-list">${stopsListHtml}</ul>
        <a href="${plan.googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="btn ${plan.recommended ? "btn-gold" : "btn-primary"}" style="width:100%; margin-top:auto;">
          Open ${plan.number} in Google Maps ↗
        </a>
      `;
    }

    // Draw actual road geometry on Leaflet map
    if (!mapInstance || !mapLayerGroup) return;
    mapLayerGroup.clearLayers();

    const routeColor = plan.recommended ? "#d97706" : "#0f766e";

    if (Array.isArray(routeData.roadPath) && routeData.roadPath.length > 1) {
      // Subtle dark outline under the main highway polyline for high legibility
      L.polyline(routeData.roadPath, {
        color: "#091526",
        weight: 7,
        opacity: 0.25,
        lineJoin: "round"
      }).addTo(mapLayerGroup);

      const roadLine = L.polyline(routeData.roadPath, {
        color: routeColor,
        weight: 4.5,
        opacity: 0.95,
        lineJoin: "round"
      }).addTo(mapLayerGroup);

      mapInstance.fitBounds(roadLine.getBounds(), { padding: [36, 36] });
    }

    // Deduplicate physical stop markers while preserving travel order labels
    const seen = new Map();
    routeData.stops.forEach((stop, index) => {
      const key = `${stop.lat.toFixed(3)},${stop.lng.toFixed(3)}`;
      if (seen.has(key)) {
        seen.get(key).orderLabels.push(index + 1);
      } else {
        seen.set(key, {
          ...stop,
          orderLabels: [index + 1],
          isStart: index === 0
        });
      }
    });

    let displayOrder = 1;
    seen.forEach((stop) => {
      const label = stop.isStart ? "S" : String(displayOrder++);
      const icon = L.divIcon({
        className: "",
        html: `<div class="twm-marker ${stop.isStart ? "start-marker" : ""}">${label}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      L.marker([stop.lat, stop.lng], { icon })
        .bindPopup(
          `<div style="font-family:var(--font-sans); min-width:190px;">
            <strong style="font-size:14px; color:#0f172a;">${stop.name}</strong><br/>
            <span style="font-size:12px; color:#0f766e; font-weight:700;">${stop.day}</span><br/>
            <span style="font-size:12px; color:#475569;">${stop.note}</span>
          </div>`
        )
        .addTo(mapLayerGroup);
    });
  }

  function setupMapTabs() {
    document.querySelectorAll(".js-map-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        setActiveMapPlan(tab.getAttribute("data-plan"));
      });
    });
  }

  // ==================== 4. COMPARISON TABLE HIGHLIGHT ====================
  function highlightComparisonColumn(planId) {
    const colMap = { option1: "1", option2: "2", option3: "3" };
    const targetCol = planId ? colMap[planId] : null;
    document.querySelectorAll("[data-compare-col]").forEach((cell) => {
      cell.classList.toggle("col-highlighted", cell.getAttribute("data-compare-col") === targetCol);
    });
  }

  // ==================== 5. DYNAMIC BUDGET CALCULATOR ====================
  const DEFAULT_BUDGET = {
    travellers: 6,
    carRate: 3500,
    days: 3,
    trainOneWay: 385,
    hotelTotal: 14000,
    foodPerPersonDay: 800,
    activitiesPerPerson: 2500,
    fuelTollsTotal: 6500,
    fuelIncluded: false
  };

  function getBudgetValues() {
    const num = (id, fallback) => {
      const el = document.getElementById(id);
      const val = el ? parseFloat(el.value) : NaN;
      return Number.isFinite(val) && val >= 0 ? val : fallback;
    };
    const travellers = Math.max(1, Math.round(num("calc-travellers", DEFAULT_BUDGET.travellers)));
    const carRate = num("calc-car-rate", DEFAULT_BUDGET.carRate);
    const days = Math.max(1, num("calc-days", DEFAULT_BUDGET.days));
    const trainOneWay = num("calc-train-fare", DEFAULT_BUDGET.trainOneWay);
    const hotelTotal = num("calc-hotel", DEFAULT_BUDGET.hotelTotal);
    const foodPerPersonDay = num("calc-food", DEFAULT_BUDGET.foodPerPersonDay);
    const activitiesPerPerson = num("calc-activities", DEFAULT_BUDGET.activitiesPerPerson);
    const fuelIncluded = Boolean(document.getElementById("calc-fuel-included")?.checked);
    const fuelTollsTotal = fuelIncluded ? 0 : num("calc-fuel-tolls", DEFAULT_BUDGET.fuelTollsTotal);

    return {
      travellers,
      carRate,
      days,
      trainOneWay,
      hotelTotal,
      foodPerPersonDay,
      activitiesPerPerson,
      fuelTollsTotal,
      fuelIncluded
    };
  }

  function updateBudgetCalculator() {
    const b = getBudgetValues();

    const fuelInput = document.getElementById("calc-fuel-tolls");
    if (fuelInput) {
      fuelInput.disabled = b.fuelIncluded;
      fuelInput.style.opacity = b.fuelIncluded ? "0.5" : "1";
    }

    const totalCar = b.carRate * b.days;
    const totalTrain = b.trainOneWay * 2 * b.travellers; // Round trip Delhi ↔ Jammu Tawi
    const totalHotel = b.hotelTotal;
    const totalFood = b.foodPerPersonDay * b.days * b.travellers;
    const totalActivities = b.activitiesPerPerson * b.travellers;
    const totalFuelTolls = b.fuelTollsTotal;

    const totalGroupCost =
      totalCar + totalTrain + totalHotel + totalFood + totalActivities + totalFuelTolls;
    const perPersonCost = totalGroupCost / b.travellers;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("out-car", formatINR(totalCar));
    setText("out-train", formatINR(totalTrain));
    setText("out-hotel", formatINR(totalHotel));
    setText("out-food", formatINR(totalFood));
    setText("out-activities", formatINR(totalActivities));
    setText("out-fuel", b.fuelIncluded ? "₹0 (Confirmed Included)" : formatINR(totalFuelTolls));
    setText("out-total-group", formatINR(totalGroupCost));
    setText("out-per-person", formatINR(perPersonCost));
    setText("out-travellers-label", `${b.travellers} Travellers • ${b.days} Days`);

    const statusEl = document.getElementById("budget-status-pill");
    if (statusEl) {
      statusEl.className = "budget-status-pill";
      if (perPersonCost < 8000) {
        statusEl.classList.add("below-range");
        statusEl.textContent = "Below ₹8,000–₹12,000 target range";
      } else if (perPersonCost <= 12000) {
        statusEl.classList.add("in-range");
        statusEl.textContent = "Within ₹8,000–₹12,000 target budget ✓";
      } else {
        statusEl.classList.add("above-range");
        statusEl.textContent = "Above ₹12,000 target — adjust hotel/activities";
      }
    }

    updateCtaSummary(perPersonCost, totalGroupCost, b.travellers);
  }

  function setupBudgetCalculator() {
    const inputIds = [
      "calc-travellers",
      "calc-car-rate",
      "calc-days",
      "calc-train-fare",
      "calc-hotel",
      "calc-food",
      "calc-activities",
      "calc-fuel-tolls",
      "calc-fuel-included"
    ];

    inputIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateBudgetCalculator);
        el.addEventListener("change", updateBudgetCalculator);
      }
    });

    const resetBtn = document.getElementById("reset-budget");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        document.getElementById("calc-travellers").value = DEFAULT_BUDGET.travellers;
        document.getElementById("calc-car-rate").value = DEFAULT_BUDGET.carRate;
        document.getElementById("calc-days").value = DEFAULT_BUDGET.days;
        document.getElementById("calc-train-fare").value = DEFAULT_BUDGET.trainOneWay;
        document.getElementById("calc-hotel").value = DEFAULT_BUDGET.hotelTotal;
        document.getElementById("calc-food").value = DEFAULT_BUDGET.foodPerPersonDay;
        document.getElementById("calc-activities").value = DEFAULT_BUDGET.activitiesPerPerson;
        document.getElementById("calc-fuel-tolls").value = DEFAULT_BUDGET.fuelTollsTotal;
        document.getElementById("calc-fuel-included").checked = DEFAULT_BUDGET.fuelIncluded;
        updateBudgetCalculator();
        showToast("Budget calculator reset to initial group values.");
      });
    }

    updateBudgetCalculator();
  }

  // ==================== 6. FINAL CTA PLAN SELECTOR ====================
  let latestBudgetSnapshot = { perPerson: 0, total: 0, travellers: 6 };

  function updateCtaSummary(perPerson, total, travellers) {
    if (typeof perPerson === "number") {
      latestBudgetSnapshot = { perPerson, total, travellers };
    }
    const plan = PLANS.find((p) => p.id === selectedCtaPlanId) || PLANS[1];
    const preview = document.getElementById("cta-summary-preview");
    if (!preview || !plan) return;

    preview.innerHTML = `
      <strong>Selected Plan:</strong> ${plan.number} — ${plan.title}<br/>
      <strong>Dates:</strong> 25–27 Dec 2026 (Fixed return train: 27 Dec, 6:15 PM Jammu Tawi)<br/>
      <strong>Vehicle:</strong> Private Maruti Ertiga (₹3,500/day base estimate) • <strong>Approx. Distance:</strong> ${plan.distance}<br/>
      <strong>Current Estimate:</strong> ~${formatINR(latestBudgetSnapshot.perPerson)} / person (~${formatINR(latestBudgetSnapshot.total)} for ${latestBudgetSnapshot.travellers} travellers)
    `;
  }

  function buildShareText() {
    const plan = PLANS.find((p) => p.id === selectedCtaPlanId) || PLANS[1];
    return [
      `Travel With Manish — Jammu & Kashmir Winter Trip (25–27 Dec 2026)`,
      `Selected Plan: ${plan.number} — ${plan.title}`,
      `Route Distance: ${plan.distance}`,
      `Stays: ${plan.stays}`,
      `Vehicle: Maruti Ertiga (₹3,500/day base quote — confirm fuel/tolls/driver/snow chains)`,
      `Current Budget Estimate: ~${formatINR(latestBudgetSnapshot.perPerson)}/person (~${formatINR(latestBudgetSnapshot.total)} total for ${latestBudgetSnapshot.travellers} people)`,
      `Fixed Return Train: 27 Dec 2026, 6:15 PM from Jammu Tawi (allow winter buffer)`,
      `Google Maps Route: ${plan.googleMapsUrl}`
    ].join("\n");
  }

  function setupCta() {
    document.querySelectorAll(".js-select-cta-plan").forEach((pill) => {
      pill.addEventListener("click", () => {
        selectedCtaPlanId = pill.getAttribute("data-plan");
        document.querySelectorAll(".js-select-cta-plan").forEach((p) => {
          p.classList.toggle("selected", p.getAttribute("data-plan") === selectedCtaPlanId);
        });
        updateCtaSummary();
      });
    });

    const copyBtn = document.getElementById("btn-copy-summary");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = buildShareText();
        try {
          await navigator.clipboard.writeText(text);
          showToast("Trip plan summary copied! Paste it in your group chat.");
        } catch (e) {
          showToast("Unable to copy automatically — please use WhatsApp Share.");
        }
      });
    }

    const waBtn = document.getElementById("btn-whatsapp-share");
    if (waBtn) {
      waBtn.addEventListener("click", () => {
        const url = "https://wa.me/?text=" + encodeURIComponent(buildShareText());
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }
  }

  // ==================== MOBILE NAV ====================
  function setupMobileNav() {
    const btn = document.getElementById("mobile-menu-btn");
    const nav = document.getElementById("nav-links");
    if (!btn || !nav) return;

    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("mobile-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("mobile-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ==================== BOOTSTRAP ====================
  document.addEventListener("DOMContentLoaded", () => {
    renderPlanCards();
    setupItineraryControls();
    renderItineraryPanel();
    setupMapTabs();
    initMap();
    setupBudgetCalculator();
    setupCta();
    setupMobileNav();
  });
})();
