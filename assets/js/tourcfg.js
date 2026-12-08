/* Moviy Nomad — tour configurator price model (shared by the tour page, agent portal and admin).
 *
 * One config describes hotels, vehicles, guide costs and per-tour fixed costs. Two copies exist:
 *   costs copy  (admin only, price_config "costs".cfg)   — NETTO amounts, k = 1 + markup, commRate = agent % of B2C
 *   public copy (website,    price_config "public".cfgPub) — every amount already × k, so k = 1 and
 *               commRate = agent % (of B2C). Visitors never receive netto or the markup.
 * The same quote() works on both copies and gives identical selling prices.
 *
 * Formula (per person, USD) — owner's brief 29.11.2026:
 *   hotel     = Σ(room[tier][city] × nights[city]) ÷ 2      (1 traveller or single room: ÷ 1)
 *   transport = vehicle.day × vehDays ÷ pax   (route tours: vehicle.route[tour] ÷ pax, + T.groupCosts ÷ pax)
 *   guide     = (fee×feeDays + meals×mealDays + room×roomNights + guide's trains + langExtra×feeDays) ÷ pax
 *   netto     = hotel + transport + guide + trains + entries + dinner + reserves
 *   B2C       = ceil(netto × k / roundTo) × roundTo ;  commission = round(B2C × agent%) [06.12.2026: 12% of B2C] ;  B2B = B2C − commission
 *   single    = ceil(hotel_per_person_twin × k / roundTo) × roundTo — the single-room supplement; with "single room"
 *               ticked a group pays B2C(twin) + single; a solo traveller is priced with the whole room (÷ 1)
 */
(function (root) {
  "use strict";

  var CATS = { small: [1, 5], minibus: [6, 9], sprinter: [10, 17] };
  var CITY_ORDER = ["tashkent", "samarkand", "bukhara", "khiva", "urgench", "shahrisabz", "nukus", "fergana", "termez"];

  // Netto defaults live only in the admin file assets/js/tourcfg-costs.js (window.MN_TOURCFG_COSTS0).
  // The public site gets assets/data/tourcfg-pub.js (window.MN_TOURCFG_PUB0) — the same numbers already marked up.
  var DEFAULT_COSTS = root.MN_TOURCFG_COSTS0 || null;

  function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }            // kill floating-point noise before rounding
  function ceilTo(x, step) { step = step || 1; return Math.ceil(r6(x) / step - 1e-9) * step; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function catFor(cfg, pax) {
    var cats = cfg.cats || CATS, best = null;
    Object.keys(cats).forEach(function (c) { var r = cats[c]; if (pax >= r[0] && pax <= r[1] && !best) best = c; });
    return best;
  }
  // route tours (owner 06.12.2026): each vehicle carries its own price for the whole route — v.route[tid] (netto on the costs
  // copy, marked up on the public copy). Transport partners enter it when they register a vehicle; the admin merges approved ones.
  function routePrice(v, tid) { var r = v && v.route && v.route[tid]; r = parseFloat(r); return isFinite(r) && r > 0 ? r : null; }
  function vehiclesFor(cfg, pax, tid) {
    var all = (cfg.vehicles || []).filter(function (v) { return v.active !== false; });
    var T = tid && cfg.tours && cfg.tours[tid];
    if (T && T.route) {
      // T.guideSeat (07.12.2026, owner): one seat is always kept for the guide — travellers fit into seats − guideSeat
      var gs = num(T.guideSeat, 0);
      var rl = all.filter(function (v) { return routePrice(v, tid) !== null && num(v.seats, 0) - gs >= pax && num(v.minPax, 1) <= pax
        && !(v.kind === "car" && pax > num(T.carMax, 2)); });   // sedans / crossovers only for small parties (owner: up to 2)
      return rl.sort(function (a, b) { return routePrice(a, tid) - routePrice(b, tid); });
    }
    // route-only cars (a route price, no day price — e.g. the winter tour sedans) never price an ordinary day-rate tour
    all = all.filter(function (v) { return !(v.route && !(num(v.day, 0) > 0)); });
    var cat = catFor(cfg, pax), list = all.filter(function (v) { return v.cat === cat; });
    if (!list.length) list = all.filter(function (v) { return num(v.seats, 0) >= pax; });   // nothing in the category → any vehicle that fits
    return list.slice().sort(function (a, b) { return num(a.day, 0) - num(b.day, 0); });
  }
  function langExtra(cfg, lang) {
    var m = cfg.langs || {};
    return m[lang] !== undefined && m[lang] !== "" && m[lang] !== null ? num(m[lang], 0) : num(cfg.langDefault, 0);
  }

  // sel = { pax, vehicle (id), tier ("3"|"4"|"5"), lang, single }
  function quote(cfg, tid, sel) {
    var T = cfg && cfg.tours && cfg.tours[tid];
    if (!T) return { ok: false, reason: "no_tour" };
    sel = sel || {};
    var maxPax = num(T.maxPax, 17), minPax = num(T.minPax, 1);
    var pax = Math.max(minPax, Math.min(maxPax, Math.round(num(sel.pax, 2))));
    // T.tierFixed (07.12.2026, owner): a fixed-type tour — one hotel class only (e.g. "4"), no choice for the traveller
    var tier = String(T.tierFixed || sel.tier || "3"), rooms = (cfg.hotels || {})[tier];
    if (!rooms) return { ok: false, reason: "no_tier" };
    var list = vehiclesFor(cfg, pax, tid);
    if (!list.length) return { ok: false, reason: "no_vehicle", pax: pax };
    var veh = list.filter(function (v) { return v.id === sel.vehicle; })[0] || list.filter(function (v) { return v.id === T.defVeh; })[0] || list[0];
    var single = pax === 1 || !!sel.single;
    var k = num(cfg.k, 1), commRate = num(cfg.commRate, 0), step = num(cfg.roundTo, 5) || 1;

    var hotelRoom = 0;   // cost of one room for the whole trip
    var hb = (T.hotelBase || {})[tier] || {};   // hotels from the partner base (admin merges the cheapest approved room per city/stars)
    // T.hotelRates (08.12.2026, owner): this tour's own room price per city (double room, per night) — wins over the base
    var hr = T.hotelRates || {};
    Object.keys(T.nights || {}).forEach(function (c) { hotelRoom += num(hr[c] !== undefined ? hr[c] : hb[c] !== undefined ? hb[c] : rooms[c], 0) * num(T.nights[c], 0); });
    var hotelTwin = hotelRoom / 2, hotel = single ? hotelRoom : hotelTwin;
    // T.lodges (08.12.2026): whole units for the group, e.g. an Amirsoy chalet for up to 4 — [{ price, cap, nights }]
    (T.lodges || []).forEach(function (L) { hotel += Math.ceil(pax / Math.max(1, num(L.cap, 4))) * num(L.price, 0) * num(L.nights, 1) / pax; });
    var trains = 0;
    (T.trains || []).forEach(function (key) { trains += num((cfg.trains || {})[key], 0); });
    var rp = T.route ? routePrice(veh, tid) : null;
    var transport = (rp !== null ? rp : num(veh.day, 0) * num(T.vehDays, 0)) / pax;
    // per-group extras that do not depend on the chosen vehicle (e.g. a local car in Samarkand on a train day trip):
    // T.groupCosts = [[upToPax, amount], …] — the first row whose upToPax ≥ pax
    var gc = 0; (T.groupCosts || []).some(function (r) { if (pax <= num(r[0], 0)) { gc = num(r[1], 0); return true; } return false; });
    transport += gc / pax;
    var G = cfg.guide || {}, lx = langExtra(cfg, sel.lang);
    // T.guideFee (08.12.2026): local guides from the partner base for this tour; T.guideTrain === false — the guide does not ride the train
    var gFee = T.guideFee !== undefined ? num(T.guideFee, 0) : num(G.fee, 0);
    var guideTotal = gFee * num(T.feeDays, 0) + num(G.meals, 0) * num(T.mealDays, 0) + num(G.room, 0) * num(T.roomNights, 0)
      + (T.guideTrain === false ? 0 : trains) + lx * num(T.feeDays, 0);
    var guide = guideTotal / pax;
    var reserves = (T.reserves || []).reduce(function (s, x) { return s + num(x, 0); }, 0);
    var raw = hotel + transport + guide + trains + num(T.entries, 0) + num(T.dinner, 0) + reserves;

    var singleAdd = ceilTo(hotelTwin * k, step);
    // single room for a group: twin price + the published single supplement (so "+$X" on the page is exact);
    // a solo traveller (pax 1) is priced with the whole room in the formula (brief: ÷ 1)
    var b2c = single && pax > 1 ? ceilTo((raw - hotel + hotelTwin) * k, step) + singleAdd : ceilTo(raw * k, step);
    var comm = Math.round(r6(b2c * commRate));   // 06.12.2026: agent gets 12% of the B2C price
    return {
      ok: true, tid: tid, pax: pax, cat: catFor(cfg, pax), vehicle: veh, vehicles: list, tier: tier, lang: sel.lang || "en", single: single,
      b2c: b2c, total: b2c * pax, comm: comm, b2b: b2c - comm, b2bTotal: (b2c - comm) * pax,
      singleAdd: singleAdd,
      raw: raw,                                  // netto on the costs copy; already marked up on the public copy
      parts: { hotel: hotel, transport: transport, guide: guide, trains: trains, entries: num(T.entries, 0), dinner: num(T.dinner, 0), reserves: reserves }
    };
  }

  // Cheapest per-person price for the catalogue card ("from $…"): 3★, cheapest vehicle, cheapest language, twin room.
  function fromPrice(cfg, tid) {
    var T = cfg && cfg.tours && cfg.tours[tid]; if (!T) return null;
    var tiers = Object.keys(cfg.hotels || {}).sort(), best = null;
    var langs = Object.keys(cfg.langs || {}); if (!langs.length) langs = ["en"];
    var cheapLang = langs.reduce(function (a, b) { return langExtra(cfg, b) < langExtra(cfg, a) ? b : a; }, langs[0]);
    for (var p = 1; p <= num(T.maxPax, 17); p++) {
      var q = quote(cfg, tid, { pax: p, tier: tiers[0], lang: cheapLang });
      if (q.ok && (best === null || q.b2c < best.b2c)) best = q;
    }
    return best;
  }

  // costs copy → public copy (every money amount × k; no netto, no markup)
  function publish(costs) {
    var c = clone(costs || DEFAULT_COSTS || {}), k = 1 + num(c.markup, 0.30);
    var m = function (x) { return r6(num(x, 0) * k); };
    var pub = { v: 1, k: 1, roundTo: num(c.roundTo, 5), commRate: r6(num(c.comm, 0.12)), cats: c.cats || CATS,
      hotels: {}, trains: {}, guide: {}, langs: {}, langDefault: m(c.langDefault), tours: {}, vehicles: [] };
    Object.keys(c.hotels || {}).forEach(function (t) { pub.hotels[t] = {}; Object.keys(c.hotels[t]).forEach(function (city) { pub.hotels[t][city] = m(c.hotels[t][city]); }); });
    Object.keys(c.trains || {}).forEach(function (key) { pub.trains[key] = m(c.trains[key]); });
    Object.keys(c.guide || {}).forEach(function (key) { pub.guide[key] = m(c.guide[key]); });
    Object.keys(c.langs || {}).forEach(function (key) { pub.langs[key] = m(c.langs[key]); });
    (c.vehicles || []).forEach(function (v) {
      if (v.active === false) return; var x = clone(v); x.day = m(v.day);
      if (x.route) Object.keys(x.route).forEach(function (t) { x.route[t] = m(x.route[t]); });
      delete x.partner_unit; pub.vehicles.push(x);
    });
    Object.keys(c.tours || {}).forEach(function (tid) {
      var T = clone(c.tours[tid]); T.entries = m(T.entries); T.dinner = m(T.dinner); T.reserves = (T.reserves || []).map(m);
      if (T.groupCosts) T.groupCosts = T.groupCosts.map(function (r) { return [r[0], m(r[1])]; });
      if (T.guideFee !== undefined) T.guideFee = m(T.guideFee);
      if (T.hotelRates) Object.keys(T.hotelRates).forEach(function (city) { T.hotelRates[city] = m(T.hotelRates[city]); });
      if (T.lodges) T.lodges = T.lodges.map(function (L) { var x = clone(L); x.price = m(L.price); return x; });
      if (T.hotelBase) Object.keys(T.hotelBase).forEach(function (t) { Object.keys(T.hotelBase[t]).forEach(function (city) { T.hotelBase[t][city] = m(T.hotelBase[t][city]); }); });
      delete T.hotelBaseNames; pub.tours[tid] = T;
    });
    return pub;
  }
  // the admin's working copy: k and commRate derived from markup / agent %
  function costsView(costs) { var c = clone(costs || DEFAULT_COSTS || {}); c.k = 1 + num(c.markup, 0.30); c.commRate = num(c.comm, 0.12); return c; }

  // A saved copy (admin or public) may predate a tour added in code: fill in the missing tours, the vehicles that carry
  // a route price for them and missing train legs from the built-in copy, so a new tour works before the admin re-saves.
  function fillMissing(saved, base) {
    if (!saved || !base) return saved || base;
    var c = clone(saved); c.tours = c.tours || {}; c.vehicles = c.vehicles || []; c.trains = c.trains || {};
    var ids = {}; c.vehicles.forEach(function (v) { ids[v.id] = 1; });
    Object.keys(base.tours || {}).forEach(function (tid) {
      if (c.tours[tid]) return;
      c.tours[tid] = clone(base.tours[tid]);
      (base.vehicles || []).forEach(function (v) { if (v.route && v.route[tid] !== undefined && !ids[v.id]) { c.vehicles.push(clone(v)); ids[v.id] = 1; } });
      (base.tours[tid].trains || []).forEach(function (k) { if (c.trains[k] === undefined && base.trains && base.trains[k] !== undefined) c.trains[k] = base.trains[k]; });
    });
    return c;
  }

  // Public copy built into the site, used until the admin publishes one (marked-up amounts only).
  var FALLBACK_PUB = root.MN_TOURCFG_PUB0 || (DEFAULT_COSTS ? publish(DEFAULT_COSTS) : { tours: {} });

  var api = { CATS: CATS, routePrice: routePrice, fillMissing: fillMissing,
    setPub: function (dbPub) { api.pub = fillMissing(dbPub, FALLBACK_PUB); return api.pub; }, CITY_ORDER: CITY_ORDER, quote: quote, fromPrice: fromPrice, publish: publish, costsView: costsView, catFor: catFor,
    vehiclesFor: vehiclesFor, defaults: function () { return DEFAULT_COSTS ? clone(DEFAULT_COSTS) : null; }, fallbackPublic: function () { return clone(FALLBACK_PUB); },
    // the live public copy (set by engine.js from price_config "public".cfgPub)
    pub: clone(FALLBACK_PUB), has: function (tid) { return !!(api.pub.tours && api.pub.tours[tid]); } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.MN_TOURCFG = api;
})(typeof window !== "undefined" ? window : globalThis);
