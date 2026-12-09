/* Moviy Nomad — admin: requests pipeline ("Voronka"), modelled on the Omon CRM kanban the team already uses.
   Two boards: "Sotuvgacha" (pre-sale, stages saved in site_requests.status + details.stage) and
   "Sotuvdan keyin" (post-sale, columns computed from the travel dates). Drag a card to move it, or use "Ko'chirish".
   Payment stages are never set by drag: the card opens on the payment block, because money must be confirmed there. */
(function () {
  var P = window.MNP, A = window.MNA = window.MNA || {};
  if (!P || !P.sb) return;
  var sb = P.sb, $ = P.$, $$ = P.$$, esc = P.esc;

  // ---- stages ---------------------------------------------------------------------------------
  // key: board column; st: status written to site_requests; sg: details.stage (only for in_progress)
  var PRE = [
    { k: "new", t: "Yangi lid", c: "#6c5ce7", st: "new" },
    { k: "callback", t: "Qayta aloqa", c: "#2d8cf0", st: "in_progress", sg: "callback" },
    { k: "contacted", t: "Aloqa o'rnatildi", c: "#00a3c4", st: "in_progress", sg: "contacted" },
    { k: "no_contact", t: "Aloqa o'rnatilmadi", c: "#f39c12", st: "in_progress", sg: "no_contact" },
    { k: "offer", t: "Taklif yuborildi", c: "#8e44ad", st: "in_progress", sg: "offer" },
    { k: "awaiting_payment", t: "30% kutilmoqda", c: "#e67e22", st: "awaiting_payment", ask: "pay30" },
    { k: "deposit_paid", t: "Avans to'landi · 70% kutilmoqda", c: "#16a085", st: "deposit_paid", pay: 1 },
    { k: "paid", t: "To'landi", c: "#27ae60", st: "paid", pay: 1 }
  ];
  var POST = [
    { k: "soon", t: "Sayohatga ketuvchilar", c: "#6c5ce7" },
    { k: "trip", t: "Sayohatdagilar", c: "#27ae60" },
    { k: "back", t: "Sayohatdan qaytganlar", c: "#8e44ad" }
  ];
  var CLOSED = [
    { k: "closed", t: "✅ Yopildi", st: "closed" },
    { k: "cancelled", t: "❌ Bekor", st: "cancelled", ask: "reason" },
    { k: "other", t: "↪ Boshqa masala", st: "other" },
    { k: "spam", t: "🗑 Soxta / spam", st: "spam" }
  ];
  var SV = { airport: "Aeroport kutib olish", airport_guide: "Aeroportda gid", transfer: "Transfer", car: "Haydovchili transport", hotel: "Mehmonxona", train: "Poyezd", guide: "Gid", mice: "Guruh / MICE", esim: "eSIM", partner: "Gid / hamkor", event: "Tadbir" };
  var PAL = ["#22a06b", "#e2483d", "#7b61ff", "#2d8cf0", "#f08c00", "#00a3c4", "#c2185b", "#5d4037"];

  var S = { view: "funnel", board: "pre", q: "", seg: "", rows: [], unr: {}, showClosed: false };
  try { S.view = localStorage.getItem("mn_req_view") || "funnel"; S.board = localStorage.getItem("mn_req_board") || "pre"; } catch (e) {}

  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function d0(s) { if (!s || !/^\d{4}-\d\d-\d\d/.test(s)) return null; var d = new Date(s.slice(0, 10) + "T00:00:00"); return isNaN(d) ? null : d; }
  function colOf(x) {
    if (["closed", "cancelled", "other", "spam"].indexOf(x.status) > -1) return x.status;
    if (x.status === "in_progress") { var sg = (x.details || {}).stage; return ["callback", "contacted", "no_contact", "offer"].indexOf(sg) > -1 ? sg : "contacted"; }
    if (x.status === "confirmed") return "paid";
    return x.status;
  }
  function postCol(x) {
    if (["paid", "confirmed", "closed"].indexOf(x.status) < 0) return null;
    var s = d0(x.start_date), e = d0(x.end_date) || s, t = today();
    if (!s) return x.status === "closed" ? null : "soon";
    if (s > t) return x.status === "closed" ? null : "soon";
    if (e >= t) return "trip";
    return "back";
  }
  function ago(ts) {
    var m = Math.round((Date.now() - new Date(ts)) / 60000);
    if (m < 60) return m + " daq oldin"; var h = Math.round(m / 60); if (h < 24) return h + " soat oldin"; return Math.round(h / 24) + " kun oldin";
  }
  function when(ts) {
    var d = new Date(ts), t = today(), y = new Date(t - 864e5), hm = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    if (d >= t) return "Bugun, " + hm; if (d >= y) return "Kecha, " + hm;
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }) + ", " + hm;
  }
  function initials(n) { var p = String(n || "?").replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/); return ((p[0] || "?")[0] + (p[1] ? p[1][0] : "")).toUpperCase(); }
  function colr(s) { var h = 0; s = String(s || ""); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return PAL[Math.abs(h) % PAL.length]; }
  function what(x) {
    var d = x.details || {};
    if (x.kind === "tour") return x.tour_title || x.tour_id || "Tur";
    if (x.kind === "group") return "Guruh: " + (x.tour_title || "");
    if (x.service === "event") return d.event || "Tadbir";
    return d.what || SV[x.service] || x.service || "Xizmat";
  }
  function amount(x) { return Number(x.price_total || (x.details || {}).est_total || 0) || 0; }
  function money(n) { return n >= 1000 ? "$" + (Math.round(n / 100) / 10) + "K" : "$" + Math.round(n); }
  function waLink(p) { var d = String(p || "").replace(/\D/g, ""); return d.length >= 7 ? "https://wa.me/" + d : ""; }

  // ---- data -----------------------------------------------------------------------------------
  async function load() {
    var r = await sb.from("site_requests").select("*").order("created_at", { ascending: false }).limit(1000);
    if (r.error) throw r.error;
    var rows = r.data || [];
    if (A.role === "admin" && A.mgrPass) rows = rows.filter(function (x) { return A.mgrPass(x.assigned_to); });
    if (A.staffList) await A.staffList();
    S.unr = {};
    (((await sb.from("request_messages").select("customer_id,request_id").eq("author", "client").is("read_at", null).limit(3000)).data) || []).forEach(function (m) { S.unr[m.request_id || ("c" + m.customer_id)] = 1; });
    S.rows = rows;
  }
  function pass(x) {
    if (S.seg && (x.segment || "b2c") !== S.seg) return false;
    if (!S.q) return true;
    var q = S.q.toLowerCase(), d = x.details || {};
    return [x.ref, x.contact_name, x.phone, x.email, x.company, x.tour_title, d.telegram, d.contact_email, what(x)].join(" ").toLowerCase().indexOf(q) > -1;
  }

  // ---- render ---------------------------------------------------------------------------------
  function card(x) {
    var d = x.details || {}, nm = x.contact_name || "—", mgr = A.staffName ? A.staffName(x.assigned_to) : "";
    var fresh = Date.now() - new Date(x.created_at) < 3600e3, late = x.status === "new" && Date.now() - new Date(x.created_at) > 15 * 60e3;
    var unread = S.unr[x.id] || S.unr["c" + x.customer_id];
    var task = d.next_task && d.next_task.text ? d.next_task : null, overdue = task && task.due && new Date(task.due) < new Date();
    var amt = amount(x);
    return '<article class="pl-card' + (late ? " is-late" : "") + '" draggable="true" data-id="' + x.id + '">' +
      '<div class="pl-top"><span class="pl-av" style="background:' + colr(nm) + '">' + esc(initials(nm)) + '</span><div class="pl-who"><b>' + esc(nm) + '</b>' +
        '<small>' + esc(x.company ? x.company : (x.phone || d.contact_email || x.email || "")) + '</small></div>' +
        '<span class="pl-seg pl-seg--' + (x.segment === "b2b" ? "b2b" : "b2c") + '">' + (x.segment === "b2b" ? "B2B" : "B2C") + '</span></div>' +
      '<div class="pl-chips"><span class="pl-chip">📍 ' + esc(what(x)) + '</span>' +
        (x.pax ? '<span class="pl-chip">👥 ' + x.pax + '</span>' : '') +
        (amt ? '<span class="pl-chip pl-chip--money">💵 ' + esc(P.money(amt)) + (x.price_total ? '' : ' ~') + '</span>' : '') +
        (x.start_date ? '<span class="pl-chip pl-chip--date">✈ ' + esc(P.date(x.start_date)) + '</span>' : '') + '</div>' +
      (task ? '<div class="pl-task' + (overdue ? " is-over" : "") + '">⏰ ' + esc(task.text) + (task.due ? ' · ' + esc(new Date(task.due).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : '') + '</div>' : '') +
      '<div class="pl-time' + (fresh ? " is-fresh" : "") + (late ? " is-late" : "") + '">🕒 ' + esc(when(x.created_at)) + ' · ' + esc(ago(x.created_at)) + (late ? ' · javob kutmoqda!' : '') + (unread ? ' <b class="pl-unr">🔴 xabar</b>' : '') + '</div>' +
      '<div class="pl-foot"><span class="pl-mgr"><span class="pl-av pl-av--s" style="background:' + colr(mgr || "x") + '">' + esc(initials(mgr || "—")) + '</span>' + esc(mgr || "tayinlanmagan") + '</span>' +
        '<span class="pl-acts">' + (waLink(x.phone) ? '<a href="' + waLink(x.phone) + '" target="_blank" rel="noopener" title="WhatsApp" data-stop>💬</a>' : '') +
        '<button type="button" title="Ko\'chirish" data-move="' + x.id + '">⇄</button><button type="button" title="Ochish" data-open="' + x.id + '">›</button></span></div>' +
      '<small class="pl-ref">' + esc(x.ref) + '</small></article>';
  }

  function column(st, list, draggable) {
    var sum = list.reduce(function (a, x) { return a + amount(x); }, 0);
    return '<div class="pl-col" data-col="' + st.k + '"' + (draggable ? ' data-drop="1"' : '') + ' style="--c:' + (st.c || "#999") + '">' +
      '<header><div><i></i><b>' + esc(st.t) + '</b><span class="pl-n">' + list.length + '</span></div><small>' + money(sum) + '</small></header>' +
      (st.k === "new" && A.role === "admin" ? '<button type="button" class="pl-quick" id="pl-quick">＋ Tez qo\'shish</button>' : '') +
      '<div class="pl-list">' + (list.length ? list.map(card).join("") : '<p class="pl-empty">Bu bosqichda lid yo\'q</p>') + '</div></div>';
  }

  function toolbar() {
    return '<div class="pl-bar">' +
      '<div class="pl-seg2"><button data-board="pre" class="' + (S.board === "pre" ? "is-on" : "") + '">🎯 Sotuvgacha</button><button data-board="post" class="' + (S.board === "post" ? "is-on" : "") + '">✈ Sotuvdan keyin</button></div>' +
      '<div class="pl-seg2"><button data-view="list">☰ Ro\'yxat</button><button data-view="funnel" class="is-on">▦ Voronka</button></div>' +
      '<div class="pl-seg2"><button data-seg="" class="' + (!S.seg ? "is-on" : "") + '">Hammasi</button><button data-seg="b2c" class="' + (S.seg === "b2c" ? "is-on" : "") + '">B2C</button><button data-seg="b2b" class="' + (S.seg === "b2b" ? "is-on" : "") + '">B2B</button></div>' +
      '<input id="pl-q" type="search" placeholder="Ism, telefon, MR-raqam, kompaniya…" value="' + esc(S.q) + '">' +
      '<span class="pl-count" id="pl-count"></span>' +
      '<button type="button" class="pl-closed-t' + (S.showClosed ? " is-on" : "") + '" id="pl-closed-t">Yopilganlar</button></div>' +
      '<div class="filters" id="pl-mgr"></div>';
  }

  function render() {
    var box = $("#rlist"), rows = S.rows.filter(pass), cols;
    if (S.board === "pre") {
      cols = PRE.map(function (st) { return column(st, rows.filter(function (x) { return colOf(x) === st.k; }), true); });
    } else {
      cols = POST.map(function (st) {
        return column(st, rows.filter(function (x) { return postCol(x) === st.k; }).sort(function (a, b) { return (a.start_date || "").localeCompare(b.start_date || "") * (st.k === "back" ? -1 : 1); }), false);
      });
    }
    var closed = rows.filter(function (x) { return CLOSED.some(function (c) { return c.k === x.status; }); });
    box.innerHTML = '<div class="pl-board" id="pl-board">' + cols.join("") + '</div>' +
      '<div class="pl-drops" id="pl-drops">' + CLOSED.map(function (c) { var n = closed.filter(function (x) { return x.status === c.k; }).length; return '<div class="pl-drop" data-col="' + c.k + '" data-drop="1">' + esc(c.t) + ' <span>' + n + '</span></div>'; }).join("") + '</div>' +
      (S.showClosed ? '<div class="pl-board pl-board--closed">' + CLOSED.map(function (c) { return column(c, closed.filter(function (x) { return x.status === c.k; }), false); }).join("") + '</div>' : '');
    $("#pl-count").textContent = "👥 " + rows.length + " lid";
    bind(box);
  }

  // ---- moving ---------------------------------------------------------------------------------
  function stageBy(k) { return PRE.concat(CLOSED).filter(function (s) { return s.k === k; })[0]; }
  async function move(id, k) {
    var x = S.rows.filter(function (r) { return r.id === id; })[0], st = stageBy(k);
    if (!x || !st || colOf(x) === k) return;
    if (st.pay) { toast("To'lov summasini kiritish kerak — so'rov kartasidagi «To'lov» bo'limida belgilang"); return A.openRequest(id).then(function () { var p = document.getElementById("pay-card"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); }); }
    var patch = { status: st.st, updated_at: new Date().toISOString() };
    if (st.ask === "pay30") { if (!(await modal("«30% kutilmoqda» ga o'tkazilsinmi?", "Mijozga to'lov ma'lumotlari bilan avtomatik xat ketadi (e-maili bo'lsa). Narx kartada kiritilganini tekshiring.", null))) return; }
    if (st.ask === "reason") { var cr = await modal("Bekor qilish sababi", "Mijoz kabinetida ko'radi va tuzatib qayta yubora oladi.", "Masalan: sanada joy qolmadi — boshqa sana tanlang"); if (!cr) return; patch.cancel_reason = cr; }
    var d = Object.assign({}, x.details || {}); if (st.sg) d.stage = st.sg; else delete d.stage;
    d.stage_at = new Date().toISOString(); patch.details = d;
    var u = await sb.from("site_requests").update(patch).eq("id", id);
    if (u.error) { toast("Xato: " + u.error.message); return; }
    x.status = patch.status; x.details = d; if (patch.cancel_reason) x.cancel_reason = patch.cancel_reason;
    toast(x.ref + " → " + st.t); render();
  }

  function moveMenu(btn, id) {
    $$(".pl-menu").forEach(function (m) { m.remove(); });
    var m = document.createElement("div"); m.className = "pl-menu";
    m.innerHTML = '<b>Ko\'chirish:</b>' + PRE.concat(CLOSED).map(function (s) { return '<button type="button" data-to="' + s.k + '">' + esc(s.t) + '</button>'; }).join("");
    document.body.appendChild(m);
    var r = btn.getBoundingClientRect(); m.style.top = Math.min(window.innerHeight - m.offsetHeight - 8, r.bottom + 4) + "px"; m.style.left = Math.max(8, Math.min(window.innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + "px";
    $$("button", m).forEach(function (b) { b.onclick = function () { m.remove(); move(id, b.dataset.to); }; });
    setTimeout(function () { document.addEventListener("click", function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener("click", h); } }); }, 0);
  }

  function bind(box) {
    $$(".pl-card", box).forEach(function (c) {
      c.addEventListener("click", function (e) {
        if (e.target.closest("[data-stop]")) return;
        var mv = e.target.closest("[data-move]"); if (mv) { e.stopPropagation(); return moveMenu(mv, mv.dataset.move); }
        A.openRequest(c.dataset.id);
      });
      c.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", c.dataset.id); e.dataTransfer.effectAllowed = "move"; c.classList.add("is-drag"); document.body.classList.add("pl-dragging"); });
      c.addEventListener("dragend", function () { c.classList.remove("is-drag"); document.body.classList.remove("pl-dragging"); $$(".is-over", box).forEach(function (o) { o.classList.remove("is-over"); }); });
    });
    $$("[data-drop]", box).forEach(function (z) {
      z.addEventListener("dragover", function (e) { e.preventDefault(); z.classList.add("is-over"); });
      z.addEventListener("dragleave", function () { z.classList.remove("is-over"); });
      z.addEventListener("drop", function (e) { e.preventDefault(); z.classList.remove("is-over"); var id = e.dataTransfer.getData("text/plain"); if (id) move(id, z.dataset.col); });
    });
    var qk = $("#pl-quick"); if (qk) qk.onclick = quickAdd;
  }

  // ---- small UI helpers (no browser dialogs) -------------------------------------------------
  function toast(t) { var el = document.createElement("div"); el.className = "pl-toast"; el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.classList.add("is-out"); }, 2600); setTimeout(function () { el.remove(); }, 3200); }
  function modal(title, text, input) {
    return new Promise(function (res) {
      var w = document.createElement("div"); w.className = "pl-modal";
      w.innerHTML = '<div class="pl-modal__box"><h3>' + esc(title) + '</h3><p class="p-sub">' + esc(text) + '</p>' + (input != null ? '<input id="pl-mi" maxlength="300" placeholder="' + esc(input) + '">' : '') +
        '<div class="p-actions"><button class="btn btn--outline btn--sm" data-r="0">Bekor</button><button class="btn btn--gold btn--sm" data-r="1">Ha, davom etish</button></div></div>';
      document.body.appendChild(w); var i = $("#pl-mi", w); if (i) i.focus();
      $$("[data-r]", w).forEach(function (b) { b.onclick = function () {
        var ok = b.dataset.r === "1"; if (ok && i && !i.value.trim()) { i.focus(); i.style.borderColor = "#e2483d"; return; }
        w.remove(); res(ok ? (i ? i.value.trim() : true) : false);
      }; });
    });
  }

  // ---- quick add (manual lead: phone call, e-mail, Instagram DM, B2B letter) ------------------
  async function quickAdd() {
    var mg = A.mgrSelect ? await A.mgrSelect("", "fq-mgr") : "";
    var w = document.createElement("div"); w.className = "pl-modal";
    w.innerHTML = '<div class="pl-modal__box pl-modal__box--wide"><h3>＋ Yangi lid</h3><p class="p-sub">Telefon, Instagram, e-mail yoki xorijiy agentlikdan kelgan so\'rovni qo\'lda kiriting.</p>' +
      '<div class="pl-form">' +
      '<label>Turi<select id="fq-seg"><option value="b2c">B2C — turist</option><option value="b2b">B2B — tur agentlik</option></select></label>' +
      '<label>Ism *<input id="fq-name" maxlength="120"></label>' +
      '<label>Kompaniya (B2B)<input id="fq-co" maxlength="160"></label>' +
      '<label>Telefon / WhatsApp *<input id="fq-ph" maxlength="40" placeholder="+998 …"></label>' +
      '<label>E-mail<input id="fq-em" type="email" maxlength="160"></label>' +
      '<label>Telegram<input id="fq-tg" maxlength="60" placeholder="@username"></label>' +
      '<label>Nima so\'rayapti *<input id="fq-what" maxlength="160" placeholder="Masalan: Classic Uzbekistan, Amirsoy kombo"></label>' +
      '<label>Kishi soni<input id="fq-pax" type="number" min="1" max="500"></label>' +
      '<label>Sayohat sanasi<input id="fq-date" type="date"></label>' +
      '<label>Manba<select id="fq-src"><option>Telefon</option><option>Instagram</option><option>WhatsApp</option><option>Telegram</option><option>E-mail</option><option>Tanish / tavsiya</option><option>Ofis</option><option>Boshqa</option></select></label>' +
      '<label>Menejer' + mg + '</label>' +
      '<label class="pl-form__full">Izoh<textarea id="fq-msg" rows="3" maxlength="3000"></textarea></label>' +
      '<label class="pl-form__full pl-form__chk"><input type="checkbox" id="fq-mail"> Mijozga avtomatik «so\'rovingiz qabul qilindi» xati ketsin (e-mail bo\'lsa)</label>' +
      '</div><div class="msg" id="fq-m"></div><div class="p-actions"><button class="btn btn--outline btn--sm" id="fq-x">Bekor</button><button class="btn btn--gold btn--sm" id="fq-ok">Qo\'shish</button></div></div>';
    document.body.appendChild(w);
    $("#fq-x", w).onclick = function () { w.remove(); };
    $("#fq-ok", w).onclick = async function () {
      var g = function (id) { return ($("#" + id, w).value || "").trim(); };
      if (!g("fq-name") || !g("fq-ph") || !g("fq-what")) return P.msg("#fq-m", "Ism, telefon va «nima so'rayapti» majburiy", "err");
      if (g("fq-seg") === "b2b" && !g("fq-co")) return P.msg("#fq-m", "B2B uchun kompaniya nomini yozing", "err");
      var mail = $("#fq-mail", w).checked, em = g("fq-em") || null;
      var row = { ref: "MR-" + String(new Date().getFullYear()).slice(2) + "-M" + Date.now().toString(36).slice(-5).toUpperCase(), kind: "service", service: "partner",
        contact_name: g("fq-name"), phone: g("fq-ph"), email: mail ? em : null, segment: g("fq-seg"), company: g("fq-co") || null, pax: Number(g("fq-pax")) || null,
        start_date: g("fq-date") || null, message: g("fq-msg") || null, lang: "uz", messenger: g("fq-src"),
        details: { what: g("fq-what"), source: g("fq-src"), telegram: g("fq-tg") || undefined, contact_email: (!mail && em) ? em : undefined, manual: true } };
      var mv = g("fq-mgr"); if (mv) row.assigned_to = mv;
      this.disabled = true;
      var r = await sb.from("site_requests").insert(row).select("*").single();
      if (r.error) { this.disabled = false; return P.msg("#fq-m", r.error.message, "err"); }
      w.remove(); S.rows.unshift(r.data); render(); toast("Qo'shildi: " + r.data.ref);
    };
  }

  // ---- entry: replaces the list view when "Voronka" is chosen --------------------------------
  var listView = A.requests;
  A.requests = async function () {
    if (S.view === "list") {
      $("#rf").classList.add("filters");
      await listView();
      var rf = $("#rf"); if (rf && !$("#pl-back")) { var b = document.createElement("button"); b.id = "pl-back"; b.textContent = "▦ Voronka"; b.style.marginLeft = "auto"; b.onclick = function () { S.view = "funnel"; try { localStorage.setItem("mn_req_view", "funnel"); } catch (e) {} var x = $("#pl-back"); if (x) x.remove(); A.requests(); }; rf.appendChild(b); }
      return;
    }
    A.show("requests");
    var x = $("#pl-back"); if (x) x.remove();
    var rm = $("#rm"); if (rm) rm.innerHTML = "";
    $("#rf").classList.remove("filters"); $("#rf").innerHTML = toolbar();
    $("#rlist").innerHTML = '<p class="p-sub">Yuklanmoqda…</p>';
    if (A.mgrChips) await A.mgrChips($("#pl-mgr"), A.requests);
    $$("#rf [data-board]").forEach(function (b) { b.onclick = function () { S.board = b.dataset.board; try { localStorage.setItem("mn_req_board", S.board); } catch (e) {} $$("#rf [data-board]").forEach(function (o) { o.classList.toggle("is-on", o === b); }); render(); }; });
    $$("#rf [data-seg]").forEach(function (b) { b.onclick = function () { S.seg = b.dataset.seg; $$("#rf [data-seg]").forEach(function (o) { o.classList.toggle("is-on", o === b); }); render(); }; });
    $("#rf [data-view=list]").onclick = function () { S.view = "list"; try { localStorage.setItem("mn_req_view", "list"); } catch (e) {} A.requests(); };
    $("#pl-closed-t").onclick = function () { S.showClosed = !S.showClosed; this.classList.toggle("is-on", S.showClosed); render(); };
    var tm; $("#pl-q").oninput = function () { var v = this.value; clearTimeout(tm); tm = setTimeout(function () { S.q = v.trim(); render(); }, 200); };
    try { await load(); } catch (e) { $("#rlist").innerHTML = '<div class="msg msg--err">' + esc(P.err(e)) + '</div>'; return; }
    render();
  };
})();
