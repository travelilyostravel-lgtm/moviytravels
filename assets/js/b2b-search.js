/* Moviy Nomad — home tour search for travel agents (16.12.2026).
 * Same price formulas as the tour pages: MN_TOURCFG.quote() for configurator tours, MN_ENGINE.price() for the others.
 * Data from build/b2b_home.py → window.MNBS. */
(function () {
  "use strict";
  var B = window.MNBS, E = window.MN_ENGINE, TC = window.MN_TOURCFG, TOURS = window.MN_TOURS || {};
  var form = document.getElementById("bsx-form"), out = document.getElementById("bsx-res");
  if (!B || !E || !form || !out) return;
  var T = B.t, C = window.MN_CATALOG || {};
  var TIER_CLS = { "3": "comfort", "4": "superior", "5": "boutique" };
  var COMM = TC && TC.pub && TC.pub.commRate ? TC.pub.commRate : 0.12;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f(s, o) { Object.keys(o).forEach(function (k) { s = String(s).split("{" + k + "}").join(o[k]); }); return s; }
  function money(usd) { return "$" + Math.round(usd).toLocaleString("en"); }   // fx.js converts "$" text to the visitor's currency
  function nightsOf(t) { return (t.days || []).filter(function (d) { return d.sleep; }).length; }

  // tour names (localized) and guide languages
  var ids = Object.keys(B.img);
  Array.prototype.forEach.call(form.tour.options, function (o) { if (o.value && TOURS[o.value]) o.textContent = TOURS[o.value].title + " · " + f(T.days, { n: TOURS[o.value].days.length }); });
  var langs = Object.keys((C.guide && C.guide.languages) || { en: 0 });
  if (TC && TC.pub && TC.pub.langs) Object.keys(TC.pub.langs).forEach(function (l) { if (langs.indexOf(l) < 0) langs.push(l); });
  form.glang.innerHTML = langs.map(function (l) { return '<option value="' + l + '">' + esc(B.langNames[l] || l.toUpperCase()) + "</option>"; }).join("");
  form.glang.value = langs.indexOf(B.lang) > -1 ? B.lang : "en";
  var d0 = new Date(Date.now() + 30 * 864e5); form.date.value = d0.toISOString().slice(0, 10); form.date.min = new Date().toISOString().slice(0, 10);

  function priceFor(id, s) {
    var t = TOURS[id]; if (!t) return null;
    if (t.cfg && TC && TC.has(id)) {
      var q = TC.quote(TC.pub, id, { pax: s.pax, tier: s.tier, lang: s.lang, single: s.single });
      if (!q.ok || q.pax !== s.pax) return { req: true };
      return { pp: q.b2c, total: q.b2c * s.pax, comm: q.comm };
    }
    var p = E.price(t, { pax: s.pax, hotel: TIER_CLS[s.tier], lang: s.lang, single: s.single });
    return { pp: p.pp, total: p.pp * s.pax, comm: Math.round(p.pp * COMM) };
  }

  function waLink(s, title) {
    var msg = "Hello! Agency request: " + (title || "Uzbekistan tour") + ", start " + s.date + ", " + s.pax + " pax, hotel " + s.tier + "*, guide " + s.lang + (s.single ? ", single rooms" : "") + ".";
    return "https://wa.me/" + B.wa + "?text=" + encodeURIComponent(msg);
  }

  function run() {
    var s = { tour: form.tour.value, date: form.date.value, nmin: +form.nmin.value, nmax: +form.nmax.value,
      pax: (+form.adults.value) + (+form.kids.value), tier: form.tier.value, lang: form.glang.value, single: form.single.checked };
    if (s.nmax < s.nmin) { var x = s.nmax; s.nmax = s.nmin; s.nmin = x; }
    var list = ids.filter(function (id) { var t = TOURS[id]; if (!t) return false; if (s.tour) return id === s.tour; var n = nightsOf(t); return n >= s.nmin && n <= s.nmax; });
    if (!list.length) { out.innerHTML = '<div class="bsx-empty">' + esc(T.none) + ' <a href="' + waLink(s) + '" target="_blank" rel="noopener">WhatsApp →</a></div>'; return; }
    var rows = list.map(function (id) { return { id: id, t: TOURS[id], p: priceFor(id, s) }; });
    rows.sort(function (a, b) { return (a.p && !a.p.req ? a.p.pp : 1e9) - (b.p && !b.p.req ? b.p.pp : 1e9); });
    out.innerHTML = '<div class="bsx-count">' + esc(f(T.found, { n: rows.length })) + "</div>" + rows.map(function (r) {
      var t = r.t, p = r.p, n = nightsOf(t);
      var route = (E.route ? E.route(t) : []).map(function (c) { return (C.cities[c] || {}).name || c; }).join(" → ");
      var price = !p || p.req ? '<b class="bsx-pp">' + esc(T.req) + "</b>"
        : '<b class="bsx-pp">' + money(p.pp) + '</b> <small>' + esc(T.pp) + '</small><span class="bsx-tot">' + esc(f(T.total, { n: s.pax })) + ": <b>" + money(p.total) + "</b></span>"
          + '<span class="bsx-comm">' + esc(f(T.comm, { x: money(p.comm) })) + "</span>";
      return '<article class="bsx-card"><a class="bsx-card__img" href="tours/' + r.id + '.html" style="background-image:url(' + B.img[r.id] + ')"></a>'
        + '<div class="bsx-card__b"><h3><a href="tours/' + r.id + '.html">' + esc(t.title) + '</a></h3><p class="bsx-meta">' + esc(f(T.days, { n: t.days.length })) + " · " + esc(f(T.nights, { n: n })) + (route ? " · " + esc(route) : "") + "</p></div>"
        + '<div class="bsx-card__p">' + price + '<span class="bsx-btns"><a class="btn btn--gold btn--sm" href="tours/' + r.id + '.html">' + esc(T.prog) + '</a><a class="btn btn--outline btn--sm" href="' + waLink(s, t.title) + '" target="_blank" rel="noopener">' + esc(T.ask) + "</a></span></div></article>";
    }).join("");
  }

  form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); out.scrollIntoView({ behavior: "smooth", block: "start" }); });
  form.addEventListener("change", run);
  run();
  if (E.onPrices) E.onPrices(run);                 // admin prices arrive from the database a moment later
})();
