/* Moviy Nomad — video guides for guides, hotels and transport partners (2026-12-02).
   Simple words:
   * A guide can watch the 3-minute video big, or open it in a small floating window and fill the form at the same time.
   * The small window can be moved with the finger / mouse, made big or small, paused, and closed. It stays on top of the form.
   * Buttons «▶ Video» next to each part of the form jump straight to that step of the video.
   * The place where the guide stopped is remembered, so the video continues from there.
   Used on the guides page (join form) and in the partner cabinet. Video is in Uzbek. */
(function () {
  if (window.MNGV) return;
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/assets\/js\/guide-video\.js.*$/, "") : "/"; })();
  // two videos: guides and hotels. Each has its own chapters, «▶ Video» steps and remembered place.
  var VIDS = {
    guide: { src: "gid-qollanma", v: "20261202b", ch: [[0, "Kirish"], [9.2, "«Gid bo'lish» tugmasi"], [17.5, "Talablar"], [27.9, "Siz haqingizda"], [42.7, "Narxlar"], [50.5, "Rasmlar"], [61.6, "Arizani yuborish"],
      [71.6, "Kabinetga kirish"], [82.9, "Hujjatlar"], [92.0, "Tasdiqlangandan keyin"], [102.4, "Band kunlar"], [112.1, "Narxlaringiz"], [119.0, "Ma'lumotni o'zgartirish"], [131.8, "Yordam"]],
      step: { req: 17.5, about: 27.9, rates: 42.7, photo: 50.5, login: 61.6, cabinet: 71.6, docs: 82.9, edit: 119.0 } },
    driver: { src: "transport-qollanma", v: "20261202", ch: [[0, "Kirish"], [10.2, "«Haydovchi-hamkor bo'lish»"], [18.9, "Talablar"], [29.3, "Siz haqingizda"], [42.8, "Guvohnoma"], [57.7, "Mashinalar va narxlar"], [74.7, "Rasmlar"],
      [85.6, "Arizani yuborish"], [95.6, "Kabinetga kirish"], [106.9, "Telegram"], [113.5, "Mashina rasmlari"], [125.0, "Band kunlar"], [132.8, "Ma'lumotni o'zgartirish"], [145.8, "Yordam"]],
      step: { req: 18.9, about: 29.3, cars: 57.7, photo: 74.7, login: 85.6, cabinet: 95.6, edit: 132.8 } },
    // 06.12.2026: local drivers (own car) — separate video; «driver» above stays for transport companies
    driver_local: { src: "haydovchi-qollanma", v: "20261206", ch: [[0, "Kirish"], [10.8, "«Haydovchi-hamkor bo'lish»"], [20.9, "Telegram bot"], [31.0, "Talablar"], [45.6, "Siz haqingizda"], [52.6, "Mashina va narx"], [63.6, "Rasmlar"], [77.2, "Arizani yuborish"], [86.3, "Tekshiruv"], [97.9, "3 ish kuni"], [106.8, "Kabinet va Telegram"], [116.9, "Yordam"]],
      step: { req: 31.0, about: 45.6, cars: 52.6, photo: 63.6, login: 77.2, cabinet: 106.8 } },
    hotel: { src: "mehmonxona-qollanma", v: "20261202", ch: [[0, "Kirish"], [10.1, "«Mehmonxonamni qo'shish»"], [19.0, "Talablar"], [29.3, "Mehmonxona haqida"], [48.9, "Qulayliklar"], [58.8, "Xona turlari"], [75.4, "Rasmlar"],
      [87.6, "Arizani yuborish"], [97.6, "Kabinetga kirish"], [108.9, "Telegram"], [115.5, "Xona rasmlari"], [127.5, "Qoidalar"], [134.8, "Band kunlar"], [142.6, "Ma'lumotni o'zgartirish"], [155.5, "Yordam"]],
      step: { req: 19.0, about: 29.3, amen: 48.9, rooms: 58.8, photo: 75.4, login: 87.6, cabinet: 97.6, edit: 142.6 } }
  };
  var KIND = "guide", CH, STEP, SRC, POSTER, TK;
  function kind(k) { KIND = VIDS[k] ? k : "guide"; var v = VIDS[KIND]; CH = v.ch; STEP = v.step; SRC = BASE + "assets/video/" + v.src + ".mp4?v=" + v.v; POSTER = BASE + "assets/video/" + v.src + ".jpg?v=" + v.v; TK = "mn_gv_t_" + KIND + v.v; }
  kind("guide");
  var lang = (document.documentElement.lang || "uz").slice(0, 2);
  var L = lang === "uz" ? "uz" : ["ru", "kk", "ky", "tg", "be", "uk"].indexOf(lang) > -1 ? "ru" : "en";
  var T = {
    uz: { title: "Video qo'llanma", sub: "3 daqiqa · har bir qadam ko'rsatilgan", watch: "▶ Ko'rish", side: "▶ Ko'rib turib to'ldirish", step: "▶ Video", big: "Kattalashtirish", small: "Kichraytirish", pip: "Alohida oynada", close: "Yopish", ch: "Qadamlar", lang: "", hero: "🎥 Qanday ro'yxatdan o'tish (video)", hero_h: "🎥 Mehmonxonani qanday qo'shish (video)", hero_d: "🎥 Transportni qanday qo'shish (video)", hint: "Oynani barmoq bilan surib, istalgan joyga qo'ying. To'xtatib, qayta ko'rib to'ldiravering.", cab: "🎥 Video qo'llanma" },
    ru: { title: "Видео-инструкция", sub: "3 минуты · каждый шаг на экране", watch: "▶ Смотреть", side: "▶ Смотреть и заполнять", step: "▶ Видео", big: "Увеличить", small: "Уменьшить", pip: "В отдельном окне", close: "Закрыть", ch: "Шаги", lang: " (на узбекском)", hero: "🎥 Как зарегистрироваться (видео)", hero_h: "🎥 Как добавить гостиницу (видео)", hero_d: "🎥 Как добавить транспорт (видео)", hint: "Окно можно перетащить пальцем. Ставьте на паузу и заполняйте по шагам.", cab: "🎥 Видео-инструкция" },
    en: { title: "Video guide", sub: "3 min · every step on screen", watch: "▶ Watch", side: "▶ Watch while filling", step: "▶ Video", big: "Enlarge", small: "Make small", pip: "Separate window", close: "Close", ch: "Steps", lang: " (in Uzbek)", hero: "🎥 How to register (video)", hero_h: "🎥 How to add your hotel (video)", hero_d: "🎥 How to add your vehicles (video)", hint: "Drag the window anywhere. Pause and fill the form step by step.", cab: "🎥 Video guide" }
  }[L];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var css = '#gv{position:fixed;z-index:300;background:#0c2441;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.45);overflow:hidden;display:none;touch-action:none;color:#fff;font-family:inherit}' +
    '#gv.is-on{display:flex;flex-direction:column}' +
    '#gv .gv-bar{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 12px;cursor:grab;user-select:none;-webkit-user-select:none}' +
    '#gv .gv-bar b{flex:1;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#gv .gv-bar button{width:34px;height:34px;border-radius:9px;color:#fff;font-size:17px;line-height:1;background:rgba(255,255,255,.1)}' +
    '#gv .gv-bar button:hover,#gv .gv-bar button:focus-visible{background:rgba(255,255,255,.22);outline:none}' +
    '#gv video{display:block;width:100%;background:#000}' +
    '#gv.is-mini{width:min(42vw,230px)}#gv.is-mini .gv-ch,#gv.is-mini .gv-hint{display:none}' +
    '#gv.is-big{left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%);width:min(96vw,430px);max-height:96vh}' +
    '#gv.is-big video{max-height:min(70vh,760px);object-fit:contain}' +
    '#gv .gv-ch{display:flex;gap:6px;overflow-x:auto;padding:8px 10px 10px;scrollbar-width:thin}' +
    '#gv .gv-ch button{flex:none;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.1);color:#fff;font-size:12.5px;white-space:nowrap}' +
    '#gv .gv-ch button.is-on{background:#f3b443;color:#0c2441;font-weight:700}' +
    '#gv .gv-hint{font-size:12px;color:#b9c9de;padding:0 12px 8px}' +
    '#gv-shade{position:fixed;inset:0;z-index:299;background:rgba(6,18,34,.6);display:none}#gv-shade.is-on{display:block}' +
    '.gv-card{display:flex;gap:12px;align-items:center;margin:6px 0 14px;padding:12px;border-radius:14px;background:#fff7e6;border:1.5px solid #f3b443}' +
    '.gv-card img{width:62px;height:110px;object-fit:cover;border-radius:10px;flex:none;cursor:pointer}' +
    '.gv-card b{display:block;color:#0c2441;font-size:15.5px}.gv-card small{display:block;color:#5d6f86;margin:2px 0 8px}' +
    '.gv-card .gv-btns{display:flex;flex-wrap:wrap;gap:6px}' +
    '.gv-card button{padding:8px 12px;border-radius:999px;font-weight:700;font-size:13.5px;background:#0c2441;color:#fff}' +
    '.gv-card button.gv-alt{background:#f3b443;color:#0c2441}' +
    '.gv-step{margin-left:8px;padding:2px 9px;border-radius:999px;background:#fff7e6;border:1px solid #f3b443;color:#0c2441;font-size:12px;font-weight:700;vertical-align:middle;cursor:pointer}' +
    '.gv-hero{margin-left:8px}' +
    '@media (prefers-reduced-motion:reduce){#gv{transition:none}}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var box, vid, shade, mode = "";
  function build() {
    if (box) return;
    shade = document.createElement("div"); shade.id = "gv-shade"; shade.setAttribute("data-free", ""); document.body.appendChild(shade);
    box = document.createElement("div"); box.id = "gv"; box.setAttribute("data-free", "");   // the site sign-in prompt never blocks the video box.setAttribute("role", "dialog"); box.setAttribute("aria-label", T.title);
    var pip = document.pictureInPictureEnabled || (document.createElement("video").webkitSupportsPresentationMode);
    box.innerHTML = '<div class="gv-bar"><b>🎥 ' + esc(T.title + T.lang) + '</b>' +
      '<button type="button" data-gv="size" aria-label="' + esc(T.big) + '" title="' + esc(T.big) + '">⤢</button>' +
      (pip ? '<button type="button" data-gv="pip" aria-label="' + esc(T.pip) + '" title="' + esc(T.pip) + '">⧉</button>' : '') +
      '<button type="button" data-gv="close" aria-label="' + esc(T.close) + '" title="' + esc(T.close) + '">✕</button></div>' +
      '<video playsinline webkit-playsinline controls preload="metadata"></video>' +
      '<div class="gv-hint">' + esc(T.hint) + '</div>' +
      '<div class="gv-ch" role="tablist" aria-label="' + esc(T.ch) + '"></div>';
    document.body.appendChild(box);
    vid = box.querySelector("video");
    box.querySelector('[data-gv="close"]').onclick = close;
    box.querySelector('[data-gv="size"]').onclick = function () { show(mode === "big" ? "mini" : "big"); };
    var pb = box.querySelector('[data-gv="pip"]');
    if (pb) pb.onclick = function () {
      try { if (vid.requestPictureInPicture) { vid.requestPictureInPicture().then(function () { if (vid.paused) vid.play(); box.classList.remove("is-on"); shade.classList.remove("is-on"); }).catch(function () {}); }
        else if (vid.webkitSetPresentationMode) { vid.webkitSetPresentationMode("picture-in-picture"); } } catch (e) {}
    };
    vid.addEventListener("leavepictureinpicture", function () { show("mini"); });
    shade.onclick = function () { show("mini"); };
    box.querySelector(".gv-ch").onclick = function (e) { var b = e.target.closest("[data-t]"); if (b) seek(+b.dataset.t); };
    load();
    vid.addEventListener("timeupdate", function () {
      if (Math.floor(vid.currentTime) % 2 === 0) ls(TK, String(vid.currentTime));
      var t = vid.currentTime, on = 0; CH.forEach(function (c, i) { if (t >= c[0] - 0.2) on = i; });
      box.querySelectorAll(".gv-ch [data-t]").forEach(function (b, i) { b.classList.toggle("is-on", i === on); });
    });
    vid.addEventListener("ended", function () { ls(TK, "0"); });
    drag();
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mode === "big") show("mini"); });
  }
  // put the chosen video (guide or hotel) into the window
  var loaded = "";
  function load() {
    if (loaded === KIND) return; loaded = KIND;
    vid.pause(); vid.poster = POSTER; vid.src = SRC;
    box.querySelector(".gv-ch").innerHTML = CH.map(function (c) { return '<button type="button" data-t="' + c[0] + '">' + fmt(c[0]) + ' ' + esc(c[1]) + '</button>'; }).join("");
  }
  // move the small window with the finger / mouse; it remembers where it was put
  function drag() {
    var bar = box.querySelector(".gv-bar"), sx, sy, ox, oy, on = false;
    bar.addEventListener("pointerdown", function (e) {
      if (mode !== "mini" || e.target.closest("button")) return;
      on = true; bar.setPointerCapture(e.pointerId); var r = box.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; bar.style.cursor = "grabbing";
    });
    bar.addEventListener("pointermove", function (e) {
      if (!on) return; var r = box.getBoundingClientRect();
      var x = Math.min(Math.max(0, ox + e.clientX - sx), innerWidth - r.width), y = Math.min(Math.max(0, oy + e.clientY - sy), innerHeight - 50);
      box.style.left = x + "px"; box.style.top = y + "px"; box.style.right = "auto"; box.style.bottom = "auto";
    });
    bar.addEventListener("pointerup", function () { if (!on) return; on = false; bar.style.cursor = ""; ls("mn_gv_pos", JSON.stringify([parseInt(box.style.left, 10), parseInt(box.style.top, 10)])); });
  }
  function place() {
    var p = null; try { p = JSON.parse(ls("mn_gv_pos") || "null"); } catch (e) {}
    box.style.right = "auto"; box.style.bottom = "auto";
    var w = box.getBoundingClientRect().width || 200;
    if (p && p[0] >= 0 && p[0] < innerWidth - 60 && p[1] >= 0 && p[1] < innerHeight - 60) { box.style.left = p[0] + "px"; box.style.top = p[1] + "px"; return; }
    // phone: top-right (the keyboard covers the bottom); computer: bottom-right
    box.style.left = (innerWidth - w - 10) + "px";
    box.style.top = (innerWidth < 700 ? 70 : Math.max(70, innerHeight - box.getBoundingClientRect().height - 16)) + "px";
  }
  function show(m) {
    build(); load(); mode = m;
    box.classList.add("is-on"); box.classList.toggle("is-big", m === "big"); box.classList.toggle("is-mini", m === "mini");
    shade.classList.toggle("is-on", m === "big");
    if (m === "mini") { box.style.transform = ""; place(); }
    var sb = box.querySelector('[data-gv="size"]'); sb.textContent = m === "big" ? "⤡" : "⤢"; sb.title = sb.ariaLabel = m === "big" ? T.small : T.big;
  }
  function seek(t) { build(); var go = function () { try { vid.currentTime = t; } catch (e) {} vid.play().catch(function () {}); }; if (vid.readyState >= 1) go(); else vid.addEventListener("loadedmetadata", go, { once: true }); }
  function open(m, t, k) {
    if (k) kind(k);
    show(m || "big");
    if (t != null) seek(t);
    else { var s = +(ls(TK) || 0); if (s > 3 && s < 185 && !vid.currentTime) { vid.addEventListener("loadedmetadata", function () { vid.currentTime = s; }, { once: true }); } vid.play().catch(function () {}); }
  }
  function close() { if (!box) return; vid.pause(); box.classList.remove("is-on"); shade.classList.remove("is-on"); mode = ""; }

  // the card at the top of the guide join form + «▶ Video» buttons next to each part
  function card(k) {
    if (VIDS[k] && VIDS[k].off) return "";
    k = VIDS[k] ? k : "guide"; var P = BASE + "assets/video/" + VIDS[k].src + ".jpg?v=" + VIDS[k].v, a = ' data-gv-k="' + k + '"';
    return '<div class="gv-card" data-free><img src="' + P + '" alt="" data-gv-open="big"' + a + '><div><b>🎥 ' + esc(T.title + T.lang) + '</b><small>' + esc(T.sub) + '</small>' +
      '<div class="gv-btns"><button type="button" data-gv-open="big"' + a + '>' + esc(T.watch) + '</button><button type="button" class="gv-alt" data-gv-open="mini"' + a + '>' + esc(T.side) + '</button></div></div></div>';
  }
  function stepBtn(key, k) { k = VIDS[k] ? k : "guide"; return VIDS[k].step[key] != null ? '<button type="button" class="gv-step" data-free data-gv-k="' + k + '" data-gv-step="' + key + '">' + esc(T.step) + '</button>' : ''; }
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest("[data-gv-open]");
    if (o) { e.preventDefault(); open(o.getAttribute("data-gv-open"), o.hasAttribute("data-gv-t") ? +o.getAttribute("data-gv-t") : null, o.getAttribute("data-gv-k")); return; }
    var s = e.target.closest && e.target.closest("[data-gv-step]");
    if (s) { e.preventDefault(); kind(s.getAttribute("data-gv-k")); open(mode === "big" ? "big" : "mini", STEP[s.getAttribute("data-gv-step")]); }
  });
  // guides page: a «how to register (video)» button next to «Gid bo'lish» in the top part of the page
  function hero() {
    var j = document.querySelector('.hero [data-join="guide"], .page-hero [data-join="guide"], main [data-join="guide"]'), k = "guide";
    if (!j) { j = document.querySelector('.hero [data-join="hotel"], .page-hero [data-join="hotel"], main [data-join="hotel"]'); k = "hotel"; }
    if (!j) { j = document.querySelector('.hero [data-join="driver"], .page-hero [data-join="driver"], main [data-join="driver"]'); k = "driver"; }
    if (!j || document.querySelector(".gv-hero")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = (j.className || "btn") + " gv-hero"; b.setAttribute("data-gv-open", "big"); b.setAttribute("data-gv-k", k); b.setAttribute("data-free", ""); b.setAttribute("data-gv-t", "0"); b.textContent = k === "hotel" ? T.hero_h : k === "driver" ? T.hero_d : T.hero;
    j.parentNode.insertBefore(b, j.nextSibling);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hero); else hero();
  window.MNGV = { open: open, close: close, card: card, step: stepBtn, label: T.cab, kinds: VIDS };
})();
