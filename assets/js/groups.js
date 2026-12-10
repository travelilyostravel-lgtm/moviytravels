/* Moviy Nomad — guaranteed group departures (public).
 * Reads published, upcoming departures from Supabase (anon key, read-only columns)
 * and renders them on the group-tours page (#gd-list) and the home teaser (#gd-home).
 * Seat requests go through submit_site_request(kind = 'group'). */
(function () {
  var SB = window.MN_SB || {}, G = window.MNG || {}, LANG = window.MN_LANG || document.documentElement.lang || "en";
  var TOURS = window.MN_TOURS || {}, L = window.MN_L || {}, E = window.MN_ENGINE;
  var COLS = "id,tour_id,start_date,capacity,booked,price_pp,single_supp,guides,guide_lang,status,note,group_kind,vehicle,extra_night,transfer_pp";
  var KORD = { small: 0, medium: 1, large: 2 };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hdr(x) { var h = { apikey: SB.anonKey, Authorization: "Bearer " + SB.anonKey }; for (var k in x || {}) h[k] = x[k]; return h; }
  function tf(s, o) { return String(s || "").replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ""; }); }
  function money(n) { return Math.round(n).toLocaleString("en"); }
  function d0(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var UZM = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
  function fmt(d, o) {
    if (LANG === "uz") { var mn = UZM[d.getMonth()], sh = o.month === "short" ? mn.slice(0, 3) : mn;
      return (o.day ? d.getDate() + "-" : "") + sh + (o.year ? " " + d.getFullYear() : ""); }
    try { return d.toLocaleDateString(LANG === "zh" ? "zh-CN" : LANG, o); } catch (e) { return d.toDateString(); } }
  function title(id) { return ((L.tours || {})[id] || [id])[0]; }
  function days(id) { return ((TOURS[id] || {}).days || []).length || 1; }
  function cities(id) {
    var seen = [], out = [];
    ((TOURS[id] || {}).days || []).forEach(function (d) { if (d.sleep && seen.indexOf(d.sleep) < 0) { seen.push(d.sleep); out.push(((L.cities || {})[d.sleep] || [d.sleep])[0]); } });
    return out.join(" · ");
  }
  function cover(id) { var c = (TOURS[id] || {}).cover; return c && E && E.img ? E.img(c) : ""; }
  function seatsLeft(x) { return Math.max(0, (x.capacity || 0) - (x.booked || 0)); }
  function isFull(x) { return x.status === "full" || seatsLeft(x) <= 0; }
  function range(x) {
    var a = d0(x.start_date), b = new Date(a); b.setDate(a.getDate() + days(x.tour_id) - 1);
    var y = a.getFullYear() !== b.getFullYear();
    return fmt(a, y ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" }) + " – " + fmt(b, { day: "numeric", month: "short", year: "numeric" });
  }
  function badge(x) {
    if (isFull(x)) return '<span class="gd-st gd-st--full">' + esc(G.gr_full) + '</span>';
    var left = seatsLeft(x);
    if (left <= 8) return '<span class="gd-st gd-st--few">' + esc(G.gr_st_few) + '</span>';
    if (x.status === "guaranteed") return '<span class="gd-st gd-st--ok">✓ ' + esc(G.gr_st_guaranteed) + '</span>';
    return '<span class="gd-st">' + esc(G.gr_st_open) + '</span>';
  }

  var rows = [];
  // two streams: English-speaking and Russian-speaking guide
  function glOf(x) { return /rus|рус/i.test(x.guide_lang || "") ? "Russian" : "English"; }
  function glName(v) { return v === "Russian" ? (G.gl_ru || "Russian") : (G.gl_en || "English"); }
  var GL = (function () { var m = /[?&]gl=(English|Russian)/i.exec(location.search); if (m) return m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
    try { var v = localStorage.getItem("mn_gl"); if (v === "English" || v === "Russian") return v; } catch (e) {} return LANG === "ru" ? "Russian" : "English"; })();
  function rowsL() { return rows.filter(function (x) { return glOf(x) === GL; }); }
  function glPaint() { $$(".gl__b").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-gl") === GL); b.setAttribute("aria-selected", b.getAttribute("data-gl") === GL ? "true" : "false"); });
    var a = $("#gd-home-all"); if (a) a.href = "group-tours.html?gl=" + GL; }
  async function load() {
    if (!SB.url) return [];
    var today = new Date(); var iso = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    var r = await fetch(SB.url + "/rest/v1/group_departures?select=" + COLS + "&published=eq.true&status=neq.cancelled&start_date=gte." + iso + "&order=start_date.asc&limit=300", { headers: hdr() });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return (await r.json()).filter(function (x) { return TOURS[x.tour_id]; });
  }

  function priceTxt(x) { return x.price_pp ? '$' + money(x.price_pp) : G.gr_on_request; }
  function kindRow(x) {
    var left = seatsLeft(x), full = isFull(x), pct = x.capacity ? Math.min(100, Math.round(100 * (x.booked || 0) / x.capacity)) : 0;
    var col = window.MN_GDS ? window.MN_GDS.color(x) : "";
    return '<div class="gk gk--' + col + '"><div class="gk__info"><b>' + esc(G["gr_k_" + (x.group_kind || "large")] || "") + '</b><small>' + esc(G["gr_veh_" + (x.vehicle || "bus")] || "") + '</small>' +
      '<div class="gd__bar"><i style="width:' + pct + '%"></i></div><small>' + esc(full ? G.gr_full : tf(G.gr_seats_left, { n: left })) + '</small></div>' +
      '<div class="gk__price"><b class="gd-price">' + esc(priceTxt(x)) + '</b><small>' + esc(G.gr_pp) + '</small></div>' +
      '<button class="btn btn--gold btn--sm" data-gd="' + x.id + '"' + (full ? " disabled" : "") + '>' + esc(G.gr_request) + '</button></div>';
  }
  function kparts(k) { var t = String(G["gr_k_" + (k || "large")] || ""), p = t.split("·"); return [p[0].trim(), (p[1] || "").trim()]; }
  // compact tariff line on the card: name + size | seats | price  (whole card opens the detail sheet)
  function tierRow(x) {
    var kp = kparts(x.group_kind), full = isFull(x), left = seatsLeft(x);
    return '<li class="gt gt--' + (x.group_kind || "large") + (full ? ' is-full' : '') + '"><span class="gt__n">' + esc(kp[0]) + (kp[1] ? ' <em>' + esc(kp[1]) + '</em>' : '') + '</span>' +
      '<span class="gt__s">' + esc(full ? G.gr_full : tf(G.gl_left || G.gr_seats_left, { n: left })) + '</span>' +
      '<b class="gt__p">' + esc(priceTxt(x)) + '</b></li>';
  }
  function cov(x, i) { return typeof i === "number" && HCOV ? (LANG === "en" ? "" : "../") + HCOV[i % HCOV.length] : cover(x.tour_id); }
  function card(grp, i) {
    var x = grp[0], any = grp.filter(function (g) { return !isFull(g); })[0] || x;
    return '<article class="gd gd--c" data-id="' + x.id + '" data-key="' + x.tour_id + '|' + x.start_date + '" data-i="' + i + '" id="d-' + x.start_date + '" tabindex="0" role="button" aria-label="' + esc(range(x) + ' — ' + (G.gl_det || "")) + '">' +
      '<div class="gd__img" style="background-image:url(' + cov(x, i) + ')"><span class="gd__date">' + esc(range(x)) + '</span><span class="gd__days2">' + esc(tf(G.gr_days, { n: days(x.tour_id) })) + '</span></div>' +
      '<div class="gd__body"><div class="gd__top">' + badge(any) + '<span class="gd__lang">🗣 ' + esc(glName(glOf(x))) + '</span></div>' +
      '<h3>' + esc(title(x.tour_id)) + '</h3><p class="gd__route">' + esc(cities(x.tour_id)) + '</p>' +
      '<ul class="gt-list">' + grp.map(tierRow).join("") + '</ul>' +
      '<span class="gd__go">' + esc(G.gl_det || G.gr_request) + ' →</span></div></article>';
  }
  // detail sheet: everything about one date + the 3 tariffs with request buttons
  var det = null;
  function openDet(key, i) {
    var grp = groups(rowsL()).filter(function (g) { return g[0].tour_id + "|" + g[0].start_date === key; })[0]; if (!grp) return;
    var x = grp[0], any = grp.filter(function (g) { return !isFull(g); })[0] || x;
    if (!det) { det = document.createElement("div"); det.className = "modal gdd-modal"; det.id = "gd-det"; det.setAttribute("role", "dialog"); det.setAttribute("aria-modal", "true");
      document.body.appendChild(det);
      det.addEventListener("click", function (e) { if (e.target === det || e.target.closest(".modal__close")) det.classList.remove("is-open"); }); }
    det.innerHTML = '<div class="modal__box gdd"><button class="modal__close" aria-label="×">×</button>' +
      '<div class="gdd__hero" style="background-image:url(' + cov(x, +i) + ')"><span class="gd__date">' + esc(range(x)) + '</span></div>' +
      '<div class="gdd__body"><div class="gd__top">' + badge(any) + '<span class="gd__days">' + esc(tf(G.gr_days, { n: days(x.tour_id) })) + '</span></div>' +
      '<h3>' + esc(title(x.tour_id)) + '</h3><p class="gd__route">' + esc(cities(x.tour_id)) + '</p>' +
      '<p class="gd__meta">' + (x.tour_id === "classic" && G.gr_start_khiva ? '📍 ' + esc(G.gr_start_khiva) + ' · ' : '') + '🗣 ' + esc(glName(glOf(x))) + '</p>' +
      (x.note ? '<p class="gdd__note">ℹ️ ' + esc(x.note) + '</p>' : '') +
      '<p class="gdd__h">' + esc(G.gl_tar || G.gr_size || "") + '</p>' +
      '<div class="gk-list">' + grp.map(kindRow).join("") + '</div>' +
      '<div class="gd__foot"><small class="gd__solo">' + esc(G.gr_join_note || "") + (x.single_supp ? ' · ' + esc(tf(G.gr_single, { n: money(x.single_supp) })) : '') + '</small><a class="btn btn--outline btn--sm" href="tours/' + x.tour_id + '.html">' + esc(G.gr_program) + '</a></div></div></div>';
    det.classList.add("is-open");
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-gd]")) { if (det) det.classList.remove("is-open"); return; }
    var c = e.target.closest(".gd--c"); if (c) openDet(c.getAttribute("data-key"), c.getAttribute("data-i"));
  });
  document.addEventListener("keydown", function (e) {
    var c = e.target.closest && e.target.closest(".gd--c"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDet(c.getAttribute("data-key"), c.getAttribute("data-i")); }
    if (e.key === "Escape" && det) det.classList.remove("is-open");
  });
  function groups(list) {
    var map = {}, out = [];
    list.forEach(function (x) { var k = x.tour_id + "|" + x.start_date; if (!map[k]) { map[k] = []; out.push(map[k]); } map[k].push(x); });
    out.forEach(function (g) { g.sort(function (a, b) { return (KORD[a.group_kind] || 0) - (KORD[b.group_kind] || 0); }); });
    return out;
  }

  // ---------------------------------------------------------------- page
  var list = $("#gd-list"), monthSel = $("#gd-month"), kindSel = null;
  if (monthSel && G.gr_size) {
    kindSel = document.createElement("select"); kindSel.id = "gd-kind"; kindSel.className = monthSel.className; kindSel.setAttribute("aria-label", G.gr_size);
    kindSel.innerHTML = '<option value="">' + esc(G.gr_all_sizes) + '</option>' + ["small", "medium", "large"].map(function (k) { return '<option value="' + k + '">' + esc(G["gr_k_" + k]) + '</option>'; }).join("");
    monthSel.parentNode.insertBefore(kindSel, monthSel.nextSibling); kindSel.onchange = function () { drawList(); };
  }
  function drawSched() {
    var h = $("#gd-sched"); if (!h || !window.MN_GDS) return;
    window.MN_GDS.render(h, rowsL(), { lang: LANG, title: title, range: range, onPick: function (x) { openReq(x.id); },
      labels: { date: G.gr_sched_date, small: G.gr_k_small, medium: G.gr_k_medium, large: G.gr_k_large, left: G.gr_seats_left, full: G.gr_full, green: G.gr_c_green, yellow: G.gr_c_yellow, red: G.gr_c_red, none: G.gr_empty } });
  }
  function drawList() {
    var m = monthSel ? monthSel.value : "";
    var kf = kindSel ? kindSel.value : "";
    var show = rowsL().filter(function (x) { return (!m || x.start_date.slice(0, 7) === m) && (!kf || x.group_kind === kf); });
    list.innerHTML = show.length ? groups(show).map(card).join("") : '<div class="gd-empty"><p>' + esc(G.gr_empty) + '</p><button class="btn btn--gold" data-gd="">' + esc(G.gr_empty_btn) + '</button></div>';
  }
  function fillMonths() {
    if (!monthSel) return;
    var ms = [];
    rowsL().forEach(function (x) { var k = x.start_date.slice(0, 7); if (ms.indexOf(k) < 0) ms.push(k); });
    monthSel.innerHTML = '<option value="">' + esc(G.gr_all_months) + '</option>' + ms.map(function (k) {
      return '<option value="' + k + '">' + esc(fmt(d0(k + "-01"), { month: "long", year: "numeric" })) + '</option>'; }).join("");
    monthSel.hidden = ms.length < 2;
  }
  function fillDepSelect() {
    var s = $("#gd-form select[name=dep]"); if (!s) return;
    s.innerHTML = rowsL().filter(function (x) { return !isFull(x); }).map(function (x) {
      return '<option value="' + x.id + '">' + esc(range(x) + " · " + (G["gr_k_" + x.group_kind] || title(x.tour_id)) + " · " + priceTxt(x)) + '</option>'; }).join("") + '<option value="">' + esc(G.gr_empty_btn) + '</option>';
  }

  // 10.12.2026 (founder): ad visitors read ~30 s and leave before the table/button — put the two actions in the first screen
  (function heroCta() {
    var h = document.querySelector(".phero .container"); if (!h || !$("#gd-form") || h.querySelector(".phero-cta")) return;
    var T = {
      en: ["Get the program & price on WhatsApp", "Request a seat", "Hi! I'd like the program and price of the 8-day Classic Uzbekistan group tour.", "A real person replies — no bots, no obligation"],
      de: ["Programm & Preis per WhatsApp", "Platz anfragen", "Hallo! Ich möchte das Programm und den Preis der 8-tägigen Gruppenreise Classic Uzbekistan.", "Ein echter Mensch antwortet — unverbindlich"],
      ru: ["Программа и цена в WhatsApp", "Забронировать место", "Здравствуйте! Пришлите, пожалуйста, программу и цену 8-дневного группового тура по Узбекистану.", "Отвечает живой менеджер — без обязательств"]
    };
    var t = T[LANG] || T.en, ru = LANG === "ru" || GL === "Russian";
    var wa = "https://wa.me/" + (ru ? "998776394214" : "998940733370") + "?text=" + encodeURIComponent(t[2]);
    var d = document.createElement("div"); d.className = "phero-cta";
    d.innerHTML = '<a class="btn btn--gold phero-cta__wa" href="' + wa + '" target="_blank" rel="noopener">💬 ' + esc(t[0]) + '</a>' +
      '<button type="button" class="btn phero-cta__seat" data-gd="">' + esc(t[1]) + '</button><small>' + esc(t[3]) + '</small>';
    h.appendChild(d);
    var st = document.createElement("style");
    st.textContent = ".phero-cta{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:22px}.phero-cta .btn{font-size:16px;padding:14px 22px}" +
      ".phero-cta__seat{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.55)}.phero-cta__seat:hover{background:rgba(255,255,255,.1)}" +
      ".phero-cta small{flex-basis:100%;color:#c5d4e6;font-size:13px}@media(max-width:560px){.phero-cta .btn{width:100%;justify-content:center}}";
    document.head.appendChild(st);
  })();

  // seat request modal
  var modal = $("#gd-modal"), form = $("#gd-form");
  // 10.12.2026 (founder): fewer required fields — citizenship is optional (the manager asks later)
  if (form && form.elements.citizenship) { var cz = form.elements.citizenship; cz.required = false; var cs = cz.closest(".mf-f") && cz.closest(".mf-f").querySelector("span"); if (cs) cs.textContent = cs.textContent.replace(/\s*\*\s*$/, ""); }
  function openReq(id) {
    if (!modal) { location.href = "group-tours.html" + (id ? "#" + id : ""); return; }
    fillDepSelect(); if (form) { form.elements.dep.value = id || (form.elements.dep.options[0] || {}).value || ""; form.querySelector(".mf-msg").textContent = ""; }
    $("#gd-ok").hidden = true; form.hidden = false; modal.classList.add("is-open"); extras(); if (window.MN_STEP) window.MN_STEP("b2c", "form");
  }
  function curDep() { return form ? rows.filter(function (x) { return x.id === form.elements.dep.value; })[0] : null; }
  function extras() {
    if (!form) return;
    var box = $("#gd-x", form);
    if (!box) {
      box = document.createElement("div"); box.id = "gd-x"; box.className = "mf-f full gd-x";
      var anchor = form.elements.message ? (form.elements.message.closest(".mf-f") || form.elements.message) : form.querySelector("button[type=submit]");
      anchor.parentNode.insertBefore(box, anchor);
      form.addEventListener("change", function (e) { if (e.target.name === "dep") extras(); else calc(); });
      form.addEventListener("input", function (e) { if (e.target.name === "pax") calc(); });
    }
    var d = curDep();
    if (!d) { box.hidden = true; return; }
    box.hidden = false;
    var night = d.extra_night || 0, tr = d.transfer_pp || 0;
    box.innerHTML = '<label>' + esc(G.gr_extras) + '</label>' +
      (night ? '<label class="mf-check"><input type="checkbox" name="x_night"> <span>' + esc(tf(G.gr_x_night, { n: money(night) })) + '</span></label>' : '') +
      (tr ? '<label class="mf-check"><input type="checkbox" name="x_arr"> <span>' + esc(tf(G.gr_x_arr, { n: money(tr) })) + '</span></label>' +
            '<label class="mf-check"><input type="checkbox" name="x_dep"> <span>' + esc(tf(G.gr_x_dep, { n: money(tr) })) + '</span></label>' : '') +
      '<p class="gd-x__total" id="gd-total"></p>';
    calc();
  }
  function total() {
    var d = curDep(); if (!d || !d.price_pp) return 0;
    var n = Math.max(1, parseInt((form.elements.pax || {}).value, 10) || 1), room = (form.elements.room || {}).value;
    var t = n * d.price_pp + (room === "single" ? n * (d.single_supp || 0) : 0);
    if (form.elements.x_night && form.elements.x_night.checked) t += n * (d.extra_night || 0) * (room === "single" ? 1.5 : 1);
    if (form.elements.x_arr && form.elements.x_arr.checked) t += n * (d.transfer_pp || 0);
    if (form.elements.x_dep && form.elements.x_dep.checked) t += n * (d.transfer_pp || 0);
    return Math.round(t);
  }
  function calc() { var el = $("#gd-total"); if (el) { var t = total(); el.textContent = t ? tf(G.gr_total, { n: money(t) }) : ""; } }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-gd]"); if (b && !b.disabled) { e.preventDefault(); openReq(b.getAttribute("data-gd")); }
    if (modal && (e.target === modal || e.target.closest("#gd-modal .modal__close"))) modal.classList.remove("is-open");
  });
  if (form) form.onsubmit = async function (ev) {
    ev.preventDefault();
    var bad = $$("[required]", form).filter(function (el) { return el.type === "checkbox" ? !el.checked : !String(el.value || "").trim(); });
    $$(".is-bad", form).forEach(function (el) { el.classList.remove("is-bad"); });
    var m = form.querySelector(".mf-msg");
    if (bad.length) { bad.forEach(function (el) { (el.closest(".mf-f") || el.closest(".mf-check") || el).classList.add("is-bad"); }); m.className = "mf-msg mf-msg--err"; m.textContent = G.f_required; return; }
    if (window.MN_CHECK_CIT && !window.MN_CHECK_CIT(form)) return;
    var v = function (n) { return String((form.elements[n] || {}).value || "").trim(); };
    var dep = rows.filter(function (x) { return x.id === v("dep"); })[0];
    var btn = form.querySelector("button[type=submit]"); btn.disabled = true; m.className = "mf-msg"; m.textContent = G.f_sending;
    try {
      var r = await fetch(SB.url + "/rest/v1/rpc/submit_site_request", { method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify({ p: {
        kind: "group", tour_id: dep ? dep.tour_id : "", tour_title: dep ? title(dep.tour_id) + " — " + range(dep) + " — " + (G["gr_k_" + dep.group_kind] || "") : "Group tours: notify me",
        start_date: dep ? dep.start_date : "", pax: v("pax"), contact_name: v("contact_name"), phone: v("phone"), email: v("email"),
        citizenship: v("citizenship"), messenger: v("messenger"), message: v("message"),
        details: { departure_id: dep ? dep.id : null, group_kind: dep ? dep.group_kind : null, room: v("room"), guide_lang: dep ? dep.guide_lang : GL, notify: !dep,
          extra_night: !!(form.elements.x_night && form.elements.x_night.checked), arrival_transfer: !!(form.elements.x_arr && form.elements.x_arr.checked),
          departure_transfer: !!(form.elements.x_dep && form.elements.x_dep.checked), est_total: total() || null },
        pay_method: "contact", consent: form.elements.consent.checked, lang: LANG } }) });
      var body = await r.json().catch(function () { return null; });
      if (!r.ok) throw new Error((body && body.message) || r.status);
      form.hidden = true; var ok = $("#gd-ok"); ok.hidden = false;
      ok.innerHTML = '<div class="okbox"><div class="okbox__ic">✓</div><h3>' + esc(G.f_ok_title) + '</h3><p>' + esc(G.gr_ok).replace("{ref}", "<b>" + esc(body) + "</b>") + '</p></div>';
      form.reset();
    } catch (e) { m.className = "mf-msg mf-msg--err"; m.textContent = G.f_err; }
    btn.disabled = false; if (m.textContent === G.f_sending) m.textContent = "";
  };

  // ---------------------------------------------------------------- home teaser (compact: we interest here, we sell on the group page)
  var home = $("#gd-home");
  var HCOV = ["assets/img/p/ichan-kala.webp", "assets/img/p/lyabi-hauz.webp", "assets/img/p/registan.webp"];
  function homeCard(grp, i) {
    var x = grp[0], open = grp.filter(function (g) { return !isFull(g); });
    var min = open.reduce(function (m, g) { return g.price_pp && (!m || g.price_pp < m) ? g.price_pp : m; }, 0);
    var left = open.reduce(function (n, g) { return n + seatsLeft(g); }, 0);
    var pre = document.documentElement.getAttribute("data-pre") || (LANG === "en" ? "" : "../");
    var href = "group-tours.html?gl=" + GL + "#d-" + x.start_date;
    return '<a class="gdh__c" href="' + href + '"><span class="gdh__img" style="background-image:url(' + pre + HCOV[i % HCOV.length] + ')"><span class="gdh__date">' + esc(range(x)) + '</span>' + badge(open[0] || x) + '</span>' +
      '<span class="gdh__b"><b class="gdh__t">' + esc(title(x.tour_id)) + '</b><span class="gdh__r">' + esc(cities(x.tour_id)) + '</span>' +
      '<span class="gdh__meta">🗣 ' + esc(glName(GL)) + ' · ' + esc(tf(G.gr_days, { n: days(x.tour_id) })) + ' · ' + esc(tf(G.gl_left || "{n}", { n: left })) + '</span>' +
      '<span class="gdh__f"><span class="gdh__p">' + (min ? '<small>' + esc(G.gl_from || "") + '</small> $' + money(min) + ' <small>' + esc(G.gl_pp || "") + '</small>' : esc(G.gr_on_request || "")) + '</span><span class="gdh__go">' + esc(G.gl_more || "") + ' →</span></span></span></a>';
  }
  function drawHome() {
    glPaint();
    var next = groups(rowsL().filter(function (x) { return !isFull(x); })).slice(0, 3);
    if (!next.length) { home.innerHTML = '<div class="gd-empty"><p>' + esc(G.gr_empty) + '</p><a class="btn btn--gold" href="group-tours.html?gl=' + GL + '">' + esc(G.gr_empty_btn) + '</a></div>'; return; }
    home.innerHTML = next.map(homeCard).join("");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".gl__b"); if (!b) return;
    GL = b.getAttribute("data-gl"); try { localStorage.setItem("mn_gl", GL); } catch (er) {}
    glPaint();
    if (home) drawHome();
    if (list) { drawSched(); fillMonths(); drawList(); try { history.replaceState(null, "", "?gl=" + GL); } catch (er) {} }
  });

  if (!list && !home) return;
  if (list) list.innerHTML = '<p class="gd-loading">' + esc(G.gr_loading) + '</p>';
  load().then(function (r) { rows = r; }).catch(function () { rows = []; }).then(function () {
    if (list) { glPaint(); drawSched(); fillMonths(); drawList();
      if (location.hash.length > 1) { var id = location.hash.slice(1), el = document.getElementById(id);
        if (el) { setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.add("gd--hl"); openDet(el.getAttribute("data-key"), el.getAttribute("data-i")); }, 350); }
        else if (modal && rows.some(function (x) { return x.id === id; })) openReq(id); } }
    if (home) drawHome();
  });
  if (monthSel) monthSel.onchange = drawList;
})();
