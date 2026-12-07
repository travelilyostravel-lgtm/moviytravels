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
    // «Qishki O'zbekiston» (owner 06.12.2026): one price per vehicle for the WHOLE route (route.winter_tash_5, netto, TAXMIN until
    // transport partners enter theirs). Vito for the whole trip; a sedan or crossover may be chosen by 1–2 travellers.
    { id: "w_sedan", name: "Sedan", variant: "", cat: "small", kind: "car", year: "", seats: 3, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 280 } },
    { id: "w_cross", name: "Crossover (SUV)", variant: "", cat: "small", kind: "car", year: "", seats: 3, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 330 } },
    { id: "w_vito", name: "Mercedes Vito", variant: "", cat: "small", year: "", seats: 7, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 450 } },
    { id: "w_sprinter", name: "Mercedes Sprinter", variant: "", cat: "sprinter", year: "", seats: 17, minPax: 7, ac: true, tv: false, wifi: false, day: 0, active: true, photos: [], route: { winter_tash_5: 650 } }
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
    // «Qishki O'zbekiston» 5 days / 4 nights, all nights in Tashkent (Samarkand and the mountains are day trips).
    // 07.12.2026 (owner): price too high → no meals (breakfast at the hotel only), fixed 4★ hotel, groups of 2–16 with one car seat
    // always kept for the guide (guideSeat), guide and entrance fees only on the city days (Samarkand + Tashkent = 2 guide days).
    // Entries for foreigners (2026, ~12 000 so'm = 1 $): Amirsoy gondola, both sections 225 000 (weekdays) – 255 000 (weekend) → 21;
    // Samarkand: Registan 100 000 + Gur-Emir 75 000 + Shah-i-Zinda 80 000 + Bibi-Khanym 75 000 → 27; Centre of Islamic
    // Civilization ~310 000 → 26; Tashkent small sights ~1 → 75 $.
    // groupCosts: local car in Samarkand on the train day (TAXMIN) — 60 $ up to 6 people, 120 $ for 7–16.
    winter_tash_5: {
      nights: { tashkent: 4 },
      route: true, defVeh: "w_vito", carMax: 2, tierFixed: "4", minPax: 2, guideSeat: 1,
      vehDays: 5, feeDays: 2, mealDays: 2, roomNights: 0,
      trains: ["tashkent>samarkand", "samarkand>tashkent"],
      groupCosts: [[6, 60], [17, 120]],
      entries: 75, dinner: 0, reserves: [50, 50], maxPax: 16
    }
  }
};
