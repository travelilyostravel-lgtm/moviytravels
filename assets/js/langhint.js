/* Moviy Nomad — language hint (17.12.2026, founder: "an agent who just visits, without registering, can pick a
   language and look through the site in a language comfortable for them").
   The site never switches language by itself (search engines and shared links stay stable). Instead, on the first
   visit, if the browser's language differs from the page and the site has that language, a small bar at the top
   offers it: "🌐 This site is also in Deutsch  [Deutsch →]  [✕]". The choice is remembered; picking any language
   in the header menu also counts as a choice. */
(function () {
  if (/\/(admin|agent|partner)\//.test(location.pathname)) return;
  var KEY = "mn_lang_ok";
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var page = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();

  // any language picked in the header menu is a choice: never offer again
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".lang__menu a[hreflang]");
    if (a) put(a.getAttribute("hreflang"));
  }, true);
  if (get()) return;

  var links = {};
  [].slice.call(document.querySelectorAll(".lang__menu a[hreflang]")).forEach(function (a) {
    links[a.getAttribute("hreflang")] = { href: a.getAttribute("href"), name: (a.firstChild && a.firstChild.textContent || a.textContent).trim() };
  });
  var want = null;
  (navigator.languages || [navigator.language || ""]).some(function (l) {
    l = String(l || "").slice(0, 2).toLowerCase();
    if (l === page) return true;            // the visitor already reads this page's language
    if (links[l]) { want = l; return true; }
    return false;
  });
  if (!want) return;

  var MSG = {
    en: "This site is also in English", ru: "Этот сайт есть и на русском", uz: "Sayt o'zbek tilida ham bor",
    de: "Diese Seite gibt es auch auf Deutsch", tr: "Bu site Türkçe olarak da mevcut", ar: "هذا الموقع متاح أيضًا بالعربية",
    fr: "Ce site existe aussi en français", es: "Este sitio también está en español", it: "Questo sito è disponibile anche in italiano",
    pl: "Ta strona jest dostępna także po polsku", nl: "Deze site is ook in het Nederlands", pt: "Este site também está em português",
    zh: "本网站也有中文版", ja: "このサイトは日本語でもご覧いただけます", ko: "이 사이트는 한국어로도 제공됩니다",
    kk: "Сайт қазақ тілінде де бар", ky: "Сайт кыргыз тилинде да бар", uk: "Цей сайт є і українською",
    sv: "Webbplatsen finns även på svenska", hi: "यह साइट हिंदी में भी उपलब्ध है", fa: "این سایت به فارسی هم هست",
    az: "Sayt azərbaycan dilində də var", tg: "Сайт ба забони тоҷикӣ ҳам ҳаст", tk: "Sahypa türkmen dilinde hem bar",
    be: "Сайт ёсць і па-беларуску", hy: "Կայքը հասանելի է նաև հայերենով", ka: "საიტი ქართულადაც არის",
    id: "Situs ini juga tersedia dalam Bahasa Indonesia", ms: "Laman ini juga tersedia dalam Bahasa Melayu", ur: "یہ ویب سائٹ اردو میں بھی ہے"
  };
  var L = links[want];
  var bar = document.createElement("div");
  bar.className = "mn-langhint"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Language");
  bar.lang = want; if (/^(ar|fa|ur)$/.test(want)) bar.dir = "rtl";
  var txt = document.createElement("span"); txt.textContent = "🌐 " + (MSG[want] || L.name);
  var go = document.createElement("a"); go.href = L.href; go.className = "mn-langhint__go"; go.textContent = L.name + " →";
  go.addEventListener("click", function () { put(want); });
  var stay = document.createElement("button"); stay.type = "button"; stay.className = "mn-langhint__x";
  stay.setAttribute("aria-label", "Close"); stay.textContent = "✕";
  stay.addEventListener("click", function () { put(page); bar.remove(); document.documentElement.classList.remove("has-langhint"); });
  bar.appendChild(txt); bar.appendChild(go); bar.appendChild(stay);
  document.body.appendChild(bar);
  document.documentElement.classList.add("has-langhint");
})();
