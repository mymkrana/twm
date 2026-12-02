// Complete data for Chakrata + Lokhandi + Deoban (24–28 Dec 2026) in easy Hindi + Hinglish
window.TWM_CHAKRATA = {
  title: "Chakrata + Lokhandi + Deoban Winter Trip",
  subtitle: "Delhi se 4 din ka peaceful Himalayan winter escape — deodar forests, Lokhandi snow point, Deoban peaks aur Tiger Falls, ₹6,000/person budget ke andar.",
  googleMapsUrl: "https://www.google.com/maps/dir/New+Delhi/Saharanpur,+Uttar+Pradesh/Vikasnagar,+Uttarakhand/Kalsi,+Uttarakhand/Chakrata,+Uttarakhand/Lokhandi,+Uttarakhand/Deoban,+Uttarakhand/Tiger+Falls,+Chakrata",
  routeFlow: [
    "Delhi NCR (24 Dec Night)",
    "Vikasnagar / Kalsi",
    "Chakrata & Chilmiri Neck",
    "Lokhandi & Deoban",
    "Tiger Falls",
    "Delhi (28 Dec 3:50 AM)"
  ],
  journeyStrip: [
    { when: "24 Dec • 9:30–10 PM", place: "Depart Delhi NCR", note: "Overnight drive via Saharanpur–Vikasnagar", fixed: false },
    { when: "25 Dec • 6:30–8 AM", place: "Arrive Chakrata", note: "~320 km • ~7.5–8.5 hrs (weather dependent)", fixed: false },
    { when: "27 Dec • 4:00–5:30 PM", place: "Leave Chakrata", note: "Daylight me Kalsi ghat utarna safe rahega", fixed: true },
    { when: "28 Dec • By 3:50 AM", place: "Reach Delhi NCR", note: "Fixed return target with winter fog buffer", fixed: true }
  ],
  days: [
    {
      dayLabel: "Day 0",
      date: "24 Dec 2026 (Thursday Night)",
      route: "Delhi → Saharanpur → Vikasnagar → Kalsi → Chakrata (~320 km)",
      schedule: [
        { time: "09:30–10:00 PM", activity: "Delhi NCR se departure (6-7 seater Ertiga/Innova). Is timing se aap Kalsi foothills par subah ujaale ke paas pahuchenge — raat me pahadi driving avoid hogi.", fixed: false },
        { time: "12:00–01:00 AM", activity: "Highway break: Shamli / Saharanpur bypass par clean dhaba par tea & washroom stop.", fixed: false },
        { time: "04:30–05:30 AM", activity: "Vikasnagar / Kalsi pahuchna — yahan breakfast/chai aur washroom break lein, tank full karwa lein, fir ujaala hote hi Chakrata ki 42 km pahadi chadai start karein.", fixed: false }
      ]
    },
    {
      dayLabel: "Day 1",
      date: "25 Dec 2026 (Friday)",
      route: "Chakrata Market → Local Viewpoints → Chilmiri Neck Sunset",
      schedule: [
        { time: "06:30–08:00 AM", activity: "Chakrata arrival. Hotel/Homestay me check-in (early check-in pehle phone par confirm kar lein).", fixed: false },
        { time: "09:00–11:30 AM", activity: "Garama-garam breakfast aur raat ke safar ke baad thoda aaram (freshen up).", fixed: false },
        { time: "12:00–03:30 PM", activity: "Chakrata Main Market explore karein, local cafe lunch aur aas-paas ke pine-valley photo spots ghoomein.", fixed: false },
        { time: "04:15–05:30 PM", activity: "Chilmiri Neck (Chakrata ka highest viewpoint) par Golden Sunset aur Himalayan views enjoy karein.", fixed: false },
        { time: "Evening", activity: "Hotel me bonfire (if available), dinner aur overnight stay in Chakrata.", fixed: false }
      ]
    },
    {
      dayLabel: "Day 2",
      date: "26 Dec 2026 (Saturday)",
      route: "Chakrata → Lokhandi Snow Point → Deoban Forest → Chakrata",
      schedule: [
        { time: "06:30–07:00 AM", activity: "Uthna, ready hona aur jaldi breakfast karna.", fixed: false },
        { time: "07:30 AM", activity: "Lokhandi Snow Point (~16–18 km) ke liye nikalna — subah ka mausam photography ke liye best hota hai.", fixed: false },
        { time: "08:30–11:30 AM", activity: "Lokhandi me snow patches / winter meadows (mausam par nirbhar), mountain panorama aur group photography.", fixed: false },
        { time: "12:00–03:30 PM", activity: "Agar sadak aur mausam anukool ho to Deoban Forest (Vyas Shikhar) jaayein — ghane deodar jungle aur Himalayan peaks. Forest check-post permit/road status pehle verify karein.", fixed: false },
        { time: "04:00–05:00 PM", activity: "Andhera hone se pehle surakshit Chakrata wapas lautna.", fixed: false },
        { time: "Evening", activity: "Dinner aur Chakrata me dusri raat ka stay.", fixed: false }
      ]
    },
    {
      dayLabel: "Day 3",
      date: "27 Dec 2026 (Sunday) → 28 Dec Return",
      route: "Chakrata → Tiger Falls → Kalsi → Delhi (~330 km)",
      schedule: [
        { time: "07:00 AM", activity: "Uthna, breakfast aur bags pack karke hotel check-out.", fixed: false },
        { time: "08:30–12:30 PM", activity: "Tiger Falls (~18–20 km drive + ~1.5 km downhill walk each way). Mausam aur raaste ki sthiti dekhkar hi neeche utrein.", fixed: false },
        { time: "01:30–03:00 PM", activity: "Chakrata / Kalsi road par aaram se lunch break.", fixed: false },
        { time: "04:00–05:30 PM", activity: "Delhi ke liye departure (kosis karein 4:30 PM tak nikal jaayein taaki Kalsi pahadi rasta andhere se pehle paar ho jaye).", fixed: true },
        { time: "By 03:50 AM (28 Dec)", activity: "Safe overnight highway drive (fog buffer ke saath) karke 28 Dec subah 3:50 AM tak Delhi NCR pahunchna.", fixed: true }
      ]
    }
  ],
  legs: [
    { from: "Delhi NCR", to: "Vikasnagar / Kalsi", km: "~245 km", note: "Plain highway — Shamli/Saharanpur route" },
    { from: "Kalsi", to: "Chakrata Town", km: "~45–53 km", note: "Mountain climb — drive in daylight" },
    { from: "Chakrata", to: "Lokhandi Snow Point", km: "~16–18 km", note: "High-altitude ridge (snow possible)" },
    { from: "Lokhandi", to: "Deoban Forest", km: "~6–10 km", note: "Deodar trail — permit & road check" },
    { from: "Chakrata", to: "Tiger Falls", km: "~18–20 km", note: "+ ~1.5 km walk each way" }
  ],
  places: [
    {
      name: "Chilmiri Neck & Chakrata Market",
      tag: "Day 1 • Sunset Point",
      img: "assets/images/chakrata-hero.jpg",
      desc: "Chakrata ka sabse famous sunset spot — shaant pahadi vadiyan, pine trees aur garhwali local market."
    },
    {
      name: "Lokhandi Snow Point",
      tag: "Day 2 • Snow Possibility",
      img: "assets/images/chakrata-lokhandi.jpg",
      desc: "Lagbhag 2,200m unchai par khula ridge — December me snowfall hone par yahan sabse pehle barf dekhne ko milti hai."
    },
    {
      name: "Deoban Forest (Vyas Shikhar)",
      tag: "Day 2 • Deodar Jungle",
      img: "assets/images/chakrata-hero.jpg",
      desc: "Ghane deodar ke ped aur 360° Himalayan views. Entry ke liye forest check-post par verification zaroori hoti hai."
    },
    {
      name: "Tiger Falls",
      tag: "Day 3 • 312 ft Waterfall",
      img: "assets/images/chakrata-tigerfalls.jpg",
      desc: "Chakrata ka iconic jharna. Parking se lagbhag 1.5 km paidal neeche utarna padta hai — achhe grip shoes zaroor pehnein."
    }
  ],
  hotels: [
    {
      name: "Snow View Hotel",
      type: "Budget Hotel",
      location: "Main Chakrata Market",
      rooms: "2 Rooms (1 Triple + 1 Double)",
      price: "~₹1,800–₹2,500 / room / night (Indicative)",
      amenities: "Himalayan views, Wi-Fi, power backup, restaurant, parking, bonfire",
      linkText: "Search on MakeMyTrip ↗",
      linkUrl: "https://www.makemytrip.com/hotels/snow_view_hotel-details-chakrata.html"
    },
    {
      name: "Aastha Homestay / Local Homestays",
      type: "Homestay (Best Budget)",
      location: "Chakrata Town / Near Market",
      rooms: "2 Family / Triple Rooms (5 people)",
      price: "~₹1,200–₹2,000 / room / night (Indicative)",
      amenities: "Ghar jaisa Garhwali khana, warm hospitality, parking, lowest cost",
      linkText: "Search on eUttaranchal ↗",
      linkUrl: "https://www.euttaranchal.com/hotels/chakrata-hotels.php"
    },
    {
      name: "Blue Canvas Resort",
      type: "Family Cottages",
      location: "Scenic outskirts, Chakrata",
      rooms: "2 Cozy / Loft Cottages",
      price: "~₹2,800–₹4,200 / cottage / night (Indicative)",
      amenities: "Insulated wooden cottages, bonfire, multi-cuisine dining, private parking",
      linkText: "Search on Agoda ↗",
      linkUrl: "https://www.agoda.com/search?city=112202&textToSearch=Blue+Canvas+Resort+Chakrata"
    },
    {
      name: "Kanasar Jungle Camp / Himalayan Eco Lodges",
      type: "Winter Camping",
      location: "Kanasar / Viraatkhai Belt",
      rooms: "2–3 Swiss / Dome Tents (Triple sharing)",
      price: "~₹1,200–₹1,800 / person / night with meals (Indicative)",
      amenities: "Bonfire, stargazing, meals included (Dec me 0°C thand hoti hai — extra blankets confirm karein)",
      linkText: "Explore Camps ↗",
      linkUrl: "https://www.euttaranchal.com/hotels/chakrata-camps.php"
    }
  ],
  transport: [
    {
      option: "1. Delhi se Rented 6–7 Seater (Ertiga / Innova)",
      recommended: true,
      roundTrip: "~₹13,000–₹14,000 (4 days all-incl. est.)",
      fuelToll: "Included (agar all-incl. quote ho) / ya +₹4k–5k extra",
      local: "Chakrata + Tiger Falls included (heavy snow me 4×4 extra)",
      perPerson: "~₹2,600–₹2,800 / person",
      verdict: "5 logon ke liye sabse comfortable, practical aur time-saving option (extra legroom + luggage space)."
    },
    {
      option: "2. Bus / Train (Dehradun) + Local Taxi",
      recommended: false,
      roundTrip: "~₹3,000–₹4,500 (5 logon ka bus/train)",
      fuelToll: "Taxi me included",
      local: "Dehradun–Chakrata + Local Taxi (~₹9,500–₹12,000)",
      perPerson: "~₹2,500–₹3,300 / person",
      verdict: "Transfers hectic hain aur 28 Dec 3:50 AM Delhi return catch karna mushkil hoga."
    },
    {
      option: "3. Apni Car (Own 5/7-Seater)",
      recommended: false,
      roundTrip: "Rental ₹0",
      fuelToll: "Fuel (~700 km: ₹5,500–₹7,000) + Tolls ₹1,000",
      local: "Included (heavy snow me Lokhandi 4×4 extra)",
      perPerson: "~₹1,300–₹1,600 / person",
      verdict: "Sabse sasta option! 5 logon ke liye apni sedan/SUV bhi chal jayegi — sirf night hill driving avoid karein."
    }
  ],
  weatherInfo: [
    {
      title: "24–28 Dec Mausam (Estimate)",
      text: "Din me dhoop ke saath 8°C–14°C aur raat me 0°C–4°C tak thand. Lokhandi aur Deoban me temperature 0°C se neeche ja sakta hai. Live IMD forecast 3–4 din pehle zaroor check karein."
    },
    {
      title: "Lokhandi & Deoban Snowfall Possibility",
      text: "Snowfall ki koi guarantee nahi hoti. Pichle saalon ke trend ke hisaab se late December me Lokhandi (~2,200m) aur Deoban (~2,900m) me light snow ya frost milne ki sambhavna rehti hai."
    },
    {
      title: "Roads, Normal Car vs 4×4 Taxi",
      text: "Dry weather me Delhi se Chakrata aur Lokhandi tak normal Ertiga/car aaram se jaati hai. Lekin fresh snowfall ya black ice hone par Chakrata–Lokhandi–Deoban road slip/band ho sakti hai aur local 4×4 Bolero/Gypsy leni pad sakti hai."
    },
    {
      title: "Deoban Permit & Cantonment Rules",
      text: "Deoban Forest check-post par local entry/permit verify karna zaroori hai. Chakrata ek military cantonment area hai — sabhi 5 Indian travellers apna original Aadhaar/Voter ID saath rakhein."
    },
    {
      title: "Tiger Falls Walking Distance",
      text: "Parking se Tiger Falls tak lagbhag 1.2–1.5 km steep downhill walk hai (wapsi me 30–45 min uphill chadai). Winter me pathar geela/slippery ho sakta hai — grip wale shoes pehnein."
    },
    {
      title: "Raat me Pahadi Driving se Bachein",
      text: "Kalsi se Chakrata ka 45 km rasta sharp curves aur fog wala hai. 24 Dec ko 9:30–10 PM Delhi se niklein taaki Kalsi subah ujaale me mile, aur 27 Dec ko 4:30 PM se pehle Chakrata chhod dein."
    }
  ]
};
