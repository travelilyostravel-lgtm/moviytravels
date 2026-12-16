# Bosh sahifa — B2B (16.12.2026)

Asoschi qarori: sayt endi faqat chet ellik B2B agentlar va turfirmalar uchun. B2C portal olib tashlanmoqda.

## Nima o'zgardi
1. **Kafolatlangan guruh turlari yashirildi**: bosh sahifadagi blok, menyudagi «Group tours» havolasi, agent portalidagi «Group departures» tabi. `group-tours.html` endi bosh sahifaga o'tkazadi.
   Qaytarish: `build/build.py` → `"group-tours.html": pages.render_groups(...)`; `pages.py` nav_html ga havola; agent portal tabidan `hidden` olib tashlash.
2. **Maftuna kontaktlari olib tashlandi** — hamma 30 tilda faqat Safina (+998 99 980 42 14, @moviy_safina), javob ingliz tilida.
   Qaytarish: `build/content.py` → `RU_MANAGER_LANGS` va `ACTIVE_MANAGERS = ("en", "ru")`.
3. **Bosh sahifaning birinchi ekrani** Moviy Travel B2B portalidagidek: banner rasm + «Agent bo'lib ro'yxatdan o'tish» tugmasi, tablar
   (Tur qidirish · Transfer · Gidlar · Mehmonxonalar · Boshqa xizmatlar — oxirgi to'rttasi alohida sahifalarni ochadi), tur qidirish oynasi:
   tur, boshlanish sanasi, tunlar (dan–gacha), kattalar, bolalar, mehmonxona (3/4/5★), gid tili, bir kishilik xonalar → darhol narx
   (bir kishiga, guruhga jami, agent komissiyasi 12%), «Dastur va bron», «Menejerdan so'rash» (WhatsApp, so'rov matni tayyor).
   Narx formulasi tur sahifalaridagi bilan bir xil (tourcfg.js / engine.js, admin narxlari).
   Bosh sahifadan olindi: eski hero, turlar kartochkalari, xizmatlar, hamkorlar, «o'zingiz yig'ing». Pastda qoldi: video, nega biz, biz haqimizda, sharhlar, FAQ, aloqa.
   Fayllar: `build/b2b_home.py` (matnlar 13 tilda, qolganlari ingliz tilida), `assets/js/b2b-search.js`, `assets/css/premium.css` (`.bsx-*`).
   Eski hero matni: git tarixida (commit c95c3c73a gacha).

## 17.12.2026 — 3 bosqichli agent oqimi
1. **1-oyna (qidiruv natijalari):** Moviy Travel B2B dagidek jadval — sana, tur, tun, ★, gid tili, joylashuv, `🛒 $narx` (savat) va "💬 Menejerdan so'rash". Har tur bitta qator (eng arzon toifa), `+n` boshqa toifalarni ochadi. Komissiya va tur programmasi tugmasi yo'q.
2. **2-oyna (savat, `#bsx-cart`):** tur boshi (rasm, sana o'zgaradi, davomiylik, turistlar) → Joylashuv (toifa, single; mehmonxona nomini bossa rasmlar galereyasi; bazada bo'lmasa "nomini menejer tasdiqlaydi") → Transport va transferlar (mashina tanlash, reys vaqtlari) → Gid (til) → Turistlar ma'lumoti → Agentlik va kontaktlar → Narx (bitta umumiy narx). Pastda: 🖨 Chop etish, `%` (komissiya + agentlik to'laydigan summa), Bron qilish → `submit_site_request` (details.source = "b2b_home") → admin so'rovlar. Sug'urta yo'q.
3. **3-oyna:** savatdagi "📖 Tur dasturi" tugmasi → `tours/<id>.html?view=agent`: kunlar, soatlar, xarita; narx va bron slaydlari yashirin, "⬇ PDF" tugmasi bor.
Fayllar: `assets/js/b2b-search.js` (v=8), `assets/js/deck.js` (AGV bloki), `assets/css/premium.css`, `assets/css/deck.css`.
- 17.12 (2): savat tugmasi ko'zga tashlanadigan qilindi — yashil, katta narx + "🛒 Batafsil va bron →"; butun qator bosiladi; jadval ustida sariq ko'rsatma "Istalgan turni bosing…"; telefonda jadval kartochkalarga aylanadi (tugma to'liq kenglikda, yon tomonga surish shart emas).
- 17.12 (3): **Agent portali tili tuzatildi.** Ilgari saytning inglizcha sahifasidan "Register as an agent" / "Agent login" bosilsa, portal brauzer tiliga qarab (masalan rus) ochilardi. Endi har bir sahifa portalni o'z tilida ochadi (`agent/index.html?lang=en`, `agent/ru.html`, `agent/uz.html` …); `?lang=` tanlovi eslab qolinadi. Fayllar: `build/build.py` (`agent_file`, redirect skripti), `build/b2b_home.py`, `build/pages.py`.
- 17.12 (4): **Ro'yxatdan o'tmasdan erkin ko'rish va til tanlash.** (1) Kirish oynasi (Google / e-mail) endi bosishlarni to'xtatmaydi — agent butun saytni login qilmasdan ko'radi (`visitor.js`, click gate o'chirildi; e-mailsiz formalar uchun qoldi). (2) Yuqoridagi til tugmasi endi til nomini yozadi ("🌐 English ▾"; telefonda "EN ▾"). (3) Birinchi kirishda brauzer tili boshqa bo'lsa pastda taklif chiqadi: "🌐 Этот сайт есть и на русском [Русский →] ✕" — tanlov eslab qolinadi (`assets/js/langhint.js`). Sayt o'zi tilni avtomatik almashtirmaydi.
- 17.12 (5): Bosh sahifa bannerining ustki yozuvi: "O'zbekiston va Qirg'iziston bo'yicha DMC · turagentlar uchun" (13 tilda; qolgan tillarda inglizcha). Fayl: `build/b2b_home.py` (S → eyebrow).
