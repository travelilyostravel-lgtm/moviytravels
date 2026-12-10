/* Moviy Nomad — admin: left side menu, ⭐ favourites, «Bugun» home page, menu by role, Ctrl+K search (2026-11-30).
   Simple words:
   * The old top tab row stays in the page but hidden: every section and every red badge keeps working as before.
     This menu only copies the badges and presses the old buttons, so no section code was changed.
   * A manager sees only the sections the founder allowed (desk: sales / ops / content, or an exact list).
     The data is still guarded by the database rules (a manager sees only own clients).
   * Favourites are stored per person in the database (admin_prefs), so they are the same on every device. */
(function () {
  var P = window.MNP; if (!P || !P.sb) return;
  var sb = P.sb, $ = P.$, $$ = P.$$, esc = P.esc, A = window.MNA = window.MNA || {};

  var MENU = [
    { g: "Sotuv", items: [["requests", "🧳", "B2C so'rovlar"], ["bookings", "🏢", "B2B agent bronlari"], ["agencies", "🤝", "Agentliklar"], ["customers", "👥", "Mijozlar bazasi"]] },
    { g: "Turlar", items: [["groups", "📅", "Guruh sanalari"], ["tourcfg", "🚐", "Konfigurator va mashinalar"], ["prices", "💲", "Narxlar"], ["posts", "📝", "Hikoyalar"]] },
    { g: "Hamkorlar", items: [["partners", "🧭", "Hamkorlar"]] },
    { g: "Sayt va xizmatlar", items: [["events", "🎟", "Tadbirlar"], ["food", "🍽", "Restoranlar"], ["esim", "📶", "eSIM"]] },
    { g: "Tahlil", items: [["stats", "📈", "Statistika"]] },
    { g: "Jamoa", items: [["team", "👔", "Menejerlar va qurilmalar"]] }
  ];
  var DESK = { sales: ["requests", "bookings", "agencies", "customers", "groups", "tourcfg", "partners"], ops: ["bookings", "groups", "partners"], content: ["posts", "events", "food"] };
  var DESK_N = { sales: "Sotuv", ops: "Operatsiya", content: "Kontent" };
  var FAV0 = ["requests", "groups", "tourcfg", "partners"];
  var HASH = { today: "bugun", cabinet: "kabinet", bookings: "b2b", requests: "b2c", agencies: "agentliklar", customers: "mijozlar", groups: "groups", tourcfg: "konfigurator", prices: "narxlar", posts: "hikoyalar", partners: "hamkorlar", events: "tadbirlar", food: "restoranlar", esim: "esim", stats: "statistika", team: "jamoa" };
  var PARENT = { booking: "bookings", agency: "agencies", request: "requests", group: "groups" };
  var ITEM = {}; MENU.forEach(function (g) { g.items.forEach(function (it) { ITEM[it[0]] = it; }); });

  var me = null, allowed = [], favs = [], current = "", favStore = "db";
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function tabBtn(v) { return $('#tabs button[data-view="' + v + '"]'); }
  function can(v) { return v === "today" || v === "cabinet" || allowed.indexOf(v) > -1; }
  function label(v) { return ITEM[v] ? ITEM[v][2] : ((tabBtn(v) || {}).textContent || v).replace(/🔴\s*\d+/, "").trim(); }
  function icon(v) { return ITEM[v] ? ITEM[v][1] : "•"; }

  // ---------------------------------------------------------------- start (called by admin.js after login)
  A.navInit = async function (p) {
    me = p;
    var present = $$("#tabs button").map(function (b) { return b.dataset.view; });
    if (p.role === "manager") {
      var desk = (p.sections && p.sections.length) ? p.sections : (DESK[p.desk] || DESK.sales);
      allowed = present.filter(function (v) { return desk.indexOf(v) > -1; });
      $$("#tabs button").forEach(function (b) { if (allowed.indexOf(b.dataset.view) < 0) b.remove(); });
      lockTourcfg();
    } else allowed = present;
    document.body.classList.add("an-on");
    $("#tabs").classList.add("hidden");
    ["#an-side", "#an-search", "#an-burger"].forEach(function (q) { var el = $(q); if (el) el.classList.remove("hidden"); });
    await loadFavs();
    drawSide();
    watchTabs(); watchSections(); bindSearch();
    window.addEventListener("hashchange", fromHash);
    fromHash(true);
  };

  function viewFromHash() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, "")).toLowerCase();
    for (var k in HASH) if (HASH[k] === h || k === h) return k;
    return "";
  }
  function fromHash(first) {
    var v = viewFromHash();
    if (!v) { if (first === true) go("today"); return; }
    if (!can(v)) { go("today"); note("Bu bo'lim sizga ochiq emas."); return; }
    if (v !== current) go(v);
  }
  function go(v) {
    closeDrawer();
    if (!can(v)) v = "today";
    if (v === "today") return A.today();
    if (v === "cabinet") return A.cabinet();
    var b = tabBtn(v); if (b) b.click(); else A.today();
  }
  A.go = go;
  function note(t) {
    var n = document.createElement("div"); n.className = "msg msg--info an-note"; n.textContent = t;
    var m = $("main.p-main"); if (m) { m.prepend(n); setTimeout(function () { n.remove(); }, 5000); }
  }

  // which section is open now → highlight it in the menu and keep it in the address (#b2b, #groups …)
  function watchSections() {
    var secs = $$("main.p-main > section[id^='v-']");
    var mo = new MutationObserver(function () { clearTimeout(watchSections._t); watchSections._t = setTimeout(onShow, 30); });
    secs.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ["class"] }); });
  }
  function onShow() {
    var vis = $$("main.p-main > section[id^='v-']").filter(function (s) { return !s.classList.contains("hidden"); })[0];
    if (!vis) return;
    var v = vis.id.slice(2); v = PARENT[v] || v;
    if (v === "login" || v === "2fa") return;
    current = v;
    $$("#an-side [data-go]").forEach(function (b) { var on = b.dataset.go === v; b.classList.toggle("is-on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (HASH[v] && viewFromHash() !== v) history.replaceState(null, "", "#" + HASH[v]);
  }

  // ---------------------------------------------------------------- side menu
  function row(v, isFav) {
    var f = favs.indexOf(v) > -1, n = badge(v);
    return '<div class="an-row' + (isFav ? " an-fav" : "") + '"' + (isFav ? ' draggable="true" data-fav="' + v + '"' : "") + '>' +
      '<button type="button" class="an-item" data-go="' + v + '" title="' + esc(label(v)) + '"><i aria-hidden="true">' + icon(v) + '</i><span>' + esc(label(v)) + '</span><b class="an-badge" data-badge="' + v + '"' + (n ? "" : " hidden") + '>' + n + '</b></button>' +
      '<button type="button" class="an-star" data-star="' + v + '" aria-pressed="' + f + '" aria-label="' + (f ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo'shish") + '" title="' + (f ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo'shish") + '">' + (f ? "⭐" : "☆") + '</button></div>';
  }
  function drawSide() {
    var side = $("#an-side"); if (!side) return;
    var open = ls("mn_an_all") !== "0";
    var groups = MENU.map(function (g) { return { g: g.g, items: g.items.map(function (i) { return i[0]; }).filter(can) }; });
    var known = Object.keys(ITEM), extra = allowed.filter(function (v) { return known.indexOf(v) < 0; });   // nothing gets lost
    if (extra.length) groups.push({ g: "Boshqa", items: extra });
    var fv = favs.filter(can);
    side.innerHTML = '<nav class="an-nav">' +
      '<div class="an-row"><button type="button" class="an-item an-home" data-go="today" title="Bosh sahifa — Bugun"><i aria-hidden="true">🏠</i><span>Bosh sahifa</span></button></div>' +
      '<div class="an-row"><button type="button" class="an-item" data-go="cabinet" title="' + (me.role === "admin" ? "Menejerlar kabineti" : "Mening kabinetim") + '"><i aria-hidden="true">👤</i><span>' + (me.role === "admin" ? "Menejerlar kabineti" : "Mening kabinetim") + '</span></button></div>' +
      '<div class="an-h"><i aria-hidden="true">⭐</i><span>Sevimlilar</span></div>' +
      '<div class="an-favs" id="an-favs">' + (fv.length ? fv.map(function (v) { return row(v, true); }).join("") : '<p class="an-empty">☆ belgisini bosib bo\'limni shu yerga qo\'shing</p>') + '</div>' +
      '<button type="button" class="an-h an-all" id="an-all" aria-expanded="' + open + '" aria-controls="an-groups"><i aria-hidden="true">📂</i><span>Barcha bo\'limlar</span><b class="an-badge" id="an-allbadge" hidden></b><em aria-hidden="true">' + (open ? "▾" : "▸") + '</em></button>' +
      '<div class="an-groups" id="an-groups"' + (open ? "" : " hidden") + '>' + groups.filter(function (g) { return g.items.length; }).map(function (g) {
        return '<div class="an-g"><div class="an-gh">' + esc(g.g) + '</div>' + g.items.map(function (v) { return row(v, false); }).join("") + '</div>';
      }).join("") + '</div>' +
      '<button type="button" class="an-collapse" id="an-collapse" aria-label="Menyuni yig\'ish yoki ochish"><i aria-hidden="true">⇤</i><span>Yig\'ish</span></button></nav>';
    $$("[data-go]", side).forEach(function (b) { b.onclick = function () { go(b.dataset.go); }; });
    $$("[data-star]", side).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); toggleFav(b.dataset.star); }; });
    $("#an-all").onclick = function () { ls("mn_an_all", open ? "0" : "1"); drawSide(); };
    $("#an-collapse").onclick = function () { var c = !document.body.classList.contains("an-mini"); ls("mn_an_mini", c ? "1" : "0"); applyMini(); };
    dragFavs();
    applyMini(); updateBadges(); onShow();
  }
  function applyMini() {
    var c = ls("mn_an_mini") === "1";
    document.body.classList.toggle("an-mini", c);
    var b = $("#an-collapse"); if (b) { $("i", b).textContent = c ? "⇥" : "⇤"; $("span", b).textContent = c ? "Ochish" : "Yig'ish"; }
  }
  // mobile: ☰ opens the menu as a slide-out panel
  function closeDrawer() { document.body.classList.remove("an-open"); var b = $("#an-burger"); if (b) b.setAttribute("aria-expanded", "false"); }
  (function () {
    var b = $("#an-burger"), sh = $("#an-shade");
    if (b) b.onclick = function () { var o = !document.body.classList.contains("an-open"); document.body.classList.toggle("an-open", o); b.setAttribute("aria-expanded", String(o)); if (o) { var f = $("#an-side .an-item"); if (f) f.focus(); } };
    if (sh) sh.onclick = closeDrawer;
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("an-open")) closeDrawer(); });
  })();

  // ---------------------------------------------------------------- red badges: copied from the hidden old buttons
  function badge(v) {
    var b = tabBtn(v); if (!b) return 0;
    var d = b.querySelector(".tab-dot");
    if (d) return d.style.display === "none" ? 0 : (parseInt(d.textContent, 10) || 0);
    var m = b.textContent.match(/🔴\s*(\d+)/); return m ? parseInt(m[1], 10) : 0;
  }
  function updateBadges() {
    var tot = 0;
    $$("[data-badge]").forEach(function (el) { var n = badge(el.dataset.badge); el.textContent = n; el.hidden = !n; el.setAttribute("aria-label", n + " ta yangi"); });
    allowed.forEach(function (v) { tot += badge(v); });
    var ab = $("#an-allbadge"); if (ab) { var closed = ls("mn_an_all") === "0"; ab.textContent = tot; ab.hidden = !(closed && tot); }
  }
  function watchTabs() {
    var t = $("#tabs"); if (!t) return;
    new MutationObserver(function () { clearTimeout(watchTabs._t); watchTabs._t = setTimeout(updateBadges, 50); })
      .observe(t, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style", "class"] });
  }

  // ---------------------------------------------------------------- ⭐ favourites (per person, in the database)
  async function loadFavs() {
    var def = me.role === "admin" ? FAV0 : allowed.slice(0, 4);
    var r = await sb.from("admin_prefs").select("favs").eq("user_id", me.id).maybeSingle();
    if (r.error) { favStore = "local"; var l = ls("mn_an_favs_" + me.id); favs = l ? JSON.parse(l) : def.slice(); return; }
    favStore = "db"; favs = r.data ? (r.data.favs || []) : def.slice();
  }
  async function saveFavs() {
    ls("mn_an_favs_" + me.id, JSON.stringify(favs));
    if (favStore !== "db") return;
    var r = await sb.from("admin_prefs").upsert({ user_id: me.id, favs: favs, updated_at: new Date().toISOString() });
    if (r.error) note("Sevimlilar faqat shu qurilmada saqlandi: " + r.error.message);
  }
  function toggleFav(v) {
    var i = favs.indexOf(v); if (i > -1) favs.splice(i, 1); else favs.push(v);
    drawSide(); saveFavs();
  }
  function dragFavs() {
    var box = $("#an-favs"); if (!box) return;
    var drag = null;
    $$("[data-fav]", box).forEach(function (r) {
      r.addEventListener("dragstart", function (e) { drag = r; r.classList.add("is-drag"); try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", r.dataset.fav); } catch (x) {} });
      r.addEventListener("dragend", function () { r.classList.remove("is-drag"); if (!drag) return; drag = null; favs = $$("[data-fav]", box).map(function (x) { return x.dataset.fav; }).concat(favs.filter(function (v) { return !can(v); })); saveFavs(); });
      r.addEventListener("dragover", function (e) { if (!drag || drag === r) return; e.preventDefault(); var b = r.getBoundingClientRect(); box.insertBefore(drag, e.clientY < b.top + b.height / 2 ? r : r.nextSibling); });
      // keyboard: Alt + ↑ / ↓ moves a favourite
      $(".an-item", r).addEventListener("keydown", function (e) {
        if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
        e.preventDefault(); var v = r.dataset.fav, i = favs.indexOf(v), j = i + (e.key === "ArrowUp" ? -1 : 1);
        if (i < 0 || j < 0 || j >= favs.length) return;
        favs.splice(i, 1); favs.splice(j, 0, v); drawSide(); saveFavs(); var f = $('#an-favs [data-go="' + v + '"]'); if (f) f.focus();
      });
    });
  }

  // ---------------------------------------------------------------- «Bugun» home page
  var todayTimer = null;
  function dayStr(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function cnt(q) { return q.then(function (r) { return r.error ? null : (r.count || 0); }, function () { return null; }); }
  function rows(q) { return q.then(function (r) { return r.error ? [] : (r.data || []); }, function () { return []; }); }
  function ago(t) { var m = Math.round((Date.now() - new Date(t)) / 60000); return m < 60 ? m + " daq. oldin" : m < 1440 ? Math.round(m / 60) + " soat oldin" : Math.round(m / 1440) + " kun oldin"; }

  A.today = async function (silent) {
    A.show("today");
    var box = $("#v-today"); if (!box) return;
    if (!silent) box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    var now = new Date(), t0 = dayStr(now), h2 = new Date(Date.now() - 2 * 3600e3).toISOString(), d3 = dayStr(new Date(Date.now() + 3 * 864e5)), d14 = dayStr(new Date(Date.now() + 14 * 864e5)), tm = dayStr(new Date(Date.now() + 864e5)), day1 = new Date(Date.now() + 864e5).toISOString();
    var owner = me && me.role === "admin";
    var C = [], add = function (v, ico, name, p, go2) { if (can(v)) C.push({ v: go2 || v, ico: ico, name: name, p: p }); };
    add("requests", "🧳", "Yangi B2C so'rovlar", cnt(sb.from("site_requests").select("id", { count: "exact", head: true }).eq("status", "new")));
    add("bookings", "🏢", "Yangi B2B bronlar", cnt(sb.from("bookings").select("id", { count: "exact", head: true }).eq("status", "request")));
    // same number as the red badge on «Hamkorlar» (applications, reviews, changes, new units, new rates)
    if (can("partners")) C.push({ v: "partners", ico: "🧭", name: "Hamkorlar: tasdiq kutmoqda", p: Promise.all([
      cnt(sb.from("partners").select("id", { count: "exact", head: true }).eq("status", "pending")),
      cnt(sb.from("partner_reviews").select("id", { count: "exact", head: true }).eq("status", "pending")),
      cnt(sb.from("partner_changes").select("id", { count: "exact", head: true }).eq("status", "pending")),
      cnt(sb.from("partner_units").select("id", { count: "exact", head: true }).eq("status", "pending")),
      cnt(sb.from("partners").select("id", { count: "exact", head: true }).not("rates_new", "is", null))]).then(function (a) { return a[0] == null ? null : a.reduce(function (s, x) { return s + (x || 0); }, 0); }) });
    if (owner) {
      C.push({ v: "mail", ico: "📧", name: "Xatlar navbatda / xato", p: Promise.all([cnt(sb.from("notify_outbox").select("id", { count: "exact", head: true }).eq("status", "pending")), cnt(sb.from("notify_outbox").select("id", { count: "exact", head: true }).eq("status", "error"))]).then(function (a) { return a[0] == null ? null : (a[0] || 0) + " / " + (a[1] || 0); }) });
      C.push({ v: "stats", ico: "📈", name: "Bugungi tashrifchilar", p: sb.rpc("site_analytics", { p_period: "day" }).then(function (r) { var s = r.data && r.data.series; return r.error || !s || !s.length ? null : (s[s.length - 1].v || 0); }, function () { return null; }) });
    }
    // to-do list: red = urgent, yellow = soon, green = for information. Database rules show a manager only own rows.
    var T = [];
    if (can("requests")) {
      T.push(rows(sb.from("site_requests").select("id,ref,contact_name,tour_title,created_at").eq("status", "new").lt("created_at", h2).order("created_at").limit(20)).then(function (a) { return a.map(function (x) { return { l: "r", k: "rq", id: x.id, t: "Javobsiz so'rov (2 soatdan ortiq): <b>" + esc(x.ref) + "</b> — " + esc(x.contact_name || "") + (x.tour_title ? " · " + esc(x.tour_title) : ""), at: ago(x.created_at) }; }); }));
      T.push(rows(sb.from("site_requests").select("id,ref,contact_name,created_at").eq("status", "new").gte("created_at", h2).order("created_at", { ascending: false }).limit(20)).then(function (a) { return a.map(function (x) { return { l: "g", k: "rq", id: x.id, t: "Yangi so'rov: <b>" + esc(x.ref) + "</b> — " + esc(x.contact_name || ""), at: ago(x.created_at) }; }); }));
      T.push(rows(sb.from("site_requests").select("id,ref,contact_name,balance_due,status").in("status", ["awaiting_payment", "deposit_paid"]).not("balance_due", "is", null).lte("balance_due", d3).order("balance_due").limit(20)).then(function (a) { return a.map(function (x) { return { l: x.balance_due < t0 ? "r" : "y", k: "rq", id: x.id, t: (x.balance_due < t0 ? "To'lov muddati o'tdi: " : "To'lov muddati yaqin: ") + "<b>" + esc(x.ref) + "</b> — " + esc(x.contact_name || "") + " · " + P.date(x.balance_due), at: "" }; }); }));
      T.push(rows(sb.from("site_requests").select("id,ref,contact_name,start_date,tour_title").in("status", ["paid", "confirmed"]).gte("start_date", t0).lte("start_date", tm).limit(20)).then(function (a) { return a.map(function (x) { return { l: "g", k: "rq", id: x.id, t: (x.start_date === t0 ? "Bugun boshlanadi: " : "Ertaga boshlanadi: ") + "<b>" + esc(x.ref) + "</b> — " + esc(x.contact_name || "") + (x.tour_title ? " · " + esc(x.tour_title) : ""), at: "" }; }); }));
    }
    if (can("bookings")) {
      T.push(rows(sb.from("bookings").select("id,ref,tour_title,created_at").eq("status", "request").lt("created_at", h2).order("created_at").limit(20)).then(function (a) { return a.map(function (x) { return { l: "r", k: "bk", id: x.id, t: "B2B bron javobsiz (2 soatdan ortiq): <b>" + esc(x.ref) + "</b> — " + esc(x.tour_title || ""), at: ago(x.created_at) }; }); }));
      T.push(rows(sb.from("bookings").select("id,ref,tour_title,updated_at").eq("status", "payment_reported").order("updated_at").limit(20)).then(function (a) { return a.map(function (x) { return { l: "r", k: "bk", id: x.id, t: "Agent to'lov qildi — tekshiring: <b>" + esc(x.ref) + "</b> — " + esc(x.tour_title || ""), at: ago(x.updated_at) }; }); }));
      T.push(rows(sb.from("bookings").select("id,ref,tour_title,created_at").eq("status", "request").gte("created_at", h2).limit(20)).then(function (a) { return a.map(function (x) { return { l: "g", k: "bk", id: x.id, t: "Yangi B2B bron: <b>" + esc(x.ref) + "</b> — " + esc(x.tour_title || ""), at: ago(x.created_at) }; }); }));
      T.push(rows(sb.from("bookings").select("id,ref,tour_title,start_date").eq("status", "awaiting_payment").lte("start_date", d14).order("start_date").limit(20)).then(function (a) { return a.map(function (x) { return { l: "y", k: "bk", id: x.id, t: "To'lov kutilmoqda, safar yaqin: <b>" + esc(x.ref) + "</b> — " + esc(x.tour_title || "") + " · " + P.date(x.start_date), at: "" }; }); }));
    }
    if (can("partners")) {
      T.push(rows(sb.from("partners").select("id,name,fix_deadline").not("fix_deadline", "is", null).lte("fix_deadline", day1).limit(20)).then(function (a) { return a.map(function (x) { return { l: "r", k: "pt", id: x.id, t: "Hamkor tuzatish muddati tugayapti: <b>" + esc(x.name) + "</b> · " + P.date(x.fix_deadline), at: "" }; }); }));
      T.push(rows(sb.from("partners").select("id,name").not("rates_new", "is", null).limit(20)).then(function (a) { return a.map(function (x) { return { l: "y", k: "pt", id: x.id, t: "Hamkor yangi narx yubordi — tasdiqlang: <b>" + esc(x.name) + "</b>", at: "" }; }); }));
      T.push(rows(sb.from("partner_units").select("id,partner_id,created_at").eq("status", "pending").limit(20)).then(function (a) { return a.map(function (x) { return { l: "y", k: "pt", id: x.partner_id, t: "Hamkor yangi mashina/xona qo'shdi — tasdiqlang", at: x.created_at ? ago(x.created_at) : "" }; }); }));
      T.push(rows(sb.from("partners").select("id,name,kind,created_at").eq("status", "pending").order("created_at").limit(20)).then(function (a) { return a.map(function (x) { return { l: "y", k: "pt", id: x.id, t: "Hamkor arizasi tasdiq kutyapti: <b>" + esc(x.name) + "</b>", at: ago(x.created_at) }; }); }));
    }
    if (can("groups")) {
      T.push(rows(sb.from("group_departures").select("id,tour_id,start_date,booked,capacity").eq("published", true).gte("start_date", t0).lte("start_date", d14).order("start_date").limit(20)).then(function (a) { return a.map(function (x) { return { l: "y", k: "gd", id: x.id, t: "Guruh yaqin: <b>" + esc(tourTitle(x.tour_id)) + "</b> · " + P.date(x.start_date) + " · " + (x.booked || 0) + "/" + x.capacity + " joy", at: "" }; }); }));
    }
    var vals = await Promise.all(C.map(function (c) { return c.p; })), todo = [].concat.apply([], await Promise.all(T));
    if (current !== "today" && silent) return;
    var ord = { r: 0, y: 1, g: 2 }; todo.sort(function (a, b) { return ord[a.l] - ord[b.l]; });
    var nm = (me && me.full_name) || "";
    box.innerHTML = '<div class="p-card"><h2 style="margin:0 0 4px">🏠 Bugun' + (nm ? ", " + esc(firstName(nm)) : "") + '</h2><p class="p-sub">' + uzDate(now) + ' · har 60 soniyada yangilanadi' + (me.role === "manager" ? " · faqat sizning mijozlaringiz" : "") + '</p>' +
      '<div class="an-kpi">' + C.map(function (c, i) { return '<button type="button" class="an-k" data-k="' + c.v + '"><i aria-hidden="true">' + c.ico + '</i><b>' + (vals[i] == null ? "—" : vals[i]) + '</b><small>' + esc(c.name) + '</small></button>'; }).join("") + '</div></div>' +
      '<div class="p-card"><h3 style="margin:0 0 8px">Bugun nima qilish kerak</h3>' +
      (todo.length ? '<ul class="an-todo">' + todo.map(function (x) { return '<li class="an-t an-t--' + x.l + '"><button type="button" data-tk="' + x.k + '" data-id="' + x.id + '"><span class="an-dot" aria-label="' + ({ r: "shoshilinch", y: "yaqinda", g: "ma'lumot" })[x.l] + '"></span><span>' + x.t + '</span>' + (x.at ? '<small>' + x.at + '</small>' : "") + '</button></li>'; }).join("") + '</ul>'
        : '<p class="an-empty">✅ Hozircha shoshilinch ish yo\'q.</p>') + '<div id="an-mail"></div></div>';
    $$("[data-k]", box).forEach(function (b) { b.onclick = function () { b.dataset.k === "mail" ? mailList() : go(b.dataset.k); }; });
    $$("[data-tk]", box).forEach(function (b) { b.onclick = function () { openRec(b.dataset.tk, b.dataset.id); }; });
    clearInterval(todayTimer);
    todayTimer = setInterval(function () { if (current === "today" && !document.hidden) A.today(true); else if (current !== "today") clearInterval(todayTimer); }, 60000);
  };
  // «УРИНБОЕВ ИЛЯСБЕК УМРБЕК УГЛИ» → «Илясбек»; «Ilyosbek O'rinboyev» → «Ilyosbek»
  function firstName(n) {
    var w = String(n).trim().split(/\s+/), x = w[0];
    if (w.length >= 3 && /^(угли|ўғли|ugli|o['ʻ`]?g['ʻ`]?li|qizi|қизи|кизи)$/i.test(w[w.length - 1])) x = w[1];
    else if (w.length >= 2 && w[0] === w[0].toUpperCase() && /(ов|ев|ova|eva|ov|ev|ова|ева)$/i.test(w[0])) x = w[1];
    return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase();
  }
  function uzDate(d) { return ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"][d.getDay()] + ", " + d.getDate() + "-" + ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"][d.getMonth()]; }
  function tourTitle(id) { var L = window.MN_L || {}; return ((L.tours || {})[id] || [id])[0]; }
  function openRec(k, id) {
    if (k === "rq" && A.openRequest) return A.openRequest(id);
    if (k === "bk" && A.openBooking) return A.openBooking(id);
    if (k === "pt" && A.partner) return A.partner(id);
    if (k === "gd" && A.groupOpen) return A.groupOpen(id);
    if (k === "ag" && A.openAgency) return A.openAgency(id);
    if (k === "cu" && A.customer) return A.customer(id);
  }
  async function mailList() {
    var el = $("#an-mail"); if (!el) return;
    var r = await sb.from("notify_outbox").select("ref_table,ref_id,event,to_email,status,error,created_at").in("status", ["pending", "error"]).order("id", { ascending: false }).limit(30);
    if (r.error) { el.innerHTML = '<p class="msg msg--err">' + esc(r.error.message) + '</p>'; return; }
    el.innerHTML = '<h3 style="margin:14px 0 6px">📧 Navbatdagi va xato xatlar</h3>' + ((r.data || []).length ? '<ul class="an-todo">' + r.data.map(function (x) {
      return '<li class="an-t an-t--' + (x.status === "error" ? "r" : "y") + '"><button type="button" data-tk="' + (x.ref_table === "bookings" ? "bk" : "rq") + '" data-id="' + x.ref_id + '"><span class="an-dot"></span><span>' + (x.status === "error" ? "⚠️ Xato: " : "⏳ Navbatda: ") + esc(x.event) + ' → ' + esc(x.to_email) + (x.error ? ' <small>(' + esc(String(x.error).slice(0, 80)) + ')</small>' : '') + '</span><small>' + ago(x.created_at) + '</small></button></li>';
    }).join("") + '</ul>' : '<p class="an-empty">Navbat bo\'sh.</p>');
    $$("[data-tk]", el).forEach(function (b) { b.onclick = function () { openRec(b.dataset.tk, b.dataset.id); }; });
  }

  // ---------------------------------------------------------------- 👤 manager's own cabinet: funnel, payments, clients, deals
  // A manager sees only own rows (database rules). The founder picks a manager (or everyone).
  var STG = [["new", "Yangi"], ["in_progress", "Ishlanmoqda"], ["awaiting_payment", "30% kutilmoqda"], ["deposit_paid", "70% kutilmoqda"], ["paid", "To'landi"], ["confirmed", "Tasdiqlandi"], ["closed", "Yopilgan"], ["cancelled", "Bekor"]];
  var BST = [["request", "Yangi so'rov"], ["awaiting_payment", "To'lov kutilmoqda"], ["payment_reported", "To'lov qilindi"], ["paid", "To'langan"], ["confirmed", "Tayyor"], ["cancelled", "Bekor"]];
  var cabWho = "all";
  function usd(v) { return "$" + Math.round(v || 0).toLocaleString("en"); }
  A.cabinet = async function () {
    A.show("cabinet");
    var box = $("#v-cabinet"); if (!box) return;
    box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    var owner = me.role === "admin";
    var rq = (await sb.from("site_requests").select("id,ref,contact_name,tour_title,service,kind,status,price_total,paid_total,balance_due,start_date,assigned_to,created_at,customer_id").not("status", "in", "(spam,other)").order("created_at", { ascending: false }).limit(2000)).data || [];
    var bk = (await sb.from("bookings").select("id,ref,tour_title,status,brutto,netto,start_date,created_at,agencies(name,manager_id)").order("created_at", { ascending: false }).limit(2000)).data || [];
    var staff = owner && A.staffList ? (await A.staffList(true)).filter(function (x) { return x.role === "manager"; }) : [];
    if (owner && cabWho !== "all") {
      rq = rq.filter(function (x) { return (x.assigned_to || "none") === cabWho; });
      bk = bk.filter(function (b) { return ((b.agencies && b.agencies.manager_id) || "none") === cabWho; });
    }
    var cust = {}; rq.forEach(function (x) { if (x.customer_id) cust[x.customer_id] = 1; });
    var live = rq.filter(function (x) { return x.status !== "cancelled"; });
    var sold = live.reduce(function (a, x) { return a + (+x.price_total || 0); }, 0), paid = live.reduce(function (a, x) { return a + (+x.paid_total || 0); }, 0);
    var byS = {}; rq.forEach(function (x) { var k = byS[x.status] = byS[x.status] || { n: 0, sum: 0 }; k.n++; k.sum += +x.price_total || 0; });
    var mx = Math.max.apply(null, STG.map(function (s) { return (byS[s[0]] || { n: 0 }).n; }).concat([1]));
    var byB = {}; bk.forEach(function (b) { byB[b.status] = (byB[b.status] || 0) + 1; });
    var due = live.filter(function (x) { return x.balance_due && (+x.price_total || 0) > (+x.paid_total || 0) && ["awaiting_payment", "deposit_paid"].indexOf(x.status) > -1; }).sort(function (a, b) { return a.balance_due < b.balance_due ? -1 : 1; });
    var open = rq.filter(function (x) { return ["closed", "cancelled", "confirmed"].indexOf(x.status) < 0; });
    var nm = owner ? (cabWho === "all" ? "Hamma menejerlar" : cabWho === "none" ? "Biriktirilmagan" : ((staff.filter(function (x) { return x.id === cabWho; })[0] || {}).full_name || "")) : (me.full_name || "");
    var h = '<div class="p-card"><h2 style="margin:0 0 4px">👤 ' + (owner ? "Menejerlar kabineti" : "Mening kabinetim") + ' — ' + esc(nm) + '</h2><p class="p-sub">' + (owner ? "Har bir menejerning ishlari, voronkasi va to'lovlari. Menejer o'z kabinetida faqat o'zinikini ko'radi." : "Faqat sizga biriktirilgan mijozlar va ishlar. Boshqa menejerlar ularni ko'rmaydi.") + '</p>' +
      (owner ? '<div class="filters" id="cab-who"><button data-w="all" class="' + (cabWho === "all" ? "is-on" : "") + '">Hammasi</button>' + staff.map(function (x) { return '<button data-w="' + x.id + '" class="' + (cabWho === x.id ? "is-on" : "") + '">' + esc(x.full_name || x.email) + '</button>'; }).join("") + '<button data-w="none" class="' + (cabWho === "none" ? "is-on" : "") + '">Biriktirilmagan</button></div>' : '') +
      '<div class="an-kpi">' +
      [["🧳", open.length, "Ochiq B2C ishlar"], ["👥", Object.keys(cust).length, "Mijozlar"], ["💰", usd(sold), "Sotilgan (B2C)"], ["✅", usd(paid), "To'langan"], ["⏳", usd(sold - paid), "Qoldiq (kutilmoqda)"], ["🏢", bk.filter(function (b) { return b.status !== "cancelled"; }).length, "B2B bronlar"]].map(function (k) { return '<div class="an-k"><i aria-hidden="true">' + k[0] + '</i><b>' + k[1] + '</b><small>' + k[2] + '</small></div>'; }).join("") + '</div></div>';
    h += '<div class="p-card"><h3 style="margin:0 0 10px">Voronka — B2C so\'rovlar qaysi bosqichda</h3><div class="an-fun">' + STG.map(function (s) {
      var k = byS[s[0]] || { n: 0, sum: 0 };
      return '<button type="button" class="an-fr" data-st="' + s[0] + '"><span>' + s[1] + '</span><i style="width:' + Math.max(2, Math.round(k.n / mx * 100)) + '%"></i><b>' + k.n + '</b><small>' + (k.sum ? usd(k.sum) : "") + '</small></button>';
    }).join("") + '</div>' +
      '<p class="p-sub" style="margin-top:10px">B2B bronlar: ' + BST.map(function (s) { return s[1] + ' <b>' + (byB[s[0]] || 0) + '</b>'; }).join(" · ") + '</p></div>';
    h += '<div class="p-card"><h3 style="margin:0 0 8px">💳 To\'lov kutilayotganlar</h3>' + (due.length ? '<ul class="an-todo">' + due.slice(0, 30).map(function (x) {
      var late = x.balance_due < dayStr(new Date());
      return '<li class="an-t an-t--' + (late ? "r" : "y") + '"><button type="button" data-tk="rq" data-id="' + x.id + '"><span class="an-dot"></span><span><b>' + esc(x.ref) + '</b> — ' + esc(x.contact_name || "") + ' · qoldiq ' + usd((+x.price_total || 0) - (+x.paid_total || 0)) + ' / ' + usd(x.price_total) + '</span><small>' + (late ? "muddati o'tdi " : "muddat ") + P.date(x.balance_due) + '</small></button></li>';
    }).join("") + '</ul>' : '<p class="an-empty">To\'lov kutilayotgan ish yo\'q.</p>') + '</div>';
    h += '<div class="p-card"><h3 style="margin:0 0 8px">Ochiq ishlar (' + open.length + ')</h3>' + (open.length ? '<div style="overflow:auto"><table class="tbl"><thead><tr><th>Raqam</th><th>Mijoz</th><th>Tur / xizmat</th><th>Bosqich</th><th>Safar</th><th class="num">Narx</th><th class="num">To\'langan</th>' + (owner && cabWho === "all" ? '<th>Menejer</th>' : '') + '</tr></thead><tbody>' +
      open.slice(0, 200).map(function (x) {
        var st = (STG.filter(function (s) { return s[0] === x.status; })[0] || [0, x.status])[1], mg = (staff.filter(function (m) { return m.id === x.assigned_to; })[0] || {}).full_name;
        return '<tr class="click" data-rq="' + x.id + '"><td><b>' + esc(x.ref) + '</b><br><small>' + P.date(x.created_at) + '</small></td><td>' + esc(x.contact_name || "—") + '</td><td>' + esc(x.tour_title || x.service || x.kind || "") + '</td><td>' + esc(st) + '</td><td>' + (x.start_date ? P.date(x.start_date) : "—") + '</td><td class="num">' + (x.price_total ? usd(x.price_total) : "—") + '</td><td class="num">' + usd(x.paid_total) + '</td>' + (owner && cabWho === "all" ? '<td>' + esc(mg || "—") + '</td>' : '') + '</tr>';
      }).join("") + '</tbody></table></div>' : '<p class="an-empty">Ochiq ish yo\'q.</p>') + '</div>';
    box.innerHTML = h;
    $$("#cab-who [data-w]", box).forEach(function (b) { b.onclick = function () { cabWho = b.dataset.w; A.cabinet(); }; });
    $$("[data-tk]", box).forEach(function (b) { b.onclick = function () { openRec(b.dataset.tk, b.dataset.id); }; });
    $$("[data-rq]", box).forEach(function (tr) { tr.onclick = function () { A.openRequest(tr.dataset.rq); }; });
    $$("[data-st]", box).forEach(function (b) { b.onclick = function () { var t = tabBtn("requests"); if (t) t.click(); }; });
  };

  // ---------------------------------------------------------------- manager: configurator is view-only
  function lockTourcfg() {
    var el = $("#v-tourcfg"); if (!el) return;
    var lock = function () {
      if (!$(".ro-note", el) && el.firstChild) { var n = document.createElement("div"); n.className = "msg msg--info ro-note"; n.textContent = "Faqat ko'rish rejimi: narx va mashinalarni faqat asoschi o'zgartiradi."; el.prepend(n); }
      $$("input,select,textarea", el).forEach(function (i) { if (!i.closest(".filters")) i.disabled = true; });
      $$("button", el).forEach(function (bt) { if (/saqla|yukla|qo'sh|o'chir|nashr/i.test(bt.textContent)) bt.style.display = "none"; });
    };
    new MutationObserver(function () { clearTimeout(el._ro); el._ro = setTimeout(lock, 60); }).observe(el, { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------- Jamoa: the founder chooses each manager's menu
  var team0 = A.team;
  if (team0) A.team = async function () {
    await team0.apply(this, arguments);
    if (!me || me.role !== "admin") return;
    var box = $("#v-team"); if (!box) return;
    var r = await sb.from("profiles").select("id,full_name,email,desk,sections,active").eq("role", "manager").order("created_at");
    var card = document.createElement("div"); card.className = "p-card"; box.appendChild(card);
    if (r.error) { card.innerHTML = '<h3>🧭 Menyu: menejer qaysi bo\'limlarni ko\'radi</h3><p class="msg msg--info">Buning uchun bazada supabase/admin_nav.sql bir marta ishga tushirilishi kerak.</p>'; return; }
    var all = []; MENU.forEach(function (g) { g.items.forEach(function (i) { if (["team", "esim"].indexOf(i[0]) < 0) all.push(i); }); });
    card.innerHTML = '<h3 style="margin:0 0 4px">🧭 Menyu: menejer qaysi bo\'limlarni ko\'radi</h3><p class="p-sub">Rolni tanlang yoki bo\'limlarni o\'zingiz belgilang. Ma\'lumotlar baribir baza qoidalari bilan himoyalangan: menejer faqat o\'z mijozlarini ko\'radi; Mijozlar bazasi va Hikoyalar hozircha faqat asoschiga ochiq (belgilansa ham menejerga ko\'rinmaydi).</p>' +
      ((r.data || []).length ? r.data.map(function (m) {
        var sel = (m.sections && m.sections.length) ? m.sections : (DESK[m.desk] || DESK.sales);
        return '<div class="an-mgr" data-mgr="' + m.id + '"><b>' + esc(m.full_name || m.email) + '</b>' + (m.active === false ? ' <small>(o\'chirilgan)</small>' : '') +
          ' <select data-desk aria-label="Rol">' + Object.keys(DESK).map(function (d) { return '<option value="' + d + '"' + (d === (m.desk || "sales") ? " selected" : "") + '>' + DESK_N[d] + '</option>'; }).join("") + '</select>' +
          '<div class="an-chk">' + all.map(function (i) { return '<label><input type="checkbox" value="' + i[0] + '"' + (sel.indexOf(i[0]) > -1 ? " checked" : "") + '> ' + i[1] + ' ' + esc(i[2]) + '</label>'; }).join("") + '</div>' +
          '<button type="button" class="btn btn--navy btn--sm" data-save>Saqlash</button> <span class="an-ok" role="status"></span></div>';
      }).join("") : '<p class="an-empty">Hali menejer yo\'q.</p>');
    $$("[data-mgr]", card).forEach(function (row) {
      $("[data-desk]", row).onchange = function () { var d = DESK[this.value] || []; $$("input[type=checkbox]", row).forEach(function (c) { c.checked = d.indexOf(c.value) > -1; }); };
      $("[data-save]", row).onclick = async function () {
        var desk = $("[data-desk]", row).value, secs = $$("input:checked", row).map(function (c) { return c.value; });
        var same = secs.slice().sort().join() === (DESK[desk] || []).slice().sort().join();
        var x = await sb.rpc("set_staff_menu", { p_user: row.dataset.mgr, p_desk: desk, p_sections: same ? null : secs });
        $(".an-ok", row).textContent = x.error ? "Xato: " + x.error.message : "✅ Saqlandi (menejer keyingi kirishda ko'radi)";
      };
    });
  };

  // ---------------------------------------------------------------- Ctrl+K quick search
  var CY = { "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo", "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "x", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sch", "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya", "ў": "o'", "қ": "q", "ғ": "g'", "ҳ": "h" };
  var LA = [["sch", "щ"], ["sh", "ш"], ["ch", "ч"], ["yo", "ё"], ["yu", "ю"], ["ya", "я"], ["ts", "ц"], ["kh", "х"], ["g'", "ғ"], ["o'", "ў"], ["a", "а"], ["b", "б"], ["v", "в"], ["g", "г"], ["d", "д"], ["e", "е"], ["j", "ж"], ["z", "з"], ["i", "и"], ["y", "й"], ["k", "к"], ["l", "л"], ["m", "м"], ["n", "н"], ["o", "о"], ["p", "п"], ["r", "р"], ["s", "с"], ["t", "т"], ["u", "у"], ["f", "ф"], ["x", "х"], ["h", "х"], ["q", "к"], ["w", "в"], ["c", "к"]];
  function toLat(s, kh) { return s.toLowerCase().split("").map(function (c) { return c === "х" && kh ? "kh" : (CY[c] != null ? CY[c] : c); }).join(""); }
  function toCyr(s) { s = s.toLowerCase(); var o = "", i = 0; while (i < s.length) { var hit = null; for (var k = 0; k < LA.length; k++) if (s.substr(i, LA[k][0].length) === LA[k][0]) { hit = LA[k]; break; } if (hit) { o += hit[1]; i += hit[0].length; } else { o += s[i]; i++; } } return o; }
  function variants(q) {
    var v = [q, toLat(q), toLat(q, 1), toCyr(q)].map(function (x) { return x.replace(/[,()*%\\:"]/g, " ").trim(); }).filter(Boolean);
    return v.filter(function (x, i) { return v.indexOf(x) === i; });
  }
  function orIlike(cols, vs) { var p = []; vs.forEach(function (v) { cols.forEach(function (c) { p.push(c + ".ilike.*" + v + "*"); }); }); return p.join(","); }
  var vehCache = null, depCache = null, depAt = 0;
  async function searchAll(q) {
    var vs = variants(q), low = vs.map(function (x) { return x.toLowerCase(); });
    var hit = function (s) { s = String(s || "").toLowerCase(); return low.some(function (v) { return s.indexOf(v) > -1; }); };
    var G = [];
    var secs = allowed.concat(["today", "cabinet"]).filter(function (v) { return hit(v === "today" ? "Bosh sahifa Bugun" : v === "cabinet" ? "Kabinet Mening kabinetim voronka" : label(v)) || hit(HASH[v]); }).slice(0, 5);
    if (secs.length) G.push(Promise.resolve({ g: "Bo'limlar", items: secs.map(function (v) { return { k: "go", id: v, t: (v === "today" ? "🏠 Bosh sahifa" : v === "cabinet" ? "👤 Kabinet" : icon(v) + " " + label(v)) }; }) }));
    var Q = function (name, v, tbl, sel, cols, k, fmt) {
      if (!can(v)) return;
      G.push(sb.from(tbl).select(sel).or(orIlike(cols, vs)).limit(5).then(function (r) { return { g: name, items: (r.data || []).map(function (x) { return { k: k, id: x.id, t: fmt(x) }; }) }; }, function () { return { g: name, items: [] }; }));
    };
    Q("Mijozlar", "customers", "site_customers", "id,name,email,phone", ["name", "email", "phone"], "cu", function (x) { return "👤 " + esc(x.name || "—") + " <small>" + esc(x.email || "") + (x.phone ? " · " + esc(x.phone) : "") + "</small>"; });
    Q("B2C so'rovlar", "requests", "site_requests", "id,ref,contact_name,email,tour_title,status", ["ref", "contact_name", "email", "phone"], "rq", function (x) { return "🧳 <b>" + esc(x.ref) + "</b> " + esc(x.contact_name || "") + " <small>" + esc(x.tour_title || "") + " · " + esc(x.status) + "</small>"; });
    Q("B2B bronlar", "bookings", "bookings", "id,ref,tour_title,start_date,status", ["ref", "tour_title"], "bk", function (x) { return "🏢 <b>" + esc(x.ref) + "</b> " + esc(x.tour_title || "") + " <small>" + P.date(x.start_date) + " · " + esc(x.status) + "</small>"; });
    Q("Agentliklar", "agencies", "agencies", "id,name,country,contact_name", ["name", "contact_name", "email"], "ag", function (x) { return "🤝 " + esc(x.name) + " <small>" + esc(x.country || "") + " · " + esc(x.contact_name || "") + "</small>"; });
    Q("Hamkorlar", "partners", "partners", "id,name,company,kind,city", ["name", "company", "phone"], "pt", function (x) { return "🧭 " + esc(x.name) + " <small>" + esc(x.company || "") + " · " + esc(x.kind || "") + (x.city ? " · " + esc(x.city) : "") + "</small>"; });
    if (can("tourcfg")) G.push((async function () {
      if (!vehCache) { var r = await sb.from("price_config").select("id,data"); var c = ((r.data || []).filter(function (x) { return x.id === "costs"; })[0] || {}).data; c = c && c.cfg; if (!c) { var pb = ((r.data || []).filter(function (x) { return x.id === "public"; })[0] || {}).data; c = pb && pb.cfgPub; } vehCache = (c && c.vehicles) || []; }
      return { g: "Mashinalar", items: vehCache.filter(function (v) { return hit(v.name) || hit(v.model) || hit(v.id); }).slice(0, 5).map(function (v) { return { k: "go", id: "tourcfg", t: "🚐 " + esc(v.name || v.model || v.id) + (v.seats ? " <small>" + esc(v.seats) + " o'rin</small>" : "") }; }) };
    })().catch(function () { return { g: "Mashinalar", items: [] }; }));
    if (can("groups")) G.push((async function () {
      if (!depCache || Date.now() - depAt > 60000) { var r = await sb.from("group_departures").select("id,tour_id,start_date,status").gte("start_date", dayStr(new Date(Date.now() - 30 * 864e5))).order("start_date").limit(400); depCache = r.data || []; depAt = Date.now(); }
      return { g: "Guruh sanalari", items: depCache.filter(function (d) { return hit(tourTitle(d.tour_id)) || hit(d.tour_id) || hit(d.start_date) || hit(P.date(d.start_date)); }).slice(0, 5).map(function (d) { return { k: "gd", id: d.id, t: "📅 " + esc(tourTitle(d.tour_id)) + " <small>" + P.date(d.start_date) + " · " + esc(d.status) + "</small>" }; }) };
    })().catch(function () { return { g: "Guruh sanalari", items: [] }; }));
    return (await Promise.all(G)).filter(function (g) { return g.items.length; });
  }
  function bindSearch() {
    var inp = $("#an-q"), res = $("#an-res"); if (!inp || !res) return;
    var timer = null, seq = 0, sel = -1;
    var opts = function () { return $$("[data-sk]", res); };
    var hide = function () { res.classList.add("hidden"); inp.setAttribute("aria-expanded", "false"); sel = -1; };
    var paint = function (html) { res.innerHTML = html; res.classList.remove("hidden"); inp.setAttribute("aria-expanded", "true"); sel = -1;
      opts().forEach(function (o, i) { o.id = "an-opt-" + i; o.onmousedown = function (e) { e.preventDefault(); pick(o); }; }); };
    var recent = function () { try { return JSON.parse(ls("mn_an_recent") || "[]"); } catch (e) { return []; } };
    var remember = function (q) { var r = recent().filter(function (x) { return x !== q; }); r.unshift(q); ls("mn_an_recent", JSON.stringify(r.slice(0, 5))); };
    var showRecent = function () { var r = recent(); if (!r.length) return hide(); paint('<div class="an-rg">Oxirgi qidiruvlar</div>' + r.map(function (q) { return '<div class="an-opt" role="option" data-sk="q" data-id="' + esc(q) + '">🕘 ' + esc(q) + '</div>'; }).join("")); };
    function pick(o) {
      var k = o.dataset.sk, id = o.dataset.id;
      if (k === "q") { inp.value = id; run(); return; }
      if (inp.value.trim()) remember(inp.value.trim());
      inp.value = ""; hide(); inp.blur(); closeDrawer();
      if (k === "go") go(id); else openRec(k, id);
    }
    async function run() {
      var q = inp.value.trim(); if (q.length < 2) return q ? hide() : showRecent();
      var my = ++seq; paint('<div class="an-rg">Qidirilmoqda…</div>');
      var g = await searchAll(q); if (my !== seq) return;
      paint(g.length ? g.map(function (x) { return '<div class="an-rg">' + esc(x.g) + '</div>' + x.items.map(function (it) { return '<div class="an-opt" role="option" data-sk="' + it.k + '" data-id="' + esc(it.id) + '">' + it.t + '</div>'; }).join(""); }).join("") : '<div class="an-rg">Hech narsa topilmadi</div>');
    }
    inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 300); });
    inp.addEventListener("focus", function () { if (!inp.value.trim()) showRecent(); else run(); });
    inp.addEventListener("blur", function () { setTimeout(hide, 150); });
    inp.addEventListener("keydown", function (e) {
      var o = opts();
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!o.length) return; e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + o.length) % o.length; o.forEach(function (x, i) { x.classList.toggle("is-sel", i === sel); x.setAttribute("aria-selected", String(i === sel)); }); inp.setAttribute("aria-activedescendant", o[sel].id); o[sel].scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter") { e.preventDefault(); if (o.length) pick(o[sel > -1 ? sel : (o[0].dataset.sk === "q" && o.length ? 0 : 0)]); }
      else if (e.key === "Escape") { hide(); inp.blur(); }
    });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K" || e.key === "л" || e.key === "Л")) { e.preventDefault(); inp.focus(); inp.select(); }
    });
  }
})();
