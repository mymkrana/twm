// Single source of truth for Travel With Manish — Jammu & Kashmir Winter Trip (25–27 Dec 2026)
// Strictly preserves all 3 itineraries, accuracy rules, and disclaimers.

window.TWM_TRIP = {
  brand: "Travel With Manish",
  startingPoint: "Jammu Tawi Railway Station",
  delhiDeparture: "24 December 2026, 10:10 PM (Indicative)",
  arrivalDate: "25 December 2026",
  arrivalTime: "7:30 AM",
  returnDate: "27 December 2026",
  returnTrainDeparture: "6:15 PM from Jammu Tawi (FIXED)",
  delhiArrival: "28 December 2026 at 3:50 AM",
  groupSize: 6,
  vehicle: "Private Rental Car — Maruti Ertiga",
  carRatePerDay: 3500,
  trainFareOneWay: 385,
  budgetRange: "₹8,000–₹12,000 per person",
  interests: "Snowfall, mountains, scenic views, sightseeing and photography"
};

window.TWM_PLANS = [
  {
    id: "option1",
    number: "Option 01",
    shortName: "Patnitop, Nathatop & Sanasar",
    title: "Jammu Hill Station Escape – Patnitop, Nathatop & Sanasar",
    theme: "Snow-covered mountains, pine forests, scenic viewpoints, peaceful landscapes and nature photography.",
    shortDescription: "A relaxed, scenic Jammu hill-station circuit with significantly less highway driving, pine-covered slopes, alpine meadows at Sanasar, and a comfortable buffer for the 27 Dec return train.",
    recommended: false,
    badges: ["Less Road Travel", "Best for Nature"],
    image: "assets/images/opt1-patnitop.jpg",
    imageAlt: "Winter pine forest hills and Sanasar Lake surrounded by snow-dusted mountain ridges in Jammu",
    distance: "Approx. 300–380 km",
    destinationsCount: "3 Hill Stations",
    snowIndicator: "Weather Dependent",
    snowLevel: 2, // out of 5
    intensity: "Low to Medium",
    stays: "Patnitop (Night 1) + Jammu (Night 2)",
    travelTime: "Approx. 3–3.5 hrs Jammu → Patnitop (weather dependent)",
    bestFor: "Jammu hill stations",
    highlights: [
      "Patnitop",
      "Nathatop",
      "Sanasar Lake",
      "Naag Temple",
      "Optional Skyview Gondola"
    ],
    googleMapsUrl: "https://www.google.com/maps/dir/Jammu+Tawi+Railway+Station,+Jammu/Patnitop,+Jammu+and+Kashmir/Nathatop,+Jammu+and+Kashmir/Sanasar+Lake,+Jammu+and+Kashmir/Patnitop,+Jammu+and+Kashmir/Jammu+Tawi+Railway+Station,+Jammu",
    routeOverview: [
      { from: "Jammu Tawi", to: "Patnitop", approxKm: "~110–115 km", note: "Mountain highway climb" },
      { from: "Patnitop", to: "Nathatop", approxKm: "~10–14 km", note: "Steep scenic viewpoint road" },
      { from: "Nathatop", to: "Sanasar Lake", approxKm: "~10–12 km", note: "Pine forest & meadow drive" },
      { from: "Sanasar Lake", to: "Patnitop", approxKm: "~20 km", note: "Return to overnight stay" },
      { from: "Patnitop", to: "Jammu Tawi", approxKm: "~110–115 km", note: "Day 2 return with comfortable buffer" }
    ],
    days: [
      {
        dayLabel: "Day 1",
        date: "25 December 2026",
        route: "Jammu Tawi → Patnitop → Nathatop → Sanasar → Patnitop",
        schedule: [
          { time: "07:30 AM", activity: "Arrive at Jammu Tawi Railway Station.", fixed: true },
          { time: "08:00 AM", activity: "Start journey towards Patnitop in private Maruti Ertiga." },
          { time: "11:00 AM", activity: "Reach Patnitop and explore the hill station (approximate)." },
          { time: "12:30 PM", activity: "Leave for Nathatop." },
          { time: "01:00 PM", activity: "Explore Nathatop, mountain views and snow-covered landscapes if available." },
          { time: "02:30 PM", activity: "Proceed towards Sanasar." },
          { time: "03:30 PM", activity: "Explore Sanasar Lake and surrounding meadows." },
          { time: "05:00 PM", activity: "Return to Patnitop." },
          { time: "Evening", activity: "Hotel check-in and overnight stay at Patnitop." }
        ]
      },
      {
        dayLabel: "Day 2",
        date: "26 December 2026",
        route: "Patnitop Local Sightseeing → Jammu",
        schedule: [
          { time: "Morning", activity: "Morning breakfast at Patnitop." },
          { time: "Late Morning", activity: "Explore nearby attractions such as Naag Temple." },
          { time: "Optional", activity: "Optional Skyview Gondola experience, subject to operation and availability." },
          { time: "Afternoon", activity: "Return towards Jammu." },
          { time: "Evening", activity: "Overnight stay in Jammu." }
        ]
      },
      {
        dayLabel: "Day 3",
        date: "27 December 2026",
        route: "Jammu → Jammu Tawi Railway Station",
        schedule: [
          { time: "Morning", activity: "Breakfast and free time in Jammu." },
          { time: "Afternoon", activity: "Reach Jammu Tawi Railway Station with sufficient buffer." },
          { time: "06:15 PM", activity: "FIXED Return train departure from Jammu Tawi (Delhi arrival 28 Dec, 3:50 AM).", fixed: true }
        ]
      }
    ],
    importantNotes: [
      "Snowfall is not guaranteed at Patnitop, Nathatop, or Sanasar in December.",
      "Road access and sightseeing depend on real-time winter weather conditions.",
      "Keep Nathatop and Sanasar visits flexible depending on local snow/ice conditions.",
      "This itinerary focuses exclusively on Jammu hill stations and does not include Srinagar, Gulmarg, or Pahalgam."
    ]
  },
  {
    id: "option2",
    number: "Option 02",
    shortName: "Srinagar & Gulmarg",
    title: "Kashmir Snow Experience – Srinagar & Gulmarg",
    theme: "Snow-covered landscapes, Gondola rides, mountain views, Dal Lake and Kashmir's winter beauty.",
    shortDescription: "Designed around your top priority of experiencing snow in December — combining Srinagar's iconic Dal Lake with a full dedicated day in Gulmarg's alpine snowfields and optional Gondola.",
    recommended: true,
    badges: ["Recommended Plan", "Best for Snow"],
    image: "assets/images/opt2-gulmarg.jpg",
    imageAlt: "Snow-covered alpine meadows and Gondola cabins ascending toward Apharwat mountain peak in Gulmarg, Kashmir",
    distance: "Approx. 600–650 km",
    destinationsCount: "2 Iconic Hubs",
    snowIndicator: "Strongest Snow Priority",
    snowLevel: 5, // out of 5
    intensity: "Medium",
    stays: "Srinagar (Night 1 & Night 2)",
    travelTime: "Approx. 8–9.5 hrs Jammu → Srinagar (highway & weather dependent)",
    bestFor: "Snow experience",
    highlights: [
      "Dal Lake",
      "Boulevard Road",
      "Gulmarg Meadows",
      "Gulmarg Gondola (Optional)",
      "Apharwat Mountain (subject to access)",
      "Snow Activities"
    ],
    googleMapsUrl: "https://www.google.com/maps/dir/Jammu+Tawi+Railway+Station,+Jammu/Dal+Lake,+Srinagar/Gulmarg,+Jammu+and+Kashmir/Srinagar,+Jammu+and+Kashmir/Jammu+Tawi+Railway+Station,+Jammu",
    routeOverview: [
      { from: "Jammu Tawi", to: "Srinagar (Dal Lake)", approxKm: "~245–270 km", note: "NH-44 mountain highway (weather/traffic dependent)" },
      { from: "Srinagar", to: "Gulmarg", approxKm: "~50–55 km", note: "4×4 / snow chains may be required beyond Tangmarg" },
      { from: "Gulmarg", to: "Srinagar", approxKm: "~50–55 km", note: "Afternoon return to Srinagar hotel" },
      { from: "Srinagar", to: "Jammu Tawi", approxKm: "~245–270+ km", note: "Very early Day 3 start — allow substantial winter buffer" }
    ],
    days: [
      {
        dayLabel: "Day 1",
        date: "25 December 2026",
        route: "Jammu Tawi → Srinagar",
        schedule: [
          { time: "07:30 AM", activity: "Arrive at Jammu Tawi Railway Station.", fixed: true },
          { time: "08:00 AM", activity: "Start journey towards Srinagar via NH-44 in private Maruti Ertiga." },
          { time: "En route", activity: "Breakfast and lunch breaks along the highway." },
          { time: "04:00–05:30 PM", activity: "Expected Srinagar arrival, subject to highway and winter weather conditions." },
          { time: "Evening", activity: "Visit Dal Lake and Boulevard Road; explore local markets if time permits." },
          { time: "Night", activity: "Overnight stay in Srinagar." }
        ]
      },
      {
        dayLabel: "Day 2",
        date: "26 December 2026",
        route: "Srinagar → Gulmarg → Srinagar",
        schedule: [
          { time: "07:00 AM", activity: "Depart from Srinagar towards Gulmarg (can start 6:30 AM for extra snow time)." },
          { time: "09:00–10:00 AM", activity: "Expected arrival at Gulmarg (approximate, subject to Tangmarg road conditions)." },
          { time: "10:00 AM–01:00 PM", activity: "Explore Gulmarg Meadows and enjoy snow activities. Optional Gulmarg Gondola Phase 1; Phase 2 / Apharwat only if operational, weather permits and tickets are available." },
          { time: "01:00–02:00 PM", activity: "Lunch break in Gulmarg." },
          { time: "02:00–03:30 PM", activity: "Photography, sightseeing and snow activities." },
          { time: "04:00 PM", activity: "Start return journey towards Srinagar." },
          { time: "Evening", activity: "Hotel stay in Srinagar and early rest for Day 3 departure." }
        ]
      },
      {
        dayLabel: "Day 3",
        date: "27 December 2026",
        route: "Srinagar → Jammu Tawi",
        schedule: [
          { time: "Very Early AM", activity: "Depart Srinagar very early in the morning (e.g., 4:30–5:00 AM indicative) — do not rely on a fixed drive duration." },
          { time: "Daytime", activity: "Allow substantial buffer time for NH-44 highway delays, traffic, one-way restrictions, and winter weather." },
          { time: "Afternoon", activity: "Reach Jammu Tawi Railway Station well before train departure." },
          { time: "06:15 PM", activity: "FIXED Return train departure from Jammu Tawi (Delhi arrival 28 Dec, 3:50 AM).", fixed: true }
        ]
      }
    ],
    importantNotes: [
      "Gulmarg is the primary snow destination in this option, though active snowfall is never guaranteed.",
      "Gulmarg Gondola operations (Phase 1 & Phase 2 / Apharwat) and online ticket availability must be checked before travel.",
      "During snowfall or icy roads, local 4×4 vehicles or snow chains may be required beyond Tangmarg (additional local cost).",
      "Snow activities, road access, and Srinagar-to-Jammu return duration depend strictly on winter weather and local traffic advisories."
    ]
  },
  {
    id: "option3",
    number: "Option 03",
    shortName: "Srinagar & Pahalgam",
    title: "Kashmir Valley Escape – Srinagar & Pahalgam",
    theme: "Beautiful valleys, rivers, snow-covered mountains, peaceful landscapes and scenic photography.",
    shortDescription: "Ideal for river-valley scenery and tranquil winter photography — pairing Srinagar's Dal Lake with Pahalgam's Lidder River and nearby alpine valleys (subject to winter road access).",
    recommended: false,
    badges: ["Best for Nature", "Valley Sightseeing"],
    image: "assets/images/opt3-pahalgam.jpg",
    imageAlt: "Turquoise Lidder River flowing through snow-dusted pine forests and towering Himalayan peaks in Pahalgam, Kashmir",
    distance: "Approx. 650–700 km",
    destinationsCount: "2 Hubs + Valleys",
    snowIndicator: "Weather Dependent",
    snowLevel: 3, // out of 5
    intensity: "Medium to High",
    stays: "Srinagar (Night 1 & Night 2)",
    travelTime: "Approx. 8–9.5 hrs Jammu → Srinagar; 2.5–3 hrs to Pahalgam (approx.)",
    bestFor: "Valley sightseeing",
    highlights: [
      "Dal Lake & Boulevard Road",
      "Pahalgam Town",
      "Lidder River",
      "Betaab Valley (subject to access)",
      "Aru Valley (subject to access)"
    ],
    googleMapsUrl: "https://www.google.com/maps/dir/Jammu+Tawi+Railway+Station,+Jammu/Dal+Lake,+Srinagar/Pahalgam,+Jammu+and+Kashmir/Betaab+Valley,+Jammu+and+Kashmir/Aru+Valley,+Jammu+and+Kashmir/Srinagar,+Jammu+and+Kashmir/Jammu+Tawi+Railway+Station,+Jammu",
    routeOverview: [
      { from: "Jammu Tawi", to: "Srinagar (Dal Lake)", approxKm: "~245–270 km", note: "NH-44 mountain highway" },
      { from: "Srinagar", to: "Pahalgam", approxKm: "~90–98 km", note: "Scenic river-valley approach" },
      { from: "Pahalgam", to: "Betaab & Aru Valleys", approxKm: "~25–35 km loop", note: "Local union taxi may be required; verify access" },
      { from: "Pahalgam", to: "Srinagar", approxKm: "~90–98 km", note: "Afternoon return to Srinagar" },
      { from: "Srinagar", to: "Jammu Tawi", approxKm: "~245–270+ km", note: "Very early Day 3 start — allow substantial buffer" }
    ],
    days: [
      {
        dayLabel: "Day 1",
        date: "25 December 2026",
        route: "Jammu Tawi → Srinagar",
        schedule: [
          { time: "07:30 AM", activity: "Arrive at Jammu Tawi Railway Station.", fixed: true },
          { time: "08:00 AM", activity: "Depart for Srinagar in private Maruti Ertiga." },
          { time: "En route", activity: "Breakfast and lunch breaks along NH-44." },
          { time: "04:00–05:30 PM", activity: "Expected arrival in Srinagar, subject to road and weather conditions." },
          { time: "Evening", activity: "Visit Dal Lake and Boulevard Road." },
          { time: "Night", activity: "Overnight stay in Srinagar." }
        ]
      },
      {
        dayLabel: "Day 2",
        date: "26 December 2026",
        route: "Srinagar → Pahalgam → Srinagar",
        schedule: [
          { time: "06:30 AM", activity: "Depart from Srinagar towards Pahalgam." },
          { time: "09:00–10:00 AM", activity: "Expected arrival in Pahalgam (approximate)." },
          { time: "Morning", activity: "Explore Pahalgam town and Lidder River." },
          { time: "Late Morning", activity: "Visit Betaab Valley, subject to local road and weather access." },
          { time: "Midday", activity: "Lunch break in Pahalgam." },
          { time: "Early Afternoon", activity: "Visit Aru Valley, subject to road and weather conditions." },
          { time: "Afternoon", activity: "Start return journey towards Srinagar." },
          { time: "Evening", activity: "Return to Srinagar and overnight stay." }
        ]
      },
      {
        dayLabel: "Day 3",
        date: "27 December 2026",
        route: "Srinagar → Jammu Tawi",
        schedule: [
          { time: "Very Early AM", activity: "Very early morning departure from Srinagar towards Jammu Tawi." },
          { time: "Daytime", activity: "Travel towards Jammu Tawi with substantial buffer for winter highway delays and traffic." },
          { time: "Afternoon", activity: "Reach Jammu Tawi Railway Station well before departure." },
          { time: "06:15 PM", activity: "FIXED Return train departure from Jammu Tawi (Delhi arrival 28 Dec, 3:50 AM).", fixed: true }
        ]
      }
    ],
    importantNotes: [
      "Betaab Valley and Aru Valley access must be verified locally on the day of travel.",
      "Baisaran and Chandanwari are NOT promised as accessible in December due to winter snow conditions.",
      "Local sightseeing inside Pahalgam valleys may require separate local union taxi arrangements (extra cost).",
      "Snowfall and December road conditions can affect travel times and valley access."
    ]
  }
];
