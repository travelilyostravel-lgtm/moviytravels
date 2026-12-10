/* Moviy Nomad — NETTO defaults for the tour configurator (owner brief 29.11.2026). ADMIN PAGE ONLY — never load on the public site.
 * Used until the admin saves "Konfigurator narxlari"; after that the saved copy in price_config "costs".cfg wins. */
window.MN_TOURCFG_COSTS0 = {
  v: 1, markup: 0.30, comm: 0.12, roundTo: 5,
  hotels: { "3": { tashkent: 60, samarkand: 70, bukhara: 65 }, "4": { tashkent: 85, samarkand: 90, bukhara: 80 }, "5": { tashkent: 275, samarkand: 225, bukhara: 240 } },
  trains: { "tashkent>samarkand": 50, "samarkand>bukhara": 30, "bukhara>tashkent": 80, "samarkand>tashkent": 50 },
  cats: { small: [1, 5], minibus: [6, 9], sprinter: [10, 17] },
  vehicles: [   // starting records from the brief: no photos, 150 $/day; year and features are filled in the admin
    { id: "staria", name: "Hyundai Staria", variant: "", cat: "small", year: "", seats: 5, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "vito", name: "Mercedes Vito", variant: "", cat: "small", year: "", seats: 5, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "starex", name: "Hyundai Starex", variant: "", cat: "minibus", year: "", seats: 9, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "sprinter_new", name: "Mercedes Sprinter", variant: "new", cat: "sprinter", year: "", seats: 17, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "sprinter_std", name: "Mercedes Sprinter", variant: "standard", cat: "sprinter", year: "", seats: 17, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "sprinter_eco", name: "Mercedes Sprinter", variant: "economy", cat: "sprinter", year: "", seats: 17, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    // «Qishki O'zbekiston» 1-variant (owner 08.12.2026): one netto price per vehicle for the WHOLE route (route.winter_tash_5),
    // from the transport partner base: Samarkand 2 days + Tashkent station transfer + Tashkent 3 days (city, Amirsoy, airport).
    //   sedan — Chevrolet Cobalt 50 $/day, transfer 20 $ → 270 · minivan 8 seats — Samarkand JAC M3 70 $/day, Tashkent Hyundai
    //   Staria 100 $/day, transfer 30 $ → 470 · Mercedes Sprinter — 150 $/day, transfer ~60 $ (no partner yet) → 810.
    { id: "w_sedan", name: "Sedan", variant: "", cat: "small", kind: "car", year: "", seats: 3, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 270 } },
    { id: "w_cross", name: "Crossover (SUV)", variant: "", cat: "small", kind: "car", year: "", seats: 3, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 330 } },
    { id: "w_vito", name: "Minivan (JAC M3 / Hyundai Staria)", variant: "", cat: "small", year: "", seats: 8, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 470 } },
    { id: "w_sprinter", name: "Mercedes Sprinter", variant: "", cat: "sprinter", year: "", seats: 17, minPax: 8, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 810 } }
  ],
  guide: { fee: 100, meals: 30, room: 50 },
  langs: { en: 0, ru: 0 },
  langDefault: 0,
  tours: {
    tash_sam_buk_7: {
      nights: { tashkent: 3, samarkand: 2, bukhara: 1 },
      vehDays: 7, feeDays: 7, mealDays: 7, roomNights: 6,
      trains: ["tashkent>samarkand", "samarkand>bukhara", "bukhara>tashkent"],
      entries: 97, dinner: 20, reserves: [50, 50], maxPax: 17
    },
    // «Qishki O'zbekiston» 1-variant (owner 08.12.2026), 5 days / 4 nights: Samarkand 1 night (4★, 40 $ a person → 80 a room),
    // Tashkent 2 nights (4★ 85 a room), Amirsoy — Le Chalet by Amirsoy, Deluxe for up to 4 with breakfast ≈ 450 $ a night
    // (Expedia / EaseMyTrip, winter; not on Booking). Guide from the partner base: English 70 $/day (median of the approved
    // Samarkand/Tashkent guides) × 3 days (Samarkand 2, Tashkent 1), Arabic +20 $/day (cfg.langs.ar); the guide does not ride
    // the train. Entries a person: Imam al-Bukhari ~3, Gur-Emir + Shah-i-Zinda + Bibi-Khanym ~19, Hazrati Imam ~4, Islamic
    // Civilization Centre ~26, Amirsoy gondola ~21 → 73. Reserve 20 $ a person. Groups 1–16, one car seat kept for the guide.
    winter_tash_5: {
      nights: { samarkand: 1, tashkent: 2 },
      hotelRates: { samarkand: 80, tashkent: 85 },
      lodges: [{ price: 450, cap: 4, nights: 1 }],
      route: true, carMax: 2, tierFixed: "4", minPax: 1, guideSeat: 1,
      vehDays: 5, feeDays: 3, mealDays: 0, roomNights: 0, guideFee: 70, guideTrain: false,
      trains: ["samarkand>tashkent"],
      entries: 73, dinner: 0, reserves: [20], maxPax: 16
    }
  }
};
