# «Qishki O'zbekiston» — qishki taklif turi (06.12.2026)

**Asoschi topshirig'i:** Telegramdagi raqobatchi dasturi (Silkvista Tours, «Winter Holiday in Uzbekistan», 5 kun / 4 tun, 550 $ dan) asosida o'zimizning qishki dasturimiz. Tog' kuni — Amirsoy kombo, Toshkent kuni — Islom sivilizatsiyasi markazi, ketish kuni — «Besh Qozon»da osh (bizdan mehmondorchilik). VIP all inclusive, butun safar Mercedes Vito bilan (2 kishi bo'lsa sedan yoki krossover). Narx kishi soni va mashinaga qarab o'zgaradi.

## Dastur (5 kun / 4 tun, hamma kechalar Toshkentda)
| Kun | Nima | Ovqat |
|---|---|---|
| 1 | Aeroportda kutib olish, mehmonxona. Kechqurun Magic City | Kechki ovqat |
| 2 | Ertalab «Afrosiyob» poyezdida Samarqand: Registon, Go'ri Amir, Shohi Zinda, Bibixonim, Siyob bozori. Kechqurun Toshkentga qaytish | Nonushta, tushlik, kechki |
| 3 | Amirsoy kombo: Amirsoy (kanatka), kiyik fermasi, Chorvoq, Chimyon | Nonushta, tushlik, kechki |
| 4 | Toshkent: Hazrati Imom, Islom sivilizatsiyasi markazi, Chorsu, metro, Amir Temur xiyoboni, Mustaqillik maydoni | Nonushta, tushlik, kechki |
| 5 | «Besh Qozon»da xayrlashuv oshi (bizdan), aeroportga transfer | Nonushta, tushlik |

## Narx qanday hisoblanadi (admin → «Konfigurator va mashinalar» → tur «Qishki O'zbekiston»)
- **Sotuv narxi = netto × 1,30**, 5 $ ga yaxlitlanadi. Agentga 12%, kompaniyaga 18%. Har kishidan foyda (agent sotsa) 100 $ dan kam bo'lsa — jadvalda qizil.
- **Mashina:** har mashinaning **butun marshrut uchun bitta narxi** bor («Marshrut narxi» ustuni). Sedan va krossover faqat 1–2 kishiga chiqadi. Standart mashina — Mercedes Vito.
- **Samarqanddagi mahalliy mashina** (poyezd kuni): guruhga 60 $ (1–6 kishi), 120 $ (7–17 kishi).
- **Mehmonxona:** 4 kecha Toshkentda. Bazadagi tasdiqlangan mehmonxonalardan olinadi (shu yulduz va shahar bo'yicha eng arzon 2 kishilik xona). Bazada bo'lmasa — 2-bo'limdagi jadvaldan (3★ 60 $, 4★ 85 $, 5★ 275 $).
- **Hamroh gid** butun safar: haq 100 $ × 5 kun, ovqati 30 $ × 5 kun, poyezd chiptalari.
- **Poyezd:** Toshkent → Samarqand 50 $, Samarqand → Toshkent 50 $.
- **Ovqat:** 8 mahal × 20 $ = 160 $ (nonushta mehmonxonada, narxiga kirgan).
- **Kirish chiptalari:** 70 $ (Samarqand ≈ 20, Islom sivilizatsiyasi markazi ≈ 26, Amirsoy kanatkalari ≈ 16, kiyik fermasi ≈ 5).
- **Zaxira:** 50 $ + 50 $.

**TAXMIN raqamlar (aniqlash kerak):** mashina narxlari (sedan 280, krossover 330, Vito 450, Sprinter 650 — butun marshrut), Samarqanddagi mashina, kirish chiptalari, poyezd.

## Transport hamkorlari — marshrut narxi
- Ro'yxatdan o'tish formasi (saytda, 30 tilda), hamkor kabineti va Telegram bot: har mashina uchun **«❄ «Qishki O'zbekiston» butun marshruti narxi, 5 kun — netto $»** maydoni (ixtiyoriy).
- Admin → Hamkorlar: mashina kartasida marshrut narxi ko'rinadi. Tasdiqlagandan keyin **Konfigurator va mashinalar → «Saqlash»** bosiladi — tasdiqlangan mashinalar turga o'zi qo'shiladi (🤝 hamkor belgisi bilan) va turist saytda o'sha mashinani tanlasa narx avtomatik chiqadi.
- Baza: `supabase/route_prices.sql` (partner_units.route_prices) — bir marta SQL Editor'da ishga tushiriladi. Netto narx saytga chiqmaydi.

## Saytda
- Tur sahifasi: `tours/winter_tash_5.html` (30 tilda), konfigurator: kishi soni, mashina, mehmonxona darajasi, gid tili, yakka xona.
- Bosh sahifa: o'ng pastda **taklif oynasi** (2,5 soniyadan keyin chiqadi). «×» — 30 kun ko'rinmaydi, «Keyinroq» — 1 kun ko'rinmaydi. Telefonda ixcham.
- «Asosiy turlarimiz» qatorida **birinchi** kartochka, «❄ Qishki taklif» lentasi bilan.
- Taklifni boshqa turga o'tkazish yoki o'chirish: `build/tours_data.py` → `_WINTER["offer"] = True` (o'chirish uchun qatorni olib tashlash), keyin saytni qayta yig'ish.

## Fayllar
`build/tours_data.py` (_WINTER), `build/winter_i18n.py` (30 tildagi matnlar), `build/build.py` (taklif oynasi, lenta), `assets/css/site.css` (.offer), `assets/js/tourcfg.js` (marshrut narxi, guruh xarajati, bazadagi mehmonxona), `assets/js/tourcfg-costs.js` (netto boshlang'ich raqamlar), `assets/js/admin-tourcfg.js` (hamkorlardan olish), `assets/js/partner-join.js`, `assets/js/partner.js`, `assets/js/admin-partner-units.js`, `api/_reg.js`, `supabase/route_prices.sql`.

## 07.12.2026 — narx pasaytirildi (asoschi qarori)

- **Ovqat olib tashlandi.** Faqat mehmonxonadagi nonushta qoldi. Tushlik, kechki ovqat va Besh Qozon oshi endi narxga kirmaydi («Narxga kirmaydi» bo'limida).
- **Mehmonxona o'zgarmas — 4★.** Sayyoh mehmonxona toifasini tanlamaydi.
- **Guruh 2 dan 16 kishigacha.** Sayyoh yoki agent odam sonini o'zgartiradi, narx shunga qarab qayta hisoblanadi.
- **Mashina odam soniga qarab o'zi tanlanadi.** Mashinada har doim **bitta joy gid uchun** qoldiriladi:
  - Sedan va krossover — 2 kishigacha;
  - Vito (7 o'rin) — 6 kishigacha;
  - Sprinter (17 o'rin) — 7 dan 16 kishigacha.
- **Gid va kirish chiptalari faqat shahar kunlarida.** Gid Samarqand va Toshkent kunlarida ishlaydi, ya'ni 2 kun.
- **Kirish chiptalari, 75 $** (chet elliklar uchun, 2026; 1 $ ≈ 12 000 so'm):
  - Amirsoy kanat yo'li, ikkala bo'lagi: 225 000 so'm ish kunlari, 255 000 so'm dam olish kunlari → 21 $;
  - Samarqand: Registon 100 000 + Go'ri Amir 75 000 + Shohi Zinda 80 000 + Bibixonim 75 000 so'm → 27 $;
  - Islom sivilizatsiyasi markazi, taxminan 310 000 so'm → 26 $;
  - Toshkentdagi mayda kirishlar → 1 $.
- **Yangi narxlar** (bir kishiga; standart mashina — Vito, 7 kishidan boshlab Sprinter):

| Kishi | Narx |
|---|---|
| 2 | 1 145 $ (sedan tanlansa 1 035 $) |
| 3 | 960 $ |
| 4 | 865 $ |
| 5 | 805 $ |
| 6 | 770 $ |
| 7 | 790 $ |
| 8 | 765 $ |
| 10 | 730 $ |
| 12 | 705 $ |
| 16 | 675 $ |

- **Bosh sahifa.** Tur yangi «Aktual turlar» qatorida, eng birinchi turadi. Bu qatorda hozir bron qilsa bo'ladigan turlar ko'rsatiladi. Qolgan turlar o'z joyida qoldi.
- **Bazaga yozilgan o'zgarishlar:** `price_config` jadvalida `costs` (netto) va `public` (sayt narxlari, × 1,30) yangilandi; Sprinter uchun `minPax` 7 qilindi.
- **Kodga qo'shilgan yangi turi sozlamalari:** `tierFixed` (o'zgarmas toifa), `minPax`, `guideSeat` (gid o'rni).

## 08.12.2026 — 1-variant (eski dastur o'rniga)
Asoschi: Samarqandga kelish (1 kecha 4★, 40 $ kishiga), «Afrosiyob» bilan Toshkentga (2 kecha 4★, xona 85 $), Amirsoyda shale
(Le Chalet by Amirsoy Deluxe, 4 kishigacha ≈450 $/kecha), 5-kuni Toshkent aeroporti. 1–16 kishi, ingliz yoki arab tilli gid.
- Mashina (butun marshrut, netto, hamkorlar bazasidan): sedan 270 (1–2), miniven 8 o'rin 470 (3–7), Sprinter 810 (8–16).
- Gid 70 $/kun × 3 kun (`guideFee`, poyezdga chiqmaydi — `guideTrain:false`), arab tili +20 $/kun (`cfg.langs.ar`).
- Kirish 73 $, zaxira 20 $, poyezd Samarqand → Toshkent 50 $.
- Dvigatelga yangi maydonlar: `hotelRates` (turning o'z xona narxi), `lodges` (butun shale: narx, sig'im, kecha), `guideFee`, `guideTrain`.
- Baza: `supabase/winter_v1.sql` (costs + public). Hisobot PDF: «Qishki Ozbekiston 1-variant — ichki hisobot».
