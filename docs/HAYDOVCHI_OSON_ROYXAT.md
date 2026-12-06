# Transport hamkorlari — oson ro'yxatdan o'tish (06.12.2026)

**Asoschi topshirig'i:** mahalliy shofyorlar ham bemalol ro'yxatdan o'ta olsin — qiyin joylar yumshatilsin.

## Endi haydovchidan majburiy so'raladi (faqat shular)
- Ism, telefon, shahar, «kim sifatida» (shaxsiy / kompaniya);
- mashina: modeli va kunlik narxi — **dollarda yoki so'mda** (so'm Markaziy bank kursi bilan dollarga aylantiriladi, ekranda «≈ $71» ko'rinadi; o'zbek va rus tilida so'm standart tanlangan);
- 1 ta oddiy rasm (yuzi ko'rinsin, telefonda olingani ham bo'ladi);
- haydovchilik guvohnomasining rasmi;
- mashina rasmlari — kamida **2 ta** (avval 6 ta).

## Ixtiyoriy bo'ldi (keyin kabinetda qo'shsa bo'ladi)
E-mail, Telegram @username (bo'lmasa telefon raqami olinadi), tug'ilgan yil, tuman va to'liq manzil, guvohnoma raqami, staj, o'zi haqida matn (bo'sh qolsa mashina modelidan avtomatik yoziladi), texpasport, sayyohlar bilan rasmlar (avval 10 ta majburiy edi), mashina yili, chamadon soni, davlat raqami (botda).

## E-mail yo'q haydovchi
Saytdagi formada e-mail bo'sh qolsa, login telefon raqamidan avtomatik yasaladi (masalan `d998901234567@haydovchi.moviy-travel.uz`) va qisqa parol beriladi. Ariza yuborilgach ekranda login va parol chiqadi — skrinshot qilib saqlab qo'yadi. Eng oson yo'l baribir Telegram bot: u yerda e-mail umuman so'ralmaydi.

## Telegram bot
Haydovchi uchun tug'ilgan yil, tuman, manzil, tillar, guvohnoma raqami, staj, o'zi haqida, texpasport, sayyohlar bilan rasmlar, mashina yili, chamadon, davlat raqami — «O'tkazib yuborish» tugmasi bilan. Narxni so'mda yozsa (10 000 va undan ko'p) — o'zi dollarga aylantiradi. Mashina rasmlari har mashina uchun so'raladi (kamida 2 ta), alohida qayta so'ralmaydi.

## Kartochka tekshiruvi (admin va 3 ish kuni muddati)
Haydovchi uchun faqat: asosiy rasm, 2 ta mashina rasmi (kartochka + mashinalar rasmlari birga), guvohnoma rasmi. Qolganlari adminda «ixtiyoriy» deb kulrang ko'rinadi va kartochkani saytdan olib tashlashga sabab bo'lmaydi. Gid, mehmonxona va boshqa hamkorlar uchun qoidalar o'zgarmagan.
Baza: `supabase/driver_soft.sql` (bir marta SQL Editor'da ishga tushiriladi).

## Fayllar
`build/join_i18n.py` (talablar, rasm joylari, yorliqlar), `assets/js/partner-join.js` (forma), `assets/js/partner.js` (kabinetda so'm), `api/_reg.js` (bot), `assets/js/admin-partners.js`, `supabase/driver_soft.sql`.
