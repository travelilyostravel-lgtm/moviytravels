# Statistika: qayerda chiqib ketishyapti (06.12.2026)

**Asoschi topshirig'i:** hamkorlar va B2C mijozlar saytga kirganda qaysi qismda, qaysi bo'limda, qaysi bosqichda nechta odam saytdan chiqib ketayotganini ko'rsatadigan statistika.

## Admin → 📈 Statistika → «🚪 Qayerda chiqib ketishyapti» (7 / 30 / 90 kun)
- **Sayyohlar (B2C) voronkasi:** saytga kirdi → tur sahifasini ochdi → dasturni ko'rdi (slaydlar) → narxni hisobladi (konfigurator) → bron / so'rov oynasini ochdi → so'rov yubordi. Har bosqichda nechta odam, birinchi bosqichdan foizi va «↓ N kishi shu yerda to'xtadi (%)» — 50% dan ko'p bo'lsa qizil. Qo'shimcha: WhatsApp / Telegram / e-mail'ga yozganlar, bron formasini to'ldira boshlaganlar.
- **Hamkorlar voronkasi:** hamkorlar sahifasini ochdi (gidlar, transport, mehmonxonalar, hamkorlar) → ariza oynasini ochdi → formani to'ldira boshladi → rasm tanladi → «Yuborish»ni bosdi → ariza yuborildi. Qo'shimcha: Telegram botga o'tganlar, menejerga yozganlar.
- **Qaysi sahifadan chiqib ketishdi** — o'rtacha necha soniya turgan va sahifaning necha foizigacha o'qigan.
- **Qaysi bo'limda chiqib ketishdi** — masalan «Bosh ekran · Bosh sahifa», «Narx / konfigurator slaydi · Tur sahifasi», «Ariza formasi · Transport».
- **Qaysi bosqichga yetib chiqib ketishdi** — masalan «Sayyoh: Narxni hisobladi».
- **Hamkor arizasida qaysi joyda to'xtashdi** — oxirgi bosilgan maydon (masalan «Rasmlar › Mashina rasmlari»). Qiyin joyni shu yerdan bilamiz.
- **Bron / so'rov formasida qaysi joyda to'xtashdi.**
- Yuqorida: jami chiqishlar va 10 soniyadan oldin chiqib ketganlar.

## Qanday hisoblanadi
- Sayt har bosqichni bir sessiyada bir marta yozadi (`site_events`, event `step`).
- Sahifa yopilganda: qaysi bo'lim ko'rinib turgani, qancha pastga tushgani, necha soniya turgani, oxirgi bosqich va oxirgi maydon (event `leave`).
- **Chiqish** — shu odam 30 daqiqa ichida saytda boshqa hech narsa qilmagan holat. Boshqa oynaga o'tib qaytsa — chiqish hisoblanmaydi.
- Robotlar, asoschi va menejerlar hisoblanmaydi. Ism, e-mail, IP saqlanmaydi — faqat brauzerning tasodifiy raqami.
- Ma'lumot 06.12.2026 dan (saytga chiqqan kundan) yig'ila boshlaydi.

## Fayllar
`assets/js/visitor.js` (bosqichlar va chiqish), `assets/js/deck.js` (tur slaydlari), `assets/js/admin-stats.js` (admin bo'limi), `supabase/site_funnels.sql` (bir marta SQL Editor'da ishga tushiriladi).
