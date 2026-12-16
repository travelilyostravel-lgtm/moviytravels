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
