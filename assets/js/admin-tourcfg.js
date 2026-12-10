/* Moviy Nomad — admin: «Konfigurator» (29.11.2026). Prices of the self-configured tours and the vehicle catalogue.
 * Netto amounts are saved in price_config "costs".cfg (admins only); on save the website copy price_config "public".cfgPub
 * gets the selling prices only (every amount × (1 + ustama)). Formula and sample prices: assets/js/tourcfg.js.
 * Vehicle photos go to the public storage bucket "food-photos", folder vehicles/ (staff upload is already allowed there). */
(function () {
  var P = window.MNP, sb = P && P.sb, $ = P.$, $$ = P.$$, esc = P.esc, A = window.MNA = window.MNA || {};
  var TC = window.MN_TOURCFG, E = window.MN_ENGINE, TOURS = window.MN_TOURS || {};
  if (!sb || !TC) return;

  var CITY = { tashkent: "Toshkent", samarkand: "Samarqand", bukhara: "Buxoro", khiva: "Xiva", urgench: "Urganch", shahrisabz: "Shahrisabz", nukus: "Nukus", fergana: "Farg'ona", termez: "Termiz" };
  var CAT = { small: "Kichik (miniven)", minibus: "Mikroavtobus", sprinter: "Mercedes Sprinter" };
  var VAR = { "": "—", "new": "yangi", standard: "standart", economy: "iqtisodiy" };
  // guide languages = site languages (names from the page config), Uzbek names for the admin
  var LNAME = { en: "Ingliz", ru: "Rus", uz: "O'zbek", tr: "Turk", ar: "Arab", de: "Nemis", sv: "Shved", zh: "Xitoy", hi: "Hind", ko: "Koreys", kk: "Qozoq", ky: "Qirg'iz",
    tg: "Tojik", tk: "Turkman", az: "Ozarbayjon", hy: "Arman", ka: "Gruzin", be: "Belarus", uk: "Ukrain", fr: "Fransuz", es: "Ispan", it: "Italyan", pt: "Portugal",
    pl: "Polyak", nl: "Niderland", fa: "Fors", ur: "Urdu", ja: "Yapon", id: "Indonez", ms: "Malay" };
  var BRIEF = { "3": { 1: [4140, 3758], 2: [2315, 2101], 5: [1370, 1244], 6: [1265, 1148], 9: [1090, 989], 10: [1055, 958], 12: [1005, 912], 17: [930, 845] },
    "4": { 2: [2400, 2179], 12: [1090, 990] }, "5": { 2: [3050, 2769], 12: [1740, 1580] } };

  var cur = null, costsRow = null, tourSel = null;
  function n(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function usd(v) { return "$" + (Math.round(v * 100) / 100).toLocaleString("en", { maximumFractionDigits: 2 }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function tname(tid) { var x = (E && E.L && E.L.tours || {})[tid]; return x ? x[0] : tid; }
  function inp(path, val, w, type) { return '<input class="np-in" data-c="' + esc(path) + '" type="' + (type || "number") + '"' + (type ? "" : ' min="0" step="any"') + ' value="' + esc(val == null ? "" : val) + '" style="width:' + (w || 90) + 'px">'; }

  async function load() {
    var r = await sb.from("price_config").select("id,data");
    if (r.error) throw r.error;
    costsRow = (r.data || []).filter(function (x) { return x.id === "costs"; })[0] || { data: {} };
    var c = costsRow.data && costsRow.data.cfg;
    if (!c) {   // first time: brief defaults; guide language surcharges from Narxlar (price_config → guide.languages)
      c = TC.defaults();
      var gl = costsRow.data && costsRow.data.guide && costsRow.data.guide.languages;
      if (gl) Object.keys(gl).forEach(function (k) { c.langs[k] = n(gl[k], 0); });
      c._fresh = true;
    } else if (TC.defaults()) {
      var before = Object.keys(c.tours || {}).length; c = TC.fillMissing(c, TC.defaults());
      if (Object.keys(c.tours || {}).length !== before) c._newTour = true;   // a tour added in code — saved on the next «Saqlash»
    }
    return c;
  }

  A.tourcfg = async function () {
    A.show("tourcfg");
    var box = $("#v-tourcfg"); box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    try { cur = await load(); } catch (e) { box.innerHTML = '<div class="msg msg--err">' + esc(e.message || e) + '</div>'; return; }
    tourSel = tourSel || Object.keys(cur.tours || {})[0];
    draw();
  };

  function draw() {
    var c = cur, box = $("#v-tourcfg"), tids = Object.keys(c.tours || {}), T = c.tours[tourSel] || {};
    var cities = Object.keys(T.nights || {});
    var allCities = []; Object.keys(c.hotels || {}).forEach(function (t) { Object.keys(c.hotels[t]).forEach(function (x) { if (allCities.indexOf(x) < 0) allCities.push(x); }); });
    var h = '<div class="p-card np-head"><div><h2>🚐 Tur konfiguratori — narxlar va mashinalar</h2><p class="p-sub">Turist saytda kishi soni, mashina, mehmonxona darajasi va gid tilini tanlaydi — narx shu yerdagi <b>netto</b> raqamlardan hisoblanadi. ' +
      'Saytga faqat tayyor sotuv narxi chiqadi; netto va ustama mijozga ko\'rinmaydi.</p>' + (c._newTour ? '<p class="msg msg--warn" style="display:block">Yangi tur qo\'shildi («Qishki O\'zbekiston»): narxlarni tekshirib «Saqlash» ni bosing — shunda hamkorlar bazasidagi mashina va mehmonxona narxlari ham qo\'shiladi.</p>' : '') + (c._fresh ? '<p class="msg msg--warn" style="display:block">Hali saqlanmagan — topshiriqdagi boshlang\'ich raqamlar ko\'rsatilmoqda. «Saqlash» bosilgandan keyin saytga chiqadi.</p>' : '') + '</div>' +
      '<div class="p-actions"><button class="btn btn--gold" id="tc-save">Saqlash va saytga chiqarish</button></div><div class="msg" id="tc-msg"></div></div>';

    // 1. markup / commission
    h += '<div class="p-card"><h3>1. Ustama va agent komissiyasi</h3><div class="filters" style="gap:18px;flex-wrap:wrap">' +
      '<label>Ustama (nettoga), % ' + inp("markup_pct", Math.round(n(c.markup, 0.3) * 1000) / 10, 80) + '</label>' +
      '<label>Agent komissiyasi (nettodan), % ' + inp("comm_pct", Math.round(n(c.comm, 0.12) * 1000) / 10, 80) + '</label>' +
      '<label>Yaxlitlash, $ ' + inp("roundTo", n(c.roundTo, 5), 70) + '</label></div>' +
      '<p class="p-sub">B2C = netto × (1 + ustama), ' + esc(n(c.roundTo, 5)) + ' $ ga yuqoriga yaxlitlanadi. Komissiya = netto × agent %. B2B = B2C − komissiya.</p></div>';

    // 2. hotels
    h += '<div class="p-card"><h3>2. Mehmonxona — 1 xona / 1 kecha, netto $ (nonushta bilan, ikki kishilik xona)</h3><table class="tbl"><thead><tr><th>Daraja</th>' +
      allCities.map(function (x) { return '<th>' + esc(CITY[x] || x) + '</th>'; }).join("") + '</tr></thead><tbody>' +
      Object.keys(c.hotels).sort().map(function (t) { return '<tr><th>' + esc(t) + '★</th>' + allCities.map(function (x) { return '<td>' + inp("hotels." + t + "." + x, c.hotels[t][x]) + '</td>'; }).join("") + '</tr>'; }).join("") +
      '</tbody></table><p class="p-sub">Kishi boshiga = xona narxi ÷ 2. Yolg\'iz sayohatchi yoki «yakka xona» — xonaning to\'liq narxi. Keyinchalik mehmonxona API\'si ulanganda aniq mehmonxona va xona tanlash qo\'shiladi.</p></div>';

    // 3. trains
    h += '<div class="p-card"><h3>3. «Afrosiyob» poyezdi — 1 chipta, netto $</h3><div class="filters" style="gap:18px;flex-wrap:wrap">' +
      Object.keys(c.trains || {}).map(function (k) { var p = k.split(">"); return '<label>' + esc((CITY[p[0]] || p[0]) + " → " + (CITY[p[1]] || p[1])) + ' ' + inp("trains." + k, c.trains[k], 80) + '</label>'; }).join("") +
      '</div><p class="p-sub">Turist va hamroh gid chiptalari shu narxdan hisoblanadi.</p></div>';

    // 4. guide
    var g = c.guide || {};
    h += '<div class="p-card"><h3>4. Hamroh gid (butun safar davomida) — netto $</h3><div class="filters" style="gap:18px;flex-wrap:wrap">' +
      '<label>Gid haqi, 1 kun ' + inp("guide.fee", g.fee, 80) + '</label><label>Gid ovqati, 1 kun ' + inp("guide.meals", g.meals, 80) + '</label><label>Gid xonasi, 1 kecha ' + inp("guide.room", g.room, 80) + '</label></div>' +
      '<h4 style="margin:14px 0 6px">Gid tili ustamasi — 1 kunga, netto $ (bo\'sh qolsa: «boshqa tillar» narxi)</h4><div class="filters" style="gap:10px 16px;flex-wrap:wrap">' +
      Object.keys(LNAME).map(function (k) { var v = (c.langs || {})[k]; return '<label style="min-width:150px">' + esc(LNAME[k]) + ' ' + inp("langs." + k, v === undefined ? "" : v, 64) + '</label>'; }).join("") +
      '<label style="min-width:150px"><b>Boshqa tillar</b> ' + inp("langDefault", n(c.langDefault, 0), 64) + '</label></div>' +
      '<p class="p-sub">Gid xarajati butun guruhga bitta: (haq × kun + ovqat × kun + xona × kecha + poyezd + til ustamasi × kun) ÷ kishi soni.</p></div>';

    // 5. tours
    h += '<div class="p-card"><h3>5. Tur: ' + '<select id="tc-tour">' + tids.map(function (k) { return '<option value="' + esc(k) + '"' + (k === tourSel ? " selected" : "") + '>' + esc(tname(k)) + '</option>'; }).join("") + '</select></h3>' +
      '<div class="filters" style="gap:14px 18px;flex-wrap:wrap">' +
      cities.map(function (x) { return '<label>' + esc(CITY[x] || x) + ', kecha ' + inp("tours." + tourSel + ".nights." + x, T.nights[x], 60) + '</label>'; }).join("") +
      '<label>Mashina kunlari ' + inp("tours." + tourSel + ".vehDays", T.vehDays, 60) + '</label>' +
      '<label>Gid haqi kunlari ' + inp("tours." + tourSel + ".feeDays", T.feeDays, 60) + '</label>' +
      '<label>Gid ovqati kunlari ' + inp("tours." + tourSel + ".mealDays", T.mealDays, 60) + '</label>' +
      '<label>Gid xonasi kechalari ' + inp("tours." + tourSel + ".roomNights", T.roomNights, 60) + '</label>' +
      '<label>Kirish chiptalari (1 kishi) ' + inp("tours." + tourSel + ".entries", T.entries, 70) + '</label>' +
      // 08.12.2026: per-tour guide day rate, own hotel room prices and whole units (chalet) — only shown when the tour has them
      (T.guideFee !== undefined ? '<label>Gid kunlik haqi (shu tur), $ ' + inp("tours." + tourSel + ".guideFee", T.guideFee, 70) + '</label>' : '') +
      Object.keys(T.hotelRates || {}).map(function (x) { return '<label>Mehmonxona ' + esc(CITY[x] || x) + ', 2 kishilik xona / kecha $ ' + inp("tours." + tourSel + ".hotelRates." + x, T.hotelRates[x], 70) + '</label>'; }).join("") +
      (T.lodges || []).map(function (L, li) { return '<label>Shale, 1 kecha $ ' + inp("tours." + tourSel + ".lodges." + li + ".price", L.price, 70) + '</label><label>Shalega necha kishi ' + inp("tours." + tourSel + ".lodges." + li + ".cap", L.cap, 50) + '</label>'; }).join("") +
      '<label>' + (T.route ? 'Ovqatlar, butun safar (1 kishi)' : 'Kutib olish kechki ovqati (1 kishi)') + ' ' + inp("tours." + tourSel + ".dinner", T.dinner, 70) + '</label>' +
      (T.groupCosts ? T.groupCosts.map(function (r, gi) { return '<label>Guruh xarajati (Samarqanddagi mashina), ' + (gi ? (T.groupCosts[gi - 1][0] + 1) : 1) + '–' + r[0] + ' kishi ' + inp("tours." + tourSel + ".groupCosts." + gi + ".1", r[1], 70) + '</label>'; }).join("") : '') +
      '<label>Zaxira 1 (1 kishi) ' + inp("tours." + tourSel + ".reserves.0", (T.reserves || [])[0], 70) + '</label>' +
      '<label>Zaxira 2 (1 kishi) ' + inp("tours." + tourSel + ".reserves.1", (T.reserves || [])[1], 70) + '</label>' +
      '<label>Eng ko\'p kishi ' + inp("tours." + tourSel + ".maxPax", T.maxPax, 60) + '</label></div>' +
      (T.route ? '<p class="p-sub">🚐 Bu turda mashina narxi <b>butun marshrut uchun bitta</b> — pastdagi jadvalda «Marshrut narxi» ustuni. Transport hamkorlari ro\'yxatdan o\'tganda o\'z narxini yozadi; tasdiqlangan mashinalar «Saqlash» bosilganda shu yerga o\'zi qo\'shiladi. ' +
        'Sedan / krossover faqat 1–' + (T.carMax || 2) + ' kishiga chiqadi. Mehmonxona narxi bazadagi tasdiqlangan mehmonxonalardan olinadi (shu shahar va yulduz bo\'yicha eng arzon 2 kishilik xona); bazada bo\'lmasa — 2-bo\'limdagi jadvaldan.' +
        hotelBaseInfo(T) + '</p>' : '') +
      '<p class="p-sub">Poyezdlar: ' + esc((T.trains || []).map(function (k) { var p = k.split(">"); return (CITY[p[0]] || p[0]) + " → " + (CITY[p[1]] || p[1]); }).join(", ")) + '</p></div>';

    // 6. vehicles
    h += '<div class="p-card"><h3>6. Mashinalar katalogi</h3><p class="p-sub">Kishi soniga qarab saytda shu toifadagi faol mashinalar kartochka bo\'lib chiqadi: 1–5 → kichik, 6–9 → mikroavtobus, 10–17 → Sprinter. 3–5 ta rasm yuklang (birinchisi asosiy).</p>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Nomi</th><th>Turi</th><th>Toifa</th><th>Yili</th><th>Sig\'imi (kishi)</th><th>Konditsioner</th><th>TV</th><th>Wi-Fi</th><th>Kunlik netto $</th>' + (T.route ? '<th>Marshrut narxi, netto $</th>' : '') + '<th>Faol</th><th>Rasmlar</th><th></th></tr></thead><tbody>' +
      (c.vehicles || []).map(function (v, i) {
        var p = "vehicles." + i + ".";
        return '<tr data-vi="' + i + '"' + (v.active === false ? ' style="opacity:.55"' : '') + '><td>' + inp(p + "name", v.name, 170, "text") + '</td>' +
          '<td><select class="np-in" data-c="' + p + 'variant">' + Object.keys(VAR).map(function (k) { return '<option value="' + k + '"' + ((v.variant || "") === k ? " selected" : "") + '>' + VAR[k] + '</option>'; }).join("") + '</select></td>' +
          '<td><select class="np-in" data-c="' + p + 'cat">' + Object.keys(CAT).map(function (k) { return '<option value="' + k + '"' + (v.cat === k ? " selected" : "") + '>' + CAT[k] + '</option>'; }).join("") + '</select></td>' +
          '<td>' + inp(p + "year", v.year, 70) + '</td><td>' + inp(p + "seats", v.seats, 60) + '</td>' +
          ["ac", "tv", "wifi"].map(function (k) { return '<td style="text-align:center"><input type="checkbox" data-c="' + p + k + '"' + (v[k] ? " checked" : "") + '></td>'; }).join("") +
          '<td>' + inp(p + "day", v.day, 80) + '</td>' + (T.route ? '<td>' + inp(p + "route." + tourSel, (v.route || {})[tourSel], 80) + (v.partner_unit ? '<br><small>🤝 hamkor</small>' : '') + '</td>' : '') + '<td style="text-align:center"><input type="checkbox" data-c="' + p + 'active"' + (v.active !== false ? " checked" : "") + '></td>' +
          '<td><div style="display:flex;gap:4px;flex-wrap:wrap;max-width:260px">' + (v.photos || []).map(function (u, j) {
            return '<span style="position:relative"><img src="' + esc(u) + '" style="width:54px;height:40px;object-fit:cover;border-radius:6px"><button class="tc-phdel" data-vi="' + i + '" data-pj="' + j + '" title="O\'chirish" style="position:absolute;top:-6px;right:-6px;border:0;border-radius:50%;width:18px;height:18px;background:#a12f2f;color:#fff;font-size:11px;cursor:pointer">×</button></span>'; }).join("") +
          ((v.photos || []).length < 5 ? '<label class="btn btn--outline btn--sm" style="cursor:pointer">＋ rasm<input type="file" accept="image/*" multiple hidden class="tc-up" data-vi="' + i + '"></label>' : '') + '</div></td>' +
          '<td><button class="btn btn--outline btn--sm tc-vdel" data-vi="' + i + '" style="color:#a12f2f">O\'chirish</button></td></tr>';
      }).join("") + '</tbody></table></div><div class="p-actions"><button class="btn btn--outline btn--sm" id="tc-vadd">＋ Mashina qo\'shish</button></div></div>';

    // 7. check table
    h += '<div class="p-card"><h3>7. Tekshiruv — kishi boshiga narxlar (eng arzon mashina, ikki kishilik xona)</h3><div id="tc-check"></div></div>';
    box.innerHTML = h;
    check();
  }

  // read the form into cur
  function collect() {
    var c = cur;
    $$("#v-tourcfg [data-c]").forEach(function (el) {
      var path = el.getAttribute("data-c"), v;
      if (el.type === "checkbox") v = el.checked; else if (el.type === "number") v = el.value === "" ? "" : n(el.value, 0); else v = el.value.trim();
      if (path === "markup_pct") { c.markup = n(v, 30) / 100; return; }
      if (path === "comm_pct") { c.comm = n(v, 12) / 100; return; }
      var ks = path.split("."), o = c;
      for (var i = 0; i < ks.length - 1; i++) { var k = /^\d+$/.test(ks[i]) ? +ks[i] : ks[i]; if (o[k] === undefined) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; }
      var last = /^\d+$/.test(ks[ks.length - 1]) ? +ks[ks.length - 1] : ks[ks.length - 1];
      if (ks[0] === "langs" && v === "") { delete o[last]; return; }
      o[last] = v;
    });
    (c.vehicles || []).forEach(function (v) {
      if (!v.id) v.id = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      if (v.route) { Object.keys(v.route).forEach(function (k) { if (v.route[k] === "" || !(n(v.route[k], 0) > 0)) delete v.route[k]; }); if (!Object.keys(v.route).length) delete v.route; }
    });
    return c;
  }

  function check() {
    var c = TC.costsView(collect()), pub = TC.publish(cur), tid = tourSel, el = $("#tc-check"); if (!el || !c.tours[tid]) return;
    var tiers = Object.keys(c.hotels).sort(), rows = "";
    for (var p = 1; p <= n(c.tours[tid].maxPax, 17); p++) {
      rows += '<tr><th>' + p + '</th>' + tiers.map(function (t) {
        var q = TC.quote(c, tid, { pax: p, tier: t, lang: "en" }), qp = TC.quote(pub, tid, { pax: p, tier: t, lang: "en" });
        if (!q.ok) return '<td>—</td>';
        var profit = q.b2c - q.raw, net = q.b2c - q.comm - q.raw, brief = tid === "tash_sam_buk_7" && BRIEF[t] && BRIEF[t][p];
        var bad = qp.b2c !== q.b2c || (brief && !cur._edited && (brief[0] !== q.b2c || brief[1] !== q.b2b));
        return '<td' + (net < 100 ? ' style="background:#fff1f1"' : '') + '><b>' + usd(q.b2c) + '</b> / ' + usd(q.b2b) + '<br><small>netto ' + usd(q.raw) + ' · foyda ' + usd(profit) + ' (agentdan keyin ' + usd(net) + ')</small>' +
          (brief ? '<br><small style="color:' + (brief[0] === q.b2c && brief[1] === q.b2b ? '#1f8a4c">✓ topshiriq: ' : '#a12f2f">≠ topshiriq: ') + brief[0] + ' / ' + brief[1] + '</small>' : '') + (bad && qp.b2c !== q.b2c ? '<br><b style="color:#a12f2f">sayt nusxasi farq qiladi!</b>' : '') + '</td>';
      }).join("") + '</tr>';
    }
    var sa = tiers.map(function (t) { return t + "★ +" + usd(TC.quote(c, tid, { pax: 2, tier: t }).singleAdd); }).join(" · ");
    var fp = TC.fromPrice(pub, tid);
    el.innerHTML = '<p class="p-sub">B2C / B2B kishi boshiga. Qizil katak — agent komissiyasidan keyin kishi boshiga foyda 100 $ dan kam (narxni ko\'rib chiqing). Yakka xona qo\'shimchasi: ' + esc(sa) +
      '. Katalogdagi «dan» narx: <b>' + (fp ? usd(fp.b2c) : "—") + '</b></p><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Kishi</th>' + tiers.map(function (t) { return '<th>' + t + '★</th>'; }).join("") + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function hotelBaseInfo(T) {
    var nm = T.hotelBaseNames || {}, out = [];
    Object.keys(nm).sort().forEach(function (t) { Object.keys(nm[t]).forEach(function (city) { out.push(t + "★ " + (CITY[city] || city) + ": " + nm[t][city] + " — " + usd((T.hotelBase[t] || {})[city])); }); });
    return out.length ? '<br>Bazadan olingan: <b>' + esc(out.join(" · ")) + '</b>' : '<br>Bazada bu shaharlar uchun tasdiqlangan mehmonxona hali yo\'q.';
  }
  // 06.12.2026: approved partner vehicles with a route price → configurator vehicles; approved hotel rooms → hotel prices of route tours
  var CARCL = { economy: 1, comfort: 1, business: 1, premium: 1 };
  function cityKey(x) {
    x = String(x || "").toLowerCase().replace(/[ʻʼ'`’]/g, "");
    if (/tosh|tash|ташк/.test(x)) return "tashkent"; if (/samar|самар/.test(x)) return "samarkand"; if (/bux|bukh|бух/.test(x)) return "bukhara";
    if (/xiva|khiva|хив/.test(x)) return "khiva"; if (/urg|ургенч/.test(x)) return "urgench"; if (/nukus|нукус/.test(x)) return "nukus"; return x;
  }
  async function partnerSync(c) {
    var r = await sb.from("partner_units").select("*, partners!inner(id,status,kind,name,company,city,hotel_stars)").eq("status", "approved").eq("partners.status", "approved");
    if (r.error) throw r.error;
    var units = r.data || [], pub = function (p) { return p ? window.MN_SB.url + "/storage/v1/object/public/partner-photos/" + p : ""; };
    c.vehicles = (c.vehicles || []).filter(function (v) { return !v.partner_unit; });
    var nv = 0;
    units.forEach(function (u) {
      if (u.unit_kind !== "vehicle" || !u.route_prices || !Object.keys(u.route_prices).length) return;
      var seats = n(u.capacity, 4), pa = u.partners || {};
      c.vehicles.push({ id: "pu_" + String(u.id).slice(0, 8), partner_unit: u.id, partner: pa.company || pa.name || "", name: u.name, variant: "",
        cat: seats <= 7 ? "small" : seats <= 9 ? "minibus" : "sprinter", kind: CARCL[u.class] ? "car" : "", year: u.year || "", seats: seats,
        ac: u.ac !== false, tv: false, wifi: (u.features || []).indexOf("wifi") > -1, day: n(u.price_netto, 0), active: true,
        photos: (u.photos || []).slice(0, 5).map(pub), route: JSON.parse(JSON.stringify(u.route_prices)) });
      nv++;
    });
    Object.keys(c.tours || {}).forEach(function (tid) {
      var T = c.tours[tid]; if (!T.route) return;
      T.hotelBase = {}; T.hotelBaseNames = {};
      Object.keys(c.hotels || {}).forEach(function (tier) {
        Object.keys(T.nights || {}).forEach(function (city) {
          var best = null;
          units.forEach(function (u) {
            var pa = u.partners || {};
            if (u.unit_kind !== "room" || pa.kind !== "hotel" || String(pa.hotel_stars || "") !== tier || cityKey(pa.city) !== city || n(u.capacity, 2) < 2 || !(n(u.price_netto, 0) > 0)) return;
            if (!best || n(u.price_netto, 0) < n(best.price_netto, 0)) best = u;
          });
          if (best) { (T.hotelBase[tier] = T.hotelBase[tier] || {})[city] = n(best.price_netto, 0); (T.hotelBaseNames[tier] = T.hotelBaseNames[tier] || {})[city] = (best.partners || {}).name || ""; }
        });
      });
      if (!Object.keys(T.hotelBase).length) { delete T.hotelBase; delete T.hotelBaseNames; }
    });
    return nv;
  }

  async function upload(file, vid) {
    var ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    var path = "vehicles/" + vid + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "." + ext;
    var up = await sb.storage.from("food-photos").upload(path, file, { contentType: file.type || "image/jpeg" });
    if (up.error) throw up.error;
    return sb.storage.from("food-photos").getPublicUrl(path).data.publicUrl;
  }

  document.addEventListener("input", function (e) { if (e.target.closest && e.target.closest("#v-tourcfg") && e.target.matches("[data-c]")) { cur._edited = true; clearTimeout(check._t); check._t = setTimeout(check, 250); } });
  document.addEventListener("change", async function (e) {
    var box = e.target.closest && e.target.closest("#v-tourcfg"); if (!box) return;
    if (e.target.id === "tc-tour") { collect(); tourSel = e.target.value; draw(); return; }
    if (e.target.matches("[data-c]")) { cur._edited = true; check(); }
    if (e.target.classList.contains("tc-up")) {
      collect(); var i = +e.target.dataset.vi, v = cur.vehicles[i], files = [].slice.call(e.target.files || []).slice(0, 5 - (v.photos || []).length);
      P.msg("#tc-msg", "Rasm yuklanmoqda…", "");
      try { v.photos = v.photos || []; for (var k = 0; k < files.length; k++) v.photos.push(await upload(files[k], v.id)); P.msg("#tc-msg", "Rasm yuklandi. Saytda ko'rinishi uchun «Saqlash» ni bosing.", "ok"); }
      catch (x) { P.msg("#tc-msg", "Rasm yuklanmadi: " + (x.message || x), "err"); }
      draw();
    }
  });
  document.addEventListener("click", async function (e) {
    var t = e.target; if (!t.closest || !t.closest("#v-tourcfg")) return;
    if (t.id === "tc-vadd") { collect(); cur.vehicles.push({ id: "", name: "", variant: "", cat: "small", year: "", seats: 5, ac: true, tv: false, wifi: false, day: 150, active: true, photos: [] }); collect(); draw(); return; }
    if (t.classList.contains("tc-vdel")) { collect(); var v = cur.vehicles[+t.dataset.vi]; if (v && (t.dataset.sure === "1")) { cur.vehicles.splice(+t.dataset.vi, 1); draw(); } else { t.dataset.sure = "1"; t.textContent = "Rostdan o'chirilsinmi?"; } return; }
    if (t.classList.contains("tc-phdel")) { collect(); cur.vehicles[+t.dataset.vi].photos.splice(+t.dataset.pj, 1); draw(); return; }
    if (t.id !== "tc-save") return;
    e.preventDefault();
    var c = collect(); delete c._fresh; delete c._edited; delete c._newTour;
    if (c.markup > 1.5 || c.markup < 0) { P.msg("#tc-msg", "Ustama noto'g'ri (" + Math.round(c.markup * 100) + "%).", "err"); return; }
    if (!(c.vehicles || []).some(function (v) { return v.active !== false; })) { P.msg("#tc-msg", "Kamida bitta faol mashina bo'lishi kerak.", "err"); return; }
    t.disabled = true; t.textContent = "Saqlanmoqda…";
    var nPartner = null;
    try { nPartner = await partnerSync(c); } catch (x) { nPartner = null; }   // partner base unreachable (e.g. route_prices.sql not run yet) → keep what we have
    try {
      // re-read both rows so changes made in «Narxlar» meanwhile are kept
      var r = await sb.from("price_config").select("id,data"); if (r.error) throw r.error;
      var rows = {}; (r.data || []).forEach(function (x) { rows[x.id] = x.data || {}; });
      var costs = rows.costs || {}, pub = rows["public"] || {};
      costs.cfg = clone(c); pub.cfgPub = TC.publish(c);
      var w = await sb.from("price_config").upsert([{ id: "costs", data: costs }, { id: "public", data: pub }]); if (w.error) throw w.error;
      TC.setPub(pub.cfgPub); try { localStorage.removeItem("mn_prices_v1"); } catch (x) {}
      P.msg("#tc-msg", "Saqlandi. Saytdagi konfigurator narxlari yangilandi (mijozlarda sahifa yangilanganda)." +
        (nPartner === null ? " ⚠ Hamkorlar bazasidan mashina/mehmonxona narxlari olinmadi." : " Hamkorlardan marshrut narxi bor mashinalar: " + nPartner + "."), "ok");
      cur = c; draw();
    } catch (x) { P.msg("#tc-msg", "Saqlanmadi: " + (x.message || x), "err"); }
    t.disabled = false; t.textContent = "Saqlash va saytga chiqarish";
  });

  // Request page: the configurator selection with netto and profit (netto only for the owner/admin)
  A.tourcfgCard = async function (d) {
    var s = d && d.cfg; if (!s) return "";
    var rows = [["Kishi soni", s.pax], ["Mashina", s.vehicle_name || s.vehicle], ["Mehmonxona", s.tier + "★"], ["Gid tili", (LNAME[s.guide_lang] || s.guide_lang)], ["Yakka xona", s.single ? "ha" : "yo'q"],
      ["B2C (saytda), kishi boshiga", usd(s.b2c) + " · jami " + usd(s.total)], ["B2B (agent narxi), kishi boshiga", usd(s.b2b) + " · komissiya " + usd(s.comm)], ["Mijoz bosgan tugma", s.mode === "book" ? "Bron qilish" : "So'rov qoldirish"]];
    if (A.role === "admin") {
      try {
        var c = cur || await load(), q = TC.quote(TC.costsView(c), s.tour, { pax: s.pax, vehicle: s.vehicle, tier: s.tier, lang: s.guide_lang, single: s.single });
        if (q.ok) {
          rows.push(["🔒 Netto (hozirgi narxlar bilan), kishi boshiga", usd(q.raw) + " · jami " + usd(q.raw * q.pax)]);
          rows.push(["🔒 Foyda, kishi boshiga", usd(s.b2c - q.raw) + " (agent sotsa: " + usd(s.b2b - q.raw) + ")"]);
          if (q.b2c !== s.b2c) rows.push(["⚠ Diqqat", "Hozirgi narx boshqa: " + usd(q.b2c) + " — so'rovdan keyin narxlar o'zgargan."]);
        }
      } catch (e) {}
    }
    return '<div class="p-card"><h3>🚐 Konfigurator tanlovi — ' + esc(tname(s.tour)) + '</h3><table class="tbl">' +
      rows.map(function (a) { return '<tr><th style="width:260px">' + esc(a[0]) + '</th><td>' + esc(a[1]) + '</td></tr>'; }).join("") + '</table></div>';
  };
})();
