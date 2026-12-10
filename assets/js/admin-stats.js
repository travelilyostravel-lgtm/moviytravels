/* Moviy Nomad — admin: site visitor statistics (day / week / month / year). Robots and our own staff are not counted. UI in Uzbek. */
(function () {
  var P = window.MNP, sb = P && P.sb, $ = P.$, $$ = P.$$, esc = P.esc, A = window.MNA = window.MNA || {};
  if (!sb) return;
  var per = "day";
  var PER = [["day", "Kunlik (30 kun)"], ["week", "Haftalik (12 hafta)"], ["month", "Oylik (12 oy)"], ["year", "Yillik"]];
  var LN = { en: "Inglizcha", ru: "Ruscha", uz: "O'zbekcha", tr: "Turkcha", ar: "Arabcha", de: "Nemischa", sv: "Shvedcha", zh: "Xitoycha", hi: "Hindcha", ko: "Koreyscha" };
  function n(x) { return (+x || 0).toLocaleString("ru"); }
  function page(pth) {
    var m = String(pth || "").replace(/^https?:\/\/[^/]+/, "").replace(/\/index\.html$/, "/");
    var map = [[/guides\.html/, "Gidlar"], [/transport\.html/, "Transport"], [/hotels\.html/, "Mehmonxonalar"], [/partners\.html/, "Hamkorlar"], [/services\.html/, "Xizmatlar"],
      [/builder/, "Tur yig'ish"], [/booking\.html/, "Bron formasi"], [/group-tours/, "Guruh turlari"], [/stories/, "Sharhlar"], [/tours?\//, "Tur sahifasi"], [/^\/([a-z]{2}\/)?$/, "Bosh sahifa"]];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(m)) { var l = (m.match(/^\/([a-z]{2})\//) || [])[1]; return map[i][1] + (l ? " (" + l + ")" : " (en)"); }
    return m || "/";
  }
  function list(title, rows, f) {
    var max = Math.max.apply(null, (rows || []).map(function (r) { return r.c; }).concat([1]));
    return '<div class="p-card st-list"><h3>' + title + '</h3>' + ((rows || []).length ? rows.map(function (r) {
      return '<div class="st-row"><span>' + esc(f(r)) + '</span><i style="width:' + Math.round(r.c / max * 100) + '%"></i><b>' + n(r.c) + '</b></div>';
    }).join("") : '<p class="p-sub">Hali ma\'lumot yo\'q.</p>') + '</div>';
  }
  // sources (2026-11-27): label + icon for every source key
  var SRC = {
    google: ["🔎", "Google qidiruv"], yandex: ["🔎", "Yandex qidiruv"], bing: ["🔎", "Bing qidiruv"], search: ["🔎", "Boshqa qidiruv tizimlari"],
    google_ads: ["💰", "Google reklama"], yandex_ads: ["💰", "Yandex reklama"],
    instagram: ["📸", "Instagram"], facebook: ["📘", "Facebook"], telegram: ["✈️", "Telegram"], vk: ["🟦", "VK (VKontakte)"], max: ["💬", "MAX"],
    ok: ["🟧", "Odnoklassniki"], whatsapp: ["🟢", "WhatsApp"], youtube: ["▶️", "YouTube"], tiktok: ["🎵", "TikTok"], twitter: ["✖️", "X (Twitter)"],
    linkedin: ["💼", "LinkedIn"], email: ["✉️", "E-mail / rassilka"], tripadvisor: ["🦉", "TripAdvisor"], sites: ["🌐", "Boshqa saytlardagi havolalar"],
    direct: ["⌨️", "To'g'ridan-to'g'ri (manzilni yozgan, saqlangan havola, ilova ichidan)"], old: ["🕓", "Aniqlanmagan (27.11 gacha)"]
  };
  function srcName(k) { if (/^utm:/.test(k)) return "🏷 Belgili havola: " + k.slice(4); var x = SRC[k]; return x ? x[0] + " " + x[1] : k; }
  function flag(cc) { return /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint.apply(null, cc.split("").map(function (ch) { return 127397 + ch.charCodeAt(0); })) : "🏳"; }
  var UZC = { UZ: "O'zbekiston", RU: "Rossiya", KZ: "Qozog'iston", KG: "Qirg'iziston", TJ: "Tojikiston", TM: "Turkmaniston", AZ: "Ozarbayjon", AM: "Armaniston", GE: "Gruziya",
    BY: "Belarus", UA: "Ukraina", MD: "Moldova", TR: "Turkiya", AE: "BAA", SA: "Saudiya Arabistoni", QA: "Qatar", KW: "Quvayt", OM: "Ummon", BH: "Bahrayn", IR: "Eron", AF: "Afg'oniston",
    PK: "Pokiston", IN: "Hindiston", CN: "Xitoy", KR: "Janubiy Koreya", JP: "Yaponiya", MY: "Malayziya", ID: "Indoneziya", SG: "Singapur", TH: "Tailand", VN: "Vyetnam",
    DE: "Germaniya", FR: "Fransiya", IT: "Italiya", ES: "Ispaniya", GB: "Buyuk Britaniya", NL: "Niderlandiya", PL: "Polsha", CZ: "Chexiya", SE: "Shvetsiya", NO: "Norvegiya",
    FI: "Finlandiya", DK: "Daniya", CH: "Shveytsariya", AT: "Avstriya", BE: "Belgiya", PT: "Portugaliya", GR: "Gretsiya", HU: "Vengriya", IL: "Isroil", EG: "Misr",
    US: "AQSh", CA: "Kanada", AU: "Avstraliya", NZ: "Yangi Zelandiya", BR: "Braziliya", LV: "Latviya", LT: "Litva", EE: "Estoniya" };
  var DNE = null; try { DNE = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  function cName(cc) { if (!/^[A-Z]{2}$/.test(cc)) return "Aniqlanmagan"; if (UZC[cc]) return UZC[cc]; try { return DNE ? DNE.of(cc) : cc; } catch (e) { return cc; } }
  function list2(title, sub, rows, f) {
    var tot = (rows || []).reduce(function (a, r) { return a + (+r.c || 0); }, 0) || 1, max = Math.max.apply(null, (rows || []).map(function (r) { return r.c; }).concat([1]));
    return '<div class="p-card st-list"><h3>' + title + '</h3>' + (sub ? '<p class="p-sub" style="margin:-4px 0 8px">' + sub + '</p>' : '') + ((rows || []).length ? rows.map(function (r) {
      return '<div class="st-row"><span>' + esc(f(r)) + '</span><i style="width:' + Math.round(r.c / max * 100) + '%"></i><b>' + n(r.c) + ' <small style="color:#6b7280;font-weight:600">' + Math.round(r.c / tot * 100) + '%</small></b></div>';
    }).join("") : '<p class="p-sub">Hali ma\'lumot yo\'q.</p>') + '</div>';
  }
  var LINKS = [["instagram", "bio"], ["instagram", "stories"], ["telegram", "kanal"], ["vk", "post"], ["max", "kanal"], ["facebook", "post"], ["youtube", "video"], ["tiktok", "video"], ["whatsapp", "status"], ["email", "rassilka"]];
  function linksCard() {
    var base = location.origin + "/";
    return '<div class="p-card"><h3 style="margin:0 0 4px">🔗 Kuzatiladigan havolalar</h3><p class="p-sub">Telegram, MAX, WhatsApp va ilovalar ko\'pincha qayerdan kelganini aytmaydi. Ijtimoiy tarmoqlarga saytni shu havolalar bilan qo\'ying — statistika aniq bo\'ladi. «Nusxa» bosing va joylang.</p>' +
      '<div class="st-links">' + LINKS.map(function (l) {
        var u = base + "?utm_source=" + l[0] + "&utm_medium=social&utm_campaign=" + l[1];
        return '<div class="st-link"><span>' + srcName(l[0]) + ' · ' + esc(l[1]) + '</span><code>' + esc(u) + '</code><button type="button" class="btn btn--sm" data-copy="' + esc(u) + '">Nusxa</button></div>';
      }).join("") + '</div><p class="p-sub" style="margin-top:8px">O\'zingiz yangi belgi qo\'shsangiz ham bo\'ladi: <code>?utm_source=NOM&amp;utm_campaign=KAMPANIYA</code> — u «Belgili havola: NOM» bo\'lib chiqadi.</p></div>';
  }
  // ---------------------------------------------------------------- 06.12.2026: where travellers and partners leave the site
  var fdays = 30;
  var FUN = {
    b2c: { t: "🧳 Sayyohlar (B2C) — qaysi bosqichgacha borishdi", steps: [["visit", "Saytga kirdi"], ["tour", "Tur sahifasini ochdi"], ["program", "Dasturni ko'rdi (slaydlar)"],
      ["price", "Narxni hisobladi (konfigurator)"], ["form", "Bron / so'rov oynasini ochdi"], ["sent", "So'rov yubordi"]], extra: [["contact", "WhatsApp / Telegram / e-mail'ga yozdi"], ["fill", "Bron formasini to'ldira boshladi"]] },
    p: { t: "🤝 Hamkorlar (gid, transport, mehmonxona) — ro'yxatdan o'tish bosqichlari", steps: [["page", "Hamkorlar sahifasini ochdi"], ["open", "Ariza oynasini ochdi"], ["fill", "Formani to'ldira boshladi"],
      ["photos", "Rasm tanladi"], ["submit", "«Yuborish» ni bosdi"], ["sent", "Ariza yuborildi"]], extra: [["tgbot", "Telegram botga o'tdi"], ["contact", "Menejerga yozdi"]] }
  };
  var SEC = { top: "Sahifa tepasi", hero: "Bosh ekran", tours: "Turlar", videos: "Videolar", groups: "Guruh turlari", services: "Xizmatlar", partners: "Hamkorlar bloki", why: "Nega biz",
    about: "Biz haqimizda", reviews: "Sharhlar", stories: "Hikoyalar", faq: "Savol-javob", "contact-us": "Aloqa", ariza: "Ariza formasi (ochiq turganda)",
    "slide:cover": "Muqova slaydi", "slide:route": "Marshrut slaydi", "slide:inc": "«Narxga nima kiradi» slaydi", "slide:opt": "Narx / konfigurator slaydi", "slide:bring": "«Nima olish kerak» slaydi", "slide:book": "Bron slaydi" };
  function secName(k) { k = String(k || ""); if (/^slide:day\d+$/.test(k)) return (+k.slice(9) - 2 > 0 ? (+k.slice(9) - 2) + "-kun" : "Kun") + " slaydi"; return SEC[k] || k; }
  function funnelCard(key, steps) {
    var F = FUN[key], first = +steps[key + ":" + F.steps[0][0]] || 0, prev = null;
    var rows = F.steps.map(function (x, i) {
      var c = +steps[key + ":" + x[0]] || 0, pct = first ? Math.round(c / first * 100) : 0, drop = prev === null ? 0 : Math.max(0, prev - c), dp = prev ? Math.round(drop / prev * 100) : 0;
      prev = c;
      return '<div class="fn-row"><span class="fn-n">' + (i + 1) + '</span><div class="fn-b"><div class="fn-t"><b>' + esc(x[1]) + '</b><span>' + n(c) + ' kishi · ' + pct + '%</span></div>' +
        '<div class="fn-bar"><i style="width:' + Math.max(pct, c ? 2 : 0) + '%"></i></div>' + (i && drop ? '<small class="fn-d' + (dp >= 50 ? ' is-bad' : '') + '">↓ ' + n(drop) + ' kishi shu yerda to\'xtadi (' + dp + '%)</small>' : '') + '</div></div>';
    }).join("");
    var ex = F.extra.map(function (x) { return '<span class="fn-x">' + esc(x[1]) + ': <b>' + n(+steps[key + ":" + x[0]] || 0) + '</b></span>'; }).join("");
    return '<div class="p-card fn"><h3>' + F.t + '</h3>' + rows + '<div class="fn-xs">' + ex + '</div></div>';
  }
  async function funnels(box) {
    var wrap = document.createElement("div"); wrap.id = "st-fn"; box.appendChild(wrap);
    wrap.innerHTML = '<div class="p-card">🚪 Chiqib ketish statistikasi yuklanmoqda…</div>';
    var r = await sb.rpc("site_funnels", { p_days: fdays }), d = r.data;
    if (r.error || !d) { wrap.innerHTML = '<div class="p-card"><h3>🚪 Qayerda chiqib ketishyapti</h3><p class="p-sub">Hali ishga tushmagan: bazada <code>supabase/site_funnels.sql</code> bajarilishi kerak.' + (r.error ? ' <small>(' + esc(r.error.message) + ')</small>' : '') + '</p></div>'; return; }
    var steps = d.steps || {};
    var STG = {}; Object.keys(FUN).forEach(function (k) { FUN[k].steps.concat(FUN[k].extra).forEach(function (x) { STG[k + ":" + x[0]] = (k === "p" ? "Hamkor: " : "Sayyoh: ") + x[1]; }); });
    wrap.innerHTML = '<div class="p-card"><h2 style="margin:0 0 4px">🚪 Qayerda chiqib ketishyapti</h2><p class="p-sub">Sayyohlar va hamkorlar saytning qaysi sahifasi, qaysi bo\'limi va qaysi bosqichida saytni tark etayotgani. ' +
      'Chiqish — odam sahifani yopgan va 30 daqiqa ichida qaytmagan holat (boshqa oynaga o\'tib qaytsa — chiqish emas). Robotlar, asoschi va menejerlar hisoblanmaydi. Ma\'lumot 06.12.2026 dan yig\'ila boshladi.</p>' +
      '<div class="filters" style="margin:10px 0">' + [[7, "7 kun"], [30, "30 kun"], [90, "90 kun"]].map(function (x) { return '<button data-fd="' + x[0] + '" class="' + (x[0] === fdays ? "is-on" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<div class="st-kpi"><div><b>' + n(d.exits) + '</b><small>Saytdan chiqishlar</small></div><div><b>' + n(d.quick) + '</b><small>10 soniyadan oldin chiqib ketganlar</small></div></div></div>' +
      '<div class="st-grid">' + funnelCard("b2c", steps) + funnelCard("p", steps) + '</div>' +
      '<div class="st-grid">' +
      list("📄 Qaysi sahifadan chiqib ketishdi <small style=\"font-weight:500;color:#6b7280\">(o'rtacha soniya · qancha pastgacha o'qigan)</small>", d.exit_pages, function (x) { return page(x.page) + " · " + (x.secs || 0) + " s · " + (x.depth || 0) + "%"; }) +
      list("📍 Qaysi bo'limda chiqib ketishdi", d.exit_sections, function (x) { return secName(x.sec) + " · " + page(x.page); }) +
      list("🪜 Qaysi bosqichga yetib chiqib ketishdi", d.exit_stages, function (x) { return STG[x.stage] || x.stage; }) +
      list("✍️ Hamkor arizasida qaysi joyda to'xtashdi", d.exit_fields, function (x) { return x.field; }) +
      list("🧾 Bron / so'rov formasida qaysi joyda to'xtashdi", d.form_fields, function (x) { return page(x.page) + " › " + x.field; }) +
      '</div>';
    $$("[data-fd]", wrap).forEach(function (b) { b.onclick = function () { fdays = +b.dataset.fd; wrap.remove(); funnels(box); }; });
  }
  // 10.12.2026 (founder): who clicked WhatsApp / Telegram / e-mail / phone, from which ad campaign, page and country
  var cdays = 7;
  var CH = { WhatsApp: "🟢 WhatsApp", Telegram: "✈️ Telegram", "E-mail": "✉️ E-mail", Phone: "📞 Telefon", Instagram: "📸 Instagram" };
  async function contacts(box, before) {
    var wrap = document.createElement("div"); wrap.id = "st-ct"; if (before) box.insertBefore(wrap, before); else box.appendChild(wrap);
    wrap.innerHTML = '<div class="p-card">📞 Yozganlar statistikasi yuklanmoqda…</div>';
    var r = await sb.rpc("site_contacts", { p_days: cdays }), d = r.data;
    if (r.error || !d) { wrap.innerHTML = '<div class="p-card"><h3>📞 Kim yozdi / qo\'ng\'iroq qildi</h3><p class="p-sub">Hali ishga tushmagan: bazada <code>supabase/site_contacts.sql</code> bajarilishi kerak.' + (r.error ? ' <small>(' + esc(r.error.message) + ')</small>' : '') + '</p></div>'; return; }
    var chn = function (k) { return CH[k] || k; };
    var tm = function (t) { try { return new Date(t).toLocaleString("ru", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tashkent" }); } catch (e) { return t; } };
    wrap.innerHTML = '<div class="p-card"><h2 style="margin:0 0 4px">📞 Kim yozdi / qo\'ng\'iroq qildi</h2><p class="p-sub">Saytda WhatsApp, Telegram, e-mail, telefon yoki Instagram tugmasini bosganlar — qaysi reklamadan (utm_campaign), qaysi manbadan, qaysi sahifadan va qaysi davlatdan. ' +
      'Bitta odam bir necha tugmani bossa — har biri alohida sanaladi; «kishi» — noyob tashrifchilar. Robotlar, asoschi va menejerlar hisoblanmaydi.</p>' +
      '<div class="filters" style="margin:10px 0">' + [[1, "Bugun (24 soat)"], [7, "7 kun"], [30, "30 kun"], [90, "90 kun"]].map(function (x) { return '<button data-cd="' + x[0] + '" class="' + (x[0] === cdays ? "is-on" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<div class="st-kpi"><div><b>' + n(d.total) + '</b><small>Tugma bosishlar</small></div><div><b>' + n(d.people) + '</b><small>Kishi</small></div></div></div>' +
      '<div class="st-grid">' +
      list("Qaysi tugma", d.by_channel, function (x) { return chn(x.ch) + " · " + x.p + " kishi"; }) +
      list("🏷 Qaysi reklamadan (kampaniya)", d.by_campaign, function (x) { return (x.camp || "belgisiz (reklamasiz)") + " → " + chn(x.ch); }) +
      list("📣 Qayerdan kelgan", d.by_source, function (x) { return x.src ? srcName(x.src) : "aniqlanmagan"; }) +
      list("📄 Qaysi sahifadan", d.by_page, function (x) { return page(x.page); }) +
      list("🌍 Qaysi davlatdan", d.by_country, function (x) { return x.cc ? flag(x.cc) + " " + cName(x.cc) : "aniqlanmagan"; }) +
      '<div class="p-card st-list"><h3>🕓 Oxirgilari</h3>' + ((d.recent || []).length ? d.recent.map(function (x) {
        return '<div class="st-row" style="grid-template-columns:1fr"><span>' + esc(tm(x.t) + " · " + chn(x.ch) + " · " + page(x.page) + (x.camp ? " · 🏷 " + x.camp : "") + (x.cc ? " · " + flag(x.cc) : "")) + '</span></div>';
      }).join("") : '<p class="p-sub">Hali ma\'lumot yo\'q.</p>') + '</div>' +
      '</div>';
    $$("[data-cd]", wrap).forEach(function (b) { b.onclick = function () { cdays = +b.dataset.cd; var nx = wrap.nextSibling; wrap.remove(); contacts(box, nx); }; });
  }
  if (!document.getElementById("fn-css")) { var fcss = document.createElement("style"); fcss.id = "fn-css";
    fcss.textContent = ".fn-row{display:flex;gap:10px;align-items:flex-start;margin:8px 0}.fn-n{flex:0 0 26px;height:26px;border-radius:50%;background:#12355b;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:13px}" +
      ".fn-b{flex:1}.fn-t{display:flex;justify-content:space-between;gap:8px;font-size:14px}.fn-t span{color:#4b5563;white-space:nowrap}.fn-bar{height:10px;background:#eef2f7;border-radius:6px;overflow:hidden;margin:4px 0}" +
      ".fn-bar i{display:block;height:100%;background:linear-gradient(90deg,#2fa4c7,#12355b);border-radius:6px}.fn-d{color:#b4541b;font-weight:600}.fn-d.is-bad{color:#c62828}" +
      ".fn-xs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.fn-x{font-size:13px;background:#f3f6fa;border-radius:999px;padding:4px 10px}";
    document.head.appendChild(fcss); }

  A.stats = async function () {
    A.show("stats");
    var box = $("#v-stats"); box.innerHTML = '<div class="p-card">Yuklanmoqda…</div>';
    var r = await sb.rpc("site_analytics", { p_period: per }); var d = r.data;
    if (r.error || !d) { box.innerHTML = '<div class="p-card">Xatolik: ' + esc(r.error ? r.error.message : "ruxsat yo'q") + '</div>'; return; }
    var s = d.series || [], mx = Math.max.apply(null, s.map(function (x) { return Math.max(x.v, 1); }).concat([1])), mxp = Math.max.apply(null, s.map(function (x) { return x.p; }).concat([1]));
    var bars = s.map(function (x) {
      return '<div class="st-bar" title="' + esc(x.k) + ': ' + x.v + ' tashrifchi, ' + x.p + ' sahifa ko\'rish, ' + x.n + ' yangi"><div class="st-bar__c"><i class="st-p" style="height:' + Math.round(x.p / mxp * 100) + '%"></i><i class="st-v" style="height:' + Math.round(x.v / mx * 100) + '%"></i></div>' +
        '<b>' + (x.v || "") + '</b><small>' + esc(x.k) + '</small></div>';
    }).join("");
    var dev = d.devices || {}, dt = (dev.mobile || 0) + (dev.desktop || 0) || 1;
    box.innerHTML = '<div class="p-card"><h2 style="margin:0 0 4px">📈 Saytga kiruvchilar statistikasi</h2>' +
      '<p class="p-sub"><b>Tashrif</b> — har safar saytga kirish (bitta odam 3 marta kirsa — 3; 30 daqiqa ichidagi qayta ochish bitta tashrif). <b>Noyob</b> — bitta qurilma/brauzer bir marta sanaladi. Qidiruv robotlari, asoschi va menejerlar hisobga olinmaydi.</p>' +
      '<div class="filters" style="margin:10px 0">' + PER.map(function (x) { return '<button data-per="' + x[0] + '" class="' + (x[0] === per ? "is-on" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<div class="st-kpi"><div><b>' + n(d.visits) + '</b><small>Tashriflar (davrda, har kirish)</small></div><div><b>' + n(d.visitors) + '</b><small>Noyob tashrifchilar (davrda)</small></div><div><b>' + n(d.views) + '</b><small>Sahifa ko\'rishlar</small></div>' +
      '<div><b>' + n(d.new) + '</b><small>Yangi tashrifchilar</small></div><div><b>' + n(d.total_visits) + '</b><small>Jami tashriflar (hamma vaqt)</small></div><div><b>' + n(d.total) + '</b><small>Jami noyob (hamma vaqt)</small></div>' +
      '<div class="st-live"><b>' + n(d.online) + '</b><small>🟢 Hozir saytda</small></div></div>' +
      '<div class="st-chart">' + bars + '</div><p class="st-leg"><i class="st-v"></i> Tashrifchilar &nbsp; <i class="st-p"></i> Sahifa ko\'rishlar</p></div>' +
      '<div class="st-grid">' + list("Eng ko'p ochilgan sahifalar", d.pages, function (x) { return page(x.page); }) +
      list("Qaysi tilda o'qishadi", d.langs, function (x) { return LN[x.lang] || x.lang; }) +

      '<div class="p-card st-list"><h3>Qurilma</h3><div class="st-row"><span>📱 Telefon</span><i style="width:' + Math.round((dev.mobile || 0) / dt * 100) + '%"></i><b>' + Math.round((dev.mobile || 0) / dt * 100) + '%</b></div>' +
      '<div class="st-row"><span>💻 Kompyuter</span><i style="width:' + Math.round((dev.desktop || 0) / dt * 100) + '%"></i><b>' + Math.round((dev.desktop || 0) / dt * 100) + '%</b></div></div></div>';
    box.insertAdjacentHTML("beforeend", '<div class="st-grid">' +
      list2("📣 Qayerdan kelishdi", "Har bir tashrif qaysi manbadan boshlangan (Google, Instagram, Telegram…)", d.sources, function (x) { return srcName(x.src); }) +
      list2("🌍 Qaysi davlatdan", "Tashriflar soni davlat bo'yicha (27.11.2026 dan)", d.countries, function (x) { return flag(x.cc) + " " + cName(x.cc); }) +
      list2("🌐 Qaysi saytlardan", "Boshqa saytlardagi havolalar orqali kelganlar", d.sites, function (x) { return x.site; }) +
      list2("🏷 Kampaniyalar (utm_campaign)", "Belgili havolalar bo'yicha", d.campaigns, function (x) { return x.campaign; }) +
      '</div>' + linksCard());
    contacts(box); funnels(box);
    $$("[data-copy]", box).forEach(function (b) { b.onclick = function () { try { navigator.clipboard.writeText(b.dataset.copy); b.textContent = "✓ Nusxalandi"; setTimeout(function () { b.textContent = "Nusxa"; }, 1500); } catch (e) {} }; });
    $$("[data-per]", box).forEach(function (b) { b.onclick = function () { per = b.dataset.per; A.stats(); }; });
  };
})();
