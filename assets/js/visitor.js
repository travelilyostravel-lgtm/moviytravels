/* Moviy Nomad — visitors & customer base (2026-11-23).
   - counts visits/pages and logs important actions (tour opened, WhatsApp clicked, request sent…)
   - looking around is free; on the FIRST real action the visitor is asked to sign in:
     "Continue with Google" (one click) or name + e-mail (+ optional phone). Then the action continues.
   - everything goes to Supabase (site_visitors / site_customers / site_events) and is shown in admin → "Mijozlar". */
(function () {
  var SB = window.MN_SB || {}; if (!SB.url || !SB.anonKey) return;
  var GOOGLE_ON = true;                        // switched on once Google sign-in is configured in Supabase
  var LANG = (window.MN_LANG || document.documentElement.lang || "en").slice(0, 2);
  var LS = window.localStorage, SS = window.sessionStorage;
  (function () {   // Google one-click sign-in module
    if (/\/(admin|agent|partner)\//.test(location.pathname) || window.MN_GSI) return;
    var me = document.querySelector('script[src*="visitor.js"]'); if (!me) return;
    var sc = document.createElement("script"); sc.src = me.src.replace(/visitor\.js.*$/, "gsi.js?v=1"); document.head.appendChild(sc);
  })();
  function get(k, s) { try { return (s || LS).getItem(k); } catch (e) { return null; } }
  function put(k, v, s) { try { (s || LS).setItem(k, v); } catch (e) {} }
  var vid = get("mn_vid"); if (!vid) { vid = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); put("mn_vid", vid); }
  function hdr(tok) { return { "Content-Type": "application/json", apikey: SB.anonKey, Authorization: "Bearer " + (tok || SB.anonKey) }; }
  function rpc(fn, p, tok) { return fetch(SB.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: hdr(tok), body: JSON.stringify({ p: p }), keepalive: true }).then(function (r) { return r.ok ? r.json() : r.text().then(function (t) { throw new Error(t); }); }); }
  var page = location.pathname + location.search;
  function track(ev, detail) {
    if (STAFF0) return;
    rpc("track_event", { vid: vid, event: ev, detail: String(detail || "").slice(0, 300), page: page }).catch(function () {});
    if (ev === "partner_apply") step("p", "sent");
    if (ev === "request" || ev === "contact") step(/\/(transport|guides|hotels|partners)\.html/.test(location.pathname) ? "p" : "b2c", ev === "request" ? "sent" : "contact");
  }
  window.MN_TRACK = track;
  var STAFF0 = get("mn_staff") === "1";

  // ---------------------------------------------------------------- funnels and drop-off (06.12.2026)
  // step: a stage of a funnel, sent once per browser session. b2c = traveller: tour → program → price → form → sent;
  // p = partner: page → open (application) → fill → photos → submit → sent. On leaving a page: the section, scroll depth,
  // seconds on the page, the funnel stage and the last form field touched — admin → Statistika → «Qayerda chiqib ketishyapti».
  function step(f, k) {
    if (STAFF0 || get("mn_st_" + f + k, SS)) return; put("mn_st_" + f + k, "1", SS); put("mn_st_last_" + f, k, SS);
    rpc("track_event", { vid: vid, event: "step", detail: f + ":" + k, page: page }).catch(function () {});
  }
  window.MN_STEP = step;
  (function () {
    var pth = location.pathname, t0 = Date.now(), depth = 0, sec = "", field = "", sent = false;
    var PARTNER = /\/(transport|guides|hotels|partners)\.html|\/partner\//.test(pth);
    if (/\/(admin|agent)\//.test(pth)) return;
    if (PARTNER) step("p", "page"); else step("b2c", "visit");
    if (/\/tours\//.test(pth)) step("b2c", "tour");
    if (/booking\.html|builder\.html/.test(pth)) step("b2c", "form");
    // section in view: id of the section, else its first heading
    function name(el) { var h = el.querySelector && el.querySelector("h1,h2,h3"); return el.id || (el.getAttribute("aria-label") || (h && h.textContent) || el.className || "").replace(/\s+/g, " ").trim().slice(0, 40); }
    try {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio >= 0.35) sec = name(e.target); }); }, { threshold: [0.35] });
      setTimeout(function () { [].slice.call(document.querySelectorAll("main > section, section.section, section.hero, [data-sec]")).forEach(function (el) { io.observe(el); }); }, 800);
    } catch (e) {}
    window.addEventListener("scroll", function () { var h = document.documentElement, d = Math.round((h.scrollTop + innerHeight) / Math.max(h.scrollHeight, 1) * 100); if (d > depth) depth = Math.min(100, d); }, { passive: true });
    // partner application (any partner page) and booking form: open → fill → photos → submit, and the last field touched
    var opened = false;
    setInterval(function () { if (!opened && document.getElementById("jn-form")) { opened = true; step("p", "open"); } }, 1000);
    document.addEventListener("focusin", function (e) {
      var el = e.target; if (!el || !el.closest) return;
      var fm = el.closest("#jn-form, form"); if (!fm || fm.closest(".mng")) return;
      var lab = el.closest("label"), fs = el.closest("fieldset"), lg = fs && fs.querySelector("legend");
      field = ((lg ? lg.textContent.replace(/\s+/g, " ").trim().slice(0, 30) + " › " : "") + ((lab && (lab.querySelector("span,b") || lab).textContent) || el.name || el.getAttribute("data-u") || el.type || "")).replace(/\s+/g, " ").replace(/\s*\*$/, "").trim().slice(0, 90);
      if (fm.id === "jn-form") step("p", "fill"); else if (/booking/.test(pth)) step("b2c", "fill");
    });
    document.addEventListener("change", function (e) { if (e.target && e.target.type === "file" && e.target.closest("#jn-form")) step("p", "photos"); });
    document.addEventListener("submit", function (e) { if (e.target && e.target.id === "jn-form") step("p", "submit"); }, true);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a,button"); if (!a) return;
      if (a.classList.contains("jf-tg") || /moviynomad_partners_bot/.test(a.getAttribute("href") || "")) step("p", "tgbot");
      if (a.closest(".cfg,.opt-block,[data-pax]")) step("b2c", "price");
      if (a.hasAttribute("data-contact") || /booking\.html/.test(a.getAttribute("href") || "")) step(PARTNER ? "p" : "b2c", PARTNER ? "contact" : "form");
    }, true);
    function leave() {
      if (sent || STAFF0) return; sent = true;
      var f = PARTNER || opened ? "p" : "b2c", modal = document.getElementById("jn-form");
      var d = ["sec=" + (modal ? "ariza" : (window.MN_SEC || sec || "top")), "d=" + depth, "t=" + Math.round((Date.now() - t0) / 1000), "st=" + f + ":" + (get("mn_st_last_" + f, SS) || ""), "f=" + (field || "")].join("|");
      try { fetch(SB.url + "/rest/v1/rpc/track_event", { method: "POST", headers: hdr(), keepalive: true, body: JSON.stringify({ p: { vid: vid, event: "leave", detail: d.slice(0, 300), page: page } }) }); } catch (e) {}
    }
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") leave(); else sent = false; });
  })();

  // ---------------------------------------------------------------- texts (10 languages)
  var TX = {
    en: ["How would you like to continue?", "Sign in once — your quotes, requests and bookings stay with you, and we can send you updates.", "Continue with Google", "or with e-mail", "Your name", "E-mail", "Phone / WhatsApp (optional)", "Continue", "Later", "We use your details only to arrange your trip and send Moviy Nomad news. No spam.", "Please enter a valid e-mail.", "Thank you!", "Google sign-in did not work. Please try again or use e-mail."],
    ru: ["Как вы хотите продолжить?", "Войдите один раз — ваши расчёты, заявки и бронирования сохранятся, и мы сможем присылать новости.", "Продолжить с Google", "или по e-mail", "Ваше имя", "E-mail", "Телефон / WhatsApp (необязательно)", "Продолжить", "Позже", "Мы используем ваши данные только для организации поездки и новостей Moviy Nomad. Без спама.", "Введите правильный e-mail.", "Спасибо!", "Вход через Google не удался. Попробуйте ещё раз или укажите e-mail."],
    uz: ["Saytga qanday kirasiz?", "Bir marta kiring — hisob-kitoblaringiz, so'rov va bronlaringiz saqlanadi, sizga yangiliklar yuborib turamiz.", "Google orqali davom etish", "yoki e-mail orqali", "Ismingiz", "E-mail", "Telefon / WhatsApp (ixtiyoriy)", "Davom etish", "Keyinroq", "Ma'lumotlaringiz faqat sayohatingizni tashkil qilish va Moviy Nomad yangiliklari uchun ishlatiladi. Spam yo'q.", "E-mailni to'g'ri yozing.", "Rahmat!", "Google orqali kirib bo'lmadi. Qayta urinib ko'ring yoki e-mail yozing."],
    tr: ["Nasıl devam etmek istersiniz?", "Bir kez giriş yapın — teklifleriniz, talepleriniz ve rezervasyonlarınız saklanır, size haber gönderebiliriz.", "Google ile devam et", "veya e-posta ile", "Adınız", "E-posta", "Telefon / WhatsApp (isteğe bağlı)", "Devam", "Sonra", "Bilgilerinizi yalnızca seyahatinizi düzenlemek ve Moviy Nomad haberleri için kullanırız. Spam yok.", "Geçerli bir e-posta girin.", "Teşekkürler!", "Google ile giriş olmadı. Tekrar deneyin veya e-posta girin."],
    ar: ["كيف تريد المتابعة؟", "سجّل مرة واحدة — تبقى عروضك وطلباتك وحجوزاتك محفوظة، ونرسل لك الأخبار.", "المتابعة عبر Google", "أو عبر البريد الإلكتروني", "اسمك", "البريد الإلكتروني", "الهاتف / واتساب (اختياري)", "متابعة", "لاحقًا", "نستخدم بياناتك فقط لتنظيم رحلتك وإرسال أخبار Moviy Nomad. بدون رسائل مزعجة.", "أدخل بريدًا إلكترونيًا صحيحًا.", "شكرًا!", "تعذّر تسجيل الدخول عبر Google. حاول مرة أخرى أو استخدم البريد الإلكتروني."],
    de: ["Wie möchten Sie fortfahren?", "Einmal anmelden — Ihre Angebote, Anfragen und Buchungen bleiben gespeichert, und wir können Ihnen Neuigkeiten senden.", "Weiter mit Google", "oder per E-Mail", "Ihr Name", "E-Mail", "Telefon / WhatsApp (optional)", "Weiter", "Später", "Wir nutzen Ihre Daten nur für Ihre Reise und Moviy-Nomad-Neuigkeiten. Kein Spam.", "Bitte gültige E-Mail eingeben.", "Danke!", "Anmeldung mit Google fehlgeschlagen. Bitte erneut versuchen oder E-Mail nutzen."],
    sv: ["Hur vill du fortsätta?", "Logga in en gång — dina offerter, förfrågningar och bokningar sparas och vi kan skicka nyheter.", "Fortsätt med Google", "eller med e-post", "Ditt namn", "E-post", "Telefon / WhatsApp (valfritt)", "Fortsätt", "Senare", "Vi använder dina uppgifter bara för din resa och Moviy Nomad-nyheter. Ingen spam.", "Ange en giltig e-postadress.", "Tack!", "Inloggning med Google misslyckades. Försök igen eller använd e-post."],
    zh: ["您想如何继续？", "登录一次——您的报价、咨询和预订都会保存，我们也会给您发送最新消息。", "使用 Google 继续", "或使用邮箱", "您的姓名", "邮箱", "电话 / WhatsApp（可选）", "继续", "稍后", "您的信息仅用于安排行程和发送 Moviy Nomad 消息，不会发送垃圾邮件。", "请输入有效的邮箱。", "谢谢！", "Google 登录未成功，请重试或使用邮箱。"],
    hi: ["आप कैसे आगे बढ़ना चाहेंगे?", "एक बार साइन इन करें — आपके कोटेशन, अनुरोध और बुकिंग सुरक्षित रहेंगे, और हम आपको अपडेट भेज सकेंगे।", "Google से जारी रखें", "या ई-मेल से", "आपका नाम", "ई-मेल", "फ़ोन / WhatsApp (वैकल्पिक)", "जारी रखें", "बाद में", "हम आपकी जानकारी केवल यात्रा की व्यवस्था और Moviy Nomad समाचार के लिए उपयोग करते हैं। कोई स्पैम नहीं।", "कृपया सही ई-मेल लिखें।", "धन्यवाद!", "Google से साइन इन नहीं हो सका। फिर से कोशिश करें या ई-मेल दें।"],
    ko: ["어떻게 계속하시겠어요?", "한 번만 로그인하면 견적, 문의, 예약이 저장되고 소식을 보내 드릴 수 있어요.", "Google로 계속하기", "또는 이메일로", "이름", "이메일", "전화 / WhatsApp (선택)", "계속", "나중에", "정보는 여행 준비와 Moviy Nomad 소식 전달에만 사용합니다. 스팸 없음.", "올바른 이메일을 입력하세요.", "감사합니다!", "Google 로그인에 실패했어요. 다시 시도하거나 이메일을 입력하세요."]
  };
  var T = TX[LANG] || TX.en;

  // ---------------------------------------------------------------- page view
  // our own staff (founder, managers) are not counted as visitors
  var STAFF = get("mn_staff") === "1";
  // home page: live counter (2026-11-27) — all visits · unique visitors · online now (online refreshes every minute)
  (function () {
    var box = document.getElementById("hcount"); if (!box) return;
    var fmt = function (n) { try { return Math.round(n).toLocaleString(LANG === "uz" ? "ru" : LANG); } catch (e) { return String(Math.round(n)); } };
    var shown = { v: 0, u: 0, o: 0 };
    function paint(c, anim) {
      var tgt = { v: +c.visits || 0, u: +c.unique || +c.total || 0, o: +c.online || 0 };
      if (!tgt.v && !tgt.u) return;
      box.hidden = false;
      var from = { v: shown.v, u: shown.u, o: shown.o }, t0 = performance.now(), dur = anim ? 1400 : 500;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        ["v", "u", "o"].forEach(function (x) { var el = box.querySelector('[data-hc="' + x + '"]'); if (el) el.textContent = fmt(from[x] + (tgt[x] - from[x]) * e); });
        if (k < 1) requestAnimationFrame(step); else shown = tgt;
      })(t0);
    }
    function load(anim) {
      fetch(SB.url + "/rest/v1/rpc/site_counter", { method: "POST", headers: hdr(), body: "{}" }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (c) { if (c) paint(c, anim); }).catch(function () {});
    }
    setTimeout(function () { load(true); }, 900);   // after our own visit is saved
    setInterval(function () { if (document.visibilityState === "visible") load(false); }, 60000);
  })();

  // where the visitor came from: campaign tags (?utm_source=…), ad click ids, country (Vercel, cached 7 days)
  var QS = (function () { var o = {}; try { new URLSearchParams(location.search).forEach(function (v, k) { o[k.toLowerCase()] = v; }); } catch (e) {} return o; })();
  var CLID = QS.gclid ? "gclid" : QS.yclid ? "yclid" : QS.fbclid ? "fbclid" : "";
  // 10.12.2026 (founder): visitors from paid ads (utm_medium=paid/cpc, or an ad click id) never see the sign-in box —
  // they came for a tour, the box made them leave. The campaign is kept for the session.
  if (/^(paid|cpc|ppc|ads?|paid_social)$/i.test(QS.utm_medium || "") || CLID) put("mn_gate_skip", "1", SS);
  function country() {
    var c = null; try { c = JSON.parse(get("mn_cc") || "null"); } catch (e) {}
    if (c && c.t > Date.now() - 7 * 864e5) return Promise.resolve(c.c || "");
    return Promise.race([
      fetch("/api/geo", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { var cc = (j && j.c) || ""; put("mn_cc", JSON.stringify({ c: cc, t: Date.now() })); return cc; }),
      new Promise(function (res) { setTimeout(function () { res(""); }, 1500); })
    ]).catch(function () { return ""; });
  }
  if (!STAFF) country().then(function (cc) {
    return rpc("track_visit", { vid: vid, lang: LANG, page: page, title: document.title, ref: document.referrer ? document.referrer.slice(0, 300) : "", dev: navigator.userAgent.slice(0, 200),
      country: cc, utm: (QS.utm_source || "").slice(0, 60), umed: (QS.utm_medium || "").slice(0, 40), camp: (QS.utm_campaign || "").slice(0, 80), clid: CLID });
  }).then(function (r) { if (r === "known") put("mn_cust", "1"); }).catch(function () {});
  // "still here" every minute while the page is open and visible — for "online now"
  if (!STAFF) setInterval(function () { if (document.visibilityState === "visible") rpc("visitor_ping", { vid: vid }).catch(function () {}); }, 60000);

  // ---------------------------------------------------------------- back from Google
  var hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get("access_token") && get("mn_gate_google", SS)) {
    var tok = hp.get("access_token");
    history.replaceState(null, "", location.pathname + location.search);
    SS.removeItem("mn_gate_google");
    rpc("register_customer", { vid: vid, provider: "google", lang: LANG, page: page }, tok)
      .then(function () { put("mn_cust", "1"); toast(T[11]); }).catch(function () {});
  }

  function known() { return get("mn_cust") === "1"; }
  function skipped() { return get("mn_gate_skip", SS) === "1"; }

  // ---------------------------------------------------------------- the sign-in box
  var css = ".mng{position:fixed;inset:0;z-index:10000;background:rgba(10,25,45,.55);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".mng__box{background:#fff;color:#1b2a3a;max-width:420px;width:100%;border-radius:18px;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit;max-height:92vh;overflow:auto}" +
    ".mng h3{margin:0 0 6px;font-size:21px;color:#12355b}.mng p{margin:0 0 16px;font-size:14px;color:#5b6b7c;line-height:1.5}" +
    ".mng__g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:13px;border:1px solid #d6dde6;border-radius:12px;background:#fff;font-weight:700;font-size:15px;cursor:pointer;color:#1b2a3a}" +
    ".mng__g:hover{background:#f5f8fb}.mng__or{text-align:center;font-size:12.5px;color:#8a97a5;margin:14px 0 10px}" +
    ".mng__gsi{display:flex;justify-content:center;min-height:44px}.mng__orb{display:block;width:100%;background:none;border:0;cursor:pointer;text-decoration:underline}.mng form[hidden]{display:none}" +
    ".mng input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #d6dde6;border-radius:10px;margin-bottom:8px;font-size:15px}" +
    ".mng__go{width:100%;padding:13px;border:0;border-radius:12px;background:#e9b949;color:#12355b;font-weight:800;font-size:15px;cursor:pointer}" +
    ".mng__later{display:block;margin:12px auto 0;background:none;border:0;color:#7a8796;font-size:13px;text-decoration:underline;cursor:pointer}" +
    ".mng__note{font-size:11.5px!important;color:#8a97a5!important;margin:12px 0 0!important}.mng__err{color:#c8553d;font-size:13px;min-height:16px}" +
    ".mng-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#12355b;color:#fff;padding:12px 18px;border-radius:12px;z-index:10001;font-weight:600}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function toast(t) { var d = document.createElement("div"); d.className = "mng-toast"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  var G = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  function gate(after) {
    if (document.querySelector(".mng")) return;
    var w = document.createElement("div"); w.className = "mng"; w.setAttribute("data-mng", "1"); w.dir = LANG === "ar" ? "rtl" : "ltr";
    w.innerHTML = '<div class="mng__box" role="dialog" aria-modal="true"><h3>' + T[0] + '</h3><p>' + T[1] + '</p>' +
      (GOOGLE_ON ? '<div class="mng__gsi" id="mng-gsi"><button type="button" class="mng__g" id="mng-g">' + G + T[2] + '</button></div><button type="button" class="mng__or mng__orb" id="mng-or">' + T[3] + '</button>' : '') +
      '<form id="mng-f"' + (GOOGLE_ON ? ' hidden' : '') + '><input name="email" type="email" required autocomplete="email" placeholder="' + T[5] + '"><div class="mng__err" id="mng-e"></div><button class="mng__go" type="submit">' + T[7] + '</button></form>' +
      '<button type="button" class="mng__later" id="mng-l">' + T[8] + '</button><p class="mng__note">' + T[9] + '</p></div>';
    document.body.appendChild(w);
    function close(ok) { w.remove(); if (ok) toast(T[11]); if (after) setTimeout(after, 30); }
    var gb = w.querySelector("#mng-g"), box = w.querySelector("#mng-gsi");
    var gdone = function (err) { if (err) { w.querySelector("#mng-e").textContent = T[12]; w.querySelector("#mng-f").hidden = false; return; } put("mn_cust", "1"); if (window.MN_GSI) window.MN_GSI.cancel(); close(true); };
    var useGsi = function () {   // Google's own button ("Continue as …" with the visitor's Gmail) + the account list (One Tap)
      if (!window.MN_GSI || !box) return false;
      window.MN_GSI.button(box, gdone).catch(function () {}); window.MN_GSI.prompt(gdone).catch(function () {});
      return true;
    };
    if (gb) {
      gb.onclick = function () { track("signin_start", "google"); if (!useGsi()) { put("mn_gate_google", "1", SS); location.href = SB.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(location.href.split("#")[0]); } };
      if (!useGsi()) { var tries = 0, iv = setInterval(function () { if (useGsi() || ++tries > 20) clearInterval(iv); }, 250); }
    }
    var orb = w.querySelector("#mng-or"); if (orb) orb.onclick = function () { w.querySelector("#mng-f").hidden = false; orb.hidden = true; w.querySelector("#mng-f input").focus(); };
    w.querySelector("#mng-l").onclick = function () { put("mn_gate_skip", "1", SS); track("signin_later", ""); close(false); };
    w.querySelector("#mng-f").onsubmit = function (e) {
      e.preventDefault(); var f = e.target, em = f.email.value.replace(/\s+/g, "").toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { w.querySelector("#mng-e").textContent = T[10]; return; }
      rpc("register_customer", { vid: vid, provider: "email", email: em, lang: LANG, page: page })
        .then(function () { put("mn_cust", "1"); close(true); })
        .catch(function () { w.querySelector("#mng-e").textContent = T[10]; });
    };
  }
  window.MN_GATE = gate;
  (function () {   /* extra small scripts on public pages; bump ?v= when the file changes (browser cache) */
    if (/\/(admin|agent|partner)\//.test(location.pathname)) return;
    var me = document.querySelector('script[src*="visitor.js"]'); if (!me) return;
    ["cabdot.js?v=1", "fx.js?v=1", "theme.js?v=1", "langhint.js?v=1"]   /* subscribe card removed 26.11.2026: the e-mail from the first sign-in already goes to the customer base */.forEach(function (f) { var sc = document.createElement("script"); sc.src = me.src.replace(/visitor\.js.*$/, f); sc.defer = true; document.body.appendChild(sc); });
  })();

  // ---------------------------------------------------------------- what counts as an "action"
  function freeEl(el) {
    return el.closest(".mng,.lang,.burger,.nav,[data-free],.modal__close,[aria-label='Close'],.wx,.slides__dots,.hero__dots") ||
      (el.tagName === "A" && /^#/.test(el.getAttribute("href") || ""));
  }
  function label(el) {
    var h = el.getAttribute && el.getAttribute("href") || "";
    var hd = el.querySelector && el.querySelector("h2,h3,h4,.tour__title,.card__title");
    var t = (el.getAttribute("aria-label") || (hd && hd.textContent) || el.textContent || el.value || "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (/wa\.me|whatsapp/i.test(h)) return ["contact", "WhatsApp"];
    if (/t\.me|telegram/i.test(h)) return ["contact", "Telegram"];
    if (/^mailto:/i.test(h)) return ["contact", "E-mail"];
    if (/^tel:/i.test(h)) return ["contact", "Phone"];
    if (/instagram/i.test(h)) return ["contact", "Instagram"];
    return ["click", t + (h && !/^#/.test(h) ? " → " + h.slice(0, 120) : "")];
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a,button,[role=button],input[type=submit],summary,.tour,.card,[data-tour]");
    if (!el || freeEl(el)) return;
    if (el.closest("form") && (el.type === "submit" || (el.tagName === "BUTTON" && !el.getAttribute("type")))) return;   // the submit handler decides
    if (el.__mnPass) return;
    var l = label(el); track(l[0], l[1]);
    // 17.12.2026 (founder): agents and visitors browse the whole site freely, in any language, without signing in.
    // The sign-in box no longer stops clicks; it is only offered for site forms that have no e-mail field (below).
    return;
    if (known() || skipped()) return;
    // 10.12.2026: writing to us (WhatsApp, Telegram, e-mail, phone, the contact choice window) is never blocked by the sign-in box
    if (l[0] === "contact" || el.hasAttribute("data-contact") || el.hasAttribute("data-wa") || el.closest("#contact,.contact-modal,[data-contact-modal]")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    gate(function () { el.__mnPass = true; try { el.click(); } finally { setTimeout(function () { el.__mnPass = false; }, 0); } });
  }, true);
  // forms on the site (request, booking, story): the e-mail typed there joins the customer base automatically
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f || f.closest(".mng,[data-noreg]") || f.__mnPass) return;
    var fe = f.querySelector("input[type=email],input[name*=mail]"), em = fe ? fe.value.replace(/\s+/g, "").toLowerCase() : "";
    var what = (f.getAttribute("data-kind") || f.id || "form") + (f.querySelector("[name=tour_title],[name=tour]") ? ": " + (f.querySelector("[name=tour_title],[name=tour]").value || "") : "");
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
      var nm = f.querySelector("[name*=name]"), ph = f.querySelector("input[type=tel],[name*=phone],[name*=whatsapp]");
      rpc("register_customer", { vid: vid, provider: "email", email: em, name: nm ? nm.value.trim() : "", phone: ph ? ph.value.trim() : "", lang: LANG, page: page })
        .then(function () { put("mn_cust", "1"); track("request", what); }).catch(function () { track("request", what); });
      return;
    }
    track("request", what);
    if (known() || skipped()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    gate(function () { f.__mnPass = true; if (f.requestSubmit) f.requestSubmit(); else f.submit(); setTimeout(function () { f.__mnPass = false; }, 0); });
  }, true);
})();
