# Transport ro'yxati — ikki yo'l (06.12.2026)

Transport bo'yicha hamkor bo'lish oynasida endi ikkita variant chiqadi. Har birining talablari, hujjatlari va video qo'llanmasi alohida.

## 1. Mahalliy shofyor (o'z mashinasi bilan)

Majburiy:
- ism, telefon, asosiy shahar (e-mail shart emas — login va parol ekranda chiqadi);
- mashina: klass, model, o'rinlar, **yili** (majburiy), 1 kunlik narx ($ yoki so'm);
- rasmlar: o'zining **1 ta** rasmi, **sayyohlar bilan kamida 3 ta**, mashinaning tashqi ko'rinishi, **salon kamida 2 ta** (old va orqa o'rindiqlar), **bagaj 1 ta** (bo'sh va toza);
- haydovchilik guvohnomasi va texpasport rasmi (faqat admin ko'radi).

## 2. Transport kompaniyasi

Majburiy:
- kompaniya nomi, rahbar F.I.Sh., telefon, Telegram, yuridik manzil, STIR (INN), e-mail;
- yo'lovchi tashish litsenziyasi raqami;
- hujjatlar (faqat admin ko'radi): davlat ro'yxatidan o'tganlik guvohnomasi, litsenziya, sug'urta polisi, texpasport;
- rasmlar: asosiy rasm (logotip / ofis / park), mashinalar kamida 3 ta, salon 1 ta; sayyohlar bilan rasmlar ixtiyoriy.

## Mashina standarti (ikkala yo'l uchun)

| Klass | Eng eski yil |
|---|---|
| Sedan, krossover, miniven | ishlab chiqarilganiga 10 yildan oshmagan (2026-yilda — 2016 va yangi; har yili o'zi suriladi) |
| Mikroavtobus, avtobus | 2010 |

- Matiz, Tico, Damas, Labo — qabul qilinmaydi.
- Standartdan eski mashina **ro'yxatdan o'tishning o'zida** qabul qilinmaydi (sayt va Telegram bot ikkalasi ham tekshiradi).
- 06.12.2026 20:22 asoschi qarori: yengil mashina va miniven — 10 yil; katta mashinalar (mikroavtobus, avtobus) uchun muddat uzoqroq — 2010-yildan.

## Kamchilik bo'lsa — 3 ish kuni

Admin «🚗 Mashina holati» kartasida kamchiliklarni belgilaydi (salon kir, bagajda ortiqcha narsa, eski holat va h.k.) va «⚠ Kamchiliklarni yuborish + 3 ish kuni muhlat» tugmasini bosadi.
- Hamkor kabinetida ogohlantirish va muddat chiqadi (Telegram'ga ham keladi).
- Yangi rasm yuklasa yoki mashinani yangilasa — kamchilik yopiladi, kartochka saytda qoladi.
- 3 ish kunida tuzatmasa — sayt kartochkani avtomatik olib tashlaydi; tuzatsa, 1 soat ichida qaytaradi.

Kompaniyada hujjat yetishmasa ham xuddi shu 3 ish kunlik tartib ishlaydi.

## Video qo'llanmalar

- Transport kompaniyasi — mavjud `transport-qollanma.mp4`.
- Mahalliy shofyor — yangi `haydovchi-qollanma.mp4` (asoschi tasdiqlagandan keyin saytga qo'yiladi).

## Texnik

- Sayt: `assets/js/partner-join.js` (`driverChooser`, ikki rejimli forma, yil va model tekshiruvi), `build/join_i18n.py` (matnlar, SLOTS, talablar), `build/pages.py` (CAR_MIN_YEAR, BUS_MIN_YEAR, BANNED).
- Bot: `api/_reg.js` — `ctype` bo'yicha alohida savollar, yil va model tekshiruvi (`check`), reg/ins hujjat turlari.
- Admin: `assets/js/admin-partners.js` — rejim bo'yicha checklist, «Mashina holati» kartasi.
- Kabinet: `assets/js/partner.js` — yangi kamchilik nomlari.
- Baza: `supabase/transport_modes.sql` — `partners.fix_notes`, yangi `partner_missing`, `admin_partner_notes`. **Ishga tushirishdan oldin bajarilishi kerak.**
