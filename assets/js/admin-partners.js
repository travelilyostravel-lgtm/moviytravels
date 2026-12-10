/* Moviy Nomad — admin: partners (guides, drivers, hotels, other) and their reviews. Founder and managers approve. UI in Uzbek. */
(function () {
  var P = window.MNP, sb = P && P.sb, $ = P.$, $$ = P.$$, esc = P.esc, A = window.MNA = window.MNA || {};
  if (!sb) return;
  var KIND = { guide: "Gid", driver: "Haydovchi / transport", hotel: "Mehmonxona", other: "Boshqa xizmat" };
  var ST = { pending: "⏳ Tekshiruvda", approved: "✅ Saytda", rejected: "❌ Rad etilgan", paused: "⏸ Vaqtincha yopiq" };
  var DK = { license: "Litsenziya / guvohnoma", id: "Pasport / ID", car: "Texpasport", vehicle: "Texpasport (arizadan)", cert: "Sertifikat", other: "Boshqa", trip: "Sayyohlar bilan rasm", extra: "Qo'shimcha rasm", registration: "Davlat ro'yxatidan o'tganlik guvohnomasi", insurance: "Sug'urta polisi" };
  A.fixLabel = function (c) {
    var m = /^(pub|trip|salon):(\d+)\/(\d+)$/.exec(c);
    if (m) return ({ pub: "Kartochka / mashina rasmlari", trip: "Sayyohlar bilan rasmlar", salon: "Salon rasmlari (old va orqa o'rindiqlar)" })[m[1]] + ": " + m[2] + " / kamida " + m[3];
    if (/^note:/.test(c)) return "Kamchilik: " + c.slice(5);
    return { photo: "Asosiy rasm", license_no: "Guvohnoma / litsenziya raqami (to'g'ri raqam)", license_doc: "Guvohnoma / litsenziya rasmi",
      languages: "Tillar", cities: "Gidlik qiladigan shaharlar", birth_year: "Tug'ilgan yil", telegram: "Telegram", home: "Yashash joyi / yuridik manzil",
      tech_doc: "Texpasport rasmi", trunk: "Bagaj rasmi (bo'sh va toza)", reg_doc: "Davlat ro'yxatidan o'tganlik guvohnomasi", ins_doc: "Sug'urta polisi",
      inn: "STIR (INN)", email: "Kompaniya e-maili", vehicle: "Kamida 1 ta mashina qo'shilishi kerak", experience: "Haydash staji", veh_photos: "Har bir mashinaning o'z rasmlari — kamida 3 ta (tashqi ko'rinish, salon, bagaj)", old_car: "Mashina standarti: yengil mashina yoki miniven 10 yildan eski (mikroavtobus / avtobus 2010-yildan eski) yoki qabul qilinmaydigan model — o'chirish yoki almashtirish kerak" }[c] || c;
  };
  var NEED = { guide: { main: 1, pub: 3, trip: 10 }, driver: { main: 1, pub: 0, trip: 0 },   /* 07.12.2026: local driver — car photos are checked per car, travellers optional */ driver_co: { main: 1, pub: 3, trip: 0 }, hotel: { main: 1, pub: 8, trip: 0 }, other: { main: 1, pub: 3, trip: 10 } };
  var flt = "pending";
  function tgBtn(v) {
    v = String(v || "").trim(); if (!v) return "";
    var d = v.replace(/\D/g, ""), href = /^@/.test(v) ? "https://t.me/" + v.slice(1) : d.length >= 9 ? "https://t.me/+" + d : "";
    return href ? '<a class="btn btn--gold btn--sm" target="_blank" rel="noopener" href="' + href + '">✈ Telegram</a> ' : "";
  }
  function pub(p) { return p ? window.MN_SB.url + "/storage/v1/object/public/partner-photos/" + p : ""; }

  A.partnersBadge = async function () {
    var a = await sb.from("partners").select("id", { count: "exact", head: true }).eq("status", "pending");
    var r = await sb.from("partner_reviews").select("id", { count: "exact", head: true }).eq("status", "pending");
    var ch = await sb.from("partner_changes").select("id", { count: "exact", head: true }).eq("status", "pending");
    var n = (a.count || 0) + (r.count || 0) + (ch.count || 0), b = $('#tabs button[data-view="partners"]');
    if (b) b.textContent = "Hamkorlar" + (n ? " 🔴 " + n : "");
  };

  A.partners = async function () {
    A.show("partners");
    var box = $("#v-partners"); box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    var all = (await sb.from("partners").select("*").order("created_at", { ascending: false })).data || [];
    var rv = (await sb.from("partner_reviews").select("*, partners(name)").eq("status", "pending").order("created_at")).data || [];
    var cnt = {}; all.forEach(function (p) { cnt[p.status] = (cnt[p.status] || 0) + 1; });
    var list = all.filter(function (p) { return flt === "all" || p.status === flt; });
    var h = '<div class="p-card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><h2 style="margin:0">Hamkorlar</h2>' +
      '<div><a class="btn btn--outline btn--sm" target="_blank" rel="noopener" href="../partner/#reg">Ro\'yxatdan o\'tish sahifasi</a> <a class="btn btn--outline btn--sm" target="_blank" rel="noopener" href="../uz/partners.html">Saytda ko\'rish</a></div></div>' +
      '<p class="p-sub">Gid, haydovchi va mehmonxonalar o\'zlari ro\'yxatdan o\'tadi. Asoschi yoki menejer hujjat va rasmlarni tekshirib <b>Tasdiqlash</b>ni bosadi — shundan keyin kartochka saytda (bosh sahifada ham) chiqadi. Aloqa raqamlari saytda ko\'rinmaydi: mijoz so\'rovi bizga keladi.</p>' +
      '<div class="filters">' + [["pending", "Tekshiruvda"], ["approved", "Saytda"], ["paused", "Yopiq"], ["rejected", "Rad etilgan"], ["all", "Hammasi"]].map(function (f) { return '<button data-pf="' + f[0] + '" class="' + (flt === f[0] ? "is-on" : "") + '">' + f[1] + (f[0] !== "all" && cnt[f[0]] ? " (" + cnt[f[0]] + ")" : "") + '</button>'; }).join("") + '</div>' +
      (list.length ? '<table class="tbl" style="margin-top:10px"><thead><tr><th>Hamkor</th><th>Turi</th><th>Shahar</th><th>Reyting</th><th>Holat</th><th>Ro\'yxatdan</th></tr></thead><tbody>' + list.map(function (p) {
        return '<tr class="click" data-pid="' + p.id + '"><td><b>' + esc(p.name) + '</b>' + (p.tg_chat_id ? ' <span title="Telegram ulangan">📲</span>' : '') + (p.fix_deadline ? ' <span title="Tuzatish muddati">⏳</span>' : '') + (p.auto_paused ? ' <span title="Avtomatik olib tashlangan">🚫</span>' : '') + '<br><small>' + esc(p.email || "") + ' · ' + esc(p.phone || "") + '</small></td><td>' + esc(KIND[p.kind]) + '</td><td>' + esc(p.city || "") + '</td><td>' + (p.reviews_count ? "★ " + Number(p.rating).toFixed(1) + " (" + p.reviews_count + ")" : "—") + '</td><td>' + esc(ST[p.status]) + (p.resubmit_count ? '<br><small style="color:#b4541b">↻ qayta yuborilgan: ' + p.resubmit_count + '-marta</small>' : '') + (p.license_ok ? '<br><small>✓ litsenziya</small>' : '') + '</td><td><small>' + P.date(p.created_at) + '</small></td></tr>';
      }).join("") + '</tbody></table>' : '<p class="p-sub" style="margin-top:10px">Bu ro\'yxatda hech kim yo\'q.</p>') + '</div>';
    var chg = (await sb.from("partner_changes").select("id,partner_id,comment,created_at").eq("status", "pending").order("created_at")).data || [];
    if (chg.length) {
      var nm = {}; all.forEach(function (p) { nm[p.id] = p.name; });
      h = h.replace('<div class="filters">', '<div class="p-card" style="border:2px solid #e9b949;margin:12px 0"><h3 style="margin-top:0">✏ Kartochka o\'zgarishlari — tasdiq kutyapti (' + chg.length + ')</h3><table class="tbl"><tbody>' + chg.map(function (c) {
        return '<tr class="click" data-chg="' + c.id + '"><td><b>' + esc(nm[c.partner_id] || "—") + '</b><br><small>' + P.date(c.created_at) + '</small></td><td>' + esc(c.comment) + '</td><td style="white-space:nowrap"><button class="btn btn--gold btn--sm">Ko\'rish →</button></td></tr>';
      }).join("") + '</tbody></table></div><div class="filters">');
    }
    if (rv.length) h += '<div class="p-card" style="border:2px solid #e9b949"><h3>Tasdiq kutayotgan sharhlar (' + rv.length + ')</h3><table class="tbl"><tbody>' + rv.map(function (r) {
      return '<tr><td><b>' + esc(r.partners && r.partners.name) + '</b><br><small>' + "★".repeat(r.rating) + ' · ' + esc(r.name) + ' (' + esc(r.country || "") + ') · bron ' + esc(r.trip_ref) + '</small><p style="margin:4px 0 0">' + esc(r.body || "") + '</p></td><td style="white-space:nowrap"><button class="btn btn--green btn--sm" data-rok="' + r.id + '">Chiqarish</button> <button class="btn btn--outline btn--sm" data-rno="' + r.id + '">Rad etish</button></td></tr>';
    }).join("") + '</tbody></table><p class="p-sub">Sharhni faqat to\'langan safari bor sayyoh yoza oladi (bron raqami + e-mail tekshiriladi).</p></div>';
    h += await tgCard();
    box.innerHTML = h;
    bindTg();
    $$("[data-pf]", box).forEach(function (b) { b.onclick = function () { flt = b.dataset.pf; A.partners(); }; });
    $$("[data-pid]", box).forEach(function (tr) { tr.onclick = function () { A.partner(tr.dataset.pid); }; });
    $$("[data-chg]", box).forEach(function (tr) { tr.onclick = function () { A.partnerChange(+tr.dataset.chg); }; });
    $$("[data-rok]", box).forEach(function (b) { b.onclick = async function () { await sb.from("partner_reviews").update({ status: "approved" }).eq("id", b.dataset.rok); A.partnersBadge(); A.partners(); }; });
    $$("[data-rno]", box).forEach(function (b) { b.onclick = async function () { await sb.from("partner_reviews").update({ status: "rejected" }).eq("id", b.dataset.rno); A.partnersBadge(); A.partners(); }; });
    A.partnersBadge();
  };


  // ---- a partner's change request: before → after, approve or reject
  var F = [["name", "Ism / nomi"], ["city", "Asosiy shahar"], ["cities", "Gidlik qiladigan joylari"], ["languages", "Tillar"], ["specialties", "Yo'nalishlar"], ["price_day", "Narx"], ["price_note", "Narx izohi"],
    ["experience_years", "Tajriba (yil)"], ["birth_year", "Tug'ilgan yil"], ["home_area", "Yashash joyi (saytda)"], ["home_address", "To'liq manzil"], ["phone", "Telefon"], ["telegram", "Telegram"], ["whatsapp", "WhatsApp"],
    ["license_no", "Litsenziya / guvohnoma"], ["inn", "INN"], ["company", "Firma"], ["vehicle_type", "Mashina"], ["vehicle_seats", "O'rinlar"], ["vehicle_year", "Mashina yili"], ["hotel_stars", "Yulduz"], ["hotel_rooms", "Xonalar"], ["bio", "O'zi haqida"]];
  function show(v) { return Array.isArray(v) ? v.join(", ") : (v == null ? "" : String(v)); }
  A.partnerChange = async function (cid) {
    A.show("partners");
    var box = $("#v-partners"); box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    var c = (await sb.from("partner_changes").select("*").eq("id", cid).single()).data; if (!c) return A.partners();
    var p = (await sb.from("partners").select("*").eq("id", c.partner_id).single()).data, d = c.data || {};
    var rows = F.filter(function (f) { return f[0] in d && show(d[f[0]]).trim() !== show(p[f[0]]).trim() && !(show(d[f[0]]) === "" && p[f[0]] == null); }).map(function (f) {
      return '<tr><td><b>' + f[1] + '</b></td><td style="color:#b42323;text-decoration:line-through">' + esc(show(p[f[0]]) || "—") + '</td><td style="color:#23794a;font-weight:600">' + esc(show(d[f[0]]) || "—") + '</td></tr>';
    }).join("");
    var oldPh = p.photos || [], newPh = d.photos || [], added = newPh.filter(function (x) { return oldPh.indexOf(x) < 0; }), removed = oldPh.filter(function (x) { return newPh.indexOf(x) < 0; });
    var img = function (x, col) { return '<a href="' + pub(x) + '" target="_blank" rel="noopener"><img src="' + pub(x) + '" alt="" style="outline:3px solid ' + col + ';outline-offset:-3px"></a>'; };
    var ph = (d.photo && d.photo !== p.photo ? '<p><b>Asosiy rasm:</b> eski → yangi</p><div class="pgal">' + (p.photo ? img(p.photo, "#efa5a5") : '') + img(d.photo, "#9fd4b4") + '</div>' : '') +
      (added.length ? '<p><b>Qo\'shilgan rasmlar (' + added.length + '):</b></p><div class="pgal">' + added.map(function (x) { return img(x, "#9fd4b4"); }).join("") + '</div>' : '') +
      (removed.length ? '<p><b>O\'chirilgan rasmlar (' + removed.length + '):</b></p><div class="pgal">' + removed.map(function (x) { return img(x, "#efa5a5"); }).join("") + '</div>' : '');
    box.innerHTML = '<div class="p-card"><button class="btn btn--outline btn--sm" id="pc-back">← Hamkorlar</button>' +
      '<h2 style="margin:12px 0 4px">✏ ' + esc(p.name) + ' — kartochka o\'zgarishi</h2><p class="p-sub">' + P.date(c.created_at) + ' · holati: ' + esc(c.status) + '</p>' +
      '<div style="background:#fffaf0;border-left:4px solid var(--gold);padding:10px 14px;border-radius:8px;margin:10px 0"><small>Hamkor izohi:</small><br><b>' + esc(c.comment) + '</b></div>' +
      (rows ? '<table class="tbl"><thead><tr><th>Maydon</th><th>Hozir saytda</th><th>Yangi</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="p-sub">Matnli maydonlarda o\'zgarish yo\'q.</p>') +
      (ph ? '<h3 style="margin-top:18px">Rasmlar</h3>' + ph : '') +
      (c.status === "pending" ? '<div class="fld full" style="margin-top:14px"><label>Hamkorga izoh (ixtiyoriy, rad etsangiz yozing)</label><textarea id="pc-note" rows="2" maxlength="500"></textarea></div><div class="msg" id="m-pc"></div>' +
        '<div class="p-actions"><button class="btn btn--green" id="pc-ok">✅ Tasdiqlash — saytda yangilash</button><button class="btn btn--outline" id="pc-no">❌ Rad etish</button><button class="btn btn--outline" id="pc-card">Hamkor kartochkasi</button></div>' : '') + '</div>';
    $("#pc-back").onclick = A.partners;
    if (c.status !== "pending") return;
    $("#pc-card").onclick = function () { A.partner(p.id); };
    var go = async function (ok) {
      var r = await sb.rpc("partner_change_decide", { cid: cid, ok: ok, note: $("#pc-note").value.trim() || null });
      if (r.error) return P.msg("#m-pc", r.error.message, "err");
      P.msg("#m-pc", ok ? "Tasdiqlandi — kartochka saytda yangilandi" : "Rad etildi — hamkor kabinetida ko'radi", "ok"); A.partnersBadge(); setTimeout(A.partners, 900);
    };
    $("#pc-ok").onclick = function () { go(true); }; $("#pc-no").onclick = function () { go(false); };
  };

  A.partner = async function (id) {
    if (A.partnerPricing) { try { await A.partnerPricing(); } catch (e) {} }
    A.show("partners");
    var box = $("#v-partners"); box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    var p = (await sb.from("partners").select("*").eq("id", id).single()).data; if (!p) return A.partners();
    var rq = (await sb.from("site_requests").select("id,ref,start_date,pax,status,contact_name,created_at").eq("tour_id", id).order("created_at", { ascending: false }).limit(50)).data || [];
    var rv = (await sb.from("partner_reviews").select("*").eq("partner_id", id).order("created_at", { ascending: false })).data || [];
    var reg = p.kind === "guide" ? "https://gov.uz/oz/uzbektourism/pages/gidlar-reestri" : p.kind === "hotel" ? "https://gov.uz/oz/uzbektourism/pages/joylashtirish-vositalarining-reyestri" : "";
    var info = [["Turi", KIND[p.kind]], ["E-mail", p.email], ["Telefon", p.phone], ["Telegram", p.telegram], ["WhatsApp", p.whatsapp], ["Shahar", [p.city].concat(p.cities || []).filter(Boolean).join(", ")], ["Tillar", (p.languages || []).join(", ")],
      ["Hamkor narxi (netto)", p.price_day ? "$" + p.price_day + (p.kind === "hotel" ? " / kecha" : " / kun") + (p.price_note ? " — " + p.price_note : "") : "—"], p.kind === "hotel" || p.kind === "other" ? ["Firma", p.company] : null, p.kind === "hotel" || p.kind === "other" ? ["INN", p.inn] : null, ["Litsenziya / guvohnoma", p.license_no],
      p.kind === "driver" ? ["Mashina", [p.vehicle_type, p.vehicle_seats ? p.vehicle_seats + " o'rin" : "", p.vehicle_year].filter(Boolean).join(", ")] : null,
      p.kind === "hotel" ? ["Mehmonxona", [p.hotel_stars ? p.hotel_stars + " yulduz" : "", p.hotel_rooms ? p.hotel_rooms + " xona" : ""].filter(Boolean).join(", ")] : null,
      p.kind === "guide" ? ["Tajriba", p.experience_years ? p.experience_years + " yil" : "—"] : null,
      p.kind !== "hotel" ? ["Tug'ilgan yil (yoshi)", p.birth_year ? p.birth_year + " (" + (new Date().getFullYear() - p.birth_year) + " yosh)" : "—"] : null,
      ["Yashash joyi (saytda)", p.home_area], ["To'liq manzil (faqat sizga)", p.home_address],
      ["Ko'rishlar · Layklar · Ulashishlar", (p.views_count || 0) + " · " + (p.likes_count || 0) + " · " + (p.shares_count || 0)]].filter(Boolean);
    var wa = String(p.whatsapp || p.phone || "").replace(/\D/g, "");
    var h = '<div class="p-card"><button class="btn btn--outline btn--sm" id="pp-back">← Hamkorlar</button>' +
      '<div style="display:flex;gap:14px;align-items:center;margin-top:12px">' + (p.photo ? '<img src="' + pub(p.photo) + '" style="width:86px;height:86px;border-radius:14px;object-fit:cover" alt="">' : '') +
      '<div><h2 style="margin:0">' + esc(p.name) + '</h2><p class="p-sub" style="margin:4px 0 0">' + esc(ST[p.status]) + ' · ★ ' + (p.reviews_count ? Number(p.rating).toFixed(1) + " (" + p.reviews_count + ")" : "—") + '</p></div></div>' +
      '<div class="kv" style="margin-top:12px">' + info.map(function (r) { return '<div><small>' + r[0] + '</small><b>' + esc(r[1] || "—") + '</b></div>'; }).join("") + '</div>' +
      (p.bio ? '<p style="white-space:pre-line;margin-top:12px">' + esc(p.bio) + '</p>' : '') +
      ((p.photos || []).length ? '<div class="pgal">' + p.photos.map(function (x) { return '<img src="' + pub(x) + '" alt="">'; }).join("") + '</div>' : '') +
      '<div class="p-actions">' + tgBtn(p.telegram) + (wa ? '<a class="btn btn--outline btn--sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp</a>' : '') + (p.email ? '<a class="btn btn--outline btn--sm" href="mailto:' + esc(p.email) + '">E-mail</a>' : '') + '</div></div>';
    // ---- history and money of this partner (bookings, payouts, our profit, changes, dates)
    var HS = { request: "So'rov", new: "Yangi", in_progress: "Ishlanmoqda", awaiting_payment: "To'lov kutilmoqda", payment_reported: "To'lov tekshirilmoqda", deposit_paid: "30% to'landi", paid: "To'landi", confirmed: "Tasdiqlandi", closed: "Yopildi", cancelled: "Bekor" };
    var hr = await sb.rpc("partner_history", { p_partner: id }), H = hr.data;
    if (H) {
      var tt = H.totals || {}, dd = H.dates || {}, m = function (n) { return "$" + Math.round(+n || 0).toLocaleString("en-US"); };
      h += '<div class="p-card"><h3>📒 Tarix va moliya</h3><div class="kv">' +
        '<div><small>Bronlar / so\'rovlar</small><b>' + (tt.count || 0) + '</b><small>B2B ' + (tt.b2b || 0) + ' · B2C ' + (tt.b2c || 0) + ' · to\'langan ' + (tt.done || 0) + '</small></div>' +
        '<div><small>Hamkorga to\'lanadi (jami)</small><b>' + m(tt.cost) + '</b></div><div><small>Mijoz narxi (brutto, jami)</small><b>' + m(tt.brutto) + '</b></div>' +
        '<div><small>Agentlar komissiyasi</small><b>' + m(tt.agent) + '</b></div><div class="hl"><small>Bizning foyda (jami)</small><b>' + m(tt.profit) + '</b></div>' +
        '<div><small>Sharhlar</small><b>' + ((H.reviews || {}).approved || 0) + '</b><small>tasdiq kutmoqda: ' + ((H.reviews || {}).pending || 0) + '</small></div>' +
        '<div><small>Kelgusi band kunlar</small><b>' + (H.busy_days || 0) + '</b></div></div>' +
        '<p class="p-sub" style="margin-top:10px">Ro\'yxatdan o\'tgan: ' + P.date(dd.created) + (dd.approved ? ' · Tasdiqlangan: ' + P.date(dd.approved) : '') + (H.resubmits ? ' · Qayta yuborilgan: ' + H.resubmits + ' marta (oxirgisi ' + P.date(dd.resubmitted) + ')' : '') + ' · Oxirgi o\'zgarish: ' + P.date(dd.updated) + '</p>' +
        ((H.items || []).length ? '<div style="overflow:auto;max-height:340px"><table class="tbl"><thead><tr><th>Bron</th><th>Turi</th><th>Sana</th><th>Kun</th><th>Hamkorga</th><th>Brutto</th><th>Agent</th><th>Foyda</th><th>Holat</th></tr></thead><tbody>' +
          H.items.map(function (x) { return '<tr class="click" ' + (x.booking_id ? 'data-hb="' + x.booking_id + '"' : 'data-hr="' + x.request_id + '"') + '><td><b>' + esc(x.ref || "") + '</b></td><td>' + (x.source === "b2b" ? "🏢 B2B" : "🧳 B2C") + '</td><td>' + P.date(x.start_date) + '</td><td>' + (+x.units) + (x.qty > 1 ? ' × ' + x.qty : '') + '</td><td>' + m(x.cost) + '</td><td>' + m(x.brutto) + '</td><td>' + m(x.agent) + '</td><td><b>' + m(x.profit) + '</b></td><td>' + esc(HS[x.status] || x.status || "") + '</td></tr>'; }).join("") +
          '</tbody></table></div>' : '<p class="p-sub">Hali bron yo\'q.</p>') +
        ((H.changes || []).length ? '<details style="margin-top:10px"><summary><b>Kartochka o\'zgarishlari tarixi (' + H.changes.length + ')</b></summary><table class="tbl"><tbody>' +
          H.changes.map(function (c) { return '<tr' + (c.status === "pending" ? ' class="click" data-chg="' + c.id + '"' : '') + '><td><small>' + P.date(c.created) + '</small></td><td>' + esc(c.comment) + (c.note ? '<br><small class="p-sub">Izohimiz: ' + esc(c.note) + '</small>' : '') + '</td><td>' + ({ pending: "⏳ kutmoqda", approved: "✅ tasdiqlangan", rejected: "❌ rad etilgan" }[c.status] || c.status) + '</td></tr>'; }).join("") + '</tbody></table></details>' : '') +
        '</div>';
    }
    var hist = p.reject_history || [];
    if (hist.length) h += '<div class="p-card" style="border:2px solid #e9b949"><h3>↻ Qayta yuborilgan ariza (' + hist.length + '-marta)</h3><p class="p-sub">Oldin rad etilgan edi; hamkor tuzatib qayta yubordi. Oxirgi yuborilgan: ' + P.date(p.resubmitted_at) + '. Talablarni qayta tekshirib, qaror qiling.</p><table class="tbl"><thead><tr><th>Qayta yuborilgan</th><th>Bizning rad etish sababimiz</th><th>Hamkor: nimani tuzatdi</th></tr></thead><tbody>' +
      hist.slice().reverse().map(function (x) { return '<tr><td><small>' + P.date(x.resent_at) + '</small></td><td>' + esc(x.rejected_note || "—") + '</td><td>' + esc(x.comment || "—") + '</td></tr>'; }).join("") + '</tbody></table></div>';
    var CO = p.kind === "driver" && ((p.extra || {}).company_type === "company" || (!(p.extra || {}).company_type && !!p.company));   // 06.12.2026: transport company vs local driver
    var nd = (CO ? NEED.driver_co : NEED[p.kind]) || NEED.other, docs = p.docs || [], trips = docs.filter(function (d) { return d.kind === "trip"; }), extra = docs.filter(function (d) { return d.kind === "extra"; });
    var pubTrips = (p.photos || []).filter(function (x) { return /\/trip-/.test(x); });   // photos with travellers that are in the open gallery
    var lics = docs.filter(function (d) { return d.kind === "license"; });
    // automatic checks of the licence / diploma number (the state registry page is not available online)
    var ln = String(p.license_no || "").trim(), warn = [];
    var dm = ln.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/);
    if (!ln) warn.push("raqam yozilmagan");
    else if (dm) { var dd = new Date((dm[3].length === 2 ? "20" + dm[3] : dm[3]) + "-" + dm[2] + "-" + dm[1]); warn.push("raqam o'rniga sana yozilgan (" + ln + ")" + (dd < new Date() ? " — muddati o'tgan" : " — bu amal qilish muddati bo'lishi mumkin; raqamini so'rang")); }
    else if (ln.replace(/\W/g, "").length < 4) warn.push("raqam juda qisqa");
    if (ln) { var dup = (await sb.from("partners").select("name").eq("license_no", ln).neq("id", p.id)).data || []; if (dup.length) warn.push("shu raqam boshqa hamkorda ham bor: " + dup.map(function (x) { return x.name; }).join(", ")); }
    var npub = (p.photos || []).filter(function (x) { return !/\/trip-/.test(x); }).length + extra.length;
    var DRV = p.kind === "driver" && !CO;   // local driver: licence number / age / address / Telegram username are optional
    var VU = [];
    if (p.kind === "driver") { VU = ((await sb.from("partner_units").select("name,class,year,photos,status,ac").eq("partner_id", p.id).eq("unit_kind", "vehicle")).data || []).filter(function (u) { return u.status !== "rejected"; });
      npub += VU.reduce(function (a, u) { return a + (u.photos || []).length; }, 0); }
    var cntP = function (rx) { return (p.photos || []).filter(function (x) { return rx.test(x); }).length; }, dk = function (k) { return docs.filter(function (d) { return d.kind === k; }).length; };
    var oldCars = VU.filter(function (u) { return !u.year || u.year < (/minibus|bus/.test(u.class || "") ? 2010 : new Date().getFullYear() - 10) || /\b(matiz|tico|damas|labo)\b/i.test(u.name || ""); });
    var opt = function (ok, txt) { return '<li style="color:' + (ok ? "#23794a" : "#7a8695") + '">' + (ok ? "✅ " : "▫️ ") + txt + ' <small>(haydovchi uchun ixtiyoriy)</small></li>'; };
    var chk = function (ok, txt) { return '<li style="color:' + (ok ? "#23794a" : "#b4541b") + '">' + (ok ? "✅ " : "❌ ") + txt + '</li>'; };
    h += '<div class="p-card"><h3>Talablar tekshiruvi' + (p.kind === "driver" ? ' — ' + (CO ? "🏢 Transport kompaniyasi" : "🚗 Mahalliy shofyor") : '') + '</h3><ul class="pdocs">' +
      chk(!!p.photo, "Asosiy rasm (klassik yoki milliy kiyimda) — tepada, o'zingiz ko'ring") +
      (DRV ? chk(VU.length > 0 && VU.every(function (u) { return (u.photos || []).length >= 3; }) || (VU.length === 1 && (p.photos || []).filter(function (x) { return !/\/trip-/.test(x); }).length >= 3),
          "Har bir mashinaning o'z rasmlari (kamida 3 ta): " + (VU.length ? VU.map(function (u) { return esc(u.name) + " — " + (u.photos || []).length; }).join(", ") : "mashina yo'q"))
        : chk(npub >= nd.pub, (p.kind === "driver" ? "Mashina rasmlari" : p.kind === "hotel" ? "Xona rasmlari" : "Yakka rasmlar") + ": " + npub + " / kamida " + (p.kind === "hotel" ? 10 : nd.pub))) +
      (DRV ? opt(trips.length + pubTrips.length > 0, "Sayyohlar bilan rasmlar: " + (trips.length + pubTrips.length)) : "") +
      (nd.trip ? chk(trips.length + pubTrips.length >= nd.trip, "Sayyohlar bilan rasmlar: " + (trips.length + pubTrips.length) + " / kamida " + nd.trip + (pubTrips.length ? " (saytdagi galereyada " + pubTrips.length + " ta)" : "")) : "") +
      (DRV ? opt : chk)((!!ln && !warn.length) || p.kind === "other" || p.kind === "hotel", "Guvohnoma / diplom raqami: " + esc(ln || "—") + (warn.length && p.kind !== "other" && p.kind !== "hotel" ? " — ⚠ " + esc(warn.join("; ")) : "")) +
      (p.kind === "guide" || p.kind === "driver" ? chk(lics.length > 0, "Guvohnoma / diplom rasmi: " + (lics.length ? lics.length + " ta yuklangan — pastda" : "yuklanmagan")) : "") +
      (p.kind === "guide" || DRV ? chk((p.languages || []).length > 0, "Tillar: " + esc((p.languages || []).join(", ") || "—")) : "") +
      (p.kind === "guide" ? chk((p.cities || []).length > 0 || !!p.city, "Gidlik qiladigan joylari: " + esc([p.city].concat(p.cities || []).filter(Boolean).join(", ") || "—")) : "") +
      (p.kind === "driver" ? chk(!!(dk("vehicle") + dk("car")), "Texpasport rasmi: " + ((dk("vehicle") + dk("car")) ? (dk("vehicle") + dk("car")) + " ta" : "yuklanmagan")) +
        chk(!oldCars.length, "Mashina standarti (yengil va miniven 10 yildan eski emas — " + (new Date().getFullYear() - 10) + "-yildan, mikroavtobus/avtobus 2010-yildan; Matiz, Tico, Damas, Labo emas): " + (VU.length ? VU.map(function (u) { return esc(u.name) + " " + (u.year || "yili yo'q"); }).join(", ") : "mashina yo'q")) +
        /* 07.12.2026: separate interior / boot photos are no longer asked — they are part of each car's own photos */
        (CO ? chk(!!dk("registration"), "Davlat ro'yxatidan o'tganlik guvohnomasi") + chk(!!dk("insurance"), "Sug'urta polisi") + chk(!!p.inn, "STIR (INN): " + esc(p.inn || "—")) + chk(!!p.email && !/@haydovchi\./.test(p.email), "E-mail: " + esc(p.email || "—")) : "") : "") +
      (p.kind !== "hotel" && !CO ? (DRV ? opt : chk)(!!p.birth_year, "Yoshi: " + (p.birth_year ? (new Date().getFullYear() - p.birth_year) : "—")) : "") +
      (DRV ? opt : chk)(!!p.telegram, "Telegram: " + esc(p.telegram || "—")) +
      (DRV ? chk(p.experience_years != null && p.experience_years !== "", "Haydash staji: " + (p.experience_years != null && p.experience_years !== "" ? p.experience_years + " yil" : "—")) +
        chk(!!p.home_area, "Yashash joyi (tuman / mahalla): " + esc(p.home_area || "—") + (p.home_address ? " — " + esc(p.home_address) : "")) : "") +
      (DRV ? "" : chk(CO ? !!p.home_address : !!p.home_area && !!p.home_address, (CO ? "Yuridik manzil: " + esc(p.home_address || "—") + " · " : "") + "Yashash joyi va manzili: " + esc([p.home_area, p.home_address].filter(Boolean).join(" — ") || "—"))) + '</ul>' +
      (lics.length ? '<p class="p-sub" style="margin-top:10px">Guvohnoma / diplom (bosib kattalashtiring, raqam va ismni rasmdagi bilan solishtiring):</p><div class="pgal" id="pp-lics"></div>' : '') +
      (trips.length ? '<p class="p-sub" style="margin-top:10px">Sayyohlar bilan rasmlar (faqat sizga ko\'rinadi):</p><div class="pgal" id="pp-trips"></div>' : '') + '</div>';
    // 06.12.2026: car condition seen on the photos — tick the defects; the partner gets them in the cabinet with 3 working days to fix
    if (p.kind === "driver") {
      var DEF = ["Salon kir yoki chang — tozalab, yangi rasm yuklang", "Bagajda ortiqcha narsalar bor — bo'shatib, yangi rasm yuklang", "Salonda ortiqcha narsalar bor (osilgan buyumlar, qutilar, yopinchiqlar)",
        "O'rindiqlar yirtilgan yoki juda eskirgan", "Konditsioner yo'q yoki ishlamaydi", "Mashina tashqi ko'rinishi yomon (urilgan, zanglagan, bo'yog'i ko'chgan)", "Rasmlar sifatsiz — mashina aniq ko'rinmaydi", "Salonda tamaki hidi / chekilgani seziladi"];
      var cur = p.fix_notes || [], other = cur.filter(function (x) { return DEF.indexOf(x) < 0; });
      h += '<div class="p-card" style="border:2px solid #e9b949"><h3>🚗 Mashina holati — rasmlarga qarab</h3><p class="p-sub">Rasmlarda sayyohga noqulaylik tug\'diradigan narsa ko\'rsangiz, belgilang. Hamkor kabinetida ogohlantirish chiqadi (Telegram ulangan bo\'lsa — botga ham). U 3 ish kunida tuzatib, yangi rasm yuborsa — kartochka saytda qoladi; yubormasa — avtomatik olib tashlanadi.</p>' +
        '<div class="pchips" style="display:flex;flex-direction:column;gap:6px">' + DEF.map(function (d, i) { return '<label class="chk"><input type="checkbox" data-def="' + i + '"' + (cur.indexOf(d) > -1 ? " checked" : "") + '> ' + esc(d) + '</label>'; }).join("") + '</div>' +
        '<div class="fld full" style="margin-top:8px"><label>Boshqa kamchilik (ixtiyoriy)</label><input id="pp-def-x" maxlength="200" value="' + esc(other.join("; ")) + '"></div>' +
        (p.fix_notes_at && cur.length ? '<p class="p-sub">Oxirgi belgilangan: ' + P.date(p.fix_notes_at) + '</p>' : '') +
        '<div class="msg" id="m-def"></div><div class="p-actions"><button class="btn btn--outline" id="pp-def" style="border-color:#e9b949;color:#8a5a00">⚠ Kamchiliklarni yuborish + 3 ish kuni muhlat</button>' +
        (cur.length ? '<button class="btn btn--outline" id="pp-def-clear">✅ Kamchiliklar tuzatildi — tozalash</button>' : '') + '</div></div>';
      A._DEF = DEF;
    }
    h += '<div class="p-card"><h3>Hujjatlar</h3>' + ((p.docs || []).length ? '<ul class="pdocs">' + p.docs.map(function (d, i) { return '<li>📄 <a href="#" data-doc="' + i + '">' + esc(DK[d.kind] || d.kind) + ' — ' + esc(d.name || "") + '</a></li>'; }).join("") + '</ul>' : '<p class="p-sub">Hali hujjat yuklamagan.</p>') +
      (reg ? '<p class="p-sub">Davlat reyestri sahifasi (gov.uz) hozir ochilmayapti. Shubha bo\'lsa, Turizm qo\'mitasi ishonch telefoni: +99871 200-00-88 yoki 1163.</p>' : '') + '</div>';
    // «3 working days to fix»: the database checks the card every hour and hides it after the deadline
    var FX = (await sb.rpc("partner_missing", { pid: p.id })).data || [];
    if (p.fix_deadline || p.auto_paused) {
      var left = p.fix_deadline ? Math.ceil((new Date(p.fix_deadline) - new Date()) / 864e5) : 0;
      h += '<div class="p-card" style="border:2px solid ' + (p.auto_paused ? "#efa5a5" : "#e9b949") + '"><h3>' + (p.auto_paused ? "🚫 Saytdan avtomatik olib tashlangan — kamchiliklar tuzatilmadi" : "⏳ Tuzatish muddati: " + P.date(p.fix_deadline) + " 23:59 (" + Math.max(left, 0)+ " kalendar kun qoldi)") + '</h3>' +
        '<p>' + (p.tg_chat_id ? '📲 <b style="color:#23794a">Telegram ulangan</b> — ogohlantirishlar telefoniga boradi' : '📵 <b style="color:#b4541b">Telegram ulanmagan</b> — ogohlantirish faqat kabinetida; unga «Kabinetingizda Telegram\'ga ulanish tugmasini bosing» deb ayting') + '</p>' +
        '<p class="p-sub">' + (p.auto_paused ? "Hamkor kartochkani 100% to'ldirsa, sayt uni o'zi qaytaradi." : "Sayt har soatda tekshiradi: 100% to'ldirilsa — saytda qoladi; muddat o'tib kamchilik qolsa — avtomatik olib tashlanadi. Hamkor kabinetida har kuni ogohlantirish ko'radi.") + '</p>' +
        (FX.length ? '<ul class="pdocs">' + FX.map(function (c) { return '<li style="color:#b4541b">❌ ' + esc(A.fixLabel(c)) + '</li>'; }).join("") + '</ul>' : '<p style="color:#23794a"><b>✅ Hozir hammasi to\'ldirilgan — keyingi tekshiruvda muddat olib tashlanadi.</b></p>') + '</div>';
    }
    h += '<div class="p-card"><h3>Qaror</h3><div class="p-grid">' +
      '<label class="chk"><input type="checkbox" id="pp-lic"' + (p.license_ok ? " checked" : "") + '> Litsenziya/guvohnoma tekshirildi (saytda "✓" belgisi)</label>' +
      '<label class="chk"><input type="checkbox" id="pp-feat"' + (p.featured ? " checked" : "") + '> Tavsiya etilgan (ro\'yxatda birinchi)</label>' +
      (A.partnerFeeBox ? A.partnerFeeBox(p) : '') +
      '<div class="fld"><label>Moviy Nomad bilan safarlar soni</label><input type="number" id="pp-trips" min="0" value="' + (p.trips_count || 0) + '"></div>' +
      '<div class="fld full"><label>Hamkorga izoh — rad etsangiz, SABABINI yozing: hamkor ko\'radi, tuzatib qayta yuboradi</label><textarea id="pp-note" rows="2">' + esc(p.admin_note || "") + '</textarea></div></div>' +
      '<div class="msg" id="m-pp"></div><div class="p-actions">' +
      (p.status !== "approved" ? '<button class="btn btn--green" data-st="approved">✅ Tasdiqlash — saytga chiqarish</button>' : '<button class="btn btn--outline" data-st="paused">⏸ Vaqtincha yopish</button>') +
      '<button class="btn btn--outline" id="pp-fix" style="border-color:#e9b949;color:#8a5a00">⚠ ' + (p.status === "approved" ? "Kamchiliklar uchun 3 ish kuni muhlat berish" : "Tasdiqlash + 3 ish kuni ichida tuzatish") + '</button>' +
      (p.status !== "rejected" ? '<button class="btn btn--outline" data-st="rejected">❌ Rad etish</button>' : '') +
      '<button class="btn btn--gold" id="pp-save">Saqlash</button></div></div>';
    h += '<div class="p-card"><h3>📅 Bandlik kalendari</h3><p class="p-sub">Qizil — band, yashil — bo\'sh. Bron tasdiqlansa, kunni shu yerda bosib band qiling (hamkor ham o\'z kabinetida belgilaydi). Nuqtali kunda izoh bor — ustiga sichqonchani olib boring.</p><div id="pp-cal"></div><div class="msg" id="m-ppcal"></div></div>';
    h += '<div class="p-card"><h3>Shu hamkorga kelgan so\'rovlar (' + rq.length + ')</h3>' + (rq.length ? '<table class="tbl"><tbody>' + rq.map(function (x) { return '<tr class="click" data-rq="' + x.id + '"><td><b>' + esc(x.ref) + '</b></td><td>' + esc(x.contact_name) + '</td><td>' + P.date(x.start_date) + ' · ' + (x.pax || "") + ' kishi</td><td>' + esc(x.status) + '</td></tr>'; }).join("") + '</tbody></table>' : '<p class="p-sub">Hali yo\'q.</p>') + '</div>';
    h += '<div class="p-card"><h3>Sharhlar (' + rv.length + ')</h3>' + (rv.length ? rv.map(function (r) { return '<div class="pt-rv">' + "★".repeat(r.rating) + ' <b>' + esc(r.name) + '</b> <small>' + esc(r.status) + ' · ' + P.date(r.created_at) + '</small><p>' + esc(r.body || "") + '</p></div>'; }).join("") : '<p class="p-sub">Hali yo\'q.</p>') + '</div>';
    box.innerHTML = h;
    $("#pp-back").onclick = A.partners;
    if (window.MNCal) (async function () {
      var busy = {}, r = await sb.from("partner_busy").select("day,note").eq("partner_id", id);
      (r.data || []).forEach(function (x) { busy[x.day] = x.note || true; });
      var draw = function () { window.MNCal.render($("#pp-cal"), { lang: "uz", months: 2, busy: busy, legend: ["Bo'sh", "Band"], onPick: async function (day, isB) {
        var q = isB ? await sb.from("partner_busy").delete().eq("partner_id", id).eq("day", day) : await sb.from("partner_busy").insert({ partner_id: id, day: day, note: "Moviy Nomad bron" });
        if (q.error) return P.msg("#m-ppcal", q.error.message, "err");
        if (isB) delete busy[day]; else busy[day] = "Moviy Nomad bron"; draw(); P.msg("#m-ppcal", "Saqlandi", "ok");
      } }); };
      draw();
    })();
    if (lics.length) { var gl = $("#pp-lics"); lics.forEach(async function (d) { try { var u = await P.signed("partner-docs", d.path, 30); var im = document.createElement("img"); im.src = u; im.alt = ""; im.style.cursor = "zoom-in"; im.onclick = function () { window.open(u, "_blank"); }; gl.appendChild(im); } catch (e) {} }); }
    if (trips.length) { var g = $("#pp-trips"); trips.forEach(async function (d) { try { var u = await P.signed("partner-docs", d.path, 30); var im = document.createElement("img"); im.src = u; im.alt = ""; im.style.cursor = "zoom-in"; im.onclick = function () { window.open(u, "_blank"); }; g.appendChild(im); } catch (e) {} }); }
    $$("[data-doc]", box).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); P.openFile("partner-docs", p.docs[+a.dataset.doc].path); }; });
    $$("[data-rq]", box).forEach(function (tr) { tr.onclick = function () { A.openRequest ? A.openRequest(tr.dataset.rq) : A.requests(); }; });
    $$("[data-hr]", box).forEach(function (tr) { tr.onclick = function () { if (A.openRequest) A.openRequest(tr.dataset.hr); }; });
    $$("[data-hb]", box).forEach(function (tr) { tr.onclick = function () { if (A.openBooking) A.openBooking(tr.dataset.hb); }; });
    $$("[data-chg]", box).forEach(function (tr) { tr.onclick = function () { if (A.partnerChange) A.partnerChange(+tr.dataset.chg); }; });
    async function save(extra) {
      var fee = A.partnerFeeRead ? A.partnerFeeRead() : undefined;
      var d = Object.assign(fee === undefined ? {} : { fee_pct: fee }, { license_ok: $("#pp-lic").checked, featured: $("#pp-feat").checked, trips_count: +$("#pp-trips").value || 0, admin_note: $("#pp-note").value.trim() || null, updated_at: new Date().toISOString() }, extra || {});
      var r = await sb.from("partners").update(d).eq("id", id);
      if (r.error) return P.msg("#m-pp", r.error.message, "err");
      P.msg("#m-pp", "Saqlandi", "ok"); A.partnersBadge(); setTimeout(function () { A.partner(id); }, 600);
    }
    $("#pp-save").onclick = function () { save(); };
    if ($("#pp-def")) $("#pp-def").onclick = async function () {
      var list = $$("[data-def]:checked", box).map(function (c) { return A._DEF[+c.dataset.def]; }), x = $("#pp-def-x").value.trim();
      if (x) list = list.concat(x.split(/;\s*/).filter(Boolean));
      if (!list.length) return P.msg("#m-def", "Kamida bitta kamchilikni belgilang", "err");
      this.disabled = true;
      var r1 = await sb.rpc("admin_partner_notes", { pid: p.id, notes: list });
      if (r1.error) { this.disabled = false; return P.msg("#m-def", r1.error.message + " (supabase/transport_modes.sql bajarilganmi?)", "err"); }
      var note = "Mashinangiz rasmlarida kamchilik bor. 3 ish kuni ichida tuzatib, kabinetda yangi rasm yuklang, aks holda kartochka saytdan avtomatik olib tashlanadi: " + list.join("; ") + ".";
      var r2 = await sb.rpc("admin_partner_approve_fix", { pid: p.id, note: note, days: 3 });
      if (r2.error) { this.disabled = false; return P.msg("#m-def", r2.error.message, "err"); }
      P.msg("#m-def", "Yuborildi. Muddat: " + P.date(r2.data.deadline) + " 23:59", "ok"); setTimeout(function () { A.partner(p.id); }, 900);
    };
    if ($("#pp-def-clear")) $("#pp-def-clear").onclick = async function () {
      var r = await sb.rpc("admin_partner_notes", { pid: p.id, notes: [] });
      if (r.error) return P.msg("#m-def", r.error.message, "err");
      P.msg("#m-def", "Tozalandi", "ok"); setTimeout(function () { A.partner(p.id); }, 700);
    };
    $("#pp-fix").onclick = async function () {
      if (!FX.length) return P.msg("#m-pp", "Kartochkada kamchilik yo'q — oddiy «Tasdiqlash» ni bosing", "ok");
      var note = $("#pp-note").value.trim();
      if (!note) { $("#pp-note").value = "Kartochkangiz saytga chiqarildi. Iltimos, 3 ish kuni ichida quyidagilarni to'ldiring, aks holda kartochka saytdan avtomatik olib tashlanadi: " + FX.map(A.fixLabel).join("; ") + "."; return P.msg("#m-pp", "Hamkorga izoh tayyorlandi — tekshirib, yana bir marta bosing", "ok"); }
      this.disabled = true;
      var r = await sb.rpc("admin_partner_approve_fix", { pid: p.id, note: note, days: 3 });
      if (r.error) { this.disabled = false; return P.msg("#m-pp", r.error.message, "err"); }
      P.msg("#m-pp", "Tasdiqlandi. Muddat: " + P.date(r.data.deadline) + " 23:59", "ok"); setTimeout(function () { A.partner ? A.partner(p.id) : A.partners(); }, 900);
    };
    $$("[data-st]", box).forEach(function (b) { b.onclick = function () { var s = b.dataset.st; if (s === "rejected" && !$("#pp-note").value.trim()) { $("#pp-note").focus(); return P.msg("#m-pp", "Rad etish sababini yozing — hamkor uni ko'radi va tuzatib qayta yuboradi", "err"); } save({ status: s, approved_at: s === "approved" ? new Date().toISOString() : p.approved_at }); }; });
  };

  // ---- Telegram bot settings (founder only)
  async function tgCard() {
    if (A.role !== "admin") return "";
    var S = (await sb.rpc("admin_tg_stats")).data || {};
    return '<div class="p-card" id="tg-card"><h3>📲 Telegram bot — hamkorlarga xabarnomalar</h3>' +
      '<p class="p-sub">Hamkor ro\'yxatdan o\'tgach kabinetida «Telegram\'ga ulanish» tugmasini bosadi va bot orqali ogohlantirishlar oladi: muddat berildi, «2 kun qoldi», «BUGUN o\'chadi», o\'chirildi, qaytarildi. Har kuni soat 10:00 da eslatma.</p>' +
      '<div class="kv"><div><small>Ulangan hamkorlar</small><b>' + (S.linked || 0) + ' / ' + (S.partners || 0) + '</b></div><div><small>Yuborilgan xabarlar</small><b>' + (S.sent || 0) + '</b></div><div><small>Navbatda</small><b>' + (S.waiting || 0) + '</b></div><div><small>Xato</small><b>' + (S.errors || 0) + '</b></div></div>' +
      '<div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px;align-items:end"><div class="fld"><label>Bot manzili (@ siz)</label><input id="tg-bot" value="' + esc(S.bot || "") + '" placeholder="MoviyNomadBot"></div><button class="btn btn--gold btn--sm" id="tg-save">Saqlash</button></div>' +
      '<p style="margin:12px 0 4px"><b>Sozlash (bir marta):</b></p><ol class="p-sub" style="margin:0 0 8px;padding-left:18px"><li>@BotFather → /newbot → bot yarating, tokenni Vercel → Settings → Environment Variables ga <code>TELEGRAM_BOT_TOKEN</code> nomi bilan qo\'ying.</li>' +
      '<li>Pastda «Kalit yaratish» → nusxa oling → Vercel\'ga <code>TG_DB_KEY</code> nomi bilan qo\'ying → «Kalitni saqlash».</li><li>Vercel\'da «Redeploy» qiling, keyin «Botni saytga ulash» ni bosing.</li></ol>' +
      '<p>' + (S.key ? '✅ Kalit o\'rnatilgan' : '⚠ Kalit hali o\'rnatilmagan') + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="tg-key" type="password" autocomplete="new-password" placeholder="Maxfiy kalit (24+ belgi)" style="flex:1;min-width:240px;padding:8px 10px;border-radius:10px;border:1px solid #e5e0d5">' +
      '<button class="btn btn--outline btn--sm" id="tg-gen">Kalit yaratish</button><button class="btn btn--outline btn--sm" id="tg-setkey">Kalitni saqlash</button><button class="btn btn--outline btn--sm" id="tg-hook">🔗 Botni saytga ulash</button></div><div class="msg" id="m-tg"></div></div>';
  }
  function bindTg() {
    if (!$("#tg-card")) return;
    $("#tg-save").onclick = async function () { var b = $("#tg-bot").value.trim().replace(/^@/, "").replace(/^https?:\/\/t\.me\//, "");
      if (b && !/^[A-Za-z][A-Za-z0-9_]{3,31}bot$/i.test(b)) return P.msg("#m-tg", "Bot manzili «...bot» bilan tugashi kerak, masalan MoviyNomadBot", "err");
      var u = await sb.from("tg_settings").update({ bot_username: b || null, updated_at: new Date().toISOString() }).eq("id", 1); P.msg("#m-tg", u.error ? u.error.message : "Saqlandi", u.error ? "err" : "ok"); };
    $("#tg-gen").onclick = function () { var a = new Uint8Array(24); crypto.getRandomValues(a); $("#tg-key").type = "text"; $("#tg-key").value = Array.from(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      P.msg("#m-tg", "Kalit yaratildi — nusxalab Vercel'ga TG_DB_KEY nomi bilan qo'ying, keyin «Kalitni saqlash»", "ok"); };
    $("#tg-setkey").onclick = async function () { var u = await sb.rpc("admin_tg_set_key", { p_key: $("#tg-key").value.trim() }); if (u.error) return P.msg("#m-tg", u.error.message, "err"); $("#tg-key").value = ""; P.msg("#m-tg", "Kalit saqlandi (bazada faqat izi qoldi)", "ok"); };
    $("#tg-hook").onclick = async function () { this.disabled = true; try { var r = await (await fetch("/api/tg-bot?setup=1", { cache: "no-store" })).json();
      P.msg("#m-tg", r.ok ? "✅ Bot ulandi: @" + r.bot : "❌ " + (r.error === "not configured" ? "Vercel'da TELEGRAM_BOT_TOKEN va TG_DB_KEY hali qo'yilmagan (yoki Redeploy qilinmagan)" : (r.webhook || r.error)), r.ok ? "ok" : "err");
      if (r.ok && r.bot && !$("#tg-bot").value) { $("#tg-bot").value = r.bot; $("#tg-save").click(); } } catch (e) { P.msg("#m-tg", String(e), "err"); } this.disabled = false; };
  }
})();
