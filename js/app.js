// Travel With Manish — Clean Tabbed Itinerary, Real Road Maps & Budget Calculator
(function () {
  "use strict";

  const PLANS = window.TWM_PLANS || [];
  const ROUTES = window.TWM_ROUTES || {};
  const STORAGE_KEY = "twm_custom_timings_v2";

  let activePlanId = "option2"; // Recommended plan selected by default
  let editTimings = false;
  let customTimings = loadTimings();
  let mapInstance = null;
  let mapLayer = null;
  let latestBudget = { perPerson: 0, total: 0, travellers: 6 };

  function loadTimings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function saveTimings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customTimings));
    } catch (e) {}
  }

  function formatINR(n) {
    return "₹" + Math.round(n).toLocaleString("en-IN");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  // ==================== 1. RENDER 3 OPTION TABS ====================
  function renderTabs() {
    const container = document.getElementById("option-tabs");
    if (!container) return;

    container.innerHTML = PLANS.map((p) => {
      const isActive = p.id === activePlanId;
      const badgeText = p.recommended
        ? "★ Recommended"
        : p.id === "option1"
        ? "Less Road Travel"
        : "Valley Views";

      return `
        <button type="button"
          class="option-tab ${isActive ? "active" : ""}"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
          data-plan="${p.id}">
          <div class="option-tab-top">
            <span class="tab-num">${p.number}</span>
            <span class="tab-pill ${p.recommended ? "rec" : ""}">${badgeText}</span>
          </div>
          <div class="tab-name">${p.shortName}</div>
          <div class="tab-meta">${p.distance} • ${p.snowIndicator}</div>
        </button>
      `;
    }).join("");

    container.querySelectorAll(".option-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-plan");
        if (id === activePlanId) return;
        activePlanId = id;
        renderTabs();
        renderActivePlan();
        updateShareBar();
      });
    });
  }

  // ==================== 2. RENDER UNIFIED ACTIVE PLAN ====================
  function renderActivePlan() {
    const stage = document.getElementById("plan-stage");
    const plan = PLANS.find((p) => p.id === activePlanId);
    if (!stage || !plan) return;

    // Destroy previous Leaflet instance cleanly before re-rendering container
    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
      mapLayer = null;
    }

    const highlightsHtml = plan.highlights
      .map((h) => `<span class="hl-chip">${h}</span>`)
      .join("");

    const daysHtml = plan.days
      .map((day, dIdx) => {
        const itemsHtml = day.schedule
          .map((item, sIdx) => {
            const key = `${plan.id}_d${dIdx}_s${sIdx}`;
            const timeVal = !item.fixed && customTimings[key] ? customTimings[key] : item.time;
            const timeEl =
              editTimings && !item.fixed
                ? `<input type="text" class="time-input js-time-edit" data-key="${key}" value="${timeVal.replace(/"/g, "&quot;")}" />`
                : `<span class="time-val">${timeVal}</span>`;

            return `
              <li class="${item.fixed ? "is-fixed" : ""}">
                <div class="time-line">
                  ${timeEl}
                  <span class="time-tag">${item.fixed ? "Fixed Train" : "Indicative"}</span>
                </div>
                <p class="act-text">${item.activity}</p>
              </li>
            `;
          })
          .join("");

        return `
          <div class="day-col">
            <div class="day-head">
              <div class="day-num">${day.dayLabel}</div>
              <div class="day-title">${day.date}</div>
              <div class="day-route">${day.route}</div>
            </div>
            <ul class="schedule-list">${itemsHtml}</ul>
          </div>
        `;
      })
      .join("");

    const legsHtml = plan.routeOverview
      .map(
        (leg) => `
        <li>
          <div>
            <span class="leg-name">${leg.from} → ${leg.to}</span>
            <span class="leg-note">${leg.note}</span>
          </div>
          <span class="leg-km">${leg.approxKm}</span>
        </li>
      `
      )
      .join("");

    const notesHtml = plan.importantNotes.map((n) => `<li>${n}</li>`).join("");

    stage.innerHTML = `
      <!-- Top Split: Photo + Summary -->
      <div class="plan-hero-banner">
        <div class="plan-photo-wrap">
          <img src="${plan.image}" alt="${plan.imageAlt}" width="1000" height="562" />
        </div>
        <div class="plan-intro">
          <div class="plan-intro-tag ${plan.recommended ? "is-rec" : ""}">
            ${plan.number}${plan.recommended ? " • Recommended for Snowfall" : ""}
          </div>
          <h3>${plan.title}</h3>
          <p>${plan.shortDescription}</p>

          <div class="plan-stats-row">
            <div>
              <span class="stat-label">Approx. Road Distance</span>
              <span class="stat-val">${plan.distance}</span>
            </div>
            <div>
              <span class="stat-label">Snow Priority</span>
              <span class="stat-val">${plan.snowIndicator}</span>
            </div>
            <div>
              <span class="stat-label">Overnight Stays</span>
              <span class="stat-val">${plan.stays}</span>
            </div>
            <div>
              <span class="stat-label">Travel Intensity</span>
              <span class="stat-val">${plan.intensity}</span>
            </div>
          </div>

          <div class="highlights-inline">${highlightsHtml}</div>
        </div>
      </div>

      <!-- Day-Wise Itinerary -->
      <div class="stage-section">
        <div class="stage-bar">
          <h4>Day-Wise Schedule (${plan.shortName})</h4>
          <div class="stage-tools">
            <button type="button" class="btn" id="btn-edit-timings">
              ${editTimings ? "Done Editing ✓" : "Edit Indicative Timings"}
            </button>
            ${
              Object.keys(customTimings).length
                ? `<button type="button" class="btn" id="btn-reset-timings">Reset</button>`
                : ""
            }
          </div>
        </div>
        <div class="days-grid">${daysHtml}</div>
      </div>

      <!-- Interactive Road Route Map -->
      <div class="stage-section">
        <div class="stage-bar">
          <h4>Road Route Map from Jammu Tawi</h4>
          <a href="${plan.googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-dark">
            Open in Google Maps ↗
          </a>
        </div>
        <div class="map-split">
          <div id="route-map" aria-label="Interactive road route map for ${plan.shortName}"></div>
          <div class="route-legs">
            <ul class="legs-list">${legsHtml}</ul>
            <p style="margin:0; font-size:0.78rem; color:var(--ink-3);">
              Red pin (S) marks Jammu Tawi Railway Station (Start &amp; Fixed 6:15 PM Return). Click any numbered pin on the map for stop details.
            </p>
          </div>
        </div>
      </div>

      <!-- Important Notes -->
      <div class="stage-section">
        <div class="stage-bar" style="margin-bottom:14px;">
          <h4>Important Notes for ${plan.number}</h4>
        </div>
        <ul class="notes-list">${notesHtml}</ul>
      </div>
    `;

    // Wire timing controls
    const editBtn = document.getElementById("btn-edit-timings");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        editTimings = !editTimings;
        renderActivePlan();
      });
    }

    const resetBtn = document.getElementById("btn-reset-timings");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        customTimings = {};
        saveTimings();
        renderActivePlan();
        showToast("Indicative timings reset.");
      });
    }

    stage.querySelectorAll(".js-time-edit").forEach((input) => {
      input.addEventListener("input", () => {
        customTimings[input.getAttribute("data-key")] = input.value;
        saveTimings();
      });
    });

    // Render Leaflet real road route map
    renderLeafletMap(plan);
  }

  function renderLeafletMap(plan) {
    const mapEl = document.getElementById("route-map");
    const routeData = ROUTES[plan.id];
    if (!mapEl || !routeData || typeof L === "undefined") return;

    mapInstance = L.map("route-map", { scrollWheelZoom: false }).setView([33.45, 74.95], 8);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap • OSRM Road Route"
    }).addTo(mapInstance);

    mapLayer = L.layerGroup().addTo(mapInstance);

    if (Array.isArray(routeData.roadPath) && routeData.roadPath.length > 1) {
      const line = L.polyline(routeData.roadPath, {
        color: plan.recommended ? "#b45309" : "#0f766e",
        weight: 4,
        opacity: 0.92,
        lineJoin: "round"
      }).addTo(mapLayer);
      mapInstance.fitBounds(line.getBounds(), { padding: [30, 30] });
    }

    const seen = new Set();
    let order = 1;
    routeData.stops.forEach((stop, idx) => {
      const key = `${stop.lat.toFixed(3)},${stop.lng.toFixed(3)}`;
      if (seen.has(key)) return;
      seen.add(key);

      const isStart = idx === 0;
      const label = isStart ? "S" : String(order++);
      const icon = L.divIcon({
        className: "",
        html: `<div class="twm-pin ${isStart ? "start" : ""}">${label}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      L.marker([stop.lat, stop.lng], { icon })
        .bindPopup(`<strong>${stop.name}</strong><br/><small>${stop.day} — ${stop.note}</small>`)
        .addTo(mapLayer);
    });
  }

  // ==================== 3. BUDGET CALCULATOR ====================
  function updateBudget() {
    const val = (id, fb) => {
      const v = parseFloat(document.getElementById(id)?.value);
      return Number.isFinite(v) && v >= 0 ? v : fb;
    };

    const travellers = Math.max(1, Math.round(val("calc-travellers", 6)));
    const days = Math.max(1, val("calc-days", 3));
    const carRate = val("calc-car-rate", 3500);
    const trainOneWay = val("calc-train-fare", 385);
    const hotel = val("calc-hotel", 14000);
    const foodPerDay = val("calc-food", 800);
    const activitiesPerPerson = val("calc-activities", 2500);
    const fuelIncluded = Boolean(document.getElementById("calc-fuel-included")?.checked);
    const fuelInput = document.getElementById("calc-fuel-tolls");
    if (fuelInput) {
      fuelInput.disabled = fuelIncluded;
      fuelInput.style.opacity = fuelIncluded ? "0.45" : "1";
    }
    const fuel = fuelIncluded ? 0 : val("calc-fuel-tolls", 6500);

    const totalCar = carRate * days;
    const totalTrain = trainOneWay * 2 * travellers;
    const totalFood = foodPerDay * days * travellers;
    const totalActivities = activitiesPerPerson * travellers;
    const totalGroup = totalCar + totalTrain + hotel + totalFood + totalActivities + fuel;
    const perPerson = totalGroup / travellers;

    latestBudget = { perPerson, total: totalGroup, travellers };

    const set = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    set("out-car", formatINR(totalCar));
    set("out-train", formatINR(totalTrain));
    set("out-hotel", formatINR(hotel));
    set("out-food", formatINR(totalFood));
    set("out-activities", formatINR(totalActivities));
    set("out-fuel", fuelIncluded ? "₹0 (Included)" : formatINR(fuel));
    set("out-total-group", formatINR(totalGroup));
    set("out-per-person", formatINR(perPerson));

    const status = document.getElementById("budget-status-pill");
    if (status) {
      if (perPerson <= 12000 && perPerson >= 8000) {
        status.textContent = `Within ₹8k–₹12k target (${travellers} travellers • ${days} days)`;
      } else if (perPerson < 8000) {
        status.textContent = `Under ₹8k target (${travellers} travellers • ${days} days)`;
      } else {
        status.textContent = `Above ₹12k target — adjust hotel/activities`;
      }
    }

    updateShareBar();
  }

  // ==================== 4. SHARE BAR ====================
  function updateShareBar() {
    const plan = PLANS.find((p) => p.id === activePlanId) || PLANS[1];
    const titleEl = document.getElementById("cta-selected-title");
    const metaEl = document.getElementById("cta-selected-meta");
    if (titleEl) titleEl.textContent = `Selected: ${plan.number} — ${plan.shortName}`;
    if (metaEl) {
      metaEl.textContent = `~${formatINR(latestBudget.perPerson)}/person est. (${latestBudget.travellers} travellers) • ${plan.distance} • Fixed return: 27 Dec 6:15 PM`;
    }
  }

  function buildShareText() {
    const plan = PLANS.find((p) => p.id === activePlanId) || PLANS[1];
    return [
      `Travel With Manish — Jammu & Kashmir Plan (25–27 Dec 2026)`,
      `Plan: ${plan.number} — ${plan.title}`,
      `Approx. Distance: ${plan.distance} | Stays: ${plan.stays}`,
      `Car: Maruti Ertiga (₹3,500/day base quote — confirm fuel/tolls/driver/snow transfers)`,
      `Est. Budget: ~${formatINR(latestBudget.perPerson)}/person (~${formatINR(latestBudget.total)} total for ${latestBudget.travellers})`,
      `Train: 24 Dec 10:10 PM Delhi → 25 Dec 7:30 AM Jammu Tawi | Return FIXED 27 Dec 6:15 PM Jammu Tawi → 28 Dec 3:50 AM Delhi`,
      `Route Map: ${plan.googleMapsUrl}`
    ].join("\n");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderTabs();
    renderActivePlan();

    [
      "calc-travellers",
      "calc-days",
      "calc-car-rate",
      "calc-train-fare",
      "calc-hotel",
      "calc-food",
      "calc-activities",
      "calc-fuel-tolls",
      "calc-fuel-included"
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateBudget);
        el.addEventListener("change", updateBudget);
      }
    });

    updateBudget();

    document.getElementById("btn-copy-summary")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildShareText());
        showToast("Plan summary copied!");
      } catch (e) {
        showToast("Copy failed — use WhatsApp button.");
      }
    });

    document.getElementById("btn-whatsapp-share")?.addEventListener("click", () => {
      window.open("https://wa.me/?text=" + encodeURIComponent(buildShareText()), "_blank", "noopener,noreferrer");
    });
  });
})();
