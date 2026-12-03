/* Moviy Nomad — NETTO defaults for the tour configurator (owner brief 29.11.2026). ADMIN PAGE ONLY — never load on the public site.
 * Used until the admin saves "Konfigurator narxlari"; after that the saved copy in price_config "costs".cfg wins. */
window.MN_TOURCFG_COSTS0 = {
  v: 1, markup: 0.30, comm: 0.12, roundTo: 5,
  hotels: { "3": { tashkent: 60, samarkand: 70, bukhara: 65 }, "4": { tashkent: 85, samarkand: 90, bukhara: 80 }, "5": { tashkent: 275, samarkand: 225, bukhara: 240 } },
  trains: { "tashkent>samarkand": 50, "samarkand>bukhara": 30, "bukhara>tashkent": 80 },
  cats: { small: [1, 5], minibus: [6, 9], sprinter: [10, 17] },
  vehicles: [   // starting records from the brief: no photos, 150 $/day; year and features are filled in the admin
    { id: "staria", name: "Hyundai Staria", variant: "", cat: "small", year: "", seats: 5, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "vito", name: "Mercedes Vito", variant: "", cat: "small", year: "", seats: 5, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "starex", name: "Hyundai Starex", variant: "", cat: "minibus", year: "", seats: 9, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "sprinter_new", name: "Mercedes Sprinter", variant: "new", cat: "sprinter", year: "", seats: 17, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "sprinter_std", name: "Mercedes Sprinter", variant: "standard", cat: "sprinter", year: "", seats: 17, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] },
    { id: "sprinter_eco", name: "Mercedes Sprinter", variant: "economy", cat: "sprinter", year: "", seats: 17, ac: false, tv: false, wifi: false, day: 150, active: true, photos: [] }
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
    }
  }
};
