/* Moviy Nomad — home tour search for travel agents (16.12.2026), laid out like the Moviy Travel B2B portal.
 * Same price formulas as the tour pages: MN_TOURCFG.quote() for configurator tours, MN_ENGINE.price() for the others.
 * Data from build/b2b_home.py → window.MNBS. Prices are written as "$…" — fx.js shows them in the visitor's currency. */
(function () {
  "use strict";
  var B = window.MNBS, E = window.MN_ENGINE, TC = window.MN_TOURCFG, TOURS = window.MN_TOURS || {};
  var form = document.getElementById("bsx-form"), out = document.getElementById("bsx-res");
  if (!B || !E || !form || !out) return;
  var T = B.t, C = window.MN_CATALOG || {};
  var TIER_CLS = { "3": "comfort", "4": "superior", "5": "boutique" };
  var COMM = TC && TC.pub && TC.pub.commRate ? TC.pub.commRate : 0.12;
  var ids = Object.keys(B.img).filter(function (id) { return TOURS[id]; });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f(s, o) { Object.keys(o).forEach(function (k) { s = String(s).split("{" + k + "}").join(o[k]); }); return s; }
  function money(usd) { return "$" + Math.round(usd).toLocaleString("en"); }
  function nightsOf(t) { return (t.days || []).filter(function (d) { return d.sleep; }).length; }
  function cname(c) { return (C.cities && C.cities[c] && C.cities[c].name) || c; }
  function route(t) { return E.route ? E.route(t) : []; }
  function $$(sel) { return Array.prototype.slice.call(form.querySelectorAll(sel)); }

  // tour names, cities, guide languages
  form.tour.querySelectorAll("option").forEach(function (o) { if (o.value && TOURS[o.value]) o.textContent = TOURS[o.value].title + " · " + f(T.days, { n: TOURS[o.value].days.length }); });
  // starting city (owner 16.12.2026): Tashkent, Samarkand, Bukhara, Khiva, Nukus — a tour matches when its route starts there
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
  document.getElementById("bsx-langs").innerHTML = langs.map(function (l) { return '<label><input type="radio" name="glang" value="' + l + '"' + (l === defLang ? " checked" : "") + "> " + esc(B.langNames[l] || l.toUpperCase()) + "</label>"; }).join("");
  var today = new Date().toISOString().slice(0, 10);
  form.date.value = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); form.date.min = today;
  form.date2.value = new Date(Date.now() + 37 * 864e5).toISOString().slice(0, 10); form.date2.min = today;

  // children's ages (owner 16.12.2026): one age picker per child, shown when "Children" > 0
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

  // "any" boxes: ticking a city / category unticks "any"; ticking "any" clears the list
  function anyBox(kind) { return form.querySelector('[data-any="' + kind + '"]'); }
  form.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.getAttribute("data-any") && el.checked) $$('[name="' + el.getAttribute("data-any") + '"]').forEach(function (x) { x.checked = false; });
    if ((el.name === "city" || el.name === "tier") && el.checked) anyBox(el.name).checked = false;
    if ((el.name === "city" || el.name === "tier") && !$$('[name="' + el.name + '"]:checked').length) anyBox(el.name).checked = true;
    run();
  });

  function priceFor(id, s, tier) {
    var t = TOURS[id];
    if (t.cfg && TC && TC.has(id)) {
      var tf = TC.pub.tours[id].tierFixed;
      if (tf && String(tf) !== tier) return { na: true };
      var q = TC.quote(TC.pub, id, { pax: s.pax, tier: tier, lang: s.lang, single: s.single });
      if (!q.ok || q.pax !== s.pax) return { req: true };
      return { pp: q.b2c, total: q.b2c * s.pax, comm: q.comm };
    }
    var p = E.price(t, { pax: s.pax, hotel: TIER_CLS[tier], lang: s.lang, single: s.single });
    return { pp: p.pp, total: p.pp * s.pax, comm: Math.round(p.pp * COMM) };
  }

  function waLink(s, title) {
    var msg = "Hello! Agency request: " + (title || "Uzbekistan tour") + (s.city0 ? ", from " + s.city0 : "") + ", start " + s.date + (s.date2 ? "–" + s.date2 : "") + ", " + s.pax + " pax" + (s.ages.length ? " (children aged " + s.ages.join(", ") + ")" : "") + ", hotel " + s.tiers.join("/") + "*, guide " + s.lang + (s.single ? ", single rooms" : "") + ".";
    return "https://wa.me/" + B.wa + "?text=" + encodeURIComponent(msg);
  }

  function run() {
    var s = { city0: form.city0.value, tour: form.tour.value, date: form.date.value, date2: form.date2.value, nmin: +form.nmin.value, nmax: +form.nmax.value,
      pax: (+form.adults.value) + (+form.kids.value), ages: $$('[name="age"]').map(function (x) { return x.value; }), lang: (form.querySelector('[name="glang"]:checked') || {}).value || "en", single: form.single.checked,
      pmin: parseFloat(form.pmin.value) || 0, pmax: parseFloat(form.pmax.value) || 0,
      cities: $$('[name="city"]:checked').map(function (x) { return x.value; }),
      tiers: $$('[name="tier"]:checked').map(function (x) { return x.value; }) };
    if (!s.tiers.length) s.tiers = ["3", "4", "5"];
    if (s.nmax < s.nmin) { var x = s.nmax; s.nmax = s.nmin; s.nmin = x; }
    var rows = ids.filter(function (id) {
      var t = TOURS[id], n = nightsOf(t);
      if (s.tour && id !== s.tour) return false;
      if (s.city0 && route(t)[0] !== s.city0) return false;
      if (!s.tour && (n < s.nmin || n > s.nmax)) return false;
      if (s.cities.length && !route(t).some(function (c) { return s.cities.indexOf(c) > -1; })) return false;
      return true;
    }).map(function (id) {
      var pr = {}, best = null;
      s.tiers.forEach(function (tr) { var p = priceFor(id, s, tr); pr[tr] = p; if (p && p.pp && (best === null || p.pp < best)) best = p.pp; });
      return { id: id, t: TOURS[id], pr: pr, best: best };
    }).filter(function (r) {
      if (s.pmin && (r.best === null || r.best < s.pmin)) return false;
      if (s.pmax && (r.best === null || r.best > s.pmax)) return false;
      return true;
    });
    rows.sort(function (a, b) { return (a.best === null ? 1e9 : a.best) - (b.best === null ? 1e9 : b.best); });
    if (!rows.length) { out.innerHTML = '<div class="bsx-empty">' + esc(T.none) + ' <a href="' + waLink(s) + '" target="_blank" rel="noopener">WhatsApp →</a></div>'; return; }
    var head = '<tr><th>' + esc(T.tour_col) + "</th><th>" + esc(T.dn) + "</th>" + s.tiers.map(function (tr) { return '<th class="bsx-tc">' + "★★★★★".slice(0, +tr) + "</th>"; }).join("") + "<th></th></tr>";
    var body = rows.map(function (r) {
      var t = r.t, n = nightsOf(t), rt = route(t).map(cname).join(" → ");
      var cells = s.tiers.map(function (tr) {
        var p = r.pr[tr];
        if (!p || p.na) return '<td class="bsx-tc bsx-na">—</td>';
        if (p.req) return '<td class="bsx-tc"><small>' + esc(T.req) + "</small></td>";
        return '<td class="bsx-tc"><b class="bsx-pp">' + money(p.pp) + '</b><small class="bsx-tot">' + esc(f(T.total, { n: s.pax })) + ": " + money(p.total) + '</small><small class="bsx-comm">−12%: ' + money(p.comm) + "</small></td>";
      }).join("");
      return '<tr><td><div class="bsx-tn"><a class="bsx-thumb" href="tours/' + r.id + '.html" style="background-image:url(' + B.img[r.id] + ')"></a><span><a href="tours/' + r.id + '.html"><b>' + esc(t.title) + "</b></a><small>" + esc(rt) + "</small></span></div></td>"
        + '<td class="bsx-dn">' + t.days.length + " / " + n + "</td>" + cells
        + '<td class="bsx-act"><a class="btn btn--gold btn--sm" href="tours/' + r.id + '.html">' + esc(T.prog) + '</a><a class="btn btn--outline btn--sm" href="' + waLink(s, t.title) + '" target="_blank" rel="noopener">' + esc(T.ask) + "</a></td></tr>";
    }).join("");
    out.innerHTML = '<div class="bsx-count">' + esc(f(T.found, { n: rows.length })) + " · " + esc(T.pp) + " · " + esc(T.chips[1]) + '</div><div class="bsx-tw"><table class="bsx-t"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>";
  }

  form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); out.scrollIntoView({ behavior: "smooth", block: "start" }); });
  form.addEventListener("input", function (ev) { if (ev.target.type === "number") run(); });
  run();
  if (E.onPrices) E.onPrices(run);                 // admin prices arrive from the database a moment later
})();
