/* Moviy Nomad — home tour search for travel agents, three windows (owner 17.12.2026), laid out like the Moviy Travel B2B portal:
 *   1) search + results: one price per offer, a cart button 🛒 and "ask the manager";
 *   2) cart window (overlay #bsx-cart): accommodation (hotel photos), transfers, guide — each can be changed —, travellers,
 *      agency contacts, the price, and at the bottom Print · % (commission) · Book (request → admin pipeline);
 *   3) the tour presentation (tours/<id>.html?view=agent — days, hours, map, PDF; no booking there).
 * Same price formulas as the tour pages: MN_TOURCFG.quote() for configurator tours, MN_ENGINE.price() for the others.
 * Data from build/b2b_home.py → window.MNBS. Prices are written as "$…" — fx.js shows them in the visitor's currency. */
(function () {
  "use strict";
  var B = window.MNBS, E = window.MN_ENGINE, TC = window.MN_TOURCFG, TOURS = window.MN_TOURS || {}, SB = window.MN_SB || {};
  var form = document.getElementById("bsx-form"), out = document.getElementById("bsx-res");
  if (!B || !E || !form || !out) return;
  var T = B.t, C = window.MN_CATALOG || {};
  var TIER_CLS = { "3": "comfort", "4": "superior", "5": "boutique" };
  var COMM = TC && TC.pub && TC.pub.commRate ? TC.pub.commRate : 0.12;
  var ids = Object.keys(B.img).filter(function (id) { return TOURS[id]; });

  // ---- window 2 texts (en / ru / uz / de; other languages fall back to English)
  var W0 = {
    en: { open: "Details & book", hint: "👇 Click any tour — you'll see the hotels, transfers, guide and can book in one window.", nohotel: "No hotel nights in this programme.", back: "← Back to search", country: "Uzbekistan", dur: "Duration", start: "Start date", trav: "Travellers", prog: "Tour programme — days, hours, map, PDF",
      live: "Accommodation", city: "City", hotel: "Hotel", room: "Room / placement", period: "Period", guests: "Guests", cat: "Hotel category", single: "Single rooms",
      hconf: "Hotel {s}★ — the manager confirms the name", photos: "Photos", nophotos: "Photos will be sent by the manager.", dbl: "DBL", sgl: "SGL",
      trf: "Transport and transfers", veh: "Vehicle", qty: "Qty", dates: "Dates", arr: "Arrival flight (time)", dep: "Departure flight (time)", trfNote: "Airport / station transfers on arrival and departure are included.",
      guide: "Guide", glang: "Guide language", gdays: "Guide days", gNote: "Licensed guide for the whole programme.",
      tour: "Travellers' details", tn: "Traveller", ln: "Surname (latin)", fn: "Name (latin)", born: "Date of birth", cit: "Citizenship", pass: "Passport No.",
      ag: "Agency and contact", agn: "Agency name", cp: "Contact person", em: "E-mail", wa: "WhatsApp", note: "Note to the request",
      price: "Price", pp: "per person", net: "Agency pays", comm: "Agent commission 12%", print: "Print", book: "Book", req: "Fill in the fields marked in red",
      ok: "Request sent. Number: {r}. Our manager will confirm it on WhatsApp / e-mail within 24 hours.", err: "Could not send — write to us on WhatsApp.", child: "child", sending: "Sending…",
      onreq: "Price on request — the manager will calculate it." },
    ru: { open: "Подробнее и бронь", hint: "👇 Нажмите на любой тур — откроются отели, трансферы, гид и бронирование в одном окне.", nohotel: "В этой программе нет ночёвок в отеле.", back: "← Назад к поиску", country: "Узбекистан", dur: "Продолжительность", start: "Дата начала", trav: "Туристы", prog: "Программа тура — дни, часы, карта, PDF",
      live: "Проживание", city: "Город", hotel: "Отель", room: "Номер / размещение", period: "Период проживания", guests: "Проживают", cat: "Категория отеля", single: "Одноместные номера",
      hconf: "Отель {s}★ — название подтвердит менеджер", photos: "Фото", nophotos: "Фото отправит менеджер.", dbl: "DBL", sgl: "SGL",
      trf: "Транспорт и трансферы", veh: "Транспорт", qty: "Кол-во", dates: "Даты", arr: "Рейс прилёта (время)", dep: "Рейс вылета (время)", trfNote: "Трансферы аэропорт / вокзал при прилёте и вылете включены.",
      guide: "Гид", glang: "Язык гида", gdays: "Дней с гидом", gNote: "Лицензированный гид на всю программу.",
      tour: "Информация о туристах", tn: "Турист", ln: "Фамилия (латиницей)", fn: "Имя (латиницей)", born: "Дата рождения", cit: "Гражданство", pass: "№ паспорта",
      ag: "Агентство и контакты", agn: "Название агентства", cp: "Контактное лицо", em: "E-mail", wa: "WhatsApp", note: "Примечание к заявке",
      price: "Цена", pp: "на человека", net: "К оплате агентством", comm: "Комиссия агента 12%", print: "Печать", book: "Бронировать", req: "Заполните поля, отмеченные красным",
      ok: "Заявка отправлена. Номер: {r}. Менеджер подтвердит её в WhatsApp / по e-mail в течение 24 часов.", err: "Не удалось отправить — напишите нам в WhatsApp.", child: "ребёнок", sending: "Отправка…",
      onreq: "Цена по запросу — менеджер рассчитает." },
    uz: { open: "Batafsil va bron", hint: "👇 Istalgan turni bosing — mehmonxonalar, transfer, gid va bron qilish bitta oynada ochiladi.", nohotel: "Bu dasturda mehmonxonada tunash yo'q.", back: "← Qidiruvga qaytish", country: "O'zbekiston", dur: "Davomiyligi", start: "Boshlanish sanasi", trav: "Sayohatchilar", prog: "Tur dasturi — kunlar, soatlar, xarita, PDF",
      live: "Yashash", city: "Shahar", hotel: "Mehmonxona", room: "Xona / joylashuv", period: "Yashash davri", guests: "Yashaydi", cat: "Mehmonxona toifasi", single: "Bir kishilik xonalar",
      hconf: "Mehmonxona {s}★ — nomini menejer tasdiqlaydi", photos: "Rasmlar", nophotos: "Rasmlarni menejer yuboradi.", dbl: "DBL", sgl: "SGL",
      trf: "Transport va transferlar", veh: "Transport", qty: "Soni", dates: "Sanalar", arr: "Kelish reysi (vaqt)", dep: "Ketish reysi (vaqt)", trfNote: "Kelish va ketishda aeroport / vokzal transferlari narx ichida.",
      guide: "Gid", glang: "Gid tili", gdays: "Gid kunlari", gNote: "Butun dastur uchun litsenziyali gid.",
      tour: "Sayohatchilar ma'lumoti", tn: "Sayohatchi", ln: "Familiya (lotincha)", fn: "Ism (lotincha)", born: "Tug'ilgan sana", cit: "Fuqarolik", pass: "Pasport №",
      ag: "Agentlik va aloqa", agn: "Agentlik nomi", cp: "Mas'ul shaxs", em: "E-mail", wa: "WhatsApp", note: "So'rovga izoh",
      price: "Narx", pp: "bir kishi uchun", net: "Agentlik to'laydi", comm: "Agent komissiyasi 12%", print: "Chop etish", book: "Bron qilish", req: "Qizil bilan belgilangan maydonlarni to'ldiring",
      ok: "So'rov yuborildi. Raqami: {r}. Menejer 24 soat ichida WhatsApp / e-mail orqali tasdiqlaydi.", err: "Yuborib bo'lmadi — bizga WhatsApp'da yozing.", child: "bola", sending: "Yuborilmoqda…",
      onreq: "Narx so'rov bo'yicha — menejer hisoblab beradi." },
    de: { open: "Details & buchen", hint: "👇 Klicken Sie auf eine Reise — Hotels, Transfers, Reiseleiter und Buchung in einem Fenster.", nohotel: "Dieses Programm enthält keine Hotelübernachtung.", back: "← Zurück zur Suche", country: "Usbekistan", dur: "Dauer", start: "Reisebeginn", trav: "Reisende", prog: "Reiseprogramm — Tage, Uhrzeiten, Karte, PDF",
      live: "Unterkunft", city: "Stadt", hotel: "Hotel", room: "Zimmer / Belegung", period: "Zeitraum", guests: "Gäste", cat: "Hotelkategorie", single: "Einzelzimmer",
      hconf: "Hotel {s}★ — den Namen bestätigt der Manager", photos: "Fotos", nophotos: "Fotos sendet der Manager.", dbl: "DZ", sgl: "EZ",
      trf: "Transport und Transfers", veh: "Fahrzeug", qty: "Anz.", dates: "Daten", arr: "Ankunftsflug (Uhrzeit)", dep: "Abflug (Uhrzeit)", trfNote: "Flughafen- / Bahnhofstransfers bei An- und Abreise sind inklusive.",
      guide: "Reiseleiter", glang: "Sprache des Reiseleiters", gdays: "Tage mit Reiseleiter", gNote: "Lizenzierter Reiseleiter für das ganze Programm.",
      tour: "Angaben zu den Reisenden", tn: "Reisender", ln: "Nachname (lateinisch)", fn: "Vorname (lateinisch)", born: "Geburtsdatum", cit: "Staatsangehörigkeit", pass: "Reisepass-Nr.",
      ag: "Agentur und Kontakt", agn: "Name der Agentur", cp: "Ansprechpartner", em: "E-Mail", wa: "WhatsApp", note: "Anmerkung zur Anfrage",
      price: "Preis", pp: "pro Person", net: "Zahlt die Agentur", comm: "Agenturprovision 12 %", print: "Drucken", book: "Buchen", req: "Bitte die rot markierten Felder ausfüllen",
      ok: "Anfrage gesendet. Nummer: {r}. Unser Manager bestätigt sie innerhalb von 24 Stunden per WhatsApp / E-Mail.", err: "Senden nicht möglich — schreiben Sie uns auf WhatsApp.", child: "Kind", sending: "Wird gesendet…",
      onreq: "Preis auf Anfrage — der Manager berechnet ihn." }
  };
  var W = Object.assign({}, W0.en, W0[B.lang] || {});

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f(s, o) { Object.keys(o).forEach(function (k) { s = String(s).split("{" + k + "}").join(o[k]); }); return s; }
  function money(usd) { return "$" + Math.round(usd).toLocaleString("en"); }
  function nightsOf(t) { return (t.days || []).filter(function (d) { return d.sleep; }).length; }
  function cname(c) { return (C.cities && C.cities[c] && C.cities[c].name) || c; }
  function route(t) { return E.route ? E.route(t) : []; }
  function $$(sel, root) { return Array.prototype.slice.call((root || form).querySelectorAll(sel)); }
  function addDays(iso, n) { var d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function fd(iso) { if (!iso) return ""; var p = iso.split("-"); return p[2] + "." + p[1] + "." + p[0]; }
  function wd(iso) { try { return new Date(iso + "T12:00:00").toLocaleDateString(B.lang, { weekday: "short" }); } catch (e) { return ""; } }
  function langName(l) { return B.langNames[l] || l.toUpperCase(); }
  function stars(n) { return "★★★★★".slice(0, +n); }

  // ---- search form: tour names, starting city, cities, guide languages, children's ages
  form.tour.querySelectorAll("option").forEach(function (o) { if (o.value && TOURS[o.value]) o.textContent = TOURS[o.value].title + " · " + f(T.days, { n: TOURS[o.value].days.length }); });
  var NUKUS = { ru: "Нукус", uk: "Нукус", be: "Нукус", kk: "Нүкіс", ar: "نوكوس", fa: "نوکوس", ur: "نوکوس", zh: "努库斯", ko: "누쿠스", ja: "ヌクス", hi: "नुकुस", hy: "Նուկուս", ka: "ნუკუსი" };
  function c0name(c) { return c === "nukus" ? (NUKUS[B.lang] || "Nukus") : cname(c); }
  var anyLbl = T.anyf ? T.anyf.charAt(0).toUpperCase() + T.anyf.slice(1) : "Any";
  form.city0.innerHTML = '<option value="">' + esc(anyLbl) + "</option>" + ["tashkent", "samarkand", "bukhara", "khiva", "nukus"].map(function (c) { return '<option value="' + c + '">' + esc(c0name(c)) + "</option>"; }).join("");
  var cities = [];
  ids.forEach(function (id) { route(TOURS[id]).forEach(function (c) { if (cities.indexOf(c) < 0) cities.push(c); }); });
  document.getElementById("bsx-cities").innerHTML = cities.map(function (c) { return '<label><input type="checkbox" name="city" value="' + c + '"> ' + esc(cname(c)) + "</label>"; }).join("");
  var langs = Object.keys((C.guide && C.guide.languages) || { en: 0 });
  if (TC && TC.pub && TC.pub.langs) Object.keys(TC.pub.langs).forEach(function (l) { if (langs.indexOf(l) < 0) langs.push(l); });
  var defLang = langs.indexOf(B.lang) > -1 ? B.lang : "en";
  document.getElementById("bsx-langs").innerHTML = langs.map(function (l) { return '<label><input type="radio" name="glang" value="' + l + '"' + (l === defLang ? " checked" : "") + "> " + esc(langName(l)) + "</label>"; }).join("");
  var today = new Date().toISOString().slice(0, 10);
  form.date.value = addDays(today, 30); form.date.min = today;
  form.date2.value = addDays(today, 37); form.date2.min = today;

  var agesBox = document.getElementById("bsx-ages");
  function drawAges() {
    var n = +form.kids.value, old = $$('[name="age"]').map(function (x) { return x.value; }), h = "";
    for (var i = 0; i < n; i++) {
      var opts = ""; for (var a = 0; a <= 17; a++) opts += '<option value="' + a + '"' + (String(a) === (old[i] || "7") ? " selected" : "") + ">" + a + "</option>";
      h += '<label><span>' + esc(T.age) + " " + (i + 1) + '</span><select name="age">' + opts + "</select></label>";
    }
    agesBox.innerHTML = h; agesBox.hidden = !n;
  }
  form.kids.addEventListener("change", drawAges);

  function anyBox(kind) { return form.querySelector('[data-any="' + kind + '"]'); }
  form.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.getAttribute("data-any") && el.checked) $$('[name="' + el.getAttribute("data-any") + '"]').forEach(function (x) { x.checked = false; });
    if ((el.name === "city" || el.name === "tier") && el.checked) anyBox(el.name).checked = false;
    if ((el.name === "city" || el.name === "tier") && !$$('[name="' + el.name + '"]:checked').length) anyBox(el.name).checked = true;
    run();
  });

  // ---- prices: o = { id, pax, tier, lang, single, veh }
  function vehList(id, pax) {
    var t = TOURS[id];
    if (t.cfg && TC && TC.has(id)) { var q = TC.quote(TC.pub, id, { pax: pax, tier: TC.pub.tours[id].tierFixed || "3" }); return q.ok ? q.vehicles.map(function (v) { return { id: v.id, name: v.name + (v.seats ? " · " + v.seats : "") }; }) : []; }
    return (C.transport || []).map(function (v) { var n = Math.ceil(pax / v.seats); return { id: v.id, name: v.name + " · " + v.seats + (n > 1 ? " ×" + n : ""), n: n }; })
      .filter(function (v) { return v.n <= 3; });
  }
  function quote(o) {
    var t = TOURS[o.id]; if (!t) return null;
    if (t.cfg && TC && TC.has(o.id)) {
      var tf = TC.pub.tours[o.id].tierFixed;
      if (tf && String(tf) !== String(o.tier)) return { na: true };
      var q = TC.quote(TC.pub, o.id, { pax: o.pax, tier: o.tier, lang: o.lang, single: o.single, vehicle: o.veh });
      if (!q.ok || q.pax !== o.pax) return { req: true };
      return { pp: q.b2c, total: q.b2c * o.pax, comm: q.comm * o.pax, veh: q.vehicle && q.vehicle.id, nveh: 1 };
    }
    var p = E.price(t, { pax: o.pax, hotel: TIER_CLS[o.tier], lang: o.lang, single: o.single, transport: o.veh || undefined });
    var vid = o.veh || (p.transport && p.transport.id) || "";
    var tr = (C.transport || []).filter(function (v) { return v.id === vid; })[0];
    return { pp: p.pp, total: p.pp * o.pax, comm: Math.round(p.pp * COMM) * o.pax, veh: vid, nveh: tr ? Math.ceil(o.pax / tr.seats) : 1 };
  }

  function waLink(s, title) {
    var msg = "Hello! Agency request: " + (title || "Uzbekistan tour") + (s.city0 ? ", from " + s.city0 : "") + ", start " + s.date + (s.date2 ? "–" + s.date2 : "") + ", " + s.pax + " pax"
      + (s.ages && s.ages.length ? " (children aged " + s.ages.join(", ") + ")" : "") + ", hotel " + [].concat(s.tiers || s.tier).join("/") + "*, guide " + s.lang + (s.single ? ", single rooms" : "") + ".";
    return "https://wa.me/" + B.wa + "?text=" + encodeURIComponent(msg);
  }

  // ---- window 1: results like the B2B portal — one row per offer, grouped by tour (cheapest first, "+n" opens the others)
  var S = null, OPEN = {};
  function readS() {
    var s = { city0: form.city0.value, tour: form.tour.value, date: form.date.value, date2: form.date2.value, nmin: +form.nmin.value, nmax: +form.nmax.value,
      adults: +form.adults.value, kids: +form.kids.value, ages: $$('[name="age"]').map(function (x) { return x.value; }),
      lang: (form.querySelector('[name="glang"]:checked') || {}).value || "en", single: form.single.checked,
      pmin: parseFloat(form.pmin.value) || 0, pmax: parseFloat(form.pmax.value) || 0,
      cities: $$('[name="city"]:checked').map(function (x) { return x.value; }),
      tiers: $$('[name="tier"]:checked').map(function (x) { return x.value; }) };
    s.pax = s.adults + s.kids;
    if (!s.tiers.length) s.tiers = ["3", "4", "5"];
    if (s.nmax < s.nmin) { var x = s.nmax; s.nmax = s.nmin; s.nmin = x; }
    return s;
  }
  function occ(s) { return s.adults + " ADL" + (s.kids ? " + " + s.kids + " CHD" : ""); }
  function run() {
    var s = S = readS();
    var groups = ids.filter(function (id) {
      var t = TOURS[id], n = nightsOf(t);
      if (s.tour && id !== s.tour) return false;
      if (s.city0 && route(t)[0] !== s.city0) return false;
      if (!s.tour && (n < s.nmin || n > s.nmax)) return false;
      if (s.cities.length && !route(t).some(function (c) { return s.cities.indexOf(c) > -1; })) return false;
      return true;
    }).map(function (id) {
      var offers = s.tiers.map(function (tr) { return { id: id, tier: tr, q: quote({ id: id, pax: s.pax, tier: tr, lang: s.lang, single: s.single }) }; })
        .filter(function (o) { return o.q && !o.q.na; })
        .filter(function (o) { var pp = o.q.req ? null : o.q.pp; return !(s.pmin && (pp === null || pp < s.pmin)) && !(s.pmax && (pp === null || pp > s.pmax)); });
      offers.sort(function (a, b) { return (a.q.req ? 1e9 : a.q.total) - (b.q.req ? 1e9 : b.q.total); });
      return offers;
    }).filter(function (g) { return g.length; });
    groups.sort(function (a, b) { return (a[0].q.req ? 1e9 : a[0].q.total) - (b[0].q.req ? 1e9 : b[0].q.total); });
    if (!groups.length) { out.innerHTML = '<div class="bsx-empty">' + esc(T.none) + ' <a href="' + waLink(s) + '" target="_blank" rel="noopener">WhatsApp →</a></div>'; return; }
    function row(o, cls, n) {
      var t = TOURS[o.id], k = o.id;
      var pb = o.q.req ? '<span class="bsx-reqp">' + esc(T.req) + "</span>"
        : '<button type="button" class="bsx-cartbtn" data-cart="' + o.id + "|" + o.tier + '" title="' + esc(W.book) + '"><span class="bsx-cb__p">' + money(o.q.total) + '</span><span class="bsx-cb__l">🛒 ' + esc(W.open) + ' →</span></button>';
      return '<tr class="bsx-rw ' + cls + '" data-row="' + o.id + "|" + o.tier + '"><td>' + (n ? '<button type="button" class="bsx-exp" data-exp="' + k + '">' + (OPEN[k] ? "−" : "+") + " " + n + "</button>" : "") + "</td>"
        + '<td class="bsx-nw">' + fd(s.date) + ", " + esc(wd(s.date)) + "</td>"
        + '<td><div class="bsx-tn"><span class="bsx-thumb" style="background-image:url(' + B.img[o.id] + ')"></span><span><b>' + esc(t.title) + "</b><small>" + esc(route(t).map(cname).join(" → ")) + "</small></span></div></td>"
        + '<td class="bsx-dn">' + nightsOf(t) + "</td>"
        + '<td class="bsx-nw"><i class="bsx-st">' + stars(o.tier) + "</i></td>"
        + '<td class="bsx-nw">' + esc(langName(s.lang)) + "</td>"
        + '<td class="bsx-nw">' + (s.single ? "SGL" : "DBL") + " / " + occ(s) + "</td>"
        + '<td class="bsx-nw">' + pb + "</td>"
        + '<td class="bsx-nw"><a class="bsx-ask" href="' + waLink(Object.assign({}, s, { tiers: [o.tier] }), t.title) + '" target="_blank" rel="noopener">💬 ' + esc(T.ask) + "</a></td></tr>";
    }
    var body = groups.map(function (g) {
      var k = g[0].id, more = g.length > 1 ? g.length : 0;
      return row(g[0], "", more) + (OPEN[k] ? g.slice(1).map(function (o) { return row(o, "bsx-sub", 0); }).join("") : "");
    }).join("");
    out.innerHTML = '<div class="bsx-count">' + esc(f(T.found, { n: groups.length })) + '</div><div class="bsx-hint">' + esc(W.hint) + '</div><div class="bsx-tw"><table class="bsx-t"><thead><tr><th></th><th>' + esc(T.f_date) + "</th><th>" + esc(T.tour_col) + "</th><th>" + esc(T.f_nights)
      + "</th><th>" + esc(T.f_hotel) + "</th><th>" + esc(T.glang) + "</th><th>" + esc(W.room) + "</th><th>" + esc(W.price) + "</th><th></th></tr></thead><tbody>" + body + "</tbody></table></div>";
  }
  out.addEventListener("click", function (ev) {
    var x = ev.target.closest("[data-exp]"); if (x) { OPEN[x.getAttribute("data-exp")] = !OPEN[x.getAttribute("data-exp")]; run(); return; }
    if (ev.target.closest("a")) return;
    var c = ev.target.closest("[data-cart]") || ev.target.closest("[data-row]"); if (c) { var p = (c.getAttribute("data-cart") || c.getAttribute("data-row")).split("|"); openCart(p[0], p[1]); }
  });

  form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); out.scrollIntoView({ behavior: "smooth", block: "start" }); });
  form.addEventListener("input", function (ev) { if (ev.target.type === "number") run(); });
  run();
  if (E.onPrices) E.onPrices(function () { run(); if (CART) drawCart(); });   // admin prices arrive from the database a moment later

  // ---- hotels from the partner base (approved hotel partners on the site) — names and photos for the cart window
  var HOTELS = null;
  function loadHotels() {
    if (HOTELS || !SB.url || !window.fetch) return Promise.resolve(HOTELS || []);
    return fetch(SB.url + "/rest/v1/partners_public?select=*&kind=eq.hotel", { headers: { apikey: SB.anonKey, Authorization: "Bearer " + SB.anonKey } })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (rows) { HOTELS = rows || []; return HOTELS; });
  }
  function hkey(n) { return window.MNCities ? window.MNCities.key(n) : String(n || "").toLowerCase(); }
  function himg(p) { return p ? SB.url + "/storage/v1/object/public/partner-photos/" + String(p).split("/").map(encodeURIComponent).join("/") : ""; }
  function hotelFor(city, tier) {
    var L = (HOTELS || []).filter(function (h) { return String(h.hotel_stars) === String(tier) && (hkey(h.city) === city || (h.cities || []).some(function (c) { return hkey(c) === city; })); });
    L.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.reviews_count || 0) - (a.reviews_count || 0); });
    return L[0] || null;
  }
  function stays(t, start) {
    var res = [];
    t.days.forEach(function (day, i) {
      if (!day.sleep) return;
      var last = res[res.length - 1];
      if (last && last.city === day.sleep && last.end === i) { last.nights++; last.end = i + 1; }
      else res.push({ city: day.sleep, from: i, end: i + 1, nights: 1 });
    });
    return res.map(function (x) { return { city: x.city, nights: x.nights, d1: addDays(start, x.from), d2: addDays(start, x.end) }; });
  }

  // ---- window 2: cart
  var CART = null, ov = null, SHOWCOMM = false;
  function openCart(id, tier) {
    var s = S || readS();
    CART = { id: id, tier: tier, single: s.single, lang: s.lang, veh: "", date: s.date, adults: s.adults, kids: s.kids, ages: s.ages.slice(), arr: "", dep: "", trav: [], ag: {} };
    if (!ov) {
      ov = document.createElement("div"); ov.id = "bsx-cart"; ov.className = "bsx-cart"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      document.body.appendChild(ov);
      ov.addEventListener("click", onCartClick); ov.addEventListener("change", onCartChange); ov.addEventListener("input", onCartInput);
      window.addEventListener("popstate", function () { if (ov.classList.contains("is-on") && location.hash !== "#cart") closeCart(true); });
    }
    SHOWCOMM = false;
    drawCart(); ov.classList.add("is-on"); document.documentElement.classList.add("bsx-lock"); ov.scrollTop = 0;
    if (location.hash !== "#cart") history.pushState({ cart: 1 }, "", "#cart");
    loadHotels().then(function () { if (CART) drawCart(); });
  }
  function closeCart(fromPop) {
    if (!ov) return; ov.classList.remove("is-on"); document.documentElement.classList.remove("bsx-lock"); CART = null;
    if (!fromPop && location.hash === "#cart") history.back();
  }
  function keepInputs() {
    if (!ov || !CART) return;
    var rows = $$(".bsx-trow", ov); if (rows.length) CART.trav = rows.map(function (r) { var o = {}; $$("[data-k]", r).forEach(function (i) { o[i.getAttribute("data-k")] = i.value.trim(); }); return o; });
    $$("[data-ag]", ov).forEach(function (i) { CART.ag[i.getAttribute("data-ag")] = i.value.trim(); });
  }
  function sel(name, opts, v) { return '<select data-c="' + name + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>"; }
  function drawCart() {
    if (!CART || !ov) return;
    keepInputs();
    var c = CART, t = TOURS[c.id], pax = c.adults + c.kids, n = nightsOf(t);
    var cfgT = t.cfg && TC && TC.has(c.id), tf = cfgT && TC.pub.tours[c.id].tierFixed;
    var tiers = tf ? [String(tf)] : ["3", "4", "5"]; if (tiers.indexOf(String(c.tier)) < 0) c.tier = tiers[0];
    var vl = vehList(c.id, pax); if (c.veh && !vl.some(function (v) { return v.id === c.veh; })) c.veh = "";
    var q = quote({ id: c.id, pax: pax, tier: c.tier, lang: c.lang, single: c.single, veh: c.veh }) || { req: true };
    if (!c.veh && q.veh) c.veh = q.veh;
    var back = addDays(c.date, t.days.length - 1), st = stays(t, c.date);
    var who = pax + " (" + occ({ adults: c.adults, kids: c.kids }) + ")";
    var hrows = st.map(function (x) {
      var h = hotelFor(x.city, c.tier);
      var hn = h ? '<button type="button" class="bsx-hl" data-hotel="' + esc(h.id) + '">' + esc(h.name) + ' <i class="bsx-st">' + stars(c.tier) + '</i> <small>📷 ' + esc(W.photos) + "</small></button>"
        : '<span>' + esc(f(W.hconf, { s: c.tier })) + "</span>";
      return "<tr><td>" + esc(cname(x.city)) + "</td><td>" + hn + "</td><td>" + (c.single ? W.sgl : W.dbl) + " · " + x.nights + " " + esc(T.f_nights.toLowerCase()) + '</td><td class="bsx-nw">' + fd(x.d1) + " — " + fd(x.d2) + "</td><td>" + who + "</td></tr>";
    }).join("");
    var trows = "";
    for (var i = 0; i < pax; i++) {
      var o = c.trav[i] || {}, isK = i >= c.adults, ttl = o.title || (isK ? "CHD" : "MR");
      trows += '<div class="bsx-trow"><b>' + esc(W.tn) + " " + (i + 1) + (isK ? " · " + esc(W.child) + " " + (c.ages[i - c.adults] || "") : "") + "</b>"
        + '<select data-k="title">' + ["MR", "MRS", "CHD"].map(function (x) { return "<option" + (x === ttl ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>"
        + '<input data-k="last" data-req="1" placeholder="' + esc(W.ln) + ' *" value="' + esc(o.last || "") + '">'
        + '<input data-k="first" data-req="1" placeholder="' + esc(W.fn) + ' *" value="' + esc(o.first || "") + '">'
        + '<label class="bsx-mini"><span>' + esc(W.born) + '</span><input type="date" data-k="dob" value="' + esc(o.dob || "") + '"></label>'
        + '<input data-k="cit" placeholder="' + esc(W.cit) + '" value="' + esc(o.cit || "") + '">'
        + '<input data-k="passport" placeholder="' + esc(W.pass) + '" value="' + esc(o.passport || "") + '"></div>';
    }
    var a = c.ag;
    var price = q.req || q.na ? '<div class="bsx-pv"><b>' + esc(W.onreq) + "</b></div>"
      : '<div class="bsx-pv"><span>' + esc(W.price) + ':</span> <b class="bsx-big">' + money(q.total) + '</b> <small>(' + money(q.pp) + " " + esc(W.pp) + ")</small>"
        + (SHOWCOMM ? '<div class="bsx-cm">' + esc(W.comm) + ": <b>" + money(q.comm) + "</b> · " + esc(W.net) + ": <b>" + money(q.total - q.comm) + "</b></div>" : "") + "</div>";
    ov.innerHTML = '<div class="bsx-cart__in container">'
      + '<div class="bsx-cart__top"><button type="button" class="btn btn--outline btn--sm" data-close>' + esc(W.back) + '</button><a class="btn btn--gold btn--sm" href="tours/' + c.id + '.html?view=agent" target="_blank" rel="noopener">📖 ' + esc(W.prog) + "</a></div>"
      + '<section class="bsx-bk bsx-head"><div class="bsx-hd__img" style="background-image:url(' + B.img[c.id] + ')"></div><div><h2>' + esc(t.title) + "</h2>"
      + '<p class="bsx-meta">' + esc(W.country) + " · " + esc(route(t).map(cname).join(" → ")) + "</p>"
      + '<div class="bsx-kv"><label><span>' + esc(W.start) + '</span><input type="date" data-c="date" min="' + today + '" value="' + esc(c.date) + '"></label>'
      + "<div><span>" + esc(W.dur) + "</span><b>" + esc(f(T.days, { n: t.days.length })) + " / " + esc(f(T.nights, { n: n })) + "</b><small>" + fd(c.date) + " — " + fd(back) + "</small></div>"
      + "<div><span>" + esc(W.trav) + "</span><b>" + who + "</b>" + (c.ages.length ? "<small>" + esc(W.child) + ": " + c.ages.join(", ") + "</small>" : "") + "</div></div></div></section>"
      + '<section class="bsx-bk"><div class="bsx-bkh"><h3>🏨 ' + esc(W.live) + '</h3><div class="bsx-ctl"><label>' + esc(W.cat) + " " + sel("tier", tiers.map(function (x) { return [x, stars(x)]; }), c.tier) + '</label><label class="bsx-ck"><input type="checkbox" data-c="single"' + (c.single ? " checked" : "") + "> " + esc(W.single) + "</label></div></div>"
      + '<div class="bsx-scr"><table class="bsx-bt"><thead><tr><th>' + esc(W.city) + "</th><th>" + esc(W.hotel) + "</th><th>" + esc(W.room) + "</th><th>" + esc(W.period) + "</th><th>" + esc(W.guests) + "</th></tr></thead><tbody>" + (hrows || '<tr><td colspan="5" class="bsx-meta">' + esc(W.nohotel) + "</td></tr>") + "</tbody></table></div></section>"
      + '<section class="bsx-bk"><div class="bsx-bkh"><h3>🚐 ' + esc(W.trf) + '</h3></div><div class="bsx-scr"><table class="bsx-bt"><thead><tr><th>' + esc(W.veh) + "</th><th>" + esc(W.dates) + "</th><th>" + esc(W.qty) + "</th></tr></thead><tbody><tr><td>"
      + (vl.length ? sel("veh", vl.map(function (v) { return [v.id, v.name]; }), c.veh) : "—") + '</td><td class="bsx-nw">' + fd(c.date) + " — " + fd(back) + "</td><td>" + (q.nveh || 1) + "</td></tr></tbody></table></div>"
      + '<div class="bsx-kv bsx-kv--t"><label><span>' + esc(W.arr) + '</span><input type="time" data-c="arr" value="' + esc(c.arr) + '"></label><label><span>' + esc(W.dep) + '</span><input type="time" data-c="dep" value="' + esc(c.dep) + '"></label></div><p class="bsx-meta">' + esc(W.trfNote) + "</p></section>"
      + '<section class="bsx-bk"><div class="bsx-bkh"><h3>🧭 ' + esc(W.guide) + '</h3></div><div class="bsx-kv"><label><span>' + esc(W.glang) + "</span>" + sel("lang", langs.map(function (l) { return [l, langName(l)]; }), c.lang) + "</label>"
      + "<div><span>" + esc(W.gdays) + "</span><b>" + Math.max(1, t.days.length - 1) + '</b></div></div><p class="bsx-meta">' + esc(W.gNote) + "</p></section>"
      + '<section class="bsx-bk"><div class="bsx-bkh"><h3>👤 ' + esc(W.tour) + "</h3></div>" + trows + "</section>"
      + '<section class="bsx-bk"><div class="bsx-bkh"><h3>🏢 ' + esc(W.ag) + '</h3></div><div class="bsx-agf">'
      + '<input data-ag="agency" data-req="1" placeholder="' + esc(W.agn) + ' *" value="' + esc(a.agency || "") + '">'
      + '<input data-ag="name" data-req="1" placeholder="' + esc(W.cp) + ' *" value="' + esc(a.name || "") + '">'
      + '<input type="email" data-ag="email" data-req="1" placeholder="' + esc(W.em) + ' *" value="' + esc(a.email || "") + '">'
      + '<input type="tel" data-ag="wa" data-req="1" placeholder="' + esc(W.wa) + ' *" value="' + esc(a.wa || "") + '">'
      + '<textarea data-ag="note" rows="2" placeholder="' + esc(W.note) + '">' + esc(a.note || "") + "</textarea></div></section>"
      + '<section class="bsx-bk bsx-pay">' + price + '<p class="bsx-err" id="bsx-err" hidden></p><div class="bsx-btns2">'
      + '<button type="button" class="btn btn--outline" data-print>🖨 ' + esc(W.print) + '</button><button type="button" class="btn btn--outline bsx-pct" data-pct aria-pressed="' + SHOWCOMM + '" title="' + esc(W.comm) + '">%</button>'
      + '<button type="button" class="btn btn--gold" data-book>' + esc(W.book) + " →</button></div></section></div>";
  }
  function onCartChange(ev) {
    var el = ev.target, k = el.getAttribute("data-c"); if (!k || !CART) return;
    if (k === "single") CART.single = el.checked; else if (k === "date") CART.date = el.value || CART.date; else CART[k] = el.value;
    drawCart();
  }
  function onCartInput(ev) { if (ev.target.getAttribute("data-req")) ev.target.classList.remove("bsx-bad"); }
  function onCartClick(ev) {
    var el = ev.target;
    if (el.closest("[data-close]")) { closeCart(); return; }
    if (el.closest("[data-pct]")) { SHOWCOMM = !SHOWCOMM; drawCart(); return; }
    if (el.closest("[data-print]")) { keepInputs(); document.documentElement.classList.add("bsx-printing"); window.print(); setTimeout(function () { document.documentElement.classList.remove("bsx-printing"); }, 500); return; }
    var h = el.closest("[data-hotel]"); if (h) { gallery(h.getAttribute("data-hotel")); return; }
    if (el.closest("[data-book]")) { book(); return; }
  }
  function gallery(hid) {
    var h = (HOTELS || []).filter(function (x) { return String(x.id) === String(hid); })[0]; if (!h) return;
    var ph = [h.photo].concat(h.photos || []).filter(Boolean).filter(function (p, i, a) { return a.indexOf(p) === i; });
    var g = document.createElement("div"); g.className = "bsx-gal";
    g.innerHTML = '<div class="bsx-gal__in"><div class="bsx-gal__h"><b>' + esc(h.name) + "</b> <span>" + esc(h.city || "") + '</span><button type="button" class="bsx-x" aria-label="×">×</button></div>'
      + (ph.length ? '<div class="bsx-gal__g">' + ph.map(function (p) { return '<img src="' + himg(p) + '" alt="" loading="lazy">'; }).join("") + "</div>" : "<p>" + esc(W.nophotos) + "</p>") + "</div>";
    g.addEventListener("click", function (e) { if (e.target === g || e.target.closest(".bsx-x")) g.remove(); });
    ov.appendChild(g);
  }
  function book() {
    keepInputs();
    var bad = 0, err = document.getElementById("bsx-err");
    $$("[data-req]", ov).forEach(function (i) { var b = !i.value.trim() || (i.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim())); i.classList.toggle("bsx-bad", b); if (b) bad++; });
    if (bad) { err.textContent = W.req + " (" + bad + ")"; err.hidden = false; var fb = ov.querySelector(".bsx-bad"); if (fb) fb.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    var c = CART, t = TOURS[c.id], pax = c.adults + c.kids, q = quote({ id: c.id, pax: pax, tier: c.tier, lang: c.lang, single: c.single, veh: c.veh }) || {};
    var btn = ov.querySelector("[data-book]"); btn.disabled = true; btn.textContent = W.sending;
    var a = c.ag, payload = {
      kind: "tour", tour_id: c.id, tour_title: t.title, start_date: c.date, pax: pax,
      contact_name: a.name + " · " + a.agency, phone: a.wa, email: a.email, citizenship: (c.trav[0] || {}).cit || "", messenger: "whatsapp",
      travellers: c.trav.map(function (o) { return { title: o.title, first: o.first, last: o.last, dob: o.dob, citizenship: o.cit, passport: o.passport }; }),
      details: { source: "b2b_home", agency: a.agency, adults: c.adults, children: c.kids, child_ages: c.ages, hotel: c.tier + "*", single: !!c.single, vehicle: c.veh, guide_lang: c.lang,
        arrival_time: c.arr, departure_time: c.dep, price_total: q.total || null, price_pp: q.pp || null, commission: q.comm || null },
      message: a.note || "", pay_method: "contact", consent: true, lang: B.lang
    };
    fetch(SB.url + "/rest/v1/rpc/submit_site_request", { method: "POST", headers: { apikey: SB.anonKey, Authorization: "Bearer " + SB.anonKey, "Content-Type": "application/json" }, body: JSON.stringify({ p: payload }) })
      .then(function (r) { return r.json().then(function (b) { if (!r.ok) throw new Error((b && b.message) || r.status); return b; }); })
      .then(function (ref) {
        var no = typeof ref === "string" ? ref : (ref && (ref.ref || ref.code || ref.id)) || "";
        ov.querySelector(".bsx-pay").innerHTML = '<div class="bsx-okb">✅ ' + esc(f(W.ok, { r: no })) + '</div><div class="bsx-btns2"><button type="button" class="btn btn--outline" data-close>' + esc(W.back) + "</button></div>";
      })
      .catch(function () { btn.disabled = false; btn.textContent = W.book + " →"; err.innerHTML = esc(W.err) + ' <a href="' + waLink(Object.assign({}, S || readS(), { tiers: [c.tier], lang: c.lang, single: c.single }), t.title) + '" target="_blank" rel="noopener">WhatsApp →</a>'; err.hidden = false; });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov && ov.classList.contains("is-on")) { var g = ov.querySelector(".bsx-gal"); if (g) g.remove(); else closeCart(); } });
})();
