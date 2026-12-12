/* Moviy Nomad — admin: «📥 Dasturlar» (10.12.2026, founder).
   Every ready tour programme in any of the site languages, ready to send to a client or a B2B agent in one click:
   * PDF  — opens a clean A4 programme (logo, route, day by day, included / not included, price, manager contact) and the print window → "Save as PDF".
   * Word — downloads the same programme as .doc (opens in Word / Google Docs, can be edited before sending).
   * Link — copies the tour page link in that language (with a tag so the statistics shows it came from a manager).
   * WhatsApp text — copies a short ready message: name, days, price, link.
   Price: none / B2C (site price per person) / B2B agent price (B2C − agent commission). Netto and costs are never shown.
   All texts come from the site's own translations (assets/data/l10n/<lang>.js), so the programme matches the tour page. */
(function () {
  var P = window.MNP, A = window.MNA = window.MNA || {};
  if (!P) return;
  var $ = P.$, $$ = P.$$, esc = P.esc;
  var SITE = "https://moviy-travel.uz/";
  var LANGS = [["en", "🇬🇧 English"], ["ru", "🇷🇺 Русский"], ["de", "🇩🇪 Deutsch"], ["tr", "🇹🇷 Türkçe"], ["ar", "🇸🇦 العربية"], ["uz", "🇺🇿 O'zbek"],
    ["fr", "🇫🇷 Français"], ["es", "🇪🇸 Español"], ["it", "🇮🇹 Italiano"], ["pl", "🇵🇱 Polski"], ["nl", "🇳🇱 Nederlands"], ["pt", "🇵🇹 Português"], ["sv", "🇸🇪 Svenska"],
    ["kk", "🇰🇿 Қазақша"], ["ky", "🇰🇬 Кыргызча"], ["tg", "🇹🇯 Тоҷикӣ"], ["tk", "🇹🇲 Türkmen"], ["az", "🇦🇿 Azərbaycan"], ["hy", "🇦🇲 Հայերեն"], ["ka", "🇬🇪 ქართული"],
    ["be", "🇧🇾 Беларуская"], ["uk", "🇺🇦 Українська"], ["fa", "🇮🇷 فارسی"], ["ur", "🇵🇰 اردو"], ["hi", "🇮🇳 हिन्दी"], ["zh", "🇨🇳 中文"], ["ja", "🇯🇵 日本語"], ["ko", "🇰🇷 한국어"],
    ["id", "🇮🇩 Indonesia"], ["ms", "🇲🇾 Melayu"]];
  var RTL = { ar: 1, fa: 1, ur: 1 };
  var CIS = { ru: 1, uz: 1, kk: 1, ky: 1, tg: 1, tk: 1, az: 1, hy: 1, ka: 1, be: 1, uk: 1 };
  var MGR = {
    safina: { n: "Safina", wa: "998999804214", ph: "+998 99 980 42 14", tg: "moviy_safina" },
    maftuna: { n: "Maftuna", wa: "998776394214", ph: "+998 77 639 42 14", tg: "moviy_maftuna" }
  };
  var EMAIL = "moviynomad4214@gmail.com";
  // the few words the site translations do not have (fallback: English)
  var X = {
    en: { prog: "Tour programme", price_b2c: "Price per person", price_b2b: "Agent price per person (net)", from: "from", contact: "Your manager", note: "Prices are per person in a double room and may change until booking is confirmed. Final offer after we confirm your dates.", lic: "Licensed tour operator · licence No. 887333", route: "Route", hotel: "Hotels", see: "Full programme with photos and price calculator" },
    ru: { prog: "Программа тура", price_b2c: "Цена на человека", price_b2b: "Цена для агента на человека (нетто)", from: "от", contact: "Ваш менеджер", note: "Цены указаны на человека при двухместном размещении и могут меняться до подтверждения брони. Точное предложение — после подтверждения дат.", lic: "Лицензированный туроператор · лицензия № 887333", route: "Маршрут", hotel: "Отели", see: "Полная программа с фото и калькулятором цены" },
    de: { prog: "Reiseprogramm", price_b2c: "Preis pro Person", price_b2b: "Agenturpreis pro Person (netto)", from: "ab", contact: "Ihre Ansprechpartnerin", note: "Preise pro Person im Doppelzimmer, Änderungen bis zur Buchungsbestätigung vorbehalten. Verbindliches Angebot nach Bestätigung der Termine.", lic: "Lizenzierter Reiseveranstalter · Lizenz Nr. 887333", route: "Route", hotel: "Hotels", see: "Vollständiges Programm mit Fotos und Preisrechner" },
    tr: { prog: "Tur programı", price_b2c: "Kişi başı fiyat", price_b2b: "Acente fiyatı, kişi başı (net)", from: "başlayan", contact: "Müşteri temsilciniz", note: "Fiyatlar çift kişilik odada kişi başıdır ve rezervasyon onayına kadar değişebilir.", lic: "Lisanslı tur operatörü · lisans No. 887333", route: "Rota", hotel: "Oteller", see: "Fotoğraflı tam program ve fiyat hesaplayıcı" },
    uz: { prog: "Tur dasturi", price_b2c: "Bir kishi uchun narx", price_b2b: "Agent narxi, bir kishi uchun (netto)", from: "dan", contact: "Menejeringiz", note: "Narxlar ikki kishilik xonada bir kishi uchun; bron tasdiqlanguncha o'zgarishi mumkin.", lic: "Litsenziyali turoperator · litsenziya № 887333", route: "Marshrut", hotel: "Mehmonxonalar", see: "To'liq dastur, rasmlar va narx kalkulyatori" },
    ar: { prog: "برنامج الرحلة", price_b2c: "السعر للشخص", price_b2b: "سعر الوكيل للشخص (صافي)", from: "من", contact: "مديرك", note: "الأسعار للشخص في غرفة مزدوجة وقد تتغير حتى تأكيد الحجز.", lic: "منظم رحلات مرخّص · ترخيص رقم 887333", route: "المسار", hotel: "الفنادق", see: "البرنامج الكامل مع الصور وحاسبة السعر" }
  };
  var state = { lang: "en", mode: "b2c", mgr: "", prices: {} };
  var cacheL = {};

  function tours() {
    var T = window.MN_TOURS || {};
    return Object.keys(T).map(function (k) { return T[k]; }).filter(function (t) { return t && t.country === "UZ"; });
  }
  async function loadL(lang) {
    if (cacheL[lang]) return cacheL[lang];
    var r = await fetch("../assets/data/l10n/" + lang + ".js", { cache: "no-cache" });
    if (!r.ok) throw new Error("l10n " + lang);
    var w = {}; new Function("window", await r.text())(w);   // our own file; kept apart so the admin's Uzbek texts stay untouched
    return (cacheL[lang] = w.MN_L || {});
  }
  function tx(lang) { var o = {}, b = X.en, x = X[lang] || {}; for (var k in b) o[k] = x[k] || b[k]; return o; }
  function nm(v) { return Array.isArray(v) ? v[0] : (v || ""); }
  function ds(v) { return Array.isArray(v) ? (v[1] || "") : ""; }
  function fmt(s, o) { return String(s || "").replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function sitePrice(t) {
    if (state.prices[t.id] != null && state.prices[t.id] !== "") return +state.prices[t.id] || 0;
    try { return Math.round((window.MN_ENGINE && window.MN_ENGINE.fromPrice(t)) || 0); } catch (e) { return 0; }
  }
  function commRate(t) { try { var c = window.MN_ENGINE && window.MN_ENGINE.commission(t.id, 12); return (c > 1 ? c / 100 : c) || 0.12; } catch (e) { return 0.12; } }
  function priceOf(t) { if (state.mode === "none") return 0; var p = sitePrice(t); if (!p) return 0; return state.mode === "b2b" ? Math.round(p * (1 - commRate(t))) : p; }
  function mgrFor(lang) { return MGR[state.mgr] || (CIS[lang] ? MGR.maftuna : MGR.safina); }
  function link(t, lang) { return SITE + (lang === "en" ? "" : lang + "/") + "tours/" + t.id + ".html?utm_source=manager&utm_medium=direct&utm_campaign=program_" + (state.mode === "b2b" ? "b2b" : "b2c"); }
  function money(n) { return "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function cities(t) { var seen = [], out = []; t.days.forEach(function (d) { d.stops.forEach(function (s) { if (seen.indexOf(s.city) < 0) { seen.push(s.city); out.push(s.city); } }); }); return out; }

  function programHtml(t, L, lang, forWord) {
    var U = L.ui || {}, Y = tx(lang), m = mgrFor(lang), n = t.days.length, p = priceOf(t);
    var title = nm((L.tours || {})[t.id]) || t.id, sub = ds((L.tours || {})[t.id]);
    var cityNames = cities(t).map(function (c) { return nm((L.cities || {})[c]) || c; });
    var img = function (f) { return SITE + "assets/img/p/" + f + ".webp"; };
    var meals = function (s) { return String(s || "").split("").map(function (c) { return U["meal_" + c] || c; }).join(", "); };
    var days = t.days.map(function (d, i) {
      var head = fmt(U.day_n || "Day {n}", { n: i + 1 });
      var mv = (d.move || []).map(function (x) { return (nm((L.cities || {})[x[0]]) || x[0]) + " → " + (nm((L.cities || {})[x[1]]) || x[1]) + (x[2] && (L.legnotes || {})[x[2]] ? " (" + L.legnotes[x[2]] + ")" : ""); }).join(" · ");
      var note = d.note && U[d.note] ? '<p class="nt">' + esc(U[d.note]) + '</p>' : "";
      var stops = d.stops.map(function (s) {
        var sg = (L.sights || {})[s.id];
        return '<li><b>' + esc(nm(sg) || s.id) + '</b>' + (ds(sg) ? ' — ' + esc(ds(sg)) : "") + '</li>';
      }).join("");
      var foot = [d.sleep ? (U.overnight || "Overnight:") + " " + esc(nm((L.cities || {})[d.sleep]) || d.sleep) : "", d.meals ? esc(meals(d.meals)) : ""].filter(Boolean).join(" · ");
      return '<div class="day"><h3>' + esc(head) + (mv ? ' <span>' + esc(mv) + '</span>' : "") + '</h3>' + note + '<ul>' + stops + '</ul>' + (foot ? '<p class="ft">' + foot + '</p>' : "") + '</div>';
    }).join("");
    var li = function (arr) { return (arr || []).map(function (k) { return '<li>' + esc((L.items || {})[k] || k) + '</li>'; }).join(""); };
    var hotel = (L.hotels || {})[t.hotel];
    var priceBox = p ? '<div class="pr"><small>' + esc(state.mode === "b2b" ? Y.price_b2b : Y.price_b2c) + '</small><b>' + esc(Y.from) + ' ' + money(p) + '</b></div>' : "";
    var css = '@page{size:A4;margin:14mm 13mm}*{box-sizing:border-box}body{font-family:Arial,"Segoe UI",sans-serif;color:#1f2937;font-size:11pt;line-height:1.45;margin:0}' +
      '.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c9a24b;padding-bottom:8px;margin-bottom:12px}.lg{font-weight:800;letter-spacing:2px;color:#12355b;font-size:15pt}.lg span{color:#2fa4c7}.hd small{color:#6b7280}' +
      'h1{color:#12355b;font-size:21pt;margin:4px 0 2px}.sub{color:#4b5563;margin:0 0 10px}.cv{width:100%;height:' + (forWord ? '200px' : '62mm') + ';object-fit:cover;border-radius:8px}' +
      '.facts{display:flex;flex-wrap:wrap;gap:8px 18px;margin:10px 0;padding:10px 12px;background:#f3f6fa;border-radius:8px}.facts div{font-size:10pt}.facts b{color:#12355b}' +
      '.pr{margin:8px 0 12px;padding:10px 14px;border:2px solid #c9a24b;border-radius:8px;display:inline-block}.pr small{display:block;color:#6b7280}.pr b{font-size:17pt;color:#12355b}' +
      'h2{color:#12355b;font-size:14pt;border-bottom:1px solid #e5e7eb;padding-bottom:3px;margin:16px 0 8px}.day{page-break-inside:avoid;margin:0 0 10px}.day h3{font-size:11.5pt;margin:0 0 3px;color:#12355b}.day h3 span{font-weight:400;color:#6b7280;font-size:10pt}' +
      '.day ul{margin:2px 0 2px 18px;padding:0}.day li{margin:1px 0}.nt{margin:2px 0;color:#92400e;font-size:10pt}.ft{margin:2px 0 0;color:#6b7280;font-size:9.5pt}' +
      '.cols{display:flex;gap:18px}.cols>div{flex:1}.cols ul{margin:4px 0 0 18px;padding:0}.yes li::marker{content:"✓  ";color:#15803d}.no li::marker{content:"✕  ";color:#b91c1c}' +
      '.ct{margin-top:16px;padding:10px 12px;background:#12355b;color:#fff;border-radius:8px;font-size:10pt;page-break-inside:avoid}.ct b{color:#f3c56b}.ct a{color:#fff}.nb{color:#6b7280;font-size:9pt;margin-top:8px}' +
      (RTL[lang] ? 'body{direction:rtl}.day ul,.cols ul{margin:2px 18px 2px 0}' : '');
    var body = '<div class="hd"><div class="lg">MOVIY <span>NOMAD</span></div><small>' + esc(Y.prog) + ' · moviy-travel.uz</small></div>' +
      '<h1>' + esc(title) + '</h1>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : "") +
      (t.cover ? '<img class="cv" src="' + img(t.cover) + '" alt="">' : "") +
      '<div class="facts"><div><b>' + n + '</b> ' + esc(U.days || "days") + (n > 1 ? ' / <b>' + (n - 1) + '</b> ' + esc(U.nights || "nights") : "") + '</div>' +
      '<div><b>' + esc(Y.route) + ':</b> ' + esc(cityNames.join(" → ")) + '</div>' + (hotel ? '<div><b>' + esc(Y.hotel) + ':</b> ' + esc(nm(hotel)) + '</div>' : "") + '</div>' +
      priceBox + days +
      '<h2>' + esc(U.inc_title || "What's included") + '</h2><div class="cols"><div><b>' + esc(U.inc_yes || "Included") + '</b><ul class="yes">' + li(t.inc) + '</ul></div><div><b>' + esc(U.inc_no || "Not included") + '</b><ul class="no">' + li(t.exc) + '</ul></div></div>' +
      '<div class="ct"><b>' + esc(Y.contact) + ': ' + esc(m.n) + '</b> · WhatsApp ' + esc(m.ph) + ' · Telegram @' + esc(m.tg) + ' · ' + EMAIL + '<br>' + esc(Y.see) + ': <a href="' + link(t, lang) + '">' + esc(link(t, lang).split("?")[0]) + '</a><br>' + esc(Y.lic) + ' · “MOVIY TRAVEL” XK</div>' +
      (p ? '<p class="nb">' + esc(Y.note) + '</p>' : "");
    return { title: title, html: '<!doctype html><html lang="' + lang + '"' + (RTL[lang] ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><title>' + esc(title) + ' — Moviy Nomad</title><style>' + css + '</style></head><body>' + body + '</body></html>' };
  }
  function msgText(t, L, lang) {
    var U = L.ui || {}, Y = tx(lang), n = t.days.length, p = priceOf(t), title = nm((L.tours || {})[t.id]) || t.id;
    var cityNames = cities(t).map(function (c) { return nm((L.cities || {})[c]) || c; });
    return "✨ " + title + "\n🗓 " + n + " " + (U.days || "days") + (n > 1 ? " / " + (n - 1) + " " + (U.nights || "nights") : "") + "\n📍 " + cityNames.join(" → ") +
      (p ? "\n💰 " + (state.mode === "b2b" ? Y.price_b2b : Y.price_b2c) + ": " + Y.from + " " + money(p) : "") + "\n\n" + Y.see + ":\n" + link(t, lang) + "\n\nMoviy Nomad · " + Y.lic;
  }
  function slug(s) { return String(s || "tour").toLowerCase().replace(/[^a-z0-9а-яё]+/gi, "-").replace(/^-|-$/g, "").slice(0, 50) || "tour"; }
  async function act(kind, id, btn) {
    var t = (window.MN_TOURS || {})[id]; if (!t) return;
    var lang = state.lang, old = btn.textContent; btn.disabled = true;
    try {
      var L = await loadL(lang);
      if (kind === "pdf") {
        var d = programHtml(t, L, lang), w = window.open("", "_blank");
        if (!w) { alert("Brauzer yangi oynani to'sdi — sahifaga ruxsat bering (pop-up)."); return; }
        w.document.open(); w.document.write(d.html.replace("</body>", '<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body>')); w.document.close();
      } else if (kind === "doc") {
        var dd = programHtml(t, L, lang, true);
        var blob = new Blob(["﻿" + dd.html.replace("<html ", '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" ')], { type: "application/msword" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "MoviyNomad_" + slug(dd.title) + "_" + lang + (state.mode === "b2b" ? "_B2B" : "") + ".doc";
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      } else if (kind === "link" || kind === "msg") {
        await navigator.clipboard.writeText(kind === "link" ? link(t, lang) : msgText(t, L, lang));
        btn.textContent = "✓ Nusxalandi"; setTimeout(function () { btn.textContent = old; }, 1600);
      }
    } catch (e) { alert("Xatolik: " + (e && e.message || e)); }
    btn.disabled = false;
  }

  A.programs = async function () {
    A.show("programs");
    var box = $("#v-programs"); if (!box) return;
    var L = {}; try { L = await loadL(state.lang); } catch (e) {}
    var list = tours();
    box.innerHTML = '<div class="p-card"><h2 style="margin:0 0 4px">📥 Dasturlar — mijoz va agentlarga yuborish</h2>' +
      '<p class="p-sub">Tilni, narx turini va menejerni tanlang, keyin kerakli turda tugmani bosing. <b>PDF</b> — chop etish oynasida «Save as PDF / PDF sifatida saqlash» ni tanlang. <b>Word</b> — tahrirlab yuborish mumkin. ' +
      '<b>Havola</b> va <b>WhatsApp matni</b> — nusxalanadi, chatga joylang. Netto va xarajatlar hech qayerda ko\'rinmaydi.</p>' +
      '<div class="pg-bar"><label>Til <select id="pg-lang">' + LANGS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === state.lang ? " selected" : "") + '>' + x[1] + '</option>'; }).join("") + '</select></label>' +
      '<label>Narx <select id="pg-mode"><option value="b2c"' + (state.mode === "b2c" ? " selected" : "") + '>Mijoz uchun (B2C, saytdagi narx)</option><option value="b2b"' + (state.mode === "b2b" ? " selected" : "") + '>Agent uchun (B2B, komissiya ayirilgan)</option><option value="none"' + (state.mode === "none" ? " selected" : "") + '>Narxsiz</option></select></label>' +
      '<label>Menejer <select id="pg-mgr"><option value="">Til bo\'yicha avtomatik</option><option value="safina"' + (state.mgr === "safina" ? " selected" : "") + '>Safina (EN)</option><option value="maftuna"' + (state.mgr === "maftuna" ? " selected" : "") + '>Maftuna (RU)</option></select></label></div></div>' +
      '<div class="pg-list">' + list.map(function (t) {
        var tt = (L.tours || {})[t.id], p = sitePrice(t), shown = state.mode === "none" ? "" : priceOf(t);
        return '<div class="p-card pg-row"><img src="../assets/img/p/' + esc(t.cover) + '.webp" alt=""><div class="pg-i"><b>' + esc(nm(tt) || t.id) + '</b><small>' + t.days.length + ' kun · ' + esc(cities(t).map(function (c) { return nm((L.cities || {})[c]) || c; }).join(" → ")) + '</small>' +
          (state.mode === "none" ? "" : '<label class="pg-p">B2C narx $ <input type="number" min="0" step="5" data-pp="' + t.id + '" value="' + (p || "") + '" placeholder="narx"></label>' + (state.mode === "b2b" && shown ? ' <small class="pg-b2b">agentga: <b>' + money(shown) + '</b></small>' : "")) + '</div>' +
          '<div class="pg-a"><button class="btn btn--gold btn--sm" data-k="pdf" data-t="' + t.id + '">📄 PDF</button><button class="btn btn--outline btn--sm" data-k="doc" data-t="' + t.id + '">📝 Word</button>' +
          '<button class="btn btn--outline btn--sm" data-k="link" data-t="' + t.id + '">🔗 Havola</button><button class="btn btn--outline btn--sm" data-k="msg" data-t="' + t.id + '">💬 WhatsApp matni</button></div></div>';
      }).join("") + '</div>';
    $("#pg-lang", box).onchange = function () { state.lang = this.value; A.programs(); };
    $("#pg-mode", box).onchange = function () { state.mode = this.value; A.programs(); };
    $("#pg-mgr", box).onchange = function () { state.mgr = this.value; };
    $$("[data-pp]", box).forEach(function (i) { i.onchange = function () { state.prices[i.dataset.pp] = i.value; if (state.mode === "b2b") A.programs(); }; });
    $$("[data-k]", box).forEach(function (b) { b.onclick = function () { act(b.dataset.k, b.dataset.t, b); }; });
  };
  if (!document.getElementById("pg-css")) {
    var s = document.createElement("style"); s.id = "pg-css";
    s.textContent = ".pg-bar{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px}.pg-bar label{display:flex;flex-direction:column;font-size:12px;color:#6b7280;gap:3px}.pg-bar select{min-width:210px}" +
      ".pg-row{display:flex;gap:14px;align-items:center;padding:10px 14px}.pg-row img{width:96px;height:64px;object-fit:cover;border-radius:6px;flex:0 0 auto}.pg-i{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.pg-i small{color:#6b7280}" +
      ".pg-p{font-size:12px;color:#6b7280}.pg-p input{width:90px;margin-left:4px;padding:3px 6px}.pg-b2b{color:#12355b}.pg-a{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:420px}" +
      "@media(max-width:760px){.pg-row{flex-wrap:wrap}.pg-a{justify-content:flex-start;max-width:none}}";
    document.head.appendChild(s);
  }
})();
