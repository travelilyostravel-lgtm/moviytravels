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
  var CH = { email: "✉️", telegram: "✈", whatsapp: "📱", instagram: "📷", site: "🌐", phone: "📞" };
  var CHN = { email: "E-mail", telegram: "Telegram", whatsapp: "WhatsApp", instagram: "Instagram", site: "Sayt", phone: "Telefon" };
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
    S.lm = {};
    (((await sb.from("lead_messages").select("request_id,channel,direction,read_at,body,subject,sent_at").order("sent_at", { ascending: false }).limit(3000)).data) || []).forEach(function (m) {
      var o = S.lm[m.request_id] = S.lm[m.request_id] || { n: 0, unread: 0, last: null, ch: {} };
      o.n++; o.ch[m.channel] = 1; if (!o.last) o.last = m; if (m.direction === "in" && !m.read_at) o.unread++;
    });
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
    var lm = (S.lm || {})[x.id], unread = S.unr[x.id] || S.unr["c" + x.customer_id] || (lm && lm.unread);
    var task = d.next_task && d.next_task.text ? d.next_task : null, overdue = task && task.due && new Date(task.due) < new Date();
    var amt = amount(x);
    return '<article class="pl-card' + (late ? " is-late" : "") + '" draggable="true" data-id="' + x.id + '">' +
      '<div class="pl-top"><span class="pl-av" style="background:' + colr(nm) + '">' + esc(initials(nm)) + '</span><div class="pl-who"><b>' + esc(nm) + '</b>' +
        '<small>' + esc(x.company ? x.company : (x.phone || d.contact_email || x.email || "")) + '</small></div>' +
        '<span class="pl-seg pl-seg--' + (x.segment === "b2b" ? "b2b" : "b2c") + '">' + (x.segment === "b2b" ? "B2B" : "B2C") + '</span></div>' +
      '<div class="pl-chips"><span class="pl-chip">📍 ' + esc(what(x)) + '</span>' +
        (d.source ? '<span class="pl-chip pl-chip--src">🔗 ' + esc(d.source) + '</span>' : '') +
        (x.pax ? '<span class="pl-chip">👥 ' + x.pax + '</span>' : '') +
        (amt ? '<span class="pl-chip pl-chip--money">💵 ' + esc(P.money(amt)) + (x.price_total ? '' : ' ~') + '</span>' : '') +
        (x.start_date ? '<span class="pl-chip pl-chip--date">✈ ' + esc(P.date(x.start_date)) + '</span>' : '') + '</div>' +
      (lm && lm.last ? '<div class="pl-last">' + CH[lm.last.channel] + ' ' + (lm.last.direction === "out" ? "Siz: " : "") + esc(String(lm.last.body || lm.last.subject || "").replace(/\s+/g, " ").slice(0, 90)) + (lm.n > 1 ? ' <small>(' + lm.n + ')</small>' : '') + '</div>' : '') +
      (task ? '<div class="pl-task' + (overdue ? " is-over" : "") + '">⏰ ' + esc(task.text) + (task.due ? ' · ' + esc(new Date(task.due).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : '') + '</div>' : '') +
      '<div class="pl-time' + (fresh ? " is-fresh" : "") + (late ? " is-late" : "") + '">🕒 ' + esc(when(x.created_at)) + ' · ' + esc(ago(x.created_at)) + (late ? ' · javob kutmoqda!' : '') + (unread ? ' <b class="pl-unr">🔴 ' + (lm && lm.unread ? lm.unread + ' ' : '') + 'yangi xabar</b>' : '') + '</div>' +
      '<div class="pl-foot"><span class="pl-mgr"><span class="pl-av pl-av--s" style="background:' + colr(mgr || "x") + '">' + esc(initials(mgr || "—")) + '</span>' + esc(mgr || "tayinlanmagan") + '</span>' +
        '<span class="pl-acts">' + (waLink(x.phone) ? '<a href="' + waLink(x.phone) + '" target="_blank" rel="noopener" title="WhatsApp" data-stop>💬</a>' : '') +
        '<button type="button" title="Ko\'chirish" data-move="' + x.id + '">⇄</button><button type="button" title="Ochish" data-open="' + x.id + '">›</button></span></div>' +
      '<small class="pl-ref">' + esc(x.ref) + '</small></article>';
  }

  function column(st, list, draggable) {
    var sum = list.reduce(function (a, x) { return a + amount(x); }, 0);
    return '<div class="pl-col" data-col="' + st.k + '"' + (draggable ? ' data-drop="1"' : '') + ' style="--c:' + (st.c || "#999") + '">' +
      '<header><div><i></i><b>' + esc(st.t) + '</b><span class="pl-n">' + list.length + '</span></div><small>' + money(sum) + '</small></header>' +
      (st.k === "new" ? quickBox() : '') +
      '<div class="pl-list">' + (list.length ? list.map(card).join("") : '<p class="pl-empty">Bu bosqichda lid yo\'q</p>') + '</div></div>';
  }

  function toolbar() {
    return '<div class="pl-bar">' +
      '<div class="pl-seg2"><button data-board="pre" class="' + (S.board === "pre" ? "is-on" : "") + '">🎯 Sotuvgacha</button><button data-board="post" class="' + (S.board === "post" ? "is-on" : "") + '">✈ Sotuvdan keyin</button></div>' +
      '<div class="pl-seg2"><button data-view="list">☰ Ro\'yxat</button><button data-view="funnel" class="is-on">▦ Voronka</button></div>' +
      '<div class="pl-seg2"><button data-seg="" class="' + (!S.seg ? "is-on" : "") + '">Hammasi</button><button data-seg="b2c" class="' + (S.seg === "b2c" ? "is-on" : "") + '">B2C</button><button data-seg="b2b" class="' + (S.seg === "b2b" ? "is-on" : "") + '">B2B</button></div>' +
      '<input id="pl-q" type="search" placeholder="Ism, telefon, MR-raqam, kompaniya…" value="' + esc(S.q) + '">' +
      '<span class="pl-count" id="pl-count"></span>' +
      '<button type="button" class="pl-closed-t' + (S.showClosed ? " is-on" : "") + '" id="pl-closed-t">Yopilganlar</button>' +
      (A.role === "admin" ? '<button type="button" class="pl-closed-t" id="pl-chan">🔌 Kanallar</button>' : '') + '</div>' +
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
  // ---- payment by drag: «Avans to'landi» / «To'landi» → confirm the money, the client gets the automatic e-mail ----
  function addDays(d, n) { var t = new Date(d + "T12:00:00"); if (isNaN(t)) return ""; t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); }
  function fullNow(x) { return !!x.start_date && addDays(x.start_date, -14) <= new Date().toISOString().slice(0, 10); }
  function newKey() { var a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, function (n) { return ("0" + n.toString(16)).slice(-2); }).join(""); }
  function payModal(x, target) {
    var tot = +x.price_total || 0, paid0 = +x.paid_total || 0, dep = fullNow(x) ? tot : Math.round(tot * 0.3);
    var need = target === "paid" ? Math.max(0, tot - paid0) : Math.max(0, dep - paid0);
    var mail = x.email || "";
    return new Promise(function (res) {
      var w = document.createElement("div"); w.className = "pl-modal";
      w.innerHTML = '<div class="pl-modal__box"><h3>💳 To\'lovni tasdiqlash — ' + esc(x.ref) + '</h3>' +
        '<p class="p-sub">' + esc(x.contact_name || "") + ' · jami narx <b>' + esc(P.money(tot)) + '</b> · to\'langan ' + esc(P.money(paid0)) +
        (target === "paid" ? ' · <b>qolgan to\'liq summa</b>' : ' · <b>oldindan to\'lov (' + (fullNow(x) ? "100% — safarga 14 kundan kam" : "30%") + ')</b>') + '</p>' +
        '<div class="pl-form"><label>Tushgan summa (USD) *<input id="pm-a" type="number" min="1" step="0.01" value="' + (need || "") + '"></label>' +
        '<label>Sana<input id="pm-d" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label>' +
        '<label class="pl-form__full">Usul<select id="pm-m"><option value="bank">Bank o\'tkazmasi</option><option value="card">Karta (Visa/Mastercard)</option><option value="cash">Naqd</option><option value="other">Boshqa</option></select></label></div>' +
        '<p class="pl-warn">⚠ Faqat pul hisobga <b>haqiqatan tushgan</b> bo\'lsa tasdiqlang. ' + (mail ? 'Mijozga (' + esc(mail) + ') avtomatik xat ketadi: ' + (target === "paid" ? '«to\'liq to\'lov qabul qilindi» + vaucherlar.' : '«oldindan to\'lov qabul qilindi».') : 'Mijozning e-maili yo\'q — xat ketmaydi, o\'zingiz xabar bering.') + '</p>' +
        '<p class="p-sub">UZS yoki EUR\'da tushgan bo\'lsa — kartani ochib «To\'lov» bo\'limida MB kursi bilan kiriting.</p>' +
        '<div class="msg" id="pm-msg"></div><div class="p-actions"><button class="btn btn--outline btn--sm" data-r="0">Bekor</button><button class="btn btn--outline btn--sm" data-r="card">Kartani ochish</button><button class="btn btn--gold btn--sm" data-r="1">✅ To\'lov tushdi — tasdiqlash</button></div></div>';
      document.body.appendChild(w);
      $$("[data-r]", w).forEach(function (b) { b.onclick = function () {
        if (b.dataset.r === "1") { var a = +$("#pm-a", w).value; if (!(a > 0)) return P.msg("#pm-msg", "Summani kiriting", "err"); w.remove(); return res({ a: a, d: $("#pm-d", w).value, m: $("#pm-m", w).value, paid0: paid0, tot: tot, dep: dep }); }
        w.remove(); res(b.dataset.r === "card" ? "card" : null);
      }; });
    });
  }
  async function payDrop(x, st) {
    if (!(+x.price_total > 0)) { toast("Avval narxni kiriting — kartadagi «To'lov» bo'limida"); return A.openRequest(x.id).then(function () { var p = document.getElementById("pay-card"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); }); }
    var r = await payModal(x, st.k);
    if (r === "card") return A.openRequest(x.id).then(function () { var p = document.getElementById("pay-card"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); });
    if (!r) return;
    var ins = await sb.from("payments").insert({ ref_kind: "request", ref_id: x.id, amount: r.a, currency: "USD", amount_orig: r.a, rate: null, paid_on: r.d, method: r.m });
    if (ins.error) return toast("Xato: " + ins.error.message);
    var paid = Math.round((r.paid0 + r.a) * 100) / 100, stt = paid >= r.tot - 0.5 ? "paid" : paid >= r.dep - 0.5 ? "deposit_paid" : "awaiting_payment";
    var patch = { paid_total: paid, status: stt, updated_at: new Date().toISOString(), balance_due: x.balance_due || (x.start_date ? (fullNow(x) ? new Date().toISOString().slice(0, 10) : addDays(x.start_date, -14)) : null) };
    if (!x.voucher_key) patch.voucher_key = newKey();
    if (stt === "paid") { patch.status = "confirmed"; patch.voucher_at = new Date().toISOString(); }
    var d = Object.assign({}, x.details || {}); delete d.stage; d.stage_at = new Date().toISOString(); patch.details = d;
    var u = await sb.from("site_requests").update(patch).eq("id", x.id);
    if (u.error) return toast("Xato: " + u.error.message);
    Object.assign(x, patch);
    toast(stt === "awaiting_payment" ? "To'lov yozildi (" + P.money(r.a) + "), lekin hali yetarli emas — lid «30% kutilmoqda» da qoldi" : x.ref + " → " + (stt === "paid" ? "To'landi ✅ — mijozga vaucher xati ketdi" : "Avans to'landi ✅ — mijozga xabar ketdi"));
    render();
  }

  async function move(id, k) {
    var x = S.rows.filter(function (r) { return r.id === id; })[0], st = stageBy(k);
    if (!x || !st || colOf(x) === k) return;
    if (st.pay) return payDrop(x, st);
    var patch = { status: st.st, updated_at: new Date().toISOString() };
    if (st.ask === "pay30") {
      if (!(+x.price_total > 0)) { toast("Avval narxni kiriting — mijozga narxsiz to'lov xati ketmasin"); return A.openRequest(id).then(function () { var p = document.getElementById("pay-card"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); }); }
      if (!(await modal("«30% kutilmoqda» ga o'tkazilsinmi?", "Mijozga " + (x.email ? "(" + x.email + ") " : "") + "narx (" + P.money(+x.price_total) + ") va to'lov ma'lumotlari bilan avtomatik xat ketadi.", null))) return;
    }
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

  function panBoard(b) {           // drag the empty background left/right to see the other stages
    var down = false, x0 = 0, s0 = 0;
    b.addEventListener("mousedown", function (e) { if (e.target.closest(".pl-card,button,input,select,textarea,a,.pl-qf")) return; down = true; x0 = e.pageX; s0 = b.scrollLeft; b.classList.add("is-pan"); });
    window.addEventListener("mouseup", function () { down = false; b.classList.remove("is-pan"); });
    b.addEventListener("mousemove", function (e) { if (!down) return; e.preventDefault(); b.scrollLeft = s0 - (e.pageX - x0); });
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
    bindQuick(box);
    $$(".pl-board", box).forEach(panBoard);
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
  var SOURCES = ["Telegram", "WhatsApp", "Instagram", "Telefon qo'ng'irog'i", "E-mail", "Sayt", "Tanish / tavsiya", "Ofis", "Facebook", "Boshqa"];
  // Omon-style inline quick add at the top of «Yangi lid»: name + source required, the rest optional
  function quickBox() {
    return '<button type="button" class="pl-quick" id="pl-quick">＋ Tez qo\'shish</button>' +
      '<div class="pl-qf" id="pl-qf" hidden>' +
      '<input id="qf-name" maxlength="120" placeholder="Ism *">' +
      '<input id="qf-ph" maxlength="40" placeholder="+998901234567" inputmode="tel">' +
      '<input id="qf-tg" maxlength="60" placeholder="@username">' +
      '<select id="qf-src"><option value="">Manba (qayerdan keldi) *</option>' + SOURCES.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join("") + '</select>' +
      '<input id="qf-what" maxlength="160" placeholder="Nima so\'rayapti: Samarqand turi, Amirsoy…">' +
      '<div class="msg" id="qf-m"></div>' +
      '<div class="pl-qf__btns"><button type="button" class="pl-qf__x" id="qf-x">Bekor</button><button type="button" class="pl-qf__ok" id="qf-ok">＋ Qo\'shish</button></div>' +
      '<button type="button" class="pl-qf__more" id="qf-more">Batafsil forma (B2B, sana, kishi soni…)</button></div>';
  }
  function newRef() { return "MR-" + String(new Date().getFullYear()).slice(2) + "-M" + Date.now().toString(36).slice(-5).toUpperCase(); }
  function phoneOk(v) { return !v || /^\+?[\d\s()-]{7,20}$/.test(v); }
  async function saveLead(row, mgrPick) {
    if (A.role !== "admin") row.assigned_to = A.me && A.me.id;          // a manager's card is always his own
    else if (mgrPick) row.assigned_to = mgrPick;
    var r = await sb.from("site_requests").insert(row).select("*").single();
    if (r.error) throw r.error;
    S.rows.unshift(r.data); render(); toast("Qo'shildi: " + r.data.ref + " — «Yangi lid»");
    return r.data;
  }
  function bindQuick(box) {
    var b = $("#pl-quick", box), f = $("#pl-qf", box); if (!b || !f) return;
    b.onclick = function () { b.hidden = true; f.hidden = false; $("#qf-name", f).focus(); };
    $("#qf-x", f).onclick = function () { f.hidden = true; b.hidden = false; };
    $("#qf-more", f).onclick = quickAdd;
    $("#qf-ok", f).onclick = async function () {
      var g = function (id) { return ($("#" + id, f).value || "").trim(); }, tg = g("qf-tg").replace(/^@?/, "@");
      if (!g("qf-name") || !g("qf-src")) return P.msg("#qf-m", "Ism va manba majburiy", "err");
      if (!phoneOk(g("qf-ph"))) return P.msg("#qf-m", "Telefon raqami noto'g'ri", "err");
      this.disabled = true;
      try {
        await saveLead({ ref: newRef(), kind: "service", service: "partner", contact_name: g("qf-name"), phone: g("qf-ph") || "—", email: null, segment: "b2c",
          lang: "uz", messenger: g("qf-src"), message: null,
          details: { what: g("qf-what") || undefined, source: g("qf-src"), telegram: tg.length > 1 ? tg : undefined, manual: true } });
      } catch (e) { this.disabled = false; return P.msg("#qf-m", P.err(e), "err"); }
    };
  }

  async function quickAdd() {
    var mg = A.role === "admin" && A.mgrSelect ? await A.mgrSelect("", "fq-mgr") : "";
    var w = document.createElement("div"); w.className = "pl-modal";
    w.innerHTML = '<div class="pl-modal__box pl-modal__box--wide"><h3>＋ Yangi lid</h3><p class="p-sub">Telefon, Instagram, e-mail yoki xorijiy agentlikdan kelgan so\'rovni qo\'lda kiriting.</p>' +
      '<div class="pl-form">' +
      '<label>Turi<select id="fq-seg"><option value="b2c">B2C — turist</option><option value="b2b">B2B — tur agentlik</option></select></label>' +
      '<label>Ism *<input id="fq-name" maxlength="120"></label>' +
      '<label>Kompaniya (B2B)<input id="fq-co" maxlength="160"></label>' +
      '<label>Telefon / WhatsApp<input id="fq-ph" maxlength="40" placeholder="+998 …"></label>' +
      '<label>E-mail<input id="fq-em" type="email" maxlength="160"></label>' +
      '<label>Telegram<input id="fq-tg" maxlength="60" placeholder="@username"></label>' +
      '<label>Nima so\'rayapti<input id="fq-what" maxlength="160" placeholder="Masalan: Classic Uzbekistan, Amirsoy kombo"></label>' +
      '<label>Kishi soni<input id="fq-pax" type="number" min="1" max="500"></label>' +
      '<label>Sayohat sanasi<input id="fq-date" type="date"></label>' +
      '<label>Manba *<select id="fq-src"><option value="">— tanlang —</option>' + SOURCES.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join("") + '</select></label>' +
      (mg ? '<label>Menejer' + mg + '</label>' : '') +
      '<label class="pl-form__full">Izoh<textarea id="fq-msg" rows="3" maxlength="3000"></textarea></label>' +
      '<label class="pl-form__full pl-form__chk"><input type="checkbox" id="fq-mail"> Mijozga avtomatik «so\'rovingiz qabul qilindi» xati ketsin (e-mail bo\'lsa)</label>' +
      '</div><div class="msg" id="fq-m"></div><div class="p-actions"><button class="btn btn--outline btn--sm" id="fq-x">Bekor</button><button class="btn btn--gold btn--sm" id="fq-ok">Qo\'shish</button></div></div>';
    document.body.appendChild(w);
    $("#fq-x", w).onclick = function () { w.remove(); };
    $("#fq-ok", w).onclick = async function () {
      var g = function (id) { return ($("#" + id, w).value || "").trim(); };
      if (!g("fq-name") || !g("fq-src")) return P.msg("#fq-m", "Ism va manba majburiy", "err");
      if (!phoneOk(g("fq-ph"))) return P.msg("#fq-m", "Telefon raqami noto'g'ri", "err");
      if (g("fq-seg") === "b2b" && !g("fq-co")) return P.msg("#fq-m", "B2B uchun kompaniya nomini yozing", "err");
      var mail = $("#fq-mail", w).checked, em = g("fq-em") || null;
      var row = { ref: newRef(), kind: "service", service: "partner",
        contact_name: g("fq-name"), phone: g("fq-ph") || "—", email: mail ? em : null, segment: g("fq-seg"), company: g("fq-co") || null, pax: Number(g("fq-pax")) || null,
        start_date: g("fq-date") || null, message: g("fq-msg") || null, lang: "uz", messenger: g("fq-src"),
        details: { what: g("fq-what") || undefined, source: g("fq-src"), telegram: g("fq-tg") ? g("fq-tg").replace(/^@?/, "@") : undefined, contact_email: (!mail && em) ? em : undefined, manual: true } };
      this.disabled = true;
      try { await saveLead(row, $("#fq-mgr", w) ? g("fq-mgr") : ""); } catch (e) { this.disabled = false; return P.msg("#fq-m", P.err(e), "err"); }
      w.remove();
    };
  }

  // ---- conversation history on the request card (all channels) -------------------------------
  function stripQuoted(t) {
    var L = String(t || "").replace(/\r/g, "").split("\n"), out = [];
    for (var i = 0; i < L.length; i++) {
      var l = L[i];
      if (/^\s*>/.test(l)) continue;
      if (/^(On|В|Пн|Вт|Ср|Чт|Пт|Сб|Вс|Le|Am|El)\b.{4,160}(wrote|написал|пишет|a écrit|schrieb|escribió)[^\n]*:\s*$/i.test(l)) break;
      if (/^-{2,}\s*(Original Message|Исходное сообщение|Пересылаемое)/i.test(l) || /^_{8,}$/.test(l.trim()) || (i > 2 && /^From:\s.+/.test(l))) break;
      out.push(l);
    }
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  A.leadThread = async function (x, holder) {
    if (!holder) return;
    var r = await sb.from("lead_messages").select("*").eq("request_id", x.id).order("sent_at", { ascending: true }).limit(500);
    if (r.error) { holder.innerHTML = ""; return; }
    var L = r.data || [], d = x.details || {};
    var em = x.email || d.contact_email, thr = L.filter(function (m) { return m.channel === "email" && m.thread_key; }).map(function (m) { return m.thread_key; }).pop();
    var h = '<div class="p-card pl-thread"><div class="pl-thread__head"><h3>💬 Yozishmalar tarixi <small class="p-sub">(' + L.length + ')</small></h3><div class="p-actions" style="margin:0">' +
      (thr ? '<a class="btn btn--outline btn--sm" target="_blank" rel="noopener" href="https://mail.google.com/mail/u/?authuser=moviynomad4214@gmail.com#all/' + esc(thr) + '">✉️ Gmail\'da javob yozish</a>' : (em ? '<a class="btn btn--outline btn--sm" href="mailto:' + esc(em) + '">✉️ Xat yozish</a>' : '')) + '</div></div>';
    if (!L.length) h += '<p class="p-sub">Hali yozishma yo\'q. Mijoz Gmail (keyin Telegram, WhatsApp, Instagram) orqali yozsa, xabarlar shu yerda chiqadi.</p>';
    else {
      var day = "";
      h += '<div class="pl-msgs">' + L.map(function (m) {
        var dt = new Date(m.sent_at), dd = dt.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }), sep = dd !== day ? '<div class="pl-day">' + esc(dd) + '</div>' : ""; day = dd;
        var body = m.channel === "email" ? stripQuoted(m.body) : String(m.body || ""), full = String(m.body || "");
        var long = body.length > 700;
        return sep + '<div class="pl-msg pl-msg--' + m.direction + (m.direction === "in" && !m.read_at ? " is-new" : "") + '">' +
          '<div class="pl-msg__meta">' + CH[m.channel] + ' ' + esc(CHN[m.channel]) + ' · ' + (m.direction === "in" ? esc(m.from_name || m.from_addr || "Mijoz") : "Biz → " + esc(String(m.to_addr || "").slice(0, 60))) + ' · ' + dt.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) + '</div>' +
          (m.subject ? '<b class="pl-msg__subj">' + esc(m.subject) + '</b>' : '') +
          '<div class="pl-msg__body' + (long ? " is-clip" : "") + '">' + esc(body || "(matn yo'q)") + '</div>' +
          (long || full.length > body.length + 40 ? '<button type="button" class="pl-more" data-full="' + m.id + '">To\'liq ko\'rish</button>' : '') +
          ((m.attachments || []).length ? '<div class="pl-att">📎 ' + m.attachments.map(esc).join(", ") + '</div>' : '') +
          (m.send_status ? '<div class="pl-st pl-st--' + m.send_status + '">' + (m.send_status === "queued" ? "⏳ navbatda — 1 daqiqa ichida yuboriladi" : m.send_status === "sent" ? "✓ yuborildi" + (m.author_name ? " · " + esc(m.author_name) : "") : "⚠ yuborilmadi: " + esc(m.send_error || "")) + '</div>' : '') + '</div>';
      }).join("") + '</div>';
    }
    // ---- reply box: one window for every channel ----
    var lastIn = L.filter(function (m) { return m.direction === "in"; }).pop();
    var chans = [
      { k: "email", ok: !!em, why: "mijozning e-maili yo'q" },
      { k: "telegram", ok: false, why: "ulanmagan" }, { k: "whatsapp", ok: false, why: "ulanmagan" }, { k: "instagram", ok: false, why: "ulanmagan" }
    ];
    var def = (lastIn && chans.filter(function (c) { return c.k === lastIn.channel && c.ok; })[0]) || chans.filter(function (c) { return c.ok; })[0];
    var me = (A.me && (A.me.full_name || A.me.email)) || "Moviy Nomad";
    h += '<div class="pl-compose"><div class="pl-compose__top"><span>Javob kanali:</span>' + chans.map(function (c) {
        return '<label class="pl-ch' + (c.ok ? "" : " is-off") + '" title="' + (c.ok ? "" : esc(c.why)) + '"><input type="radio" name="pl-ch" value="' + c.k + '"' + (def && def.k === c.k ? " checked" : "") + (c.ok ? "" : " disabled") + '> ' + CH[c.k] + ' ' + CHN[c.k] + (c.ok ? "" : ' <small>(' + esc(c.why) + ')</small>') + '</label>';
      }).join("") + '</div>' +
      (def ? '<textarea id="pl-reply" rows="4" maxlength="20000" placeholder="Mijozga javob yozing… (mijoz tilida)"></textarea>' +
        '<div class="pl-compose__bot"><small class="p-sub">Imzo avtomatik qo\'shiladi: «' + esc(me) + ' · Moviy Nomad»' + (em ? ' · kimga: ' + esc(em) : '') + '</small><button type="button" class="btn btn--gold btn--sm" id="pl-send">Yuborish ➤</button></div><div class="msg" id="pl-sm"></div>'
        : '<p class="p-sub">Bu mijozga portaldan yozish uchun kanal yo\'q: kartochkaga e-mail kiriting yoki kanal ulanishini kuting.</p>') + '</div>';
    holder.innerHTML = h + '</div>';
    var sendBtn = $("#pl-send", holder);
    if (sendBtn) sendBtn.onclick = async function () {
      var ch = ($("input[name=pl-ch]:checked", holder) || {}).value, txt = $("#pl-reply", holder).value.trim();
      if (!txt) return P.msg("#pl-sm", "Javob matnini yozing", "err");
      if (ch !== "email") return P.msg("#pl-sm", "Bu kanal hali ulanmagan", "err");
      var lastMail = L.filter(function (m) { return m.channel === "email"; }).pop(), subj = lastMail && lastMail.subject ? (/^re:/i.test(lastMail.subject) ? lastMail.subject : "Re: " + lastMail.subject) : "Moviy Nomad — " + (x.ref || "");
      this.disabled = true;
      var row = { request_id: x.id, channel: "email", direction: "out", to_addr: em, subject: subj, thread_key: lastMail ? lastMail.thread_key : null,
        body: txt + "\n\n—\n" + me + "\nMoviy Nomad · Uzbekistan DMC\nmoviy-travel.uz", send_status: "queued", from_name: me, author_name: me, sent_at: new Date().toISOString() };
      var r2 = await sb.from("lead_messages").insert(row);
      if (r2.error) { this.disabled = false; return P.msg("#pl-sm", P.err(r2.error), "err"); }
      if (x.status === "new") {      // first answer → the lead moves to «Aloqa o'rnatildi»
        var dd = Object.assign({}, x.details || {}, { stage: "contacted", stage_at: new Date().toISOString() });
        await sb.from("site_requests").update({ status: "in_progress", details: dd, updated_at: new Date().toISOString() }).eq("id", x.id);
        x.status = "in_progress"; x.details = dd;
      }
      A.leadThread(x, holder);
      var tries = 0, poll = setInterval(function () { tries++; if (!document.body.contains(holder) || tries > 8) return clearInterval(poll); var t = $("#pl-reply", holder); if (t && t.value.trim()) return; A.leadThread(x, holder); }, 30000);
    };
    $$("[data-full]", holder).forEach(function (b) { b.onclick = function () { var m = L.filter(function (z) { return z.id === b.dataset.full; })[0]; var el = b.previousElementSibling; el.classList.remove("is-clip"); el.textContent = m.body || ""; b.remove(); }; });
    var unread = L.filter(function (m) { return m.direction === "in" && !m.read_at; }).map(function (m) { return m.id; });
    if (unread.length) await sb.from("lead_messages").update({ read_at: new Date().toISOString() }).in("id", unread);
  };

  // ---- channels: how leads arrive (founder only) --------------------------------------------
  async function channels() {
    var r = await sb.from("inbox_settings").select("*").eq("id", 1).maybeSingle();
    var w = document.createElement("div"); w.className = "pl-modal";
    if (r.error || !r.data) { w.innerHTML = '<div class="pl-modal__box"><h3>🔌 Kanallar</h3><div class="msg msg--err">' + esc(r.error ? r.error.message : "Sozlama topilmadi — SQL (supabase/inbox_gmail.sql) ishga tushirilmagan") + '</div><div class="p-actions"><button class="btn btn--outline btn--sm" data-x>Yopish</button></div></div>'; document.body.appendChild(w); $("[data-x]", w).onclick = function () { w.remove(); }; return; }
    var st = r.data, ok = st.gmail_last && Date.now() - new Date(st.gmail_last) < 20 * 60e3;
    var code = gmailScript(st.gmail_key);
    w.innerHTML = '<div class="pl-modal__box pl-modal__box--wide"><h3>🔌 Lidlar qayerdan tushadi</h3>' +
      '<table class="tbl"><tr><th>✉️ Gmail (moviynomad4214)</th><td>' + (st.gmail_last ? (ok ? '✅ ishlayapti' : '⚠ oxirgi ulanish eski') + ' · oxirgi: ' + new Date(st.gmail_last).toLocaleString("ru-RU") + ' · jami xabar: ' + st.gmail_count : '⏳ hali ulanmagan') + '</td></tr>' +
      '<tr><th>✈ Telegram (@moviy_safina)</th><td>' + (st.tg_connected ? '✅ ulangan' + (st.tg_owner ? ' (' + esc(st.tg_owner) + ')' : '') + (st.tg_last ? ' · oxirgi: ' + new Date(st.tg_last).toLocaleString("ru-RU") : '') + ' · jami xabar: ' + (st.tg_count || 0) : '⏳ hali ulanmagan — pastdagi «Telegram\'ni ulash» ga qarang') + '</td></tr><tr><th>📱 WhatsApp</th><td>keyingi bosqich (Meta)</td></tr><tr><th>📷 Instagram</th><td>keyingi bosqich (Meta)</td></tr></table>' +
      '<h3 style="margin-top:16px">✉️ Gmail\'ni ulash (bir marta, 5 daqiqa)</h3><ol class="pl-steps">' +
      '<li><b>moviynomad4214@gmail.com</b> akkauntida <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → Yangi loyiha</a> oching.</li>' +
      '<li>U yerdagi hamma matnni o\'chirib, pastdagi kodni to\'liq qo\'ying (<b>Kodni nusxa olish</b> tugmasi). Loyiha nomini «Moviy Nomad lidlar» deb qo\'ying va 💾 saqlang.</li>' +
      '<li>Yuqoridagi funksiyalar ro\'yxatidan <b>setup</b> ni tanlab, <b>▶ Run</b> bosing.</li>' +
      '<li>Google ruxsat so\'raydi: <b>Review permissions</b> → moviynomad4214 akkaunti → <b>Advanced</b> → <b>Go to Moviy Nomad lidlar</b> → <b>Allow</b>. (Skript faqat shu pochtani o\'qiydi va xatlarni portalga yuboradi.)</li>' +
      '<li>Tayyor. Har 5 daqiqada yangi xatlar «Yangi lid» ga tushadi, eski mijozning xati uning kartochkasiga qo\'shiladi. Oxirgi 3 kunlik xatlar darhol tushadi.</li></ol>' +
      '<h3 style="margin-top:16px">✈ Telegram\'ni ulash (@moviy_safina, 3 qadam)</h3><ol class="pl-steps">' +
      '<li><b>@moviy_safina</b> akkauntida <b>Telegram Premium</b> yoqilgan bo\'lishi kerak (Sozlamalar → Telegram Premium). Busiz Telegram bot ulashga ruxsat bermaydi.</li>' +
      '<li>Botni yaratgan akkauntda <b>@BotFather</b> → /mybots → <b>@moviynomad_partners_bot</b> → Bot Settings → <b>Business Mode</b> → <b>Turn on</b>.</li>' +
      '<li>@moviy_safina telefonida: <b>Sozlamalar → Telegram Business → Chat-botlar</b> → <b>@moviynomad_partners_bot</b> ni yozing → «Barcha shaxsiy chatlar» → <b>Qo\'shish</b>. «Javob berish» ruxsati shart emas — bot faqat o\'qiydi.</li></ol>' +
      '<p class="p-sub">Ulangach, shu oynada «✅ ulangan» chiqadi. Mijozlar bilan yozishmalar, Safinaning javoblari ham, kartochkalarga o\'zi tushadi; yangi odam yozsa — «Yangi lid». Bot mijozga hech narsa yozmaydi, mijoz uni ko\'rmaydi.</p>' +
      '<h3 style="margin-top:16px">✉️ Gmail kodi (v2 — portaldan javob yuborish bilan)</h3>' +
      '<p class="p-sub"><b>Avval o\'rnatgan bo\'lsangiz:</b> script.google.com → «moviy_nomad lidlari» → eski kodni to\'liq o\'chirib, shu yangi kodni qo\'ying → 💾 → <b>setup</b> → ▶ Run → yangi ruxsatlarga <b>Allow</b> (xat yuborish ruxsati qo\'shiladi).</p>' +
      '<div class="p-actions"><button class="btn btn--gold btn--sm" id="pl-copy">📋 Kodni nusxa olish</button><span class="p-sub" id="pl-copied"></span></div>' +
      '<textarea class="pl-code" readonly rows="10">' + esc(code) + '</textarea>' +
      '<p class="p-sub">Kodda maxfiy kalit bor — uni boshqalarga yubormang. Kalit faqat shu portalga xat yuborishga ruxsat beradi.</p>' +
      '<div class="p-actions"><button class="btn btn--outline btn--sm" data-x>Yopish</button></div></div>';
    document.body.appendChild(w);
    $("[data-x]", w).onclick = function () { w.remove(); };
    $("#pl-copy", w).onclick = function () { var t = $(".pl-code", w); t.select(); try { navigator.clipboard.writeText(code); } catch (e) { document.execCommand("copy"); } $("#pl-copied", w).textContent = "✅ Nusxa olindi"; };
  }
  function gmailScript(key) {
    var c = window.MN_SB || {}, base = (c.url || "https://qlytfxwxauvlrbfnwzod.supabase.co") + "/rest/v1/rpc/", anon = c.anonKey || "";
    return [
      "// Moviy Nomad — Gmail ↔ admin portal (v2). Kelgan xatlar har 5 daqiqada portalga tushadi,",
      "// portalda yozilgan javoblar har 1 daqiqada shu pochtadan yuboriladi. O'zgartirmang.",
      "var BASE = '" + base + "';",
      "var ANON = '" + anon + "';",
      "var KEY = '" + key + "';",
      "",
      "function setup() {",
      "  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });",
      "  ScriptApp.newTrigger('moviyNomadSync').timeBased().everyMinutes(5).create();",
      "  ScriptApp.newTrigger('moviyNomadSend').timeBased().everyMinutes(1).create();",
      "  moviyNomadSend();",
      "  moviyNomadSync();",
      "}",
      "",
      "function rpc(name, body) {",
      "  body.p_key = KEY;",
      "  var r = UrlFetchApp.fetch(BASE + name, { method: 'post', contentType: 'application/json', muteHttpExceptions: true,",
      "    headers: { apikey: ANON, Authorization: 'Bearer ' + ANON }, payload: JSON.stringify(body) });",
      "  if (r.getResponseCode() >= 300) throw new Error('Portal: ' + r.getContentText().slice(0, 300));",
      "  var t = r.getContentText(); return t ? JSON.parse(t) : null;",
      "}",
      "",
      "function moviyNomadSync() {",
      "  var lock = LockService.getScriptLock(); if (!lock.tryLock(30000)) return;",
      "  try {",
      "    var P = PropertiesService.getScriptProperties(), since = Number(P.getProperty('since') || 0), started = Date.now();",
      "    var from = since ? since - 15 * 60 * 1000 : started - 3 * 24 * 3600 * 1000;",
      "    var q = ' after:' + Math.floor(from / 1000);",
      "    var me = Session.getEffectiveUser().getEmail().toLowerCase(), out = [], seen = {};",
      "    [['in', 'in:inbox category:primary -from:me'], ['out', 'in:sent']].forEach(function (p) {",
      "      GmailApp.search(p[1] + q, 0, 100).forEach(function (t) {",
      "        t.getMessages().forEach(function (m) {",
      "          if (m.getDate().getTime() < from || seen[m.getId()]) return;",
      "          var mine = m.getFrom().toLowerCase().indexOf(me) > -1;",
      "          if ((p[0] === 'out') !== mine) return;",
      "          seen[m.getId()] = 1;",
      "          out.push({ id: m.getId(), thread: t.getId(), dir: p[0], from: m.getFrom(), from_name: m.getFrom().replace(/<.*>/, '').replace(/\"/g, '').trim(),",
      "            to: m.getTo(), subject: m.getSubject(), body: m.getPlainBody().slice(0, 20000), date: m.getDate().toISOString(),",
      "            attachments: m.getAttachments().map(function (a) { return a.getName(); }) });",
      "        });",
      "      });",
      "    });",
      "    for (var i = 0; i < out.length; i += 20) rpc('inbox_ingest', { p_channel: 'email', p_msgs: out.slice(i, i + 20) });",
      "    P.setProperty('since', String(started));",
      "  } finally { lock.releaseLock(); }",
      "}",
      "",
      "function moviyNomadSend() {",
      "  var lock = LockService.getScriptLock(); if (!lock.tryLock(1000)) return;",
      "  try {",
      "    var me = Session.getEffectiveUser().getEmail().toLowerCase(), list = rpc('inbox_outbox_take', {}) || [];",
      "    list.forEach(function (x) {",
      "      try {",
      "        var th = x.thread ? GmailApp.getThreadById(x.thread) : null;",
      "        if (th) {",
      "          // javob faqat mijozning o'zi yozgan xatga (suhbatdagi boshqa firmalarga emas)",
      "          var msgs = th.getMessages(), last = null, to = String(x.to || '').toLowerCase();",
      "          for (var i = msgs.length - 1; i >= 0; i--) if (to && msgs[i].getFrom().toLowerCase().indexOf(to) > -1) { last = msgs[i]; break; }",
      "          if (last) last.reply(x.body, { name: 'Moviy Nomad' });",
      "          else { GmailApp.sendEmail(x.to, x.subject || 'Moviy Nomad', x.body, { name: 'Moviy Nomad' }); Utilities.sleep(2000); th = (GmailApp.search('in:sent to:' + x.to + ' newer_than:1h', 0, 1) || [])[0] || null; }",
      "        } else {",
      "          GmailApp.sendEmail(x.to, x.subject || 'Moviy Nomad', x.body, { name: 'Moviy Nomad' });",
      "          Utilities.sleep(2000);",
      "          th = (GmailApp.search('in:sent to:' + x.to + ' newer_than:1h', 0, 1) || [])[0] || null;",
      "        }",
      "        var ext = null;",
      "        if (th) { th = GmailApp.getThreadById(th.getId()); var mm = th.getMessages(); for (var j = mm.length - 1; j >= 0; j--) if (mm[j].getFrom().toLowerCase().indexOf(me) > -1) { ext = mm[j].getId(); break; } }",
      "        rpc('inbox_outbox_done', { p_id: x.id, p_ok: true, p_err: null, p_ext: ext, p_thread: th ? th.getId() : null });",
      "      } catch (e) {",
      "        rpc('inbox_outbox_done', { p_id: x.id, p_ok: false, p_err: String(e && e.message || e), p_ext: null, p_thread: null });",
      "      }",
      "    });",
      "  } finally { lock.releaseLock(); }",
      "}"
    ].join("\n");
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
    if ($("#pl-chan")) $("#pl-chan").onclick = channels;
    $("#pl-closed-t").onclick = function () { S.showClosed = !S.showClosed; this.classList.toggle("is-on", S.showClosed); render(); };
    var tm; $("#pl-q").oninput = function () { var v = this.value; clearTimeout(tm); tm = setTimeout(function () { S.q = v.trim(); render(); }, 200); };
    try { await load(); } catch (e) { $("#rlist").innerHTML = '<div class="msg msg--err">' + esc(P.err(e)) + '</div>'; return; }
    render();
  };
})();
