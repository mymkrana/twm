// Travel With Manish — First-Glance Visual Tabbed Itinerary & Sticky Map
(function () {
  "use strict";

  const PLANS = window.TWM_PLANS || [];
  const ROUTES = window.TWM_ROUTES || {};
  const STORAGE_KEY = "twm_custom_timings_v3";

  let activePlanId = "option2"; // Recommended option active by default
  let editTimings = false;
  let customTimings = loadTimings();
  let mapInstance = null;
  let mapLayer = null;
  let latestBudget = { perPerson: 5353, total: 32120, travellers: 6 };

  const FLOW_STOPS = {
    option1: ["Jammu Tawi", "Patnitop", "Nathatop", "Sanasar Lake", "Jammu Tawi (6:15 PM)"],
    option2: ["Jammu Tawi", "Srinagar (Dal Lake)", "Gulmarg Snow", "Srinagar", "Jammu Tawi (6:15 PM)"],
    option3: ["Jammu Tawi", "Srinagar (Dal Lake)", "Pahalgam & Valleys", "Srinagar", "Jammu Tawi (6:15 PM)"]
  };

  function loadTimings() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
    catch (e) { return {}; }
  }

  function saveTimings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(customTimings)); }
    catch (e) {}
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

  // ==================== 1. PHOTO OPTION TABS ====================
  function renderTabs() {
    const container = document.getElementById("option-tabs");
    if (!container) return;

    container.innerHTML = PLANS.map((p) => {
      const isActive = p.id === activePlanId;
      const tagText = p.recommended
        ? "★ Recommended"
        : p.id === "option1"
        ? "Less Travel"
        : "Valleys";
      const tagClass = p.recommended ? "gold" : "teal";

      return `
        <button type="button"
          class="opt-tab ${isActive ? "active" : ""} ${p.recommended ? "is-rec" : ""}"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
          data-plan="${p.id}">
          <img src="${p.image}" alt="${p.shortName}" class="opt-thumb" width="82" height="82" />
          <div class="opt-tab-body">
            <div class="opt-top-row">
              <span class="opt-num">${p.number}</span>
              <span class="opt-tag ${tagClass}">${tagText}</span>
            </div>
            <div class="opt-title">${p.shortName}</div>
            <div class="opt-meta">${p.distance} • ${p.snowIndicator}</div>
          </div>
          <span class="opt-active-dot" aria-hidden="true">✓</span>
        </button>
      `;
    }).join("");

    container.querySelectorAll(".opt-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-plan");
        if (id === activePlanId) return;
        activePlanId = id;
        renderTabs();
        renderStage();
        updateShareBar();
      });
    });
  }

  // ==================== 2. 2-COLUMN SPLIT STAGE ====================
  function renderStage() {
    const stage = document.getElementById("plan-stage");
    const plan = PLANS.find((p) => p.id === activePlanId);
    if (!stage || !plan) return;

    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
      mapLayer = null;
    }

    // Visual route flow chips
    const flowNodes = (FLOW_STOPS[plan.id] || [])
      .map((name, idx, arr) => {
        const isEdge = idx === 0 || idx === arr.length - 1;
        const chip = `<span class="flow-node ${isEdge ? "start" : ""}">${name}</span>`;
        return idx < arr.length - 1 ? chip + `<span class="flow-arrow">→</span>` : chip;
      })
      .join("");

    // Clean Day-by-Day Cards
    const daysHtml = plan.days
      .map((day, dIdx) => {
        const rowsHtml = day.schedule
          .map((item, sIdx) => {
            const key = `${plan.id}_d${dIdx}_s${sIdx}`;
            const timeVal = !item.fixed && customTimings[key] ? customTimings[key] : item.time;
            const timeCell =
              editTimings && !item.fixed
                ? `<input type="text" class="time-edit-box js-time-edit" data-key="${key}" value="${timeVal.replace(/"/g, "&quot;")}" />`
                : `<span class="sched-time-chip">${timeVal}</span>`;

            return `
              <li class="${item.fixed ? "is-fixed" : ""}">
                ${timeCell}
                <div class="sched-desc">
                  ${item.activity}
                  <small>${item.fixed ? "Fixed" : "Approx."}</small>
                </div>
              </li>
            `;
          })
          .join("");

        return `
          <div class="day-block">
            <div class="day-block-head">
              <div class="day-badge"><span>${day.dayLabel}</span> ${day.date}</div>
              <div class="day-route-pill">${day.route}</div>
            </div>
            <ul class="schedule-rows">${rowsHtml}</ul>
          </div>
        `;
      })
      .join("");

    // Compact legs list for right card
    const legsHtml = plan.routeOverview
      .map(
        (leg) => `
        <li>
          <span>${leg.from} → ${leg.to}</span>
          <strong>${leg.approxKm}</strong>
        </li>
      `
      )
      .join("");

    const notesHtml = plan.importantNotes.map((n) => `<li>${n}</li>`).join("");

    stage.innerHTML = `
      <!-- LEFT COLUMN: Visual Banner + Route Flow + Scannable 3-Day Schedule -->
      <article class="itinerary-card">
        <div class="stage-banner">
          <img src="${plan.image}" alt="${plan.imageAlt}" width="1000" height="562" />
          <div class="stage-banner-scrim">
            <span class="opt-tag ${plan.recommended ? "gold" : "teal"}" style="align-self:flex-start;">
              ${plan.number}${plan.recommended ? " • Recommended for Snowfall" : ""}
            </span>
            <h2>${plan.title}</h2>
            <p>${plan.shortDescription}</p>
          </div>
        </div>

        <div class="route-flow" aria-label="Route sequence">
          ${flowNodes}
        </div>

        <div class="days-wrapper">
          <div class="days-header-bar">
            <h3>Day-by-Day Itinerary</h3>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn-clean" id="btn-edit-timings">
                ${editTimings ? "Done Editing ✓" : "Edit Timings"}
              </button>
              ${
                Object.keys(customTimings).length
                  ? `<button type="button" class="btn-clean" id="btn-reset-timings">Reset</button>`
                  : ""
              }
            </div>
          </div>

          ${daysHtml}
        </div>
      </article>

      <!-- RIGHT COLUMN: Sticky Real Road Map + Quick Stats + Notes -->
      <aside class="map-sticky-card">
        <div class="map-box-wrap">
          <div id="route-map" aria-label="Road route map for ${plan.shortName}"></div>
        </div>

        <div class="map-card-body">
          <div class="quick-stats">
            <div class="q-stat">
              <span class="q-stat-k">Total Road Distance</span>
              <span class="q-stat-v">${plan.distance}</span>
            </div>
            <div class="q-stat">
              <span class="q-stat-k">Snow Priority</span>
              <span class="q-stat-v">${plan.snowIndicator}</span>
            </div>
            <div class="q-stat">
              <span class="q-stat-k">Overnight Stays</span>
              <span class="q-stat-v">${plan.stays}</span>
            </div>
            <div class="q-stat">
              <span class="q-stat-k">Road Intensity</span>
              <span class="q-stat-v">${plan.intensity}</span>
            </div>
          </div>

          <ul class="legs-compact">${legsHtml}</ul>

          <a href="${plan.googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="btn-clean btn-primary" style="width:100%;">
            Open Full Route in Google Maps ↗
          </a>

          <div class="notes-compact">
            <h4>December Notes (${plan.number})</h4>
            <ul>${notesHtml}</ul>
          </div>
        </div>
      </aside>
    `;

    // Wire timing controls
    document.getElementById("btn-edit-timings")?.addEventListener("click", () => {
      editTimings = !editTimings;
      renderStage();
    });

    document.getElementById("btn-reset-timings")?.addEventListener("click", () => {
      customTimings = {};
      saveTimings();
      renderStage();
      showToast("Timings reset to defaults.");
    });

    stage.querySelectorAll(".js-time-edit").forEach((input) => {
      input.addEventListener("input", () => {
        customTimings[input.getAttribute("data-key")] = input.value;
        saveTimings();
      });
    });

    renderMap(plan);
  }

  function renderMap(plan) {
    const mapEl = document.getElementById("route-map");
    const routeData = ROUTES[plan.id];
    if (!mapEl || !routeData || typeof L === "undefined") return;

    mapInstance = L.map("route-map", { scrollWheelZoom: false }).setView([33.45, 74.95], 8);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap • OSRM"
    }).addTo(mapInstance);

    mapLayer = L.layerGroup().addTo(mapInstance);

    if (Array.isArray(routeData.roadPath) && routeData.roadPath.length > 1) {
      const line = L.polyline(routeData.roadPath, {
        color: plan.recommended ? "#d97706" : "#0f766e",
        weight: 4,
        opacity: 0.95,
        lineJoin: "round"
      }).addTo(mapLayer);
      mapInstance.fitBounds(line.getBounds(), { padding: [26, 26] });
    }

    const seen = new Set();
    let order = 1;
    routeData.stops.forEach((stop, idx) => {
      const key = `${stop.lat.toFixed(3)},${stop.lng.toFixed(3)}`;
      if (seen.has(key)) return;
      seen.add(key);

      const isStart = idx === 0;
      const icon = L.divIcon({
        className: "",
        html: `<div class="twm-pin ${isStart ? "start" : ""}">${isStart ? "S" : order++}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      L.marker([stop.lat, stop.lng], { icon })
        .bindPopup(`<strong>${stop.name}</strong><br/><small>${stop.day}</small>`)
        .addTo(mapLayer);
    });
  }

  // ==================== 3. BUDGET CALCULATOR ====================
  function updateBudget() {
    const val = (id, minVal = 0) => {
      const raw = document.getElementById(id)?.value;
      if (raw === "" || raw === undefined || raw === null) return minVal;
      const v = parseFloat(raw);
      return Number.isFinite(v) && v >= minVal ? v : minVal;
    };

    const travellers = Math.max(1, Math.round(val("calc-travellers", 1)));
    const days = Math.max(1, val("calc-days", 1));
    const carRate = val("calc-car-rate", 0);
    const trainOneWay = val("calc-train-fare", 0);
    const hotel = val("calc-hotel", 0);
    const foodPerDay = val("calc-food", 0);
    const activitiesPerPerson = val("calc-activities", 0);

    const totalCar = carRate * days;
    const totalTrain = trainOneWay * 2 * travellers;
    const totalFood = foodPerDay * days * travellers;
    const totalActivities = activitiesPerPerson * travellers;
    const totalGroup = totalCar + totalTrain + hotel + totalFood + totalActivities;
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
    set("out-total-group", formatINR(totalGroup));
    set("out-per-person", formatINR(perPerson));

    const status = document.getElementById("budget-status-pill");
    if (status) {
      status.textContent =
        perPerson <= 6000
          ? `Within ₹5k–₹6k target ✓ (${travellers} people • ${days} days)`
          : `Above ₹6k target — adjust hotel/food/activities`;
    }

    updateShareBar();
  }

  // ==================== 4. SHARE ====================
  function updateShareBar() {
    const plan = PLANS.find((p) => p.id === activePlanId) || PLANS[1];
    const titleEl = document.getElementById("cta-selected-title");
    const metaEl = document.getElementById("cta-selected-meta");
    if (titleEl) titleEl.textContent = `Selected: ${plan.number} — ${plan.shortName}`;
    if (metaEl) {
      metaEl.textContent = `~${formatINR(latestBudget.perPerson)}/person (${latestBudget.travellers} travellers) • ${plan.distance} • Fixed Return: 27 Dec 6:15 PM`;
    }
  }

  function buildShareText() {
    const plan = PLANS.find((p) => p.id === activePlanId) || PLANS[1];
    return [
      `Travel With Manish — Kashmir Winter Trip (24–28 Dec 2026)`,
      `Plan: ${plan.number} — ${plan.title}`,
      `Approx. Distance: ${plan.distance} | Stays: ${plan.stays}`,
      `Car: Maruti Ertiga (₹3,500/day — fuel, tolls & parking included)`,
      `Budget Estimate: ~${formatINR(latestBudget.perPerson)}/person (~${formatINR(latestBudget.total)} total for ${latestBudget.travellers})`,
      `Train: 24 Dec 10:10 PM Delhi → 25 Dec 7:30 AM Jammu Tawi | Return FIXED 27 Dec 6:15 PM Jammu Tawi → 28 Dec 3:50 AM Delhi`,
      `Google Maps Route: ${plan.googleMapsUrl}`
    ].join("\n");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderTabs();
    renderStage();

    [
      "calc-travellers",
      "calc-days",
      "calc-car-rate",
      "calc-train-fare",
      "calc-hotel",
      "calc-food",
      "calc-activities"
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
