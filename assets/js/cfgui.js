/* Moviy Nomad — tour configurator UI (tour page = B2C, agent portal = B2B). Prices from MN_TOURCFG (tourcfg.js).
 * MN_CFGUI.mount(el, tourId, { mode: "b2c"|"b2b", t: translator, langs: {code: name}, pageLang, onChange(q, sel) }) */
(function () {
  "use strict";
  var TC = window.MN_TOURCFG;
  if (!TC) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en"); };

  var CSS = ".cfg{display:grid;gap:16px}.cfg__blk{padding:18px 20px;border:1px solid var(--line,#e3e7ee);border-radius:18px;background:var(--card,#fff)}" +
    ".cfg__blk h3{font-size:16px;color:var(--navy,#12355b);margin:0 0 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}" +
    ".cfg__blk h3 small{font-weight:600;color:var(--muted,#6b7a8c);font-size:13px}" +
    ".cfg__row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.cfg__step{display:flex;align-items:center;gap:6px}" +
    ".cfg__step button{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--line,#e3e7ee);background:#fff;font-size:22px;color:var(--navy,#12355b);cursor:pointer}" +
    ".cfg__step b{min-width:46px;text-align:center;font-size:26px;color:var(--navy,#12355b);font-family:Montserrat,sans-serif}" +
    ".cfg__step input{width:64px;height:44px;text-align:center;font-size:20px;border:1.5px solid var(--line,#e3e7ee);border-radius:12px}" +
    ".cfg__note{color:var(--muted,#6b7a8c);font-size:13px;margin:8px 0 0}" +
    ".cfg__veh{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}" +
    ".cfg__v{text-align:start;border:1.5px solid var(--line,#e3e7ee);border-radius:16px;background:#fff;overflow:hidden;cursor:pointer;padding:0;font:inherit;display:flex;flex-direction:column}" +
    ".cfg__v.is-on{border-color:var(--navy,#12355b);box-shadow:0 8px 20px rgba(18,53,91,.22)}" +
    ".cfg__ph{height:130px;background:#eef2f7;display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.cfg__ph img{flex:0 0 100%;width:100%;height:130px;object-fit:cover;scroll-snap-align:start}" +
    ".cfg__ph span{margin:auto;color:var(--muted,#6b7a8c);font-size:13px}" +
    ".cfg__vb{padding:12px 14px;display:grid;gap:6px}.cfg__vb b{color:var(--navy,#12355b);font-size:15px}" +
    ".cfg__chips{display:flex;flex-wrap:wrap;gap:6px}.cfg__chips i{font-style:normal;font-size:12px;padding:3px 8px;border-radius:999px;background:#eef3f8;color:#3a4a5e}" +
    ".cfg__dif{font-size:13px;font-weight:700;color:var(--navy,#12355b)}.cfg__dif.is-best{color:#1f8a4c}" +
    ".cfg__tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}" +
    ".cfg__t{padding:14px 10px;border:1.5px solid var(--line,#e3e7ee);border-radius:14px;background:#fff;cursor:pointer;font:inherit;text-align:center}" +
    ".cfg__t b{display:block;font-size:20px;color:var(--navy,#12355b)}.cfg__t small{color:var(--muted,#6b7a8c);font-size:12.5px}" +
    ".cfg__t.is-on{background:var(--navy,#12355b);border-color:var(--navy,#12355b)}.cfg__t.is-on b{color:var(--gold,#f3b443)}.cfg__t.is-on small{color:#cfdcec}" +
    ".cfg select{width:100%;padding:12px 14px;border-radius:12px;border:1.5px solid var(--line,#e3e7ee);font:inherit;font-size:16px;background:#fff}" +
    ".cfg__tgl{display:flex;align-items:center;gap:10px;font-weight:600;color:var(--navy,#12355b)}.cfg__tgl input{width:20px;height:20px}" +
    ".cfg__price{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:16px 20px;border-radius:18px;background:var(--navy,#12355b);color:#fff;box-shadow:0 10px 30px rgba(18,53,91,.25);z-index:2}" +
    ".cfg__price small{display:block;color:#cfdcec;font-size:13px}.cfg__price strong{font-family:Montserrat,sans-serif;font-size:30px;color:var(--gold,#f3b443)}" +
    ".cfg__b2b{display:flex;gap:18px;flex-wrap:wrap}.cfg__b2b div{min-width:120px}.cfg__b2b strong{font-size:22px}" +
    "html[data-theme=dark] .cfg__blk,html[data-theme=dark] .cfg__v,html[data-theme=dark] .cfg__t,html[data-theme=dark] .cfg select,html[data-theme=dark] .cfg__step button{background:#162332;color:#e8eef5}" +
    "html[data-theme=dark] .cfg__blk h3,html[data-theme=dark] .cfg__vb b,html[data-theme=dark] .cfg__step b,html[data-theme=dark] .cfg__tgl,html[data-theme=dark] .cfg__dif{color:#e8eef5}" +
    "@media(max-width:600px){.cfg__blk{padding:14px}.cfg__veh{grid-template-columns:1fr}.cfg__price strong{font-size:26px}}";
  function style() { if (document.getElementById("cfg-css")) return; var s = document.createElement("style"); s.id = "cfg-css"; s.textContent = CSS; document.head.appendChild(s); }

  function mount(el, tid, o) {
    o = o || {};
    style();
    var t = o.t || function (k) { return k; };
    var tt = function (k, vars) { var s = t(k); if (vars) Object.keys(vars).forEach(function (v) { s = String(s).split("{" + v + "}").join(vars[v]).split("${" + v + "}").join("$" + vars[v]); }); return s; };
    var cfg = function () { return o.cfg || TC.pub; };
    var T0 = cfg().tours[tid]; if (!T0) return null;
    var langs = o.langs || { en: "English", ru: "Русский" };
    var pl = o.pageLang || "en";
    var sel = Object.assign({ pax: 2, tier: "3", vehicle: "", lang: "", single: false }, o.initial || {});
    if (!sel.lang) { var lx = (cfg().langs || {})[pl]; sel.lang = langs[pl] && (lx === 0 || lx === "0") ? pl : "en"; }

    function vname(v) { return v.name + (v.variant ? " · " + t("cfg_var_" + v.variant) : ""); }
    function catLabel(c) { return t("cfg_cat_" + c); }

    function render() {
      var C = cfg(), q = TC.quote(C, tid, sel);
      if (!q.ok) { el.innerHTML = '<p class="cfg__note">—</p>'; return q; }
      sel.pax = q.pax; sel.vehicle = q.vehicle.id;
      var maxPax = (C.tours[tid] || {}).maxPax || 17, minPax = (C.tours[tid] || {}).minPax || 1, fixT = (C.tours[tid] || {}).tierFixed;
      var cheapest = TC.quote(C, tid, Object.assign({}, sel, { vehicle: q.vehicles[0].id }));
      var veh = q.vehicles.map(function (v) {
        var vq = TC.quote(C, tid, Object.assign({}, sel, { vehicle: v.id })), d = vq.b2c - cheapest.b2c;
        var chips = [];
        if (v.year) chips.push(esc(v.year));
        var T1 = C.tours[tid] || {}, seatsN = v.kind === "car" && T1.route ? Math.min(+v.seats || 0, +T1.carMax || 2) : v.seats;   // sedans: up to 2 on route tours
        if (seatsN) chips.push(esc(tt("cfg_seats", { n: seatsN })));
        if (v.ac) chips.push(esc(t("cfg_ac"))); if (v.tv) chips.push(esc(t("cfg_tv"))); if (v.wifi) chips.push(esc(t("cfg_wifi")));
        var ph = (v.photos || []).filter(Boolean);
        return '<button type="button" class="cfg__v' + (v.id === q.vehicle.id ? " is-on" : "") + '" data-veh="' + esc(v.id) + '">' +
          '<div class="cfg__ph">' + (ph.length ? ph.map(function (u) { return '<img src="' + esc(u) + '" alt="' + esc(vname(v)) + '" loading="lazy">'; }).join("") : '<span>' + esc(t("cfg_nophoto")) + '</span>') + '</div>' +
          '<div class="cfg__vb"><b>' + esc(vname(v)) + '</b>' + (chips.length ? '<div class="cfg__chips"><i>' + chips.join("</i><i>") + '</i></div>' : '') +
          '<span class="cfg__dif' + (d <= 0 ? " is-best" : "") + '">' + (d <= 0 ? esc(t("cfg_best")) : esc(tt("cfg_diff", { d: d.toLocaleString("en") }))) + '</span></div></button>';
      }).join("");
      var base3 = TC.quote(C, tid, Object.assign({}, sel, { tier: Object.keys(C.hotels).sort()[0] }));
      var tiers = Object.keys(C.hotels).sort().map(function (k) {
        var tq = TC.quote(C, tid, Object.assign({}, sel, { tier: k })), d = tq.b2c - base3.b2c;
        return '<button type="button" class="cfg__t' + (k === q.tier ? " is-on" : "") + '" data-tier="' + esc(k) + '"><b>' + esc(k) + '★</b><small>' + (d > 0 ? esc(tt("cfg_diff", { d: d.toLocaleString("en") })) : money(tq.b2c)) + '</small></button>';
      }).join("");
      var lopts = Object.keys(langs).map(function (k) { return '<option value="' + esc(k) + '"' + (k === sel.lang ? " selected" : "") + '>' + esc(langs[k]) + '</option>'; }).join("");
      var price = '<div class="cfg__price"><div><small>' + esc(t("cfg_pp")) + '</small><strong>' + money(q.b2c) + '</strong><small>' + esc(tt("cfg_total", { n: q.pax })) + ': ' + money(q.total) + '</small></div>' +
        (o.mode === "b2b" ? '<div class="cfg__b2b"><div><small>' + esc(t("cfg_b2b")) + '</small><strong>' + money(q.b2b) + '</strong><small>' + money(q.b2bTotal) + '</small></div><div><small>' + esc(t("cfg_comm")) + '</small><strong>' + money(q.comm) + '</strong><small>' + money(q.comm * q.pax) + '</small></div></div>' : '') +
        (o.actions || "") + '</div>';
      el.innerHTML = '<div class="cfg">' +
        '<div class="cfg__blk"><h3>' + esc(t("cfg_pax")) + '<small>' + minPax + '–' + maxPax + '</small></h3><div class="cfg__row"><div class="cfg__step"><button type="button" data-pax="-1" aria-label="−">−</button><b>' + q.pax + '</b><button type="button" data-pax="1" aria-label="+">+</button></div></div>' +
          (q.pax >= maxPax ? '<p class="cfg__note">' + esc(tt("cfg_max", { n: maxPax })) + '</p>' : '') + '</div>' +
        '<div class="cfg__blk"><h3>' + esc(t("cfg_vehicle")) + ((C.tours[tid] || {}).route ? '' : '<small>' + esc(catLabel(q.cat)) + '</small>') + '</h3><div class="cfg__veh">' + veh + '</div></div>' +
        (fixT ? '<div class="cfg__blk"><h3>' + esc(t("cfg_hotel")) + '</h3><div class="cfg__tiers"><button type="button" class="cfg__t is-on" disabled><b>' + esc(fixT) + '★</b></button></div></div>'
              : '<div class="cfg__blk"><h3>' + esc(t("cfg_hotel")) + '</h3><div class="cfg__tiers">' + tiers + '</div><p class="cfg__note">' + esc(t("cfg_hotel_soon")) + '</p></div>') +
        '<div class="cfg__blk"><h3>' + esc(t("cfg_guide")) + '</h3><label>' + esc(t("cfg_guide_lang")) + '<select data-lang>' + lopts + '</select></label></div>' +
        '<div class="cfg__blk"><label class="cfg__tgl"><input type="checkbox" data-single' + (q.single ? " checked" : "") + (q.pax === 1 ? " disabled" : "") + '> ' + esc(t("cfg_single")) + ' <small class="cfg__note" style="margin:0">' + esc(tt("cfg_single_add", { n: q.singleAdd.toLocaleString("en") })) + '</small></label>' +
          (q.pax === 1 ? '<p class="cfg__note">' + esc(t("cfg_single_auto")) + '</p>' : '') + '</div>' +
        price + '</div>';
      if (o.onChange) try { o.onChange(q, Object.assign({}, sel)); } catch (e) {}
      return q;
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pax],[data-veh],[data-tier]"); if (!b || !el.contains(b)) return;
      var TT = cfg().tours[tid] || {}, maxPax = TT.maxPax || 17, minPax = TT.minPax || 1;
      // route tours (07.12.2026): the car follows the group size — any change of travellers picks the fitting car again
      if (b.hasAttribute("data-pax")) { var np = Math.max(minPax, Math.min(maxPax, sel.pax + +b.getAttribute("data-pax"))); if (TT.route || TC.catFor(cfg(), np) !== TC.catFor(cfg(), sel.pax)) sel.vehicle = ""; sel.pax = np; }
      else if (b.hasAttribute("data-veh")) { if (e.target.closest(".cfg__ph") && e.target.tagName === "IMG" && b.classList.contains("is-on")) return; sel.vehicle = b.getAttribute("data-veh"); }
      else sel.tier = b.getAttribute("data-tier");
      render();
    });
    el.addEventListener("change", function (e) {
      if (e.target.matches("[data-lang]")) sel.lang = e.target.value;
      else if (e.target.matches("[data-single]")) sel.single = e.target.checked;
      else return;
      render();
    });
    var api = { render: render, sel: function () { return Object.assign({}, sel); }, set: function (s) { Object.assign(sel, s || {}); return render(); },
      quote: function () { return TC.quote(cfg(), tid, sel); }, vname: vname };
    render();
    return api;
  }

  // Readable lines of a selection, for messages and the booking summary
  function lines(q, sel, t, langs) {
    var tt = function (k, vars) { var s = t(k); Object.keys(vars || {}).forEach(function (v) { s = String(s).split("{" + v + "}").join(vars[v]).split("${" + v + "}").join("$" + vars[v]); }); return s; };
    var v = q.vehicle; var vn = v.name + (v.variant ? " · " + t("cfg_var_" + v.variant) : "");
    return [
      [t("cfg_pax"), String(q.pax)],
      [t("cfg_vehicle"), vn],
      [t("cfg_hotel"), q.tier + "★"],
      [t("cfg_guide_lang"), (langs && langs[sel.lang]) || sel.lang],
      [t("cfg_single"), q.single ? "✓ (" + tt("cfg_single_add", { n: q.singleAdd }) + ")" : "—"],
      [t("cfg_pp"), "$" + q.b2c.toLocaleString("en") + " · " + tt("cfg_total", { n: q.pax }) + ": $" + q.total.toLocaleString("en")]
    ];
  }

  window.MN_CFGUI = { mount: mount, lines: lines };
})();
