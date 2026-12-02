// Travel With Manish — Dual-Destination Planner (Kashmir + Chakrata)
(function () {
  "use strict";

  const PLANS = window.TWM_PLANS || [];
  const ROUTES = window.TWM_ROUTES || {};
  const CHAKRATA = window.TWM_CHAKRATA || null;
  const CHAKRATA_ROUTE = window.TWM_CHAKRATA_ROUTE || null;
  const STORAGE_KEY = "twm_custom_timings_v3";

  let activeDest = "kashmir"; // "kashmir" | "chakrata"
  let activePlanId = "option2";
  let editTimings = false;
  let customTimings = loadTimings();

  let kashmirMap = null;
  let kashmirLayer = null;
  let chakrataMap = null;
  let chakrataRendered = false;

  let latestBudget = { perPerson: 5970, total: 29850, travellers: 5 };
  let latestCkBudget = { perPerson: 6000, total: 30000 };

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

  function readNum(id, minVal = 0) {
    const raw = document.getElementById(id)?.value;
    if (raw === "" || raw === undefined || raw === null) return minVal;
    const v = parseFloat(raw);
    return Number.isFinite(v) && v >= minVal ? v : minVal;
  }

  // ==================== HEADER DESTINATION SWITCHER ====================
  function switchDestination(dest) {
    activeDest = dest === "chakrata" ? "chakrata" : "kashmir";

    document.querySelectorAll(".dest-btn").forEach((btn) => {
      const isMatch = btn.getAttribute("data-dest") === activeDest;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });

    document.getElementById("panel-kashmir")?.classList.toggle("active", activeDest === "kashmir");
    document.getElementById("panel-chakrata")?.classList.toggle("active", activeDest === "chakrata");

    const shareLink = document.getElementById("nav-share-jump");
    if (shareLink) {
      shareLink.setAttribute("href", activeDest === "chakrata" ? "#chakrata-budget" : "#share");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (activeDest === "chakrata") {
      if (!chakrataRendered) {
        renderChakrataPanel();
        chakrataRendered = true;
      }
      setTimeout(() => {
        if (chakrataMap) chakrataMap.invalidateSize();
      }, 150);
    } else {
      setTimeout(() => {
        if (kashmirMap) kashmirMap.invalidateSize();
      }, 150);
    }
  }

  // ==================== KASHMIR: PHOTO TABS & STAGE ====================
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
        renderKashmirStage();
        updateKashmirShareBar();
      });
    });
  }

  function renderKashmirStage() {
    const stage = document.getElementById("plan-stage");
    const plan = PLANS.find((p) => p.id === activePlanId);
    if (!stage || !plan) return;

    if (kashmirMap) {
      kashmirMap.remove();
      kashmirMap = null;
      kashmirLayer = null;
    }

    const flowNodes = (FLOW_STOPS[plan.id] || [])
      .map((name, idx, arr) => {
        const isEdge = idx === 0 || idx === arr.length - 1;
        const chip = `<span class="flow-node ${isEdge ? "start" : ""}">${name}</span>`;
        return idx < arr.length - 1 ? chip + `<span class="flow-arrow">→</span>` : chip;
      })
      .join("");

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

    const legsHtml = plan.routeOverview
      .map((leg) => `<li><span>${leg.from} → ${leg.to}</span><strong>${leg.approxKm}</strong></li>`)
      .join("");

    const notesHtml = plan.importantNotes.map((n) => `<li>${n}</li>`).join("");

    stage.innerHTML = `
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

        <div class="route-flow" aria-label="Route sequence">${flowNodes}</div>

        <div class="days-wrapper">
          <div class="days-header-bar">
            <h3>Day-by-Day Itinerary</h3>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn-clean" id="btn-edit-timings">
                ${editTimings ? "Done Editing ✓" : "Edit Timings"}
              </button>
              ${Object.keys(customTimings).length ? `<button type="button" class="btn-clean" id="btn-reset-timings">Reset</button>` : ""}
            </div>
          </div>
          ${daysHtml}
        </div>
      </article>

      <aside class="map-sticky-card">
        <div class="map-box-wrap"><div id="route-map" aria-label="Road route map"></div></div>
        <div class="map-card-body">
          <div class="quick-stats">
            <div class="q-stat"><span class="q-stat-k">Total Road Distance</span><span class="q-stat-v">${plan.distance}</span></div>
            <div class="q-stat"><span class="q-stat-k">Snow Priority</span><span class="q-stat-v">${plan.snowIndicator}</span></div>
            <div class="q-stat"><span class="q-stat-k">Overnight Stays</span><span class="q-stat-v">${plan.stays}</span></div>
            <div class="q-stat"><span class="q-stat-k">Road Intensity</span><span class="q-stat-v">${plan.intensity}</span></div>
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

    document.getElementById("btn-edit-timings")?.addEventListener("click", () => {
      editTimings = !editTimings;
      renderKashmirStage();
    });

    document.getElementById("btn-reset-timings")?.addEventListener("click", () => {
      customTimings = {};
      saveTimings();
      renderKashmirStage();
      showToast("Timings reset to defaults.");
    });

    stage.querySelectorAll(".js-time-edit").forEach((input) => {
      input.addEventListener("input", () => {
        customTimings[input.getAttribute("data-key")] = input.value;
        saveTimings();
      });
    });

    renderKashmirMap(plan);
  }

  function renderKashmirMap(plan) {
    const mapEl = document.getElementById("route-map");
    const routeData = ROUTES[plan.id];
    if (!mapEl || !routeData || typeof L === "undefined") return;

    kashmirMap = L.map("route-map", { scrollWheelZoom: false }).setView([33.45, 74.95], 8);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap • OSRM"
    }).addTo(kashmirMap);

    kashmirLayer = L.layerGroup().addTo(kashmirMap);

    if (Array.isArray(routeData.roadPath) && routeData.roadPath.length > 1) {
      const line = L.polyline(routeData.roadPath, {
        color: plan.recommended ? "#d97706" : "#0f766e",
        weight: 4,
        opacity: 0.95,
        lineJoin: "round"
      }).addTo(kashmirLayer);
      kashmirMap.fitBounds(line.getBounds(), { padding: [26, 26] });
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
        .addTo(kashmirLayer);
    });
  }

  // ==================== KASHMIR BUDGET ====================
  function updateKashmirBudget() {
    const travellers = Math.max(1, Math.round(readNum("calc-travellers", 1)));
    const days = Math.max(1, readNum("calc-days", 1));
    const carRate = readNum("calc-car-rate", 0);
    const trainOneWay = readNum("calc-train-fare", 0);
    const hotel = readNum("calc-hotel", 0);
    const foodPerDay = readNum("calc-food", 0);
    const activitiesPerPerson = readNum("calc-activities", 0);

    const totalCar = carRate * days;
    const totalTrain = trainOneWay * 2 * travellers;
    const totalFood = foodPerDay * days * travellers;
    const totalActivities = activitiesPerPerson * travellers;
    const totalGroup = totalCar + totalTrain + hotel + totalFood + totalActivities;
    const perPerson = totalGroup / travellers;

    latestBudget = { perPerson, total: totalGroup, travellers };

    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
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

    updateKashmirShareBar();
  }

  function updateKashmirShareBar() {
    const plan = PLANS.find((p) => p.id === activePlanId) || PLANS[1];
    const titleEl = document.getElementById("cta-selected-title");
    const metaEl = document.getElementById("cta-selected-meta");
    if (titleEl) titleEl.textContent = `Selected: ${plan.number} — ${plan.shortName}`;
    if (metaEl) {
      metaEl.textContent = `~${formatINR(latestBudget.perPerson)}/person (${latestBudget.travellers} travellers) • ${plan.distance} • Fixed Return: 27 Dec 6:15 PM`;
    }
  }

  function buildKashmirShareText() {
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

  // ==================== CHAKRATA PANEL RENDERER ====================
  function renderChakrataPanel() {
    if (!CHAKRATA) return;

    // 1. Journey Strip
    const strip = document.getElementById("chakrata-journey-strip");
    if (strip) {
      strip.innerHTML = `
        <div class="train-track-label">
          <span>Delhi NCR ↔ Chakrata Road Schedule (Route: Saharanpur → Vikasnagar → Kalsi → Chakrata)</span>
          <span style="color:var(--red);">Raat me pahadi driving avoid karein — Kalsi ghat ujaale me paar karein</span>
        </div>
        <div class="train-steps">
          ${CHAKRATA.journeyStrip.map((s) => `
            <div class="train-step ${s.fixed ? "fixed" : ""}">
              <span class="train-dot" aria-hidden="true"></span>
              <div>
                <div class="train-when">${s.when}</div>
                <div class="train-place">${s.place}</div>
                <div class="train-sub">${s.note}</div>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }

    // 2. Split Stage: Itinerary + Sticky Road Map
    const stage = document.getElementById("chakrata-stage");
    if (stage) {
      const flowHtml = CHAKRATA.routeFlow
        .map((n, idx, arr) => {
          const isEdge = idx === 0 || idx === arr.length - 1;
          const chip = `<span class="flow-node ${isEdge ? "start" : ""}">${n}</span>`;
          return idx < arr.length - 1 ? chip + `<span class="flow-arrow">→</span>` : chip;
        })
        .join("");

      const daysHtml = CHAKRATA.days.map((day) => `
        <div class="day-block">
          <div class="day-block-head">
            <div class="day-badge"><span>${day.dayLabel}</span> ${day.date}</div>
            <div class="day-route-pill">${day.route}</div>
          </div>
          <ul class="schedule-rows">
            ${day.schedule.map((item) => `
              <li class="${item.fixed ? "is-fixed" : ""}">
                <span class="sched-time-chip">${item.time}</span>
                <div class="sched-desc">
                  ${item.activity}
                  <small>${item.fixed ? "Important" : "Approx."}</small>
                </div>
              </li>
            `).join("")}
          </ul>
        </div>
      `).join("");

      const legsHtml = CHAKRATA.legs
        .map((l) => `<li><span>${l.from} → ${l.to}</span><strong>${l.km}</strong></li>`)
        .join("");

      stage.innerHTML = `
        <article class="itinerary-card">
          <div class="stage-banner">
            <img src="assets/images/chakrata-lokhandi.jpg" alt="Lokhandi Snow Point near Chakrata" width="1000" height="562" />
            <div class="stage-banner-scrim">
              <span class="opt-tag gold" style="align-self:flex-start;">Uttarakhand Winter Plan • 5 लोग</span>
              <h2>${CHAKRATA.title}</h2>
              <p>${CHAKRATA.subtitle}</p>
            </div>
          </div>
          <div class="route-flow">${flowHtml}</div>
          <div class="days-wrapper">
            <div class="days-header-bar">
              <h3>Day-by-Day Detailed Itinerary (Hindi / Hinglish)</h3>
            </div>
            ${daysHtml}
          </div>
        </article>

        <aside class="map-sticky-card">
          <div class="map-box-wrap"><div id="chakrata-map" aria-label="Chakrata route map"></div></div>
          <div class="map-card-body">
            <div class="quick-stats">
              <div class="q-stat"><span class="q-stat-k">One-Way Distance</span><span class="q-stat-v">~315–330 km</span></div>
              <div class="q-stat"><span class="q-stat-k">One-Way Drive</span><span class="q-stat-v">~7.5–8.5 hrs</span></div>
              <div class="q-stat"><span class="q-stat-k">Overnight Stays</span><span class="q-stat-v">Chakrata (2 Nights)</span></div>
              <div class="q-stat"><span class="q-stat-k">Target Budget</span><span class="q-stat-v">₹6,000 / person</span></div>
            </div>
            <ul class="legs-compact">${legsHtml}</ul>
            <a href="${CHAKRATA.googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="btn-clean btn-primary" style="width:100%;">
              Open Chakrata Route in Google Maps ↗
            </a>
            <div class="notes-compact">
              <h4>Quick Safety Reminders</h4>
              <ul>
                <li>Snowfall guaranteed nahi hai — Lokhandi/Deoban weather forecast 3 din pehle check karein.</li>
                <li>Deoban entry ke liye forest check-post verification aur original ID zaroori hai.</li>
                <li>Heavy snow hone par Chakrata–Lokhandi road par local 4×4 taxi lag sakti hai.</li>
              </ul>
            </div>
          </div>
        </aside>
      `;

      renderChakrataMap();
    }

    // 3. Sightseeing Places
    const placesEl = document.getElementById("chakrata-places");
    if (placesEl) {
      placesEl.innerHTML = CHAKRATA.places.map((pl) => `
        <article class="place-card">
          <img src="${pl.img}" alt="${pl.name}" loading="lazy" width="1000" height="562" />
          <div class="place-card-body">
            <span class="opt-tag teal">${pl.tag}</span>
            <h3>${pl.name}</h3>
            <p>${pl.desc}</p>
          </div>
        </article>
      `).join("");
    }

    // 4. Hotels Table
    const hotelsEl = document.getElementById("chakrata-hotels-table");
    if (hotelsEl) {
      hotelsEl.innerHTML = `
        <table class="cmp-table">
          <thead>
            <tr>
              <th>Property &amp; Type</th>
              <th>Location</th>
              <th>5 लोगों के लिए Rooms</th>
              <th>Indicative Rate</th>
              <th>Amenities &amp; Booking</th>
            </tr>
          </thead>
          <tbody>
            ${CHAKRATA.hotels.map((h) => `
              <tr>
                <td><strong>${h.name}</strong><br/><span class="opt-tag teal">${h.type}</span></td>
                <td>${h.location}</td>
                <td>${h.rooms}</td>
                <td>${h.price}</td>
                <td>
                  <div style="margin-bottom:6px;">${h.amenities}</div>
                  <a href="${h.linkUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--teal); font-weight:700; text-decoration:underline;">${h.linkText}</a>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }

    // 5. Transport Table
    const transEl = document.getElementById("chakrata-transport-table");
    if (transEl) {
      transEl.innerHTML = `
        <table class="cmp-table">
          <thead>
            <tr>
              <th>Transport Option</th>
              <th>Round-Trip Cost</th>
              <th>Fuel / Toll / Local</th>
              <th>Per Person</th>
              <th>Recommendation</th>
            </tr>
          </thead>
          <tbody>
            ${CHAKRATA.transport.map((t) => `
              <tr>
                <td class="${t.recommended ? "is-rec" : ""}">
                  <strong>${t.option}</strong>
                  ${t.recommended ? `<br/><span class="opt-tag gold">★ Recommended</span>` : ""}
                </td>
                <td class="${t.recommended ? "is-rec" : ""}">${t.roundTrip}</td>
                <td class="${t.recommended ? "is-rec" : ""}">${t.fuelToll}<br/><small style="color:var(--ink-3);">${t.local}</small></td>
                <td class="${t.recommended ? "is-rec" : ""}"><strong>${t.perPerson}</strong></td>
                <td class="${t.recommended ? "is-rec" : ""}">${t.verdict}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }

    // 6. Weather & Travel Info Cards
    const weatherEl = document.getElementById("chakrata-weather-grid");
    if (weatherEl) {
      weatherEl.innerHTML = CHAKRATA.weatherInfo.map((w) => `
        <article class="weather-card">
          <h3>${w.title}</h3>
          <p>${w.text}</p>
        </article>
      `).join("");
    }
  }

  function renderChakrataMap() {
    const mapEl = document.getElementById("chakrata-map");
    if (!mapEl || !CHAKRATA_ROUTE || typeof L === "undefined") return;

    chakrataMap = L.map("chakrata-map", { scrollWheelZoom: false }).setView([29.8, 77.6], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap • OSRM"
    }).addTo(chakrataMap);

    const group = L.layerGroup().addTo(chakrataMap);

    if (Array.isArray(CHAKRATA_ROUTE.roadPath) && CHAKRATA_ROUTE.roadPath.length > 1) {
      const line = L.polyline(CHAKRATA_ROUTE.roadPath, {
        color: "#0f766e",
        weight: 4,
        opacity: 0.95,
        lineJoin: "round"
      }).addTo(group);
      chakrataMap.fitBounds(line.getBounds(), { padding: [26, 26] });
    }

    CHAKRATA_ROUTE.stops.forEach((stop, idx) => {
      const isStart = idx === 0;
      const icon = L.divIcon({
        className: "",
        html: `<div class="twm-pin ${isStart ? "start" : ""}">${isStart ? "S" : idx}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      L.marker([stop.lat, stop.lng], { icon })
        .bindPopup(`<strong>${stop.name}</strong><br/><small>${stop.day} — ${stop.note}</small>`)
        .addTo(group);
    });
  }

  function updateChakrataBudget() {
    const onward = readNum("ck-onward", 0);
    const ret = readNum("ck-return", 0);
    const hotel = readNum("ck-hotel", 0);
    const food = readNum("ck-food", 0);
    const local = readNum("ck-local", 0);
    const entry = readNum("ck-entry", 0);
    const misc = readNum("ck-misc", 0);
    const emergency = readNum("ck-emergency", 0);

    const trans = onward + ret;
    const miscTotal = misc + emergency;
    const total = trans + hotel + food + local + entry + miscTotal;
    const pp = total / 5;

    latestCkBudget = { perPerson: pp, total };

    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set("ck-out-trans", formatINR(trans));
    set("ck-out-hotel", formatINR(hotel));
    set("ck-out-food", formatINR(food));
    set("ck-out-local", formatINR(local));
    set("ck-out-entry", formatINR(entry));
    set("ck-out-misc", formatINR(miscTotal));
    set("ck-out-total", formatINR(total));
    set("ck-out-pp", formatINR(pp));

    const status = document.getElementById("ck-status");
    if (status) {
      status.textContent =
        total <= 30000
          ? `Within ₹30,000 (₹6,000/person) Budget ✓`
          : `₹${Math.round(total - 30000).toLocaleString("en-IN")} over ₹30,000 — adjust hotel/transport`;
    }
  }

  function buildChakrataShareText() {
    return [
      `Travel With Manish — Chakrata + Lokhandi + Deoban Winter Trip (24–28 Dec 2026)`,
      `Group: 5 लोग | Route: Delhi → Saharanpur → Vikasnagar → Kalsi → Chakrata (~320 km)`,
      `Day 0 (24 Dec Night): 9:30–10 PM Delhi departure`,
      `Day 1 (25 Dec): Chakrata Market + Chilmiri Neck Sunset`,
      `Day 2 (26 Dec): Lokhandi Snow Point + Deoban Forest`,
      `Day 3 (27 Dec): Tiger Falls → Return to Delhi by 28 Dec 3:50 AM`,
      `Budget Estimate: ${formatINR(latestCkBudget.perPerson)}/person (${formatINR(latestCkBudget.total)} total for 5)`,
      `Google Maps: ${CHAKRATA.googleMapsUrl}`
    ].join("\n");
  }

  // ==================== INIT ====================
  document.addEventListener("DOMContentLoaded", () => {
    // Header Destination Switcher
    document.querySelectorAll(".dest-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchDestination(btn.getAttribute("data-dest")));
    });

    // Kashmir setup
    renderTabs();
    renderKashmirStage();
    ["calc-travellers", "calc-days", "calc-car-rate", "calc-train-fare", "calc-hotel", "calc-food", "calc-activities"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateKashmirBudget);
        el.addEventListener("change", updateKashmirBudget);
      }
    });
    updateKashmirBudget();

    document.getElementById("btn-copy-summary")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(buildKashmirShareText()); showToast("Kashmir plan copied!"); }
      catch (e) { showToast("Use WhatsApp share button."); }
    });
    document.getElementById("btn-whatsapp-share")?.addEventListener("click", () => {
      window.open("https://wa.me/?text=" + encodeURIComponent(buildKashmirShareText()), "_blank", "noopener,noreferrer");
    });

    // Chakrata budget & share setup
    ["ck-onward", "ck-return", "ck-hotel", "ck-food", "ck-local", "ck-entry", "ck-misc", "ck-emergency"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateChakrataBudget);
        el.addEventListener("change", updateChakrataBudget);
      }
    });
    updateChakrataBudget();

    document.getElementById("btn-ck-copy")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(buildChakrataShareText()); showToast("Chakrata plan copied!"); }
      catch (e) { showToast("Use WhatsApp share button."); }
    });
    document.getElementById("btn-ck-whatsapp")?.addEventListener("click", () => {
      window.open("https://wa.me/?text=" + encodeURIComponent(buildChakrataShareText()), "_blank", "noopener,noreferrer");
    });

    // Support direct URL hash #chakrata
    if (window.location.hash === "#chakrata") {
      switchDestination("chakrata");
    }
  });
})();
