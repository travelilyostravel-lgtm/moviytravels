# -*- coding: utf-8 -*-
"""Moviy Nomad — sayt matnlari (EN / RU / TR / AR).
Matnni o'zgartirish uchun shu faylni tahrirlang, keyin:  python3 build/build.py
"""

# ---------------------------------------------------------------- SOZLAMALAR
CONFIG = {
    # !!! WhatsApp raqamini xalqaro formatda, faqat raqamlar bilan yozing (masalan 998901234567)
    "whatsapp": "998999804214",   # standart: Safina (ingliz tili); 12.12.2026 dan WhatsApp ham +998 99 980 42 14 (shaxsiy raqam hech qayerda ko'rinmaydi). Tilga qarab MANAGERS dan olinadi (02.12.2026)
    # Telefon (ko'rinadigan ko'rinishda) va menejer ismi
    "phone": "+998 99 980 42 14",
    "manager": "Safina Qozoqboyeva",
    # Telegram: shaxsiy akkaunt yoki bot username (@ belgisisiz)
    "telegram": "moviy_safina",
    # Hamkorlar (gidlar, haydovchilar, mehmonxonalar) bilan ishlaydigan menejer — hamkor kabinetidagi WhatsApp tugmasi (02.12.2026)
    "partner_whatsapp": "998999804214",   # Safina, @moviy_safina
    "partner_group": "https://t.me/moviy_nomad_uz",          # Moviy Nomad partners Telegram group invite link (https://t.me/+...)
    # Instagram username (@ belgisisiz)
    "instagram": "moviy_nomad",
    "email": "moviynomad4214@gmail.com",        # ikkala til uchun
    "youtube_channel": "moviy_nomad",          # YouTube @moviy_nomad
    # Asosiy Moviy Travel Instagram (ishonch uchun) va sharhlar kanali
    "parent_instagram": "moviy_travel",
    "reviews_channel": "Moviy_Travel_Otzivlar",
    # Kompaniya rekvizitlari (huquqiy sahifalar va to'lov uchun)
    "company": "\u201cMOVIY TRAVEL\u201d XK",
    "address": "Bunyodkor shoh ko'chasi 15/1-uy, Toshkent, O'zbekiston",
    "office_phone": "+998 99 124 42 14",
    "inn": "311516284",
    "license": "887333",              # Tourism Committee licence (inbound, outbound, domestic), valid from 11.07.2025, no expiry
    "license_reg": "L-41802587",
    "mfo": "00419",
    "account": "2020 8000 8071 4735 4001",
    "bank": "\u201cIpoteka Bank\u201d ATB yagona filiali",
    # Sayt manzili (SEO uchun)
    "site_url": "https://moviy-travel.uz",
}

# Turlar: narx USD da, 1 kishi uchun. None bo'lsa — "Narx so'rov bo'yicha" chiqadi.
TOURS = [
    {"id": "classic",   "days": 8,  "price": None, "img": "khiva",      "flags": ["UZ"]},
    {"id": "express",   "days": 5,  "price": None, "img": "bukhara",    "flags": ["UZ"]},
    {"id": "spiritual", "days": 7,  "price": None, "img": "tashkent",   "flags": ["UZ"]},
    {"id": "nature",    "days": 4,  "price": None, "img": "charvak",    "flags": ["UZ"]},
    {"id": "silkroad",  "days": 12, "price": None, "img": "mountains",  "flags": ["UZ", "KZ", "KG"]},
    {"id": "uztj",      "days": 9,  "price": None, "img": "shahizinda", "flags": ["UZ", "TJ"]},
]

COUNTRIES_ALL = [
    {"id": "uz", "badges": ["samarkand", "bukhara", "khiva", "tashkent"]},
    {"id": "kz", "badges": ["almaty", "astana", "turkistan", "charyn"]},
    {"id": "kg", "badges": ["bishkek", "karakol", "issyk-kul", "osh"]},
    {"id": "tj", "badges": ["dushanbe", "khujand", "panjakent", "pamir"]},
]

# 2026-11-26: the site shows only Uzbekistan for now (owner decision); the others come back from COUNTRIES_ALL
COUNTRIES = [c for c in COUNTRIES_ALL if c["id"] == "uz"]

EXPERIENCES = ["plov", "chorsu", "ceramics", "train", "tea", "camels"]

LANGS = ["en", "ru", "uz", "tr", "ar", "de", "sv", "zh", "hi", "ko"]

# ---------------------------------------------------------------- MENEJERLAR (02.12.2026)
# Ingliz tilidagi menejer — Safina (WhatsApp va telefon: 998999804214, 12.12.2026); rus tilidagi menejer — Maftuna Artikova.
MANAGERS = {
    "en": {"manager": "Safina Qozoqboyeva", "whatsapp": "998999804214", "phone": "+998 99 980 42 14", "telegram": "moviy_safina", "mlang": "English", "flag": "🇬🇧"},
    "ru": {"manager": "Maftuna Artikova", "whatsapp": "998776394214", "phone": "+998 77 639 42 14", "telegram": "moviy_maftuna", "mlang": "Русский", "flag": "🇷🇺"},
}
# Sayt shu tillarda ochilsa, asosiy tugmalar rus tilidagi menejerga boradi; qolgan tillarda — ingliz tilidagi menejerga
# 16.12.2026 (asoschi): Maftuna hozircha ishlamaydi — hamma tillarda faqat Safina, javob faqat ingliz tilida.
# Qaytarish uchun: RU_MANAGER_LANGS = {"ru", "kk", "ky", "tg", "tk", "az", "hy", "ka", "be", "uk"} va ACTIVE_MANAGERS = ("en", "ru")
RU_MANAGER_LANGS = set()
ACTIVE_MANAGERS = ("en",)


def mgr(lang):
    return MANAGERS["ru" if lang in RU_MANAGER_LANGS else "en"]


def cfg_for(lang):
    return dict(CONFIG, **mgr(lang))


# ---------------------------------------------------------------- MATNLAR
T = {}

T["en"] = {
    "name": "English", "dir": "ltr",
    "meta_title": "Moviy Nomad — Tours to Uzbekistan & Central Asia",
    "meta_desc": 'Private and group tours in Uzbekistan from a licensed local tour operator. Khiva, Bukhara, Samarkand and Tashkent with our own team. Book on WhatsApp or Telegram.',
    "nav": {"destinations": "Destinations", "tours": "Tours", "why": "Why us", "faq": "FAQ", "contact": "Contact"},
    "plan": "Plan my trip",
    "hero_eyebrow": 'Uzbekistan · Khiva · Bukhara · Samarkand · Tashkent',
    "hero_title": "Discover the <em>Silk Road</em> with a local team",
    "hero_sub": "Private and small-group tours across Central Asia — turquoise domes, desert camps, mountain lakes and the warmest hospitality. We plan everything, you just travel.",
    "btn_wa": "Message on WhatsApp", "btn_tg": "Write on Telegram",
    "chips": ["Private & group tours", "Halal-friendly", "Local guides", "Support 24/7"],
    "dest_eyebrow": "Destinations", "dest_title": "Four countries, one journey",
    "dest_sub": "Combine the highlights of Central Asia in a single trip — we take care of borders, transport and guides.",
    "countries": {
        "uz": ("Uzbekistan", "Samarkand, Bukhara and Khiva — the blue-domed jewels of the Silk Road, connected by high-speed trains."),
        "kz": ("Kazakhstan", "The mountains around Almaty, the red walls of Charyn Canyon and the holy city of Turkistan."),
        "kg": ("Kyrgyzstan", "Alpine lakes, nomad yurts, horses on endless pastures and the shores of Issyk-Kul."),
        "tj": ("Tajikistan", "Ancient Panjakent, Khujand on the Syr Darya and the Pamirs — the roof of the world."),
    },
    "ask_country": "Ask about this country",
    "tours_eyebrow": "Tours", "tours_title": "Popular tours",
    "tours_sub": "Sample routes — every tour can be adjusted to your dates, budget and group size.",
    "days": "days", "from": "from", "pp": "per person", "on_request": "Price on request", "ask": "Get program & price",
    "tours_note": "Don't see your perfect trip? We build custom itineraries for couples, families and groups.",
    "tours": {
        "classic":   ("Classic Uzbekistan", "Khiva · Bukhara · Samarkand · Tashkent", "The essential Silk Road journey: Registan at sunset, the old town of Bukhara and the walled city of Khiva."),
        "express":   ("Samarkand & Bukhara Express", "Tashkent · Samarkand · Bukhara", "Short on time? Travel between the great cities on the Afrosiyob high-speed train."),
        "spiritual": ("Spiritual Heritage of Uzbekistan", "Tashkent · Samarkand · Bukhara", "Hazrati Imam, the complex of Imam al-Bukhari, Imam al-Maturidi and Bahauddin Naqshband."),
        "nature":    ("Mountains & Desert", "Chimgan · Charvak · Aydarkul", "Fresh mountain air, a turquoise lake and a night under the stars in a desert yurt camp."),
        "silkroad":  ("Silk Road: Uzbekistan, Kazakhstan & Kyrgyzstan", "Almaty · Charyn · Issyk-Kul · Bishkek · Tashkent · Samarkand", "Canyons, alpine lakes and nomad culture combined with the great cities of Uzbekistan."),
        "uztj":      ("Uzbekistan & Tajikistan", "Samarkand · Panjakent · Khujand · Dushanbe", "Cross from Samarkand to ancient Panjakent and discover Tajik mountains and hospitality."),
    },
    "exp_eyebrow": "Experiences", "exp_title": "Taste Central Asia",
    "exp_sub": "It's not only monuments. It's the plov from a giant kazan, bazaar mornings and tea with new friends.",
    "exp": {"plov": "Plov cooked in a kazan", "chorsu": "Chorsu bazaar", "ceramics": "Hand-painted ceramics", "train": "Afrosiyob high-speed train", "tea": "Tea ceremony", "camels": "Camels & desert yurt camp"},
    "why_eyebrow": "Why Moviy Nomad", "why_title": "Travel with people who live here",
    "why": [
        ("pin", "Local experts", "Our team is based in Uzbekistan and knows every street, guide and hidden gem."),
        ("box", "Everything arranged", "Hotels, trains, transfers, guides and entrance tickets — in one clear package."),
        ("moon", "Halal & family-friendly", "Halal meals, time for prayers and a comfortable pace for families."),
        ("chat", "Speak your language", "English- and Russian-speaking guides; Turkish and Arabic on request."),
        ("tag", "Clear prices", "No hidden fees — you see exactly what is included before you book."),
        ("phone", "With you 24/7", "A real person on WhatsApp or Telegram during your whole trip."),
    ],
    "steps_eyebrow": "How it works", "steps_title": "Three simple steps",
    "steps": [
        ("Message us", "Tell us your dates, group size and wishes on WhatsApp or Telegram."),
        ("Get your program", "We prepare a day-by-day itinerary with a clear price for your group."),
        ("Enjoy the journey", "We meet you at the airport and take care of everything else."),
    ],
    "faq_eyebrow": "FAQ", "faq_title": "Good to know",
    "faq": [
        ("Do I need a visa?", "Citizens of many countries can visit Uzbekistan, Kazakhstan and Kyrgyzstan visa-free or with a simple e-visa. Tell us your passport country and we will check the current rules for you."),
        ("When is the best time to travel?", "Spring (April–June) and autumn (September–October) are ideal for the cities. Summer is the season for the mountains and lakes of Kyrgyzstan and Tajikistan."),
        ("Can you organise a private tour?", "Yes. We plan private tours for couples and families as well as group tours and programs for travel agencies."),
        ("Is the food halal?", "Most of the food in the region is halal. We can also plan the program around prayer times and visits to holy sites."),
        ("How do I book and pay?", "Message us on WhatsApp or Telegram. Once you approve the program, we confirm your booking and send the payment details."),
        ("Do you work with travel agencies?", "Yes. We provide ground handling and partner rates for agencies and groups."),
    ],
    "cta_title": "Ready for your Silk Road adventure?",
    "cta_sub": "Choose the way that suits you best — we'll reply with ideas, a program and a price.",
    "modal_title": "How would you like to contact us?",
    "opt_wa": ("WhatsApp", "Fastest reply"), "opt_tg": ("Telegram", "Write to our manager"), "opt_ig": ("Instagram", "See our trips and stories"),
    "fab": "Contact us",
    "footer_about": 'Inbound tours to Uzbekistan — licensed tour operator (DMC).',
    "footer_part": "A brand of Moviy Travel",
    "footer_nav": "Explore", "footer_contact": "Contact",
    "rights": "All rights reserved.",
    "msg_general": "Hello Moviy Nomad! I'd like to plan a trip to Central Asia.",
    "msg_tour": "Hello Moviy Nomad! I'm interested in the \"{tour}\" tour. Please send me the program and price.",
    "msg_country": "Hello Moviy Nomad! I'd like to travel to {tour}.",
}

T["ru"] = {
    "name": "Русский", "dir": "ltr",
    "meta_title": "Moviy Nomad — туры в Узбекистан и Центральную Азию",
    "meta_desc": 'Индивидуальные и групповые туры по Узбекистану от лицензированного местного туроператора. Хива, Бухара, Самарканд и Ташкент с нашей командой. Бронирование в WhatsApp и Telegram.',
    "nav": {"destinations": "Направления", "tours": "Туры", "why": "Почему мы", "faq": "Вопросы", "contact": "Контакты"},
    "plan": "Подобрать тур",
    "hero_eyebrow": 'Узбекистан · Хива · Бухара · Самарканд · Ташкент',
    "hero_title": "Откройте <em>Шёлковый путь</em> с местной командой",
    "hero_sub": "Индивидуальные туры и туры в небольших группах по Центральной Азии — бирюзовые купола, юрты в пустыне, горные озёра и настоящее восточное гостеприимство. Мы всё организуем — вы просто путешествуете.",
    "btn_wa": "Написать в WhatsApp", "btn_tg": "Написать в Telegram",
    "chips": ["Индивидуальные и групповые туры", "Халяль", "Местные гиды", "Поддержка 24/7"],
    "dest_eyebrow": "Направления", "dest_title": "Четыре страны — одно путешествие",
    "dest_sub": "Объедините лучшее в Центральной Азии в одной поездке — границы, транспорт и гидов мы берём на себя.",
    "countries": {
        "uz": ("Узбекистан", "Самарканд, Бухара и Хива — голубые жемчужины Шёлкового пути, связанные скоростными поездами."),
        "kz": ("Казахстан", "Горы вокруг Алматы, красные стены Чарынского каньона и священный город Туркестан."),
        "kg": ("Кыргызстан", "Альпийские озёра, юрты кочевников, кони на бескрайних пастбищах и берега Иссык-Куля."),
        "tj": ("Таджикистан", "Древний Пенджикент, Худжанд на Сырдарье и Памир — крыша мира."),
    },
    "ask_country": "Узнать про эту страну",
    "tours_eyebrow": "Туры", "tours_title": "Популярные туры",
    "tours_sub": "Примерные маршруты — любой тур подстроим под ваши даты, бюджет и размер группы.",
    "days": "дней", "from": "от", "pp": "с человека", "on_request": "Цена по запросу", "ask": "Программа и цена",
    "tours_note": "Не нашли подходящий тур? Составим индивидуальный маршрут для пары, семьи или группы.",
    "tours": {
        "classic":   ("Классический Узбекистан", "Хива · Бухара · Самарканд · Ташкент", "Главное путешествие по Шёлковому пути: Регистан на закате, старая Бухара и город-крепость Хива."),
        "express":   ("Самарканд и Бухара — экспресс", "Ташкент · Самарканд · Бухара", "Мало времени? Между великими городами — на скоростном поезде «Афросиаб»."),
        "spiritual": ("Духовное наследие Узбекистана", "Ташкент · Самарканд · Бухара", "Хазрати Имам, комплекс имама аль-Бухари, имам аль-Матуриди и Бахауддин Накшбанд."),
        "nature":    ("Горы и пустыня", "Чимган · Чарвак · Айдаркуль", "Горный воздух, бирюзовое озеро и ночь под звёздами в юртовом лагере в пустыне."),
        "silkroad":  ("Шёлковый путь: Узбекистан, Казахстан и Кыргызстан", "Алматы · Чарын · Иссык-Куль · Бишкек · Ташкент · Самарканд", "Каньоны, альпийские озёра и кочевая культура вместе с великими городами Узбекистана."),
        "uztj":      ("Узбекистан и Таджикистан", "Самарканд · Пенджикент · Худжанд · Душанбе", "Из Самарканда — в древний Пенджикент: горы и гостеприимство Таджикистана."),
    },
    "exp_eyebrow": "Впечатления", "exp_title": "Вкус Центральной Азии",
    "exp_sub": "Это не только памятники. Это плов из огромного казана, утро на базаре и чай с новыми друзьями.",
    "exp": {"plov": "Плов из казана", "chorsu": "Базар Чорсу", "ceramics": "Расписная керамика", "train": "Скоростной поезд «Афросиаб»", "tea": "Чайная церемония", "camels": "Верблюды и юрты в пустыне"},
    "why_eyebrow": "Почему Moviy Nomad", "why_title": "Путешествуйте с теми, кто здесь живёт",
    "why": [
        ("pin", "Местные эксперты", "Наша команда живёт в Узбекистане и знает каждую улицу, гида и тайное место."),
        ("box", "Всё организовано", "Отели, поезда, трансферы, гиды и входные билеты — в одном понятном пакете."),
        ("moon", "Халяль и для семей", "Халяльное питание, время для намаза и комфортный темп для семей с детьми."),
        ("chat", "На вашем языке", "Гиды на русском и английском; на турецком и арабском — по запросу."),
        ("tag", "Честные цены", "Без скрытых доплат — вы заранее видите, что входит в стоимость."),
        ("phone", "На связи 24/7", "Живой менеджер в WhatsApp или Telegram на протяжении всей поездки."),
    ],
    "steps_eyebrow": "Как это работает", "steps_title": "Три простых шага",
    "steps": [
        ("Напишите нам", "Расскажите о датах, составе группы и пожеланиях в WhatsApp или Telegram."),
        ("Получите программу", "Мы составим маршрут по дням с понятной ценой для вашей группы."),
        ("Наслаждайтесь", "Встретим вас в аэропорту и позаботимся обо всём остальном."),
    ],
    "faq_eyebrow": "Вопросы", "faq_title": "Полезно знать",
    "faq": [
        ("Нужна ли виза?", "Граждане многих стран могут посетить Узбекистан, Казахстан и Кыргызстан без визы или по простой электронной визе. Напишите нам страну паспорта — мы проверим актуальные правила."),
        ("Когда лучше ехать?", "Весна (апрель–июнь) и осень (сентябрь–октябрь) идеальны для городов. Лето — сезон гор и озёр Кыргызстана и Таджикистана."),
        ("Можно ли индивидуальный тур?", "Да. Мы организуем индивидуальные туры для пар и семей, а также групповые туры и программы для турагентств."),
        ("Питание халяль?", "Большая часть еды в регионе — халяль. Также можем выстроить программу с учётом времени намаза и посещения святых мест."),
        ("Как забронировать и оплатить?", "Напишите нам в WhatsApp или Telegram. После согласования программы мы подтвердим бронь и пришлём реквизиты для оплаты."),
        ("Работаете с турагентствами?", "Да. Мы обеспечиваем приём групп и партнёрские цены для агентств."),
    ],
    "cta_title": "Готовы к путешествию по Шёлковому пути?",
    "cta_sub": "Выберите удобный способ связи — пришлём идеи, программу и цену.",
    "modal_title": "Как вам удобнее связаться?",
    "opt_wa": ("WhatsApp", "Самый быстрый ответ"), "opt_tg": ("Telegram", "Написать менеджеру"), "opt_ig": ("Instagram", "Наши туры и сторис"),
    "fab": "Связаться",
    "footer_about": 'Въездные туры в Узбекистан — лицензированный туроператор (DMC).',
    "footer_part": "Бренд компании Moviy Travel",
    "footer_nav": "Разделы", "footer_contact": "Контакты",
    "rights": "Все права защищены.",
    "msg_general": "Здравствуйте, Moviy Nomad! Хочу спланировать поездку в Центральную Азию.",
    "msg_tour": "Здравствуйте, Moviy Nomad! Меня интересует тур «{tour}». Пришлите, пожалуйста, программу и цену.",
    "msg_country": "Здравствуйте, Moviy Nomad! Хочу поехать: {tour}.",
}

T["tr"] = {
    "name": "Türkçe", "dir": "ltr",
    "meta_title": "Moviy Nomad — Özbekistan ve Orta Asya Turları",
    "meta_desc": "Lisanslı yerel tur operatöründen Özbekistan'da özel ve grup turları. Kendi ekibimizle Hive, Buhara, Semerkant ve Taşkent. WhatsApp veya Telegram'dan rezervasyon.",
    "nav": {"destinations": "Destinasyonlar", "tours": "Turlar", "why": "Neden biz", "faq": "SSS", "contact": "İletişim"},
    "plan": "Turumu planla",
    "hero_eyebrow": 'Özbekistan · Hive · Buhara · Semerkant · Taşkent',
    "hero_title": "<em>İpek Yolu</em>'nu yerel bir ekiple keşfedin",
    "hero_sub": "Orta Asya'da özel ve küçük grup turları — turkuaz kubbeler, çöl kampları, dağ gölleri ve en sıcak misafirperverlik. Her şeyi biz planlıyoruz, siz sadece seyahat edin.",
    "btn_wa": "WhatsApp'tan yazın", "btn_tg": "Telegram'dan yazın",
    "chips": ["Özel ve grup turları", "Helal yemek", "Yerel rehberler", "7/24 destek"],
    "dest_eyebrow": "Destinasyonlar", "dest_title": "Dört ülke, tek yolculuk",
    "dest_sub": "Orta Asya'nın en güzel yerlerini tek bir seyahatte birleştirin — sınırlar, ulaşım ve rehberler bizden.",
    "countries": {
        "uz": ("Özbekistan", "Semerkant, Buhara ve Hive — hızlı trenlerle birbirine bağlanan İpek Yolu'nun mavi kubbeli incileri."),
        "kz": ("Kazakistan", "Almatı'nın dağları, Çarın Kanyonu'nun kızıl duvarları ve kutsal şehir Türkistan."),
        "kg": ("Kırgızistan", "Alp gölleri, göçebe yurtları, uçsuz bucaksız yaylalarda atlar ve Issık Göl kıyıları."),
        "tj": ("Tacikistan", "Antik Pencikent, Seyhun kıyısındaki Hucend ve dünyanın çatısı Pamirler."),
    },
    "ask_country": "Bu ülke hakkında sorun",
    "tours_eyebrow": "Turlar", "tours_title": "Popüler turlar",
    "tours_sub": "Örnek rotalar — her turu tarihlerinize, bütçenize ve grup büyüklüğünüze göre uyarlıyoruz.",
    "days": "gün", "from": "başlayan fiyat", "pp": "kişi başı", "on_request": "Fiyat için sorun", "ask": "Program ve fiyat al",
    "tours_note": "Aradığınız turu bulamadınız mı? Çiftler, aileler ve gruplar için özel rota hazırlıyoruz.",
    "tours": {
        "classic":   ("Klasik Özbekistan", "Hive · Buhara · Semerkant · Taşkent", "Vazgeçilmez İpek Yolu turu: gün batımında Registan, eski Buhara ve surlarla çevrili Hive."),
        "express":   ("Semerkant ve Buhara Ekspres", "Taşkent · Semerkant · Buhara", "Vaktiniz kısa mı? Büyük şehirler arasında Afrasiyab hızlı treniyle seyahat edin."),
        "spiritual": ("Özbekistan'ın Manevi Mirası", "Taşkent · Semerkant · Buhara", "Hazreti İmam, İmam Buhari Külliyesi, İmam Maturidi ve Bahaeddin Nakşibend."),
        "nature":    ("Dağlar ve Çöl", "Çimgan · Çarvak · Aydarkul", "Temiz dağ havası, turkuaz bir göl ve çöldeki yurt kampında yıldızların altında bir gece."),
        "silkroad":  ("İpek Yolu: Özbekistan, Kazakistan ve Kırgızistan", "Almatı · Çarın · Issık Göl · Bişkek · Taşkent · Semerkant", "Kanyonlar, Alp gölleri ve göçebe kültürü, Özbekistan'ın büyük şehirleriyle bir arada."),
        "uztj":      ("Özbekistan ve Tacikistan", "Semerkant · Pencikent · Hucend · Duşanbe", "Semerkant'tan antik Pencikent'e geçin, Tacik dağlarını ve misafirperverliğini keşfedin."),
    },
    "exp_eyebrow": "Deneyimler", "exp_title": "Orta Asya'nın tadı",
    "exp_sub": "Sadece tarihi eserler değil: dev kazanda pişen pilav, pazar sabahları ve yeni dostlarla çay.",
    "exp": {"plov": "Kazanda pişen pilav", "chorsu": "Çorsu Pazarı", "ceramics": "El boyaması seramik", "train": "Afrasiyab hızlı treni", "tea": "Çay seremonisi", "camels": "Develer ve çöl yurt kampı"},
    "why_eyebrow": "Neden Moviy Nomad", "why_title": "Burada yaşayan insanlarla seyahat edin",
    "why": [
        ("pin", "Yerel uzmanlar", "Ekibimiz Özbekistan'da yaşıyor; her sokağı, rehberi ve gizli köşeyi biliyor."),
        ("box", "Her şey hazır", "Oteller, trenler, transferler, rehberler ve giriş biletleri — tek ve net bir pakette."),
        ("moon", "Helal ve aile dostu", "Helal yemekler, namaz vakitlerine uygun program ve aileler için rahat tempo."),
        ("chat", "Sizin dilinizde", "İngilizce ve Rusça rehberler; Türkçe ve Arapça rehber talep üzerine."),
        ("tag", "Net fiyatlar", "Gizli ücret yok — rezervasyondan önce nelerin dahil olduğunu görürsünüz."),
        ("phone", "7/24 yanınızda", "Tüm seyahat boyunca WhatsApp veya Telegram'da gerçek bir temsilci."),
    ],
    "steps_eyebrow": "Nasıl çalışır", "steps_title": "Üç basit adım",
    "steps": [
        ("Bize yazın", "Tarihlerinizi, kişi sayısını ve isteklerinizi WhatsApp veya Telegram'dan iletin."),
        ("Programınızı alın", "Grubunuz için gün gün program ve net fiyat hazırlıyoruz."),
        ("Yolculuğun tadını çıkarın", "Sizi havalimanında karşılıyor, gerisini biz hallediyoruz."),
    ],
    "faq_eyebrow": "SSS", "faq_title": "Bilmeniz gerekenler",
    "faq": [
        ("Vize gerekiyor mu?", "Birçok ülkenin vatandaşları Özbekistan, Kazakistan ve Kırgızistan'a vizesiz ya da kolay bir e-vize ile gidebilir. Pasaport ülkenizi yazın, güncel kuralları sizin için kontrol edelim."),
        ("En iyi seyahat zamanı ne zaman?", "Şehirler için ilkbahar (Nisan–Haziran) ve sonbahar (Eylül–Ekim) idealdir. Yaz, Kırgızistan ve Tacikistan'ın dağları ve gölleri için en güzel mevsimdir."),
        ("Özel tur düzenleyebilir misiniz?", "Evet. Çiftler ve aileler için özel turların yanı sıra grup turları ve seyahat acenteleri için programlar hazırlıyoruz."),
        ("Yemekler helal mi?", "Bölgedeki yemeklerin çoğu helaldir. Programı namaz vakitlerine ve kutsal mekan ziyaretlerine göre de planlayabiliriz."),
        ("Nasıl rezervasyon yapar ve öderim?", "Bize WhatsApp veya Telegram'dan yazın. Programı onayladığınızda rezervasyonunuzu teyit eder ve ödeme bilgilerini göndeririz."),
        ("Seyahat acenteleriyle çalışıyor musunuz?", "Evet. Acenteler ve gruplar için karşılama hizmetleri ve partner fiyatları sunuyoruz."),
    ],
    "cta_title": "İpek Yolu macerasına hazır mısınız?",
    "cta_sub": "Size en uygun yolu seçin — fikirler, program ve fiyatla dönüş yapalım.",
    "modal_title": "Bize nasıl ulaşmak istersiniz?",
    "opt_wa": ("WhatsApp", "En hızlı yanıt"), "opt_tg": ("Telegram", "Temsilcimize yazın"), "opt_ig": ("Instagram", "Turlarımızı ve hikayelerimizi görün"),
    "fab": "Bize ulaşın",
    "footer_about": "Özbekistan'a gelen turizm — lisanslı tur operatörü (DMC).",
    "footer_part": "Bir Moviy Travel markası",
    "footer_nav": "Keşfet", "footer_contact": "İletişim",
    "rights": "Tüm hakları saklıdır.",
    "msg_general": "Merhaba Moviy Nomad! Orta Asya'ya bir seyahat planlamak istiyorum.",
    "msg_tour": "Merhaba Moviy Nomad! \"{tour}\" turuyla ilgileniyorum. Program ve fiyatı gönderebilir misiniz?",
    "msg_country": "Merhaba Moviy Nomad! {tour} seyahati yapmak istiyorum.",
}

T["ar"] = {
    "name": "العربية", "dir": "rtl",
    "meta_title": "Moviy Nomad — رحلات إلى أوزبكستان وآسيا الوسطى",
    "meta_desc": 'رحلات خاصة وجماعية في أوزبكستان من منظم رحلات محلي مرخّص. خيوة وبخارى وسمرقند وطشقند مع فريقنا. احجز عبر واتساب أو تيليجرام.',
    "nav": {"destinations": "الوجهات", "tours": "الرحلات", "why": "لماذا نحن", "faq": "الأسئلة", "contact": "تواصل معنا"},
    "plan": "خطّط رحلتي",
    "hero_eyebrow": 'أوزبكستان · خيوة · بخارى · سمرقند · طشقند',
    "hero_title": "اكتشف <em>طريق الحرير</em> مع فريق محلي",
    "hero_sub": "رحلات خاصة وجماعية صغيرة في آسيا الوسطى — قباب فيروزية، مخيمات في الصحراء، بحيرات جبلية وكرم ضيافة لا يُنسى. نحن نرتّب كل شيء، وأنت تستمتع بالرحلة.",
    "btn_wa": "راسلنا على واتساب", "btn_tg": "راسلنا على تيليجرام",
    "chips": ["رحلات خاصة وجماعية", "طعام حلال", "مرشدون محليون", "دعم على مدار الساعة"],
    "dest_eyebrow": "الوجهات", "dest_title": "أربع دول، رحلة واحدة",
    "dest_sub": "اجمع أجمل معالم آسيا الوسطى في رحلة واحدة — نتولى عنك الحدود والمواصلات والمرشدين.",
    "countries": {
        "uz": ("أوزبكستان", "سمرقند وبخارى وخيوة — جواهر طريق الحرير ذات القباب الزرقاء، تربط بينها القطارات السريعة."),
        "kz": ("كازاخستان", "جبال ألماتي، وجدران وادي شارين الحمراء، ومدينة تركستان المقدسة."),
        "kg": ("قيرغيزستان", "بحيرات جبلية، خيام البدو الرحّل، خيول في مراعٍ لا نهاية لها وشواطئ بحيرة إيسيك كول."),
        "tj": ("طاجيكستان", "بنجكنت العريقة، وخجند على نهر سيحون، وجبال بامير — سقف العالم."),
    },
    "ask_country": "اسأل عن هذه الدولة",
    "tours_eyebrow": "الرحلات", "tours_title": "الرحلات الأكثر طلبًا",
    "tours_sub": "مسارات مقترحة — نعدّل كل رحلة حسب تواريخك وميزانيتك وعدد المسافرين.",
    "days": "أيام", "from": "ابتداءً من", "pp": "للشخص", "on_request": "السعر عند الطلب", "ask": "البرنامج والسعر",
    "tours_note": "لم تجد الرحلة المناسبة؟ نصمم برامج خاصة للأزواج والعائلات والمجموعات.",
    "tours": {
        "classic":   ("أوزبكستان الكلاسيكية", "خيوة · بخارى · سمرقند · طشقند", "رحلة طريق الحرير الأساسية: ساحة ريجستان عند الغروب، وبخارى القديمة، ومدينة خيوة المسوّرة."),
        "express":   ("سمرقند وبخارى السريعة", "طشقند · سمرقند · بخارى", "وقتك محدود؟ تنقّل بين المدن العظيمة بقطار أفراسياب السريع."),
        "spiritual": ("التراث الروحي لأوزبكستان", "طشقند · سمرقند · بخارى", "مجمّع حضرة إمام، ومجمّع الإمام البخاري، والإمام الماتريدي، وبهاء الدين النقشبند."),
        "nature":    ("الجبال والصحراء", "تشيمغان · تشارفاك · أيدركول", "هواء الجبال النقي، وبحيرة فيروزية، وليلة تحت النجوم في مخيم خيام في الصحراء."),
        "silkroad":  ("طريق الحرير: أوزبكستان وكازاخستان وقيرغيزستان", "ألماتي · شارين · إيسيك كول · بيشكيك · طشقند · سمرقند", "أودية وبحيرات جبلية وثقافة البدو الرحّل مع مدن أوزبكستان العظيمة."),
        "uztj":      ("أوزبكستان وطاجيكستان", "سمرقند · بنجكنت · خجند · دوشنبه", "من سمرقند إلى بنجكنت العريقة، واكتشف جبال طاجيكستان وكرم أهلها."),
    },
    "exp_eyebrow": "التجارب", "exp_title": "تذوّق آسيا الوسطى",
    "exp_sub": "ليست مجرد معالم تاريخية؛ إنها البلوف من القِدر الكبير، وصباحات الأسواق، والشاي مع أصدقاء جدد.",
    "exp": {"plov": "البلوف المطبوخ في القِدر", "chorsu": "سوق تشورسو", "ceramics": "خزف مرسوم يدويًا", "train": "قطار أفراسياب السريع", "tea": "طقوس الشاي", "camels": "الجمال ومخيم الخيام في الصحراء"},
    "why_eyebrow": "لماذا Moviy Nomad", "why_title": "سافر مع من يعيشون هنا",
    "why": [
        ("pin", "خبراء محليون", "فريقنا مقيم في أوزبكستان ويعرف كل شارع ومرشد وكل مكان مميز."),
        ("box", "كل شيء مُرتّب", "الفنادق والقطارات والتنقلات والمرشدون وتذاكر الدخول — في باقة واحدة واضحة."),
        ("moon", "حلال ومناسب للعائلات", "وجبات حلال، وبرنامج يراعي أوقات الصلاة، وإيقاع مريح للعائلات."),
        ("chat", "بلغتك", "مرشدون يتحدثون الإنجليزية والروسية؛ والعربية والتركية عند الطلب."),
        ("tag", "أسعار واضحة", "بلا رسوم خفية — تعرف بالضبط ما يشمله السعر قبل الحجز."),
        ("phone", "معك على مدار الساعة", "شخص حقيقي على واتساب أو تيليجرام طوال رحلتك."),
    ],
    "steps_eyebrow": "كيف نعمل", "steps_title": "ثلاث خطوات بسيطة",
    "steps": [
        ("راسلنا", "أخبرنا بتواريخك وعدد المسافرين ورغباتك عبر واتساب أو تيليجرام."),
        ("استلم برنامجك", "نُعدّ لك برنامجًا يومًا بيوم مع سعر واضح لمجموعتك."),
        ("استمتع بالرحلة", "نستقبلك في المطار ونهتم بكل التفاصيل الأخرى."),
    ],
    "faq_eyebrow": "الأسئلة", "faq_title": "معلومات مفيدة",
    "faq": [
        ("هل أحتاج إلى تأشيرة؟", "يمكن لمواطني كثير من الدول زيارة أوزبكستان وكازاخستان وقيرغيزستان دون تأشيرة أو بتأشيرة إلكترونية بسيطة. أخبرنا بجنسية جوازك وسنتحقق لك من القواعد الحالية."),
        ("ما أفضل وقت للسفر؟", "الربيع (أبريل–يونيو) والخريف (سبتمبر–أكتوبر) مثاليان لزيارة المدن. والصيف هو موسم الجبال والبحيرات في قيرغيزستان وطاجيكستان."),
        ("هل يمكن ترتيب رحلة خاصة؟", "نعم. ننظّم رحلات خاصة للأزواج والعائلات، إضافة إلى الرحلات الجماعية وبرامج لوكالات السفر."),
        ("هل الطعام حلال؟", "معظم الطعام في المنطقة حلال. ويمكننا كذلك ترتيب البرنامج حسب أوقات الصلاة وزيارة الأماكن المقدسة."),
        ("كيف أحجز وأدفع؟", "راسلنا عبر واتساب أو تيليجرام. بعد موافقتك على البرنامج نؤكد الحجز ونرسل لك تفاصيل الدفع."),
        ("هل تتعاملون مع وكالات السفر؟", "نعم. نقدّم خدمات الاستقبال والتنظيم الأرضي وأسعارًا خاصة للوكالات والمجموعات."),
    ],
    "cta_title": "هل أنت مستعد لمغامرة طريق الحرير؟",
    "cta_sub": "اختر طريقة التواصل الأنسب لك — وسنرسل لك الأفكار والبرنامج والسعر.",
    "modal_title": "كيف تفضّل التواصل معنا؟",
    "opt_wa": ("واتساب", "أسرع رد"), "opt_tg": ("تيليجرام", "راسل مدير الحجوزات"), "opt_ig": ("إنستغرام", "شاهد رحلاتنا وقصصنا"),
    "fab": "تواصل معنا",
    "footer_about": 'سياحة وافدة إلى أوزبكستان — منظم رحلات مرخّص (DMC).',
    "footer_part": "علامة تجارية تابعة لـ Moviy Travel",
    "footer_nav": "استكشف", "footer_contact": "تواصل معنا",
    "rights": "جميع الحقوق محفوظة.",
    "msg_general": "مرحبًا Moviy Nomad! أرغب في التخطيط لرحلة إلى آسيا الوسطى.",
    "msg_tour": "مرحبًا Moviy Nomad! أنا مهتم برحلة \"{tour}\". أرجو إرسال البرنامج والسعر.",
    "msg_country": "مرحبًا Moviy Nomad! أرغب في السفر إلى {tour}.",
}

T["uz"] = {
    "name": "O'zbekcha", "dir": "ltr",
    "meta_title": "Moviy Nomad — O'zbekiston va Markaziy Osiyoga turlar",
    "meta_desc": "Litsenziyalangan mahalliy tur operatordan O'zbekiston bo'ylab shaxsiy va guruh turlari. Xiva, Buxoro, Samarqand va Toshkent o'z jamoamiz bilan. WhatsApp yoki Telegram orqali bron qiling.",
    "nav": {"destinations": "Yo'nalishlar", "tours": "Turlar", "why": "Nega biz", "faq": "Savollar", "contact": "Aloqa"},
    "plan": "Sayohatni rejalash",
    "hero_eyebrow": "O'zbekiston · Xiva · Buxoro · Samarqand · Toshkent",
    "hero_title": "<em>Ipak yo'li</em>ni mahalliy jamoa bilan kashf eting",
    "hero_sub": "Markaziy Osiyo bo'ylab shaxsiy va kichik guruh turlari — feruza gumbazlar, cho'ldagi o'tovlar, tog' ko'llari va samimiy mehmondo'stlik. Hammasini biz tashkil qilamiz, siz faqat sayohat qilasiz.",
    "btn_wa": "WhatsApp'da yozish", "btn_tg": "Telegram'da yozish",
    "chips": ["Shaxsiy va guruh turlari", "Halol taomlar", "Mahalliy gidlar", "24/7 aloqa"],
    "dest_eyebrow": "Yo'nalishlar", "dest_title": "To'rt davlat — bitta sayohat",
    "dest_sub": "Markaziy Osiyoning eng go'zal joylarini bitta sayohatda birlashtiring — chegara, transport va gidlarni biz o'z zimmamizga olamiz.",
    "countries": {
        "uz": ("O'zbekiston", "Samarqand, Buxoro va Xiva — tezyurar poyezdlar bog'lagan Ipak yo'lining moviy gumbazli durdonalari."),
        "kz": ("Qozog'iston", "Olmaota atrofidagi tog'lar, Charin kanyonining qizil qoyalari va muqaddas Turkiston shahri."),
        "kg": ("Qirg'iziston", "Alp ko'llari, ko'chmanchilar o'tovlari, cheksiz yaylovlardagi otlar va Issiqko'l sohillari."),
        "tj": ("Tojikiston", "Qadimiy Panjakent, Sirdaryo bo'yidagi Xo'jand va dunyo tomi — Pomir."),
    },
    "ask_country": "Bu davlat haqida so'rash",
    "tours_eyebrow": "Turlar", "tours_title": "Mashhur turlar",
    "tours_sub": "Namunaviy marshrutlar — har bir turni sanalaringiz, byudjetingiz va guruh soniga moslaymiz.",
    "days": "kun", "from": "dan boshlab", "pp": "1 kishi uchun", "on_request": "Narx so'rov bo'yicha", "ask": "Dastur va narx",
    "tours_note": "Mos tur topmadingizmi? Juftliklar, oilalar va guruhlar uchun alohida marshrut tuzib beramiz.",
    "tours": {
        "classic":   ("Klassik O'zbekiston", "Xiva · Buxoro · Samarqand · Toshkent", "Ipak yo'lining asosiy sayohati: quyosh botishidagi Registon, qadimiy Buxoro va qal'a-shahar Xiva."),
        "express":   ("Samarqand va Buxoro — ekspress", "Toshkent · Samarqand · Buxoro", "Vaqtingiz kammi? Buyuk shaharlar orasida \"Afrosiyob\" tezyurar poyezdida sayohat qiling."),
        "spiritual": ("O'zbekistonning ma'naviy merosi", "Toshkent · Samarqand · Buxoro", "Hazrati Imom, Imom Buxoriy majmuasi, Imom Moturidiy va Bahouddin Naqshband ziyorati."),
        "nature":    ("Tog'lar va cho'l", "Chimyon · Chorvoq · Aydarko'l", "Toza tog' havosi, feruza ko'l va cho'ldagi o'tov lagerida yulduzlar ostida bir kecha."),
        "silkroad":  ("Ipak yo'li: O'zbekiston, Qozog'iston va Qirg'iziston", "Olmaota · Charin · Issiqko'l · Bishkek · Toshkent · Samarqand", "Kanyonlar, alp ko'llari va ko'chmanchilar madaniyati O'zbekistonning buyuk shaharlari bilan birga."),
        "uztj":      ("O'zbekiston va Tojikiston", "Samarqand · Panjakent · Xo'jand · Dushanbe", "Samarqanddan qadimiy Panjakentga o'ting va Tojikiston tog'lari hamda mehmondo'stligini kashf eting."),
    },
    "exp_eyebrow": "Taassurotlar", "exp_title": "Markaziy Osiyo ta'mi",
    "exp_sub": "Bu faqat obidalar emas. Bu katta qozondagi palov, bozordagi tonglar va yangi do'stlar bilan choy.",
    "exp": {"plov": "Qozonda pishgan palov", "chorsu": "Chorsu bozori", "ceramics": "Qo'lda bezatilgan kulolchilik", "train": "\"Afrosiyob\" tezyurar poyezdi", "tea": "Choy marosimi", "camels": "Tuyalar va cho'ldagi o'tov lageri"},
    "why_eyebrow": "Nega Moviy Nomad", "why_title": "Shu yerda yashaydiganlar bilan sayohat qiling",
    "why": [
        ("pin", "Mahalliy mutaxassislar", "Jamoamiz O'zbekistonda yashaydi va har bir ko'cha, gid va yashirin go'shani biladi."),
        ("box", "Hammasi tayyor", "Mehmonxona, poyezd, transfer, gid va kirish chiptalari — bitta tushunarli paketda."),
        ("moon", "Halol va oilaviy", "Halol taomlar, namoz vaqtiga mos dastur va oilalar uchun qulay sur'at."),
        ("chat", "Sizning tilingizda", "Ingliz va rus tilidagi gidlar; turk va arab tilida — so'rov bo'yicha."),
        ("tag", "Aniq narxlar", "Yashirin to'lovlarsiz — bron qilishdan oldin narxga nimalar kirishini ko'rasiz."),
        ("phone", "24/7 aloqada", "Butun sayohat davomida WhatsApp yoki Telegram'da jonli menejer."),
    ],
    "steps_eyebrow": "Qanday ishlaydi", "steps_title": "Uchta oddiy qadam",
    "steps": [
        ("Bizga yozing", "Sanalar, guruh soni va istaklaringizni WhatsApp yoki Telegram'da yozing."),
        ("Dasturni oling", "Guruhingiz uchun kunma-kun dastur va aniq narxni tayyorlaymiz."),
        ("Sayohatdan zavqlaning", "Sizni aeroportda kutib olamiz, qolgan hamma ishni o'zimiz hal qilamiz."),
    ],
    "faq_eyebrow": "Savollar", "faq_title": "Bilish foydali",
    "faq": [
        ("Viza kerakmi?", "Ko'plab davlatlar fuqarolari O'zbekiston, Qozog'iston va Qirg'izistonga vizasiz yoki oddiy elektron viza bilan kirishi mumkin. Pasportingiz qaysi davlatniki ekanini yozing — amaldagi qoidalarni tekshirib beramiz."),
        ("Qachon borgan ma'qul?", "Shaharlar uchun bahor (aprel–iyun) va kuz (sentabr–oktabr) eng qulay vaqt. Yoz — Qirg'iziston va Tojikiston tog'lari va ko'llari mavsumi."),
        ("Shaxsiy tur tashkil qila olasizmi?", "Ha. Juftliklar va oilalar uchun shaxsiy turlar, shuningdek guruh turlari va turagentliklar uchun dasturlar tuzamiz."),
        ("Taomlar halolmi?", "Mintaqadagi taomlarning aksariyati halol. Dasturni namoz vaqtlari va muqaddas joylar ziyoratiga moslab ham tuzishimiz mumkin."),
        ("Qanday bron qilaman va to'layman?", "WhatsApp yoki Telegram orqali yozing. Dasturni tasdiqlaganingizdan so'ng bronni rasmiylashtiramiz va to'lov ma'lumotlarini yuboramiz."),
        ("Turagentliklar bilan ishlaysizmi?", "Ha. Agentliklar va guruhlar uchun qabul xizmati va hamkorlik narxlarini taklif qilamiz."),
    ],
    "cta_title": "Ipak yo'li sayohatiga tayyormisiz?",
    "cta_sub": "O'zingizga qulay aloqa usulini tanlang — g'oyalar, dastur va narxni yuboramiz.",
    "modal_title": "Biz bilan qanday bog'lanmoqchisiz?",
    "opt_wa": ("WhatsApp", "Eng tez javob"), "opt_tg": ("Telegram", "Menejerga yozish"), "opt_ig": ("Instagram", "Turlarimiz va storislar"),
    "fab": "Bog'lanish",
    "footer_about": "O'zbekistonga kirish turizmi — litsenziyalangan tur operator (DMC).",
    "footer_part": "Moviy Travel brendi",
    "footer_nav": "Bo'limlar", "footer_contact": "Aloqa",
    "rights": "Barcha huquqlar himoyalangan.",
    "msg_general": "Assalomu alaykum, Moviy Nomad! Markaziy Osiyoga sayohat rejalashtirmoqchiman.",
    "msg_tour": "Assalomu alaykum, Moviy Nomad! \"{tour}\" turi qiziqtirdi. Dastur va narxini yuborsangiz.",
    "msg_country": "Assalomu alaykum, Moviy Nomad! {tour} sayohatiga bormoqchiman.",
}

T["de"] = {
    "name": "Deutsch", "dir": "ltr",
    "meta_title": "Moviy Nomad — Reisen nach Usbekistan & Zentralasien",
    "meta_desc": 'Private Reisen und Gruppenreisen in Usbekistan vom lizenzierten lokalen Reiseveranstalter. Chiwa, Buchara, Samarkand und Taschkent mit unserem eigenen Team. Buchung per WhatsApp oder Telegram.',
    "nav": {"destinations": "Reiseziele", "tours": "Reisen", "why": "Warum wir", "faq": "FAQ", "contact": "Kontakt"},
    "plan": "Reise planen",
    "hero_eyebrow": 'Usbekistan · Chiwa · Buchara · Samarkand · Taschkent',
    "hero_title": "Entdecken Sie die <em>Seidenstraße</em> mit einem lokalen Team",
    "hero_sub": "Private Reisen und Kleingruppenreisen durch Zentralasien — türkisfarbene Kuppeln, Wüstencamps, Bergseen und herzliche Gastfreundschaft. Wir organisieren alles, Sie genießen die Reise.",
    "btn_wa": "Nachricht per WhatsApp", "btn_tg": "Schreiben auf Telegram",
    "chips": ["Private & Gruppenreisen", "Halal-freundlich", "Lokale Reiseleiter", "Support rund um die Uhr"],
    "dest_eyebrow": "Reiseziele", "dest_title": "Vier Länder, eine Reise",
    "dest_sub": "Verbinden Sie die Höhepunkte Zentralasiens auf einer Reise — Grenzen, Transport und Reiseleiter übernehmen wir.",
    "countries": {
        "uz": ("Usbekistan", "Samarkand, Buchara und Chiwa — die blauen Juwelen der Seidenstraße, verbunden durch Hochgeschwindigkeitszüge."),
        "kz": ("Kasachstan", "Die Berge rund um Almaty, die roten Wände des Scharyn-Canyons und die heilige Stadt Turkistan."),
        "kg": ("Kirgisistan", "Alpine Seen, Nomadenjurten, Pferde auf endlosen Weiden und die Ufer des Issyk-Kul."),
        "tj": ("Tadschikistan", "Das antike Pendschikent, Chudschand am Syrdarja und der Pamir — das Dach der Welt."),
    },
    "ask_country": "Zu diesem Land anfragen",
    "tours_eyebrow": "Reisen", "tours_title": "Beliebte Reisen",
    "tours_sub": "Beispielrouten — jede Reise passen wir an Ihre Termine, Ihr Budget und Ihre Gruppengröße an.",
    "days": "Tage", "from": "ab", "pp": "pro Person", "on_request": "Preis auf Anfrage", "ask": "Programm & Preis",
    "tours_note": "Nicht das Richtige dabei? Wir planen individuelle Routen für Paare, Familien und Gruppen.",
    "tours": {
        "classic":   ("Klassisches Usbekistan", "Chiwa · Buchara · Samarkand · Taschkent", "Die Seidenstraßen-Reise schlechthin: der Registan bei Sonnenuntergang, die Altstadt von Buchara und die Festungsstadt Chiwa."),
        "express":   ("Samarkand & Buchara Express", "Taschkent · Samarkand · Buchara", "Wenig Zeit? Reisen Sie mit dem Hochgeschwindigkeitszug Afrosiyob zwischen den großen Städten."),
        "spiritual": ("Spirituelles Erbe Usbekistans", "Taschkent · Samarkand · Buchara", "Hazrati Imam, der Komplex von Imam al-Buchari, Imam al-Maturidi und Bahauddin Naqschband."),
        "nature":    ("Berge & Wüste", "Tschimgan · Tscharwak · Aydarkul", "Frische Bergluft, ein türkisfarbener See und eine Nacht unter den Sternen im Jurtencamp in der Wüste."),
        "silkroad":  ("Seidenstraße: Usbekistan, Kasachstan & Kirgisistan", "Almaty · Scharyn · Issyk-Kul · Bischkek · Taschkent · Samarkand", "Canyons, Bergseen und Nomadenkultur, kombiniert mit den großen Städten Usbekistans."),
        "uztj":      ("Usbekistan & Tadschikistan", "Samarkand · Pendschikent · Chudschand · Duschanbe", "Von Samarkand ins antike Pendschikent — entdecken Sie die Berge und Gastfreundschaft Tadschikistans."),
    },
    "exp_eyebrow": "Erlebnisse", "exp_title": "Zentralasien erleben",
    "exp_sub": "Nicht nur Monumente: Pilaw aus dem riesigen Kasan, Morgen auf dem Basar und Tee mit neuen Freunden.",
    "exp": {"plov": "Pilaw aus dem Kasan", "chorsu": "Chorsu-Basar", "ceramics": "Handbemalte Keramik", "train": "Schnellzug Afrosiyob", "tea": "Teezeremonie", "camels": "Kamele & Jurtencamp in der Wüste"},
    "why_eyebrow": "Warum Moviy Nomad", "why_title": "Reisen Sie mit Menschen, die hier leben",
    "why": [
        ("pin", "Lokale Experten", "Unser Team lebt in Usbekistan und kennt jede Gasse, jeden Guide und jeden Geheimtipp."),
        ("box", "Alles organisiert", "Hotels, Züge, Transfers, Reiseleiter und Eintritte — in einem klaren Paket."),
        ("moon", "Halal & familienfreundlich", "Halal-Essen, Zeit für Gebete und ein entspanntes Tempo für Familien."),
        ("chat", "In Ihrer Sprache", "Englisch- und russischsprachige Guides; weitere Sprachen auf Anfrage."),
        ("tag", "Klare Preise", "Keine versteckten Kosten — Sie sehen vor der Buchung, was enthalten ist."),
        ("phone", "Rund um die Uhr da", "Ein echter Ansprechpartner per WhatsApp oder Telegram während der ganzen Reise."),
    ],
    "steps_eyebrow": "So funktioniert's", "steps_title": "Drei einfache Schritte",
    "steps": [
        ("Schreiben Sie uns", "Teilen Sie uns Reisedaten, Gruppengröße und Wünsche per WhatsApp oder Telegram mit."),
        ("Programm erhalten", "Wir erstellen ein Programm Tag für Tag mit einem klaren Preis für Ihre Gruppe."),
        ("Reise genießen", "Wir holen Sie am Flughafen ab und kümmern uns um alles Weitere."),
    ],
    "faq_eyebrow": "FAQ", "faq_title": "Gut zu wissen",
    "faq": [
        ("Brauche ich ein Visum?", "Bürger vieler Länder können Usbekistan, Kasachstan und Kirgisistan visumfrei oder mit einem einfachen E-Visum besuchen. Nennen Sie uns Ihr Passland — wir prüfen die aktuellen Regeln für Sie."),
        ("Wann ist die beste Reisezeit?", "Frühling (April–Juni) und Herbst (September–Oktober) sind ideal für die Städte. Der Sommer ist die Saison für Berge und Seen in Kirgisistan und Tadschikistan."),
        ("Bieten Sie Privatreisen an?", "Ja. Wir planen Privatreisen für Paare und Familien sowie Gruppenreisen und Programme für Reiseveranstalter."),
        ("Ist das Essen halal?", "Die meisten Speisen in der Region sind halal. Auf Wunsch planen wir das Programm um Gebetszeiten und Besuche heiliger Stätten."),
        ("Wie buche und bezahle ich?", "Schreiben Sie uns per WhatsApp oder Telegram. Nach Ihrer Zustimmung zum Programm bestätigen wir die Buchung und senden die Zahlungsdetails."),
        ("Arbeiten Sie mit Reisebüros?", "Ja. Wir bieten Incoming-Service und Partnerpreise für Agenturen und Gruppen."),
    ],
    "cta_title": "Bereit für Ihr Seidenstraßen-Abenteuer?",
    "cta_sub": "Wählen Sie den bequemsten Weg — wir antworten mit Ideen, Programm und Preis.",
    "modal_title": "Wie möchten Sie uns kontaktieren?",
    "opt_wa": ("WhatsApp", "Schnellste Antwort"), "opt_tg": ("Telegram", "An unseren Manager schreiben"), "opt_ig": ("Instagram", "Unsere Reisen und Stories"),
    "fab": "Kontakt",
    "footer_about": 'Incoming-Reisen nach Usbekistan — lizenzierter Reiseveranstalter (DMC).',
    "footer_part": "Eine Marke von Moviy Travel",
    "footer_nav": "Entdecken", "footer_contact": "Kontakt",
    "rights": "Alle Rechte vorbehalten.",
    "msg_general": "Hallo Moviy Nomad! Ich möchte eine Reise nach Zentralasien planen.",
    "msg_tour": "Hallo Moviy Nomad! Ich interessiere mich für die Reise „{tour}“. Bitte senden Sie mir Programm und Preis.",
    "msg_country": "Hallo Moviy Nomad! Ich möchte nach {tour} reisen.",
}

T["sv"] = {
    "name": "Svenska", "dir": "ltr",
    "meta_title": "Moviy Nomad — Resor till Uzbekistan & Centralasien",
    "meta_desc": 'Privata resor och gruppresor i Uzbekistan från en licensierad lokal researrangör. Chiva, Buchara, Samarkand och Tasjkent med vårt eget team. Boka via WhatsApp eller Telegram.',
    "nav": {"destinations": "Resmål", "tours": "Resor", "why": "Varför vi", "faq": "Frågor", "contact": "Kontakt"},
    "plan": "Planera min resa",
    "hero_eyebrow": 'Uzbekistan · Chiva · Buchara · Samarkand · Tasjkent',
    "hero_title": "Upptäck <em>Sidenvägen</em> med ett lokalt team",
    "hero_sub": "Privata resor och resor i små grupper genom Centralasien — turkosa kupoler, ökenläger, bergssjöar och varm gästfrihet. Vi ordnar allt, du bara reser.",
    "btn_wa": "Skriv på WhatsApp", "btn_tg": "Skriv på Telegram",
    "chips": ["Privata & gruppresor", "Halal-vänligt", "Lokala guider", "Support dygnet runt"],
    "dest_eyebrow": "Resmål", "dest_title": "Fyra länder, en resa",
    "dest_sub": "Kombinera Centralasiens höjdpunkter på en enda resa — vi tar hand om gränser, transporter och guider.",
    "countries": {
        "uz": ("Uzbekistan", "Samarkand, Buchara och Chiva — Sidenvägens blå juveler, sammanbundna med snabbtåg."),
        "kz": ("Kazakstan", "Bergen kring Almaty, de röda väggarna i Charynkanjonen och den heliga staden Turkistan."),
        "kg": ("Kirgizistan", "Alpsjöar, nomadjurtor, hästar på ändlösa betesmarker och stränderna vid Issyk-Kul."),
        "tj": ("Tadzjikistan", "Antika Pandzjakent, Chudzjand vid Syr-Darja och Pamir — världens tak."),
    },
    "ask_country": "Fråga om detta land",
    "tours_eyebrow": "Resor", "tours_title": "Populära resor",
    "tours_sub": "Exempelrutter — varje resa anpassas efter era datum, er budget och gruppens storlek.",
    "days": "dagar", "from": "från", "pp": "per person", "on_request": "Pris på förfrågan", "ask": "Program & pris",
    "tours_note": "Hittar du inte din resa? Vi skräddarsyr rutter för par, familjer och grupper.",
    "tours": {
        "classic":   ("Klassiska Uzbekistan", "Chiva · Buchara · Samarkand · Tasjkent", "Den självklara Sidenvägsresan: Registan i solnedgången, gamla Buchara och den murade staden Chiva."),
        "express":   ("Samarkand & Buchara Express", "Tasjkent · Samarkand · Buchara", "Ont om tid? Res mellan de stora städerna med snabbtåget Afrosiyob."),
        "spiritual": ("Uzbekistans andliga arv", "Tasjkent · Samarkand · Buchara", "Hazrati Imam, Imam al-Bukharis komplex, Imam al-Maturidi och Bahauddin Naqshband."),
        "nature":    ("Berg & öken", "Chimgan · Charvak · Aydarkul", "Frisk bergsluft, en turkos sjö och en natt under stjärnorna i ett jurtläger i öknen."),
        "silkroad":  ("Sidenvägen: Uzbekistan, Kazakstan & Kirgizistan", "Almaty · Charyn · Issyk-Kul · Bisjkek · Tasjkent · Samarkand", "Kanjoner, alpsjöar och nomadkultur kombinerat med Uzbekistans stora städer."),
        "uztj":      ("Uzbekistan & Tadzjikistan", "Samarkand · Pandzjakent · Chudzjand · Dusjanbe", "Från Samarkand till antika Pandzjakent — upptäck Tadzjikistans berg och gästfrihet."),
    },
    "exp_eyebrow": "Upplevelser", "exp_title": "Smaka på Centralasien",
    "exp_sub": "Inte bara monument. Det är plov från en jättelik kazan, morgnar på basaren och te med nya vänner.",
    "exp": {"plov": "Plov lagad i kazan", "chorsu": "Chorsu-basaren", "ceramics": "Handmålad keramik", "train": "Snabbtåget Afrosiyob", "tea": "Teceremoni", "camels": "Kameler & jurtläger i öknen"},
    "why_eyebrow": "Varför Moviy Nomad", "why_title": "Res med människor som bor här",
    "why": [
        ("pin", "Lokala experter", "Vårt team bor i Uzbekistan och känner varje gata, guide och dold pärla."),
        ("box", "Allt ordnat", "Hotell, tåg, transfer, guider och entréer — i ett tydligt paket."),
        ("moon", "Halal & familjevänligt", "Halalmat, tid för bön och ett bekvämt tempo för familjer."),
        ("chat", "På ditt språk", "Engelsk- och rysktalande guider; andra språk på förfrågan."),
        ("tag", "Tydliga priser", "Inga dolda avgifter — du ser exakt vad som ingår innan du bokar."),
        ("phone", "Med dig dygnet runt", "En riktig person på WhatsApp eller Telegram under hela resan."),
    ],
    "steps_eyebrow": "Så fungerar det", "steps_title": "Tre enkla steg",
    "steps": [
        ("Skriv till oss", "Berätta om datum, antal resenärer och önskemål på WhatsApp eller Telegram."),
        ("Få ditt program", "Vi tar fram ett program dag för dag med ett tydligt pris för er grupp."),
        ("Njut av resan", "Vi möter er på flygplatsen och tar hand om resten."),
    ],
    "faq_eyebrow": "Frågor", "faq_title": "Bra att veta",
    "faq": [
        ("Behöver jag visum?", "Medborgare i många länder kan besöka Uzbekistan, Kazakstan och Kirgizistan utan visum eller med ett enkelt e-visum. Berätta vilket land ditt pass är utfärdat i så kontrollerar vi de aktuella reglerna."),
        ("När är bästa tiden att resa?", "Våren (april–juni) och hösten (september–oktober) är perfekta för städerna. Sommaren är säsongen för bergen och sjöarna i Kirgizistan och Tadzjikistan."),
        ("Kan ni ordna en privat resa?", "Ja. Vi planerar privata resor för par och familjer samt gruppresor och program för resebyråer."),
        ("Är maten halal?", "Det mesta av maten i regionen är halal. Vi kan också planera programmet efter bönetider och besök på heliga platser."),
        ("Hur bokar och betalar jag?", "Skriv till oss på WhatsApp eller Telegram. När du godkänt programmet bekräftar vi bokningen och skickar betalningsuppgifter."),
        ("Arbetar ni med resebyråer?", "Ja. Vi erbjuder mottagningstjänster och partnerpriser för byråer och grupper."),
    ],
    "cta_title": "Redo för ditt Sidenvägsäventyr?",
    "cta_sub": "Välj det sätt som passar dig bäst — vi svarar med idéer, program och pris.",
    "modal_title": "Hur vill du kontakta oss?",
    "opt_wa": ("WhatsApp", "Snabbast svar"), "opt_tg": ("Telegram", "Skriv till vår säljare"), "opt_ig": ("Instagram", "Se våra resor och stories"),
    "fab": "Kontakta oss",
    "footer_about": 'Resor till Uzbekistan — licensierad researrangör (DMC).',
    "footer_part": "Ett varumärke från Moviy Travel",
    "footer_nav": "Utforska", "footer_contact": "Kontakt",
    "rights": "Alla rättigheter förbehållna.",
    "msg_general": "Hej Moviy Nomad! Jag vill planera en resa till Centralasien.",
    "msg_tour": "Hej Moviy Nomad! Jag är intresserad av resan \"{tour}\". Skicka gärna program och pris.",
    "msg_country": "Hej Moviy Nomad! Jag vill resa till {tour}.",
}

T["zh"] = {
    "name": "中文", "dir": "ltr",
    "meta_title": "Moviy Nomad — 乌兹别克斯坦与中亚旅游",
    "meta_desc": '持牌本地地接社提供的乌兹别克斯坦私人团和小团旅游。与我们的团队一起游希瓦、布哈拉、撒马尔罕和塔什干。通过 WhatsApp 或 Telegram 预订。',
    "nav": {"destinations": "目的地", "tours": "线路", "why": "为什么选择我们", "faq": "常见问题", "contact": "联系我们"},
    "plan": "定制我的行程",
    "hero_eyebrow": '乌兹别克斯坦 · 希瓦 · 布哈拉 · 撒马尔罕 · 塔什干',
    "hero_title": "与本地团队一起探索<em>丝绸之路</em>",
    "hero_sub": "中亚私人团与精品小团——蓝色穹顶、沙漠营地、高山湖泊和最热情的待客之道。一切由我们安排，您只需享受旅程。",
    "btn_wa": "WhatsApp 咨询", "btn_tg": "Telegram 咨询",
    "chips": ["私人团与小团", "清真友好", "本地导游", "24小时服务"],
    "dest_eyebrow": "目的地", "dest_title": "四个国家，一次旅程",
    "dest_sub": "一次旅行游遍中亚精华——边境、交通和导游都由我们负责。",
    "countries": {
        "uz": ("乌兹别克斯坦", "撒马尔罕、布哈拉和希瓦——由高铁相连的丝绸之路蓝色明珠。"),
        "kz": ("哈萨克斯坦", "阿拉木图周边的雪山、恰伦峡谷的红色岩壁和圣城突厥斯坦。"),
        "kg": ("吉尔吉斯斯坦", "高山湖泊、游牧毡房、无边草原上的骏马和伊塞克湖畔。"),
        "tj": ("塔吉克斯坦", "古城片治肯特、锡尔河畔的苦盏，以及世界屋脊帕米尔。"),
    },
    "ask_country": "咨询这个国家",
    "tours_eyebrow": "线路", "tours_title": "热门线路",
    "tours_sub": "参考线路——每条线路都可根据您的日期、预算和人数调整。",
    "days": "天", "from": "起价", "pp": "每人", "on_request": "价格请咨询", "ask": "获取行程和报价",
    "tours_note": "没有找到合适的线路？我们为情侣、家庭和团队定制专属行程。",
    "tours": {
        "classic":   ("经典乌兹别克斯坦", "希瓦 · 布哈拉 · 撒马尔罕 · 塔什干", "丝绸之路必游线路：日落时的雷吉斯坦广场、布哈拉古城和城墙环绕的希瓦。"),
        "express":   ("撒马尔罕与布哈拉快线", "塔什干 · 撒马尔罕 · 布哈拉", "时间有限？乘坐阿夫罗夏伯高铁往返各大名城。"),
        "spiritual": ("乌兹别克斯坦宗教文化之旅", "塔什干 · 撒马尔罕 · 布哈拉", "哈兹拉蒂伊玛目建筑群、布哈里陵园、马图里迪陵墓和纳克什班迪陵园。"),
        "nature":    ("雪山与沙漠", "奇姆甘 · 恰尔瓦克 · 艾达尔湖", "清新的山间空气、碧蓝的湖水，在沙漠毡房营地仰望满天星空。"),
        "silkroad":  ("丝绸之路：乌兹别克斯坦、哈萨克斯坦与吉尔吉斯斯坦", "阿拉木图 · 恰伦 · 伊塞克湖 · 比什凯克 · 塔什干 · 撒马尔罕", "峡谷、高山湖泊与游牧文化，结合乌兹别克斯坦的历史名城。"),
        "uztj":      ("乌兹别克斯坦与塔吉克斯坦", "撒马尔罕 · 片治肯特 · 苦盏 · 杜尚别", "从撒马尔罕出发前往古城片治肯特，感受塔吉克斯坦的山川与热情。"),
    },
    "exp_eyebrow": "特色体验", "exp_title": "品味中亚",
    "exp_sub": "不只是古迹，还有大锅里的抓饭、清晨的巴扎和与新朋友共饮的一杯茶。",
    "exp": {"plov": "大锅抓饭", "chorsu": "乔尔苏巴扎", "ceramics": "手绘陶瓷", "train": "阿夫罗夏伯高铁", "tea": "茶道", "camels": "骆驼与沙漠毡房营地"},
    "why_eyebrow": "为什么选择 Moviy Nomad", "why_title": "与当地人一起旅行",
    "why": [
        ("pin", "本地专家", "我们的团队常驻乌兹别克斯坦，熟悉每一条街道、每一位导游和每一处秘境。"),
        ("box", "全程安排", "酒店、火车、接送、导游和门票——一个清晰的套餐全部包含。"),
        ("moon", "清真与家庭友好", "清真餐食、礼拜时间安排，以及适合家庭的舒适节奏。"),
        ("chat", "多语言服务", "提供英语和俄语导游；其他语种可按需安排。"),
        ("tag", "价格透明", "没有隐藏费用——预订前即可清楚了解包含内容。"),
        ("phone", "全天候陪伴", "整个旅途中都有真人通过 WhatsApp 或 Telegram 为您服务。"),
    ],
    "steps_eyebrow": "预订流程", "steps_title": "三个简单步骤",
    "steps": [
        ("联系我们", "通过 WhatsApp 或 Telegram 告诉我们您的日期、人数和需求。"),
        ("获取行程", "我们为您的团队制定每日行程和清晰报价。"),
        ("享受旅程", "我们在机场迎接您，其余一切交给我们。"),
    ],
    "faq_eyebrow": "常见问题", "faq_title": "出行须知",
    "faq": [
        ("需要签证吗？", "许多国家的公民可以免签或通过简便的电子签证前往乌兹别克斯坦、哈萨克斯坦和吉尔吉斯斯坦。告诉我们您的护照国籍，我们帮您核实最新政策。"),
        ("什么时候去最好？", "春季（4–6月）和秋季（9–10月）最适合游览城市；夏季是吉尔吉斯斯坦和塔吉克斯坦山区和湖泊的最佳季节。"),
        ("可以安排私人团吗？", "可以。我们为情侣和家庭安排私人团，也提供团队游和旅行社合作方案。"),
        ("饮食是清真的吗？", "该地区大部分饮食为清真。我们也可以根据礼拜时间和圣地参观安排行程。"),
        ("如何预订和付款？", "通过 WhatsApp 或 Telegram 联系我们。确认行程后，我们会确认预订并发送付款信息。"),
        ("与旅行社合作吗？", "是的。我们为旅行社和团队提供地接服务和合作价格。"),
    ],
    "cta_title": "准备好开启丝绸之路之旅了吗？",
    "cta_sub": "选择您方便的联系方式——我们将为您发送建议、行程和报价。",
    "modal_title": "您希望通过哪种方式联系我们？",
    "opt_wa": ("WhatsApp", "回复最快"), "opt_tg": ("Telegram", "联系我们的顾问"), "opt_ig": ("Instagram", "查看我们的旅程和动态"),
    "fab": "联系我们",
    "footer_about": '乌兹别克斯坦入境旅游——持牌地接社（DMC）。',
    "footer_part": "Moviy Travel 旗下品牌",
    "footer_nav": "浏览", "footer_contact": "联系方式",
    "rights": "版权所有。",
    "msg_general": "您好，Moviy Nomad！我想规划一次中亚之旅。",
    "msg_tour": "您好，Moviy Nomad！我对“{tour}”线路感兴趣，请发送行程和报价。",
    "msg_country": "您好，Moviy Nomad！我想去{tour}旅行。",
}

T["hi"] = {
    "name": "हिन्दी", "dir": "ltr",
    "meta_title": "Moviy Nomad — उज़्बेकिस्तान और मध्य एशिया टूर",
    "meta_desc": 'लाइसेंस प्राप्त स्थानीय टूर ऑपरेटर से उज़्बेकिस्तान में प्राइवेट और ग्रुप टूर। हमारी अपनी टीम के साथ ख़ीवा, बुख़ारा, समरकंद और ताशकंद। WhatsApp या Telegram पर बुक करें।',
    "nav": {"destinations": "गंतव्य", "tours": "टूर", "why": "हम क्यों", "faq": "सवाल-जवाब", "contact": "संपर्क"},
    "plan": "मेरी यात्रा प्लान करें",
    "hero_eyebrow": 'उज़्बेकिस्तान · ख़ीवा · बुख़ारा · समरकंद · ताशकंद',
    "hero_title": "स्थानीय टीम के साथ <em>सिल्क रोड</em> की खोज करें",
    "hero_sub": "मध्य एशिया में प्राइवेट और छोटे ग्रुप टूर — फ़िरोज़ी गुंबद, रेगिस्तानी कैंप, पहाड़ी झीलें और दिल से मेहमाननवाज़ी। सारी व्यवस्था हम करते हैं, आप बस यात्रा का आनंद लें।",
    "btn_wa": "WhatsApp पर मैसेज करें", "btn_tg": "Telegram पर लिखें",
    "chips": ["प्राइवेट और ग्रुप टूर", "हलाल भोजन", "स्थानीय गाइड", "24/7 सहायता"],
    "dest_eyebrow": "गंतव्य", "dest_title": "चार देश, एक यात्रा",
    "dest_sub": "मध्य एशिया की सबसे ख़ास जगहें एक ही यात्रा में — सीमा, परिवहन और गाइड की ज़िम्मेदारी हमारी।",
    "countries": {
        "uz": ("उज़्बेकिस्तान", "समरकंद, बुख़ारा और ख़ीवा — हाई-स्पीड ट्रेनों से जुड़े सिल्क रोड के नीले गुंबदों वाले रत्न।"),
        "kz": ("कज़ाख़स्तान", "अल्माटी के आसपास के पहाड़, चारिन कैन्यन की लाल चट्टानें और पवित्र शहर तुर्किस्तान।"),
        "kg": ("किर्गिज़स्तान", "अल्पाइन झीलें, ख़ानाबदोशों के यर्ट, अंतहीन चरागाहों में घोड़े और इस्सिक-कुल के किनारे।"),
        "tj": ("ताजिकिस्तान", "प्राचीन पंजाकेंट, सीर दरिया के किनारे ख़ुजंद और दुनिया की छत — पामीर।"),
    },
    "ask_country": "इस देश के बारे में पूछें",
    "tours_eyebrow": "टूर", "tours_title": "लोकप्रिय टूर",
    "tours_sub": "नमूना रूट — हर टूर को आपकी तारीख़ों, बजट और ग्रुप के आकार के अनुसार बदला जा सकता है।",
    "days": "दिन", "from": "शुरुआती कीमत", "pp": "प्रति व्यक्ति", "on_request": "कीमत अनुरोध पर", "ask": "प्रोग्राम और कीमत",
    "tours_note": "मनचाहा टूर नहीं मिला? हम कपल, परिवार और ग्रुप के लिए कस्टम यात्रा बनाते हैं।",
    "tours": {
        "classic":   ("क्लासिक उज़्बेकिस्तान", "ख़ीवा · बुख़ारा · समरकंद · ताशकंद", "सिल्क रोड की सबसे ज़रूरी यात्रा: सूर्यास्त में रेगिस्तान चौक, पुराना बुख़ारा और किलेबंद शहर ख़ीवा।"),
        "express":   ("समरकंद और बुख़ारा एक्सप्रेस", "ताशकंद · समरकंद · बुख़ारा", "समय कम है? अफ़रोसियाब हाई-स्पीड ट्रेन से महान शहरों के बीच यात्रा करें।"),
        "spiritual": ("उज़्बेकिस्तान की आध्यात्मिक विरासत", "ताशकंद · समरकंद · बुख़ारा", "हज़रती इमाम, इमाम अल-बुख़ारी परिसर, इमाम अल-मातुरीदी और बहाउद्दीन नक़्शबंद।"),
        "nature":    ("पहाड़ और रेगिस्तान", "चिमगन · चारवाक · आयदरकुल", "ताज़ा पहाड़ी हवा, फ़िरोज़ी झील और रेगिस्तानी यर्ट कैंप में तारों के नीचे एक रात।"),
        "silkroad":  ("सिल्क रोड: उज़्बेकिस्तान, कज़ाख़स्तान और किर्गिज़स्तान", "अल्माटी · चारिन · इस्सिक-कुल · बिश्केक · ताशकंद · समरकंद", "कैन्यन, अल्पाइन झीलें और ख़ानाबदोश संस्कृति, उज़्बेकिस्तान के महान शहरों के साथ।"),
        "uztj":      ("उज़्बेकिस्तान और ताजिकिस्तान", "समरकंद · पंजाकेंट · ख़ुजंद · दुशांबे", "समरकंद से प्राचीन पंजाकेंट जाएँ और ताजिकिस्तान के पहाड़ों और मेहमाननवाज़ी को जानें।"),
    },
    "exp_eyebrow": "अनुभव", "exp_title": "मध्य एशिया का स्वाद",
    "exp_sub": "सिर्फ़ स्मारक नहीं — बड़ी कड़ाही में बना पुलाव, बाज़ार की सुबहें और नए दोस्तों के साथ चाय।",
    "exp": {"plov": "कड़ाही में बना प्लोव", "chorsu": "चोरसू बाज़ार", "ceramics": "हाथ से रंगे सिरेमिक", "train": "अफ़रोसियाब हाई-स्पीड ट्रेन", "tea": "चाय की रस्म", "camels": "ऊँट और रेगिस्तानी यर्ट कैंप"},
    "why_eyebrow": "Moviy Nomad क्यों", "why_title": "यहीं रहने वालों के साथ यात्रा करें",
    "why": [
        ("pin", "स्थानीय विशेषज्ञ", "हमारी टीम उज़्बेकिस्तान में रहती है और हर गली, गाइड और छिपी जगह को जानती है।"),
        ("box", "सब कुछ तैयार", "होटल, ट्रेन, ट्रांसफ़र, गाइड और एंट्री टिकट — एक साफ़ पैकेज में।"),
        ("moon", "हलाल और परिवार के अनुकूल", "हलाल भोजन, नमाज़ के समय का ध्यान और परिवारों के लिए आरामदायक गति।"),
        ("chat", "आपकी भाषा में", "अंग्रेज़ी और रूसी बोलने वाले गाइड; अन्य भाषाएँ अनुरोध पर।"),
        ("tag", "साफ़ कीमतें", "कोई छिपा शुल्क नहीं — बुकिंग से पहले पता चलता है कि क्या शामिल है।"),
        ("phone", "24/7 आपके साथ", "पूरी यात्रा के दौरान WhatsApp या Telegram पर एक असली व्यक्ति।"),
    ],
    "steps_eyebrow": "कैसे काम करता है", "steps_title": "तीन आसान कदम",
    "steps": [
        ("हमें लिखें", "WhatsApp या Telegram पर अपनी तारीख़ें, ग्रुप का आकार और इच्छाएँ बताएँ।"),
        ("प्रोग्राम पाएँ", "हम आपके ग्रुप के लिए दिन-ब-दिन प्रोग्राम और साफ़ कीमत तैयार करते हैं।"),
        ("यात्रा का आनंद लें", "हम एयरपोर्ट पर आपका स्वागत करते हैं और बाक़ी सब संभालते हैं।"),
    ],
    "faq_eyebrow": "सवाल-जवाब", "faq_title": "जानने योग्य बातें",
    "faq": [
        ("क्या वीज़ा चाहिए?", "कई देशों के नागरिक बिना वीज़ा या आसान ई-वीज़ा से उज़्बेकिस्तान, कज़ाख़स्तान और किर्गिज़स्तान जा सकते हैं। अपने पासपोर्ट का देश बताएँ, हम मौजूदा नियम जाँच देंगे।"),
        ("यात्रा का सबसे अच्छा समय कब है?", "शहरों के लिए वसंत (अप्रैल–जून) और शरद (सितंबर–अक्टूबर) सबसे अच्छे हैं। गर्मी किर्गिज़स्तान और ताजिकिस्तान के पहाड़ों और झीलों का मौसम है।"),
        ("क्या प्राइवेट टूर मिल सकता है?", "हाँ। हम कपल और परिवारों के लिए प्राइवेट टूर, साथ ही ग्रुप टूर और ट्रैवल एजेंसियों के लिए प्रोग्राम बनाते हैं।"),
        ("क्या भोजन हलाल है?", "इस क्षेत्र का अधिकांश भोजन हलाल है। शाकाहारी भोजन की व्यवस्था भी अनुरोध पर की जा सकती है।"),
        ("बुकिंग और भुगतान कैसे करें?", "WhatsApp या Telegram पर हमें लिखें। प्रोग्राम मंज़ूर होने के बाद हम बुकिंग कन्फ़र्म करके भुगतान का विवरण भेजते हैं।"),
        ("क्या आप ट्रैवल एजेंसियों के साथ काम करते हैं?", "हाँ। हम एजेंसियों और ग्रुप्स के लिए ग्राउंड हैंडलिंग और पार्टनर रेट देते हैं।"),
    ],
    "cta_title": "सिल्क रोड की यात्रा के लिए तैयार हैं?",
    "cta_sub": "अपनी सुविधा का तरीका चुनें — हम आइडिया, प्रोग्राम और कीमत भेजेंगे।",
    "modal_title": "आप हमसे कैसे संपर्क करना चाहेंगे?",
    "opt_wa": ("WhatsApp", "सबसे तेज़ जवाब"), "opt_tg": ("Telegram", "हमारे मैनेजर को लिखें"), "opt_ig": ("Instagram", "हमारे टूर और स्टोरीज़ देखें"),
    "fab": "संपर्क करें",
    "footer_about": 'उज़्बेकिस्तान के लिए इनबाउंड टूर — लाइसेंस प्राप्त टूर ऑपरेटर (DMC)।',
    "footer_part": "Moviy Travel का एक ब्रांड",
    "footer_nav": "देखें", "footer_contact": "संपर्क",
    "rights": "सर्वाधिकार सुरक्षित।",
    "msg_general": "नमस्ते Moviy Nomad! मैं मध्य एशिया की यात्रा प्लान करना चाहता/चाहती हूँ।",
    "msg_tour": "नमस्ते Moviy Nomad! मुझे \"{tour}\" टूर में रुचि है। कृपया प्रोग्राम और कीमत भेजें।",
    "msg_country": "नमस्ते Moviy Nomad! मैं {tour} की यात्रा करना चाहता/चाहती हूँ।",
}

T["ko"] = {
    "name": "한국어", "dir": "ltr",
    "meta_title": "Moviy Nomad — 우즈베키스탄·중앙아시아 여행",
    "meta_desc": '공인 현지 여행사가 진행하는 우즈베키스탄 프라이빗·그룹 투어. 자체 팀과 함께 히바, 부하라, 사마르칸트, 타슈켄트. WhatsApp 또는 Telegram으로 예약하세요.',
    "nav": {"destinations": "여행지", "tours": "투어", "why": "왜 우리인가", "faq": "자주 묻는 질문", "contact": "문의"},
    "plan": "여행 상담하기",
    "hero_eyebrow": '우즈베키스탄 · 히바 · 부하라 · 사마르칸트 · 타슈켄트',
    "hero_title": "현지 팀과 함께 떠나는 <em>실크로드</em>",
    "hero_sub": "중앙아시아 프라이빗 투어와 소규모 그룹 투어 — 푸른 돔, 사막 캠프, 산속 호수, 그리고 따뜻한 환대. 모든 준비는 저희가, 여러분은 여행만 즐기세요.",
    "btn_wa": "WhatsApp으로 문의", "btn_tg": "Telegram으로 문의",
    "chips": ["프라이빗 & 그룹 투어", "할랄 가능", "현지 가이드", "24시간 지원"],
    "dest_eyebrow": "여행지", "dest_title": "네 나라, 하나의 여행",
    "dest_sub": "중앙아시아의 하이라이트를 한 번의 여행으로 — 국경, 교통, 가이드는 저희가 책임집니다.",
    "countries": {
        "uz": ("우즈베키스탄", "고속열차로 이어진 실크로드의 푸른 보석, 사마르칸트·부하라·히바."),
        "kz": ("카자흐스탄", "알마티를 둘러싼 설산, 붉은 차린 캐니언, 그리고 성지 투르키스탄."),
        "kg": ("키르기스스탄", "알프스 같은 호수, 유목민 유르트, 끝없는 초원 위의 말들과 이식쿨 호숫가."),
        "tj": ("타지키스탄", "고대 도시 판자켄트, 시르다리야 강변의 후잔드, 그리고 세계의 지붕 파미르."),
    },
    "ask_country": "이 나라 문의하기",
    "tours_eyebrow": "투어", "tours_title": "인기 투어",
    "tours_sub": "예시 일정입니다 — 모든 투어는 날짜, 예산, 인원에 맞춰 조정할 수 있습니다.",
    "days": "일", "from": "부터", "pp": "1인 기준", "on_request": "가격 문의", "ask": "일정 및 가격 받기",
    "tours_note": "원하는 투어가 없나요? 커플, 가족, 단체를 위한 맞춤 일정을 만들어 드립니다.",
    "tours": {
        "classic":   ("클래식 우즈베키스탄", "히바 · 부하라 · 사마르칸트 · 타슈켄트", "실크로드 필수 코스: 노을 지는 레기스탄 광장, 부하라 구시가지, 성벽 도시 히바."),
        "express":   ("사마르칸트 & 부하라 익스프레스", "타슈켄트 · 사마르칸트 · 부하라", "시간이 부족하다면? 아프로시압 고속열차로 위대한 도시들을 여행하세요."),
        "spiritual": ("우즈베키스탄 영적 유산 투어", "타슈켄트 · 사마르칸트 · 부하라", "하즈라티 이맘, 이맘 알부하리 영묘, 이맘 알마투리디, 바하우딘 낙쉬반드."),
        "nature":    ("산과 사막", "침간 · 차르박 · 아이다르쿨", "상쾌한 산 공기, 청록빛 호수, 그리고 사막 유르트 캠프에서 별을 보는 하룻밤."),
        "silkroad":  ("실크로드: 우즈베키스탄·카자흐스탄·키르기스스탄", "알마티 · 차린 · 이식쿨 · 비슈케크 · 타슈켄트 · 사마르칸트", "협곡, 산정 호수, 유목 문화와 우즈베키스탄의 위대한 도시들을 함께."),
        "uztj":      ("우즈베키스탄 & 타지키스탄", "사마르칸트 · 판자켄트 · 후잔드 · 두샨베", "사마르칸트에서 고대 도시 판자켄트로 — 타지키스탄의 산과 환대를 만나보세요."),
    },
    "exp_eyebrow": "체험", "exp_title": "중앙아시아를 맛보다",
    "exp_sub": "유적만이 아닙니다. 커다란 카잔에서 지은 플로프, 바자르의 아침, 새 친구와 나누는 차 한 잔.",
    "exp": {"plov": "카잔에서 지은 플로프", "chorsu": "초르수 바자르", "ceramics": "손으로 그린 도자기", "train": "아프로시압 고속열차", "tea": "차 의식", "camels": "낙타와 사막 유르트 캠프"},
    "why_eyebrow": "왜 Moviy Nomad인가", "why_title": "이곳에 사는 사람들과 함께하는 여행",
    "why": [
        ("pin", "현지 전문가", "우즈베키스탄에 사는 저희 팀은 모든 거리, 가이드, 숨은 명소를 알고 있습니다."),
        ("box", "모든 것을 준비", "호텔, 기차, 픽업, 가이드, 입장권까지 — 하나의 명확한 패키지로."),
        ("moon", "할랄 & 가족 친화", "할랄 식사, 기도 시간 배려, 가족을 위한 여유로운 일정."),
        ("chat", "원하는 언어로", "영어·러시아어 가이드; 기타 언어는 요청 시 가능."),
        ("tag", "투명한 가격", "숨은 비용 없음 — 예약 전에 포함 내역을 정확히 확인하세요."),
        ("phone", "24시간 함께", "여행 내내 WhatsApp 또는 Telegram으로 실제 담당자가 응대합니다."),
    ],
    "steps_eyebrow": "진행 방법", "steps_title": "간단한 세 단계",
    "steps": [
        ("문의하기", "WhatsApp 또는 Telegram으로 날짜, 인원, 원하는 사항을 알려주세요."),
        ("일정 받기", "여러분의 그룹을 위한 일별 일정과 명확한 가격을 준비해 드립니다."),
        ("여행 즐기기", "공항에서 맞이하고 나머지는 모두 저희가 챙깁니다."),
    ],
    "faq_eyebrow": "자주 묻는 질문", "faq_title": "알아두면 좋은 정보",
    "faq": [
        ("비자가 필요한가요?", "많은 국가의 국민은 우즈베키스탄, 카자흐스탄, 키르기스스탄을 무비자 또는 간단한 전자비자로 방문할 수 있습니다. 여권 국적을 알려주시면 최신 규정을 확인해 드립니다."),
        ("언제 가는 것이 가장 좋나요?", "도시 여행은 봄(4–6월)과 가을(9–10월)이 가장 좋습니다. 여름은 키르기스스탄과 타지키스탄의 산과 호수를 즐기기 좋은 계절입니다."),
        ("프라이빗 투어가 가능한가요?", "네. 커플과 가족을 위한 프라이빗 투어는 물론 그룹 투어와 여행사용 프로그램도 운영합니다."),
        ("음식은 할랄인가요?", "이 지역 음식은 대부분 할랄입니다. 기도 시간과 성지 방문에 맞춘 일정도 가능합니다."),
        ("예약과 결제는 어떻게 하나요?", "WhatsApp 또는 Telegram으로 문의하세요. 일정을 확정하시면 예약을 확인하고 결제 정보를 보내드립니다."),
        ("여행사와도 협력하나요?", "네. 여행사와 단체를 위한 현지 지상 수배와 파트너 요금을 제공합니다."),
    ],
    "cta_title": "실크로드 여행을 떠날 준비가 되셨나요?",
    "cta_sub": "편한 방법으로 연락주세요 — 아이디어, 일정, 가격을 보내드립니다.",
    "modal_title": "어떤 방법으로 문의하시겠어요?",
    "opt_wa": ("WhatsApp", "가장 빠른 답변"), "opt_tg": ("Telegram", "담당자에게 문의"), "opt_ig": ("Instagram", "투어와 스토리 보기"),
    "fab": "문의하기",
    "footer_about": '우즈베키스탄 인바운드 여행 — 공인 여행사(DMC).',
    "footer_part": "Moviy Travel의 브랜드",
    "footer_nav": "둘러보기", "footer_contact": "문의",
    "rights": "All rights reserved.",
    "msg_general": "안녕하세요, Moviy Nomad! 중앙아시아 여행을 계획하고 싶습니다.",
    "msg_tour": "안녕하세요, Moviy Nomad! \"{tour}\" 투어에 관심이 있습니다. 일정과 가격을 보내주세요.",
    "msg_country": "안녕하세요, Moviy Nomad! {tour} 여행을 하고 싶습니다.",
}

# --- Tur sahifalari va konstruktor uchun qo'shimcha matnlar
EXTRA = {
    "en": ("View program", "Build your tour", "Build your own tour", "Pick the places, nights, hotels, transport and guide — see the route on the map and an instant price estimate.", "Start building"),
    "ru": ("Смотреть программу", "Собрать тур", "Соберите свой тур", "Выберите места, количество ночей, отели, транспорт и гида — маршрут на карте и примерная цена сразу.", "Собрать тур"),
    "uz": ("Dasturni ko'rish", "Tur yig'ish", "O'z turingizni yig'ing", "Joylar, tunlar soni, mehmonxona, transport va gidni tanlang — xaritada marshrut va taxminiy narxni darhol ko'ring.", "Yig'ishni boshlash"),
    "tr": ("Programı gör", "Turunu oluştur", "Kendi turunuzu oluşturun", "Yerleri, gece sayısını, otelleri, ulaşımı ve rehberi seçin — rotayı haritada ve tahmini fiyatı anında görün.", "Oluşturmaya başla"),
    "ar": ("عرض البرنامج", "صمّم رحلتك", "صمّم رحلتك بنفسك", "اختر الأماكن وعدد الليالي والفنادق والمواصلات والمرشد — وشاهد المسار على الخريطة وسعرًا تقديريًا فورًا.", "ابدأ التصميم"),
    "de": ("Programm ansehen", "Reise zusammenstellen", "Stellen Sie Ihre eigene Reise zusammen", "Wählen Sie Orte, Nächte, Hotels, Transport und Reiseleiter — Route auf der Karte und sofortige Preisschätzung.", "Jetzt zusammenstellen"),
    "sv": ("Se programmet", "Bygg din resa", "Bygg din egen resa", "Välj platser, nätter, hotell, transport och guide — se rutten på kartan och ett direkt prisförslag.", "Börja bygga"),
    "zh": ("查看行程", "定制线路", "定制您的专属线路", "选择目的地、住宿晚数、酒店、交通和导游——即时查看地图路线和预估价格。", "开始定制"),
    "hi": ("प्रोग्राम देखें", "अपना टूर बनाएँ", "अपना टूर ख़ुद बनाएँ", "जगहें, रातें, होटल, ट्रांसपोर्ट और गाइड चुनें — नक़्शे पर रूट और तुरंत अनुमानित कीमत देखें।", "बनाना शुरू करें"),
    "ko": ("일정 보기", "투어 만들기", "나만의 투어 만들기", "여행지, 숙박 일수, 호텔, 교통, 가이드를 선택하고 지도 위 경로와 예상 가격을 바로 확인하세요.", "만들기 시작"),
}
for _l, _v in EXTRA.items():
    T[_l].update(dict(zip(["view", "build_nav", "build_title", "build_sub", "build_btn"], _v)))

AGENT_LOGIN = {"en": "Agent login", "ru": "Вход для агентов", "uz": "Agentlar uchun", "tr": "Acente girişi", "ar": "دخول الوكلاء",
               "de": "Agenten-Login", "sv": "Agentinloggning", "zh": "旅行社登录", "hi": "एजेंट लॉगिन", "ko": "여행사 로그인"}
for _l, _v in AGENT_LOGIN.items():
    T[_l]["agent_login"] = _v

# ---- Uzbekistan-only texts (owner 2026-11-23)
_UZONLY = {'en': {'meta_title': 'Moviy Nomad — Tours to Uzbekistan', 'hero_sub': 'Private and small-group tours across Uzbekistan — turquoise domes of Samarkand, Bukhara and Khiva, desert yurt camps, mountain lakes and the warmest hospitality. We plan everything, you just travel.', 'dest_title': 'Uzbekistan — the heart of the Silk Road', 'dest_sub': 'From Khiva to Samarkand and the Fergana Valley in one trip — we take care of transport, guides and hotels.', 'exp_title': 'Taste Uzbekistan', 'msg_general': "Hello Moviy Nomad! I'd like to plan a trip to Uzbekistan."}, 'uz': {'meta_title': "Moviy Nomad — O'zbekistonga turlar", 'hero_sub': "O'zbekiston bo'ylab shaxsiy va kichik guruh turlari — Samarqand, Buxoro va Xivaning feruza gumbazlari, cho'ldagi o'tovlar, tog' ko'llari va samimiy mehmondo'stlik. Hammasini biz tashkil qilamiz, siz faqat sayohat qilasiz.", 'dest_title': "O'zbekiston — Ipak yo'lining yuragi", 'dest_sub': "Xivadan Samarqandgacha va Farg'ona vodiysi — bitta sayohatda. Transport, gid va mehmonxonalarni biz o'z zimmamizga olamiz.", 'exp_title': "O'zbekiston ta'mi", 'msg_general': "Assalomu alaykum, Moviy Nomad! O'zbekistonga sayohat rejalashtirmoqchiman."}, 'ru': {'meta_title': 'Moviy Nomad — туры в Узбекистан', 'hero_sub': 'Индивидуальные туры и туры в небольших группах по Узбекистану — бирюзовые купола Самарканда, Бухары и Хивы, юрты в пустыне, горные озёра и самое тёплое гостеприимство. Мы всё организуем, вы просто путешествуете.', 'dest_title': 'Узбекистан — сердце Шёлкового пути', 'dest_sub': 'От Хивы до Самарканда и Ферганской долины за одну поездку — транспорт, гиды и отели берём на себя.', 'exp_title': 'Вкус Узбекистана', 'msg_general': 'Здравствуйте, Moviy Nomad! Хочу спланировать поездку в Узбекистан.'}, 'tr': {'meta_title': 'Moviy Nomad — Özbekistan turları', 'hero_sub': "Özbekistan'da özel ve küçük grup turları — Semerkant, Buhara ve Hive'nin turkuaz kubbeleri, çöl yurt kampları, dağ gölleri ve en sıcak misafirperverlik. Her şeyi biz planlıyoruz, siz sadece seyahat edin.", 'dest_title': "Özbekistan — İpek Yolu'nun kalbi", 'dest_sub': "Hive'den Semerkant'a ve Fergana Vadisi'ne tek yolculukta — ulaşım, rehber ve otelleri biz üstleniyoruz.", 'exp_title': "Özbekistan'ın lezzeti", 'msg_general': "Merhaba Moviy Nomad! Özbekistan'a bir seyahat planlamak istiyorum."}, 'ar': {'meta_title': 'Moviy Nomad — رحلات إلى أوزبكستان', 'hero_sub': 'رحلات خاصة وجماعية صغيرة في أوزبكستان — القباب الفيروزية في سمرقند وبخارى وخيوة، مخيمات اليورت في الصحراء، بحيرات جبلية وأدفأ ضيافة. نحن نخطط لكل شيء، وأنت تستمتع بالرحلة فقط.', 'dest_title': 'أوزبكستان — قلب طريق الحرير', 'dest_sub': 'من خيوة إلى سمرقند ووادي فرغانة في رحلة واحدة — نتولى النقل والمرشدين والفنادق.', 'exp_title': 'نكهة أوزبكستان', 'msg_general': 'مرحبًا Moviy Nomad! أود التخطيط لرحلة إلى أوزبكستان.'}, 'de': {'meta_title': 'Moviy Nomad — Reisen nach Usbekistan', 'hero_sub': 'Private Reisen und Kleingruppenreisen durch Usbekistan — türkisfarbene Kuppeln in Samarkand, Buchara und Chiwa, Jurtencamps in der Wüste, Bergseen und herzliche Gastfreundschaft. Wir organisieren alles, Sie genießen die Reise.', 'dest_title': 'Usbekistan — das Herz der Seidenstraße', 'dest_sub': 'Von Chiwa bis Samarkand und ins Ferganatal in einer Reise — Transport, Guides und Hotels übernehmen wir.', 'exp_title': 'Geschmack Usbekistans', 'msg_general': 'Hallo Moviy Nomad! Ich möchte eine Reise nach Usbekistan planen.'}, 'sv': {'meta_title': 'Moviy Nomad — resor till Uzbekistan', 'hero_sub': 'Privata resor och resor i små grupper genom Uzbekistan — turkosa kupoler i Samarkand, Buchara och Chiva, jurtläger i öknen, bergssjöar och varm gästfrihet. Vi ordnar allt, du bara reser.', 'dest_title': 'Uzbekistan — Sidenvägens hjärta', 'dest_sub': 'Från Chiva till Samarkand och Ferganadalen på en resa — vi sköter transport, guider och hotell.', 'exp_title': 'Smaka Uzbekistan', 'msg_general': 'Hej Moviy Nomad! Jag vill planera en resa till Uzbekistan.'}, 'zh': {'meta_title': 'Moviy Nomad — 乌兹别克斯坦旅游', 'hero_sub': '乌兹别克斯坦私人团与精品小团——撒马尔罕、布哈拉和希瓦的蓝色穹顶、沙漠毡房营地、高山湖泊和最热情的待客之道。一切由我们安排，您只需享受旅程。', 'dest_title': '乌兹别克斯坦——丝绸之路的心脏', 'dest_sub': '一次旅行从希瓦到撒马尔罕再到费尔干纳盆地——交通、导游和酒店由我们负责。', 'exp_title': '乌兹别克斯坦的味道', 'msg_general': '您好，Moviy Nomad！我想规划一次乌兹别克斯坦之旅。'}, 'hi': {'meta_title': 'Moviy Nomad — उज़्बेकिस्तान के टूर', 'hero_sub': 'उज़्बेकिस्तान में प्राइवेट और छोटे ग्रुप टूर — समरकंद, बुख़ारा और ख़ीवा के फ़िरोज़ी गुंबद, रेगिस्तान में यर्ट कैंप, पहाड़ी झीलें और सबसे गर्मजोशी भरी मेहमाननवाज़ी। सब कुछ हम योजना बनाते हैं, आप बस यात्रा करें।', 'dest_title': 'उज़्बेकिस्तान — सिल्क रोड का दिल', 'dest_sub': 'एक ही यात्रा में ख़ीवा से समरकंद और फ़रग़ाना घाटी तक — परिवहन, गाइड और होटल हमारी ज़िम्मेदारी।', 'exp_title': 'उज़्बेकिस्तान का स्वाद', 'msg_general': 'नमस्ते Moviy Nomad! मैं उज़्बेकिस्तान की यात्रा की योजना बनाना चाहता/चाहती हूँ।'}, 'ko': {'meta_title': 'Moviy Nomad — 우즈베키스탄 투어', 'hero_sub': '우즈베키스탄 프라이빗 투어와 소규모 그룹 투어 — 사마르칸트·부하라·히바의 푸른 돔, 사막 유르트 캠프, 산속 호수, 그리고 따뜻한 환대. 모든 준비는 저희가, 여러분은 여행만 즐기세요.', 'dest_title': '우즈베키스탄 — 실크로드의 심장', 'dest_sub': '히바에서 사마르칸트, 페르가나 계곡까지 한 번의 여행으로 — 교통, 가이드, 호텔은 저희가 맡습니다.', 'exp_title': '우즈베키스탄의 맛', 'msg_general': '안녕하세요 Moviy Nomad! 우즈베키스탄 여행을 계획하고 싶습니다.'}}
for _l, _v in _UZONLY.items():
    T[_l].update(_v)

# ---- contact by e-mail (2026-11-23)
for _l, _v in {'en': ('E-mail', 'Write to us any time'), 'ru': ('E-mail', 'Напишите нам на почту'), 'uz': ('E-mail', 'Pochta orqali yozing'), 'tr': ('E-posta', 'Bize e-posta ile yazın'), 'ar': ('البريد الإلكتروني', 'راسلنا عبر البريد'), 'de': ('E-Mail', 'Schreiben Sie uns per E-Mail'), 'sv': ('E-post', 'Skriv till oss via e-post'), 'zh': ('电子邮件', '通过邮件联系我们'), 'hi': ('ई-मेल', 'हमें ई-मेल करें'), 'ko': ('이메일', '이메일로 문의하세요')}.items():
    T[_l]['opt_mail'] = _v

# ---- SEO: top-10 search phrases in homepage title/description (2026-11-26)
_SEO = {
 'en': ("Uzbekistan Tours & Tour Packages — Samarkand, Bukhara, Khiva | Moviy Nomad",
        "Uzbekistan tours and tour packages from a licensed local operator: Samarkand, Bukhara and Khiva tours, 7-day itineraries, visa info and the best time to visit. Book on WhatsApp."),
 'ru': ("Туры в Узбекистан — Самарканд, Бухара, Хива | Moviy Nomad",
        "Туры в Узбекистан от лицензированного местного туроператора: экскурсионные туры Ташкент — Самарканд — Бухара — Хива, индивидуальные и групповые. Бронирование в WhatsApp."),
 'uz': ("O'zbekistonga turlar — Samarqand, Buxoro, Xiva | Moviy Nomad",
        "Chet ellik sayyohlar uchun O'zbekiston turlari: Samarqand, Buxoro va Xiva bo'ylab shaxsiy va guruh turlari, 7 kunlik marshrut, viza va eng yaxshi mavsum. WhatsApp orqali bron."),
 'tr': ("Özbekistan Turu — Semerkant, Buhara, Hive Turları | Moviy Nomad",
        "Lisanslı yerel operatörden Özbekistan turları: Semerkant, Buhara ve Hive turu, özel ve grup turları, vize bilgisi ve en iyi seyahat zamanı. WhatsApp'tan rezervasyon."),
 'de': ("Usbekistan Rundreise — Samarkand, Buchara, Chiwa | Moviy Nomad",
        "Usbekistan Rundreisen vom lizenzierten lokalen Veranstalter: Samarkand, Buchara und Chiwa, private Reisen und Kleingruppen, Visum-Infos und beste Reisezeit. Buchung per WhatsApp."),
 'sv': ("Resor till Uzbekistan — Samarkand, Buchara, Chiva | Moviy Nomad",
        "Rundresor i Uzbekistan från en licensierad lokal researrangör: Samarkand, Buchara och Chiva, privata resor och små grupper, visum och bästa restid. Boka via WhatsApp."),
 'ar': ("رحلات وباقات سياحية إلى أوزبكستان — سمرقند وبخارى وخيوة | Moviy Nomad",
        "باقات سياحية إلى أوزبكستان من منظم رحلات محلي مرخّص: سمرقند وبخارى وخيوة، رحلات خاصة وجماعية، معلومات التأشيرة وأفضل وقت للزيارة. احجز عبر واتساب."),
 'zh': ("乌兹别克斯坦旅游 · 撒马尔罕、布哈拉、希瓦 | Moviy Nomad",
        "持牌本地地接社的乌兹别克斯坦旅游线路：撒马尔罕、布哈拉、希瓦私人团与小团，7天行程、签证信息与最佳旅行时间。通过 WhatsApp 或 Telegram 预订。"),
 'hi': ("उज़्बेकिस्तान टूर पैकेज — समरकंद, बुख़ारा, ख़ीवा | Moviy Nomad",
        "भारत से उज़्बेकिस्तान टूर पैकेज, लाइसेंस प्राप्त स्थानीय ऑपरेटर से: समरकंद, बुख़ारा, ख़ीवा, 7 दिन का कार्यक्रम, वीज़ा जानकारी और घूमने का सबसे अच्छा समय। WhatsApp पर बुक करें।"),
 'ko': ("우즈베키스탄 여행·투어 — 사마르칸트, 부하라, 히바 | Moviy Nomad",
        "공인 현지 여행사의 우즈베키스탄 투어: 사마르칸트·부하라·히바 프라이빗 및 소규모 그룹 여행, 7일 일정, 비자 정보와 여행 최적기. WhatsApp으로 예약하세요."),
}
for _l, (_t, _d) in _SEO.items():
    T[_l]['meta_title'] = _t
    T[_l]['meta_desc'] = _d

# ---- 2026-11-26: Uzbekistan only — FAQ answers without Kazakhstan / Kyrgyzstan / Tajikistan
_FAQ_UZ = {
 'en': ("Citizens of many countries can visit Uzbekistan visa-free or with a simple e-visa. Tell us your passport country and we will check the current rules for you.",
        "Spring (April–June) and autumn (September–October) are ideal for Samarkand, Bukhara and Khiva. Summer is good for the mountains, Charvak lake and the Fergana Valley; winter is quiet and inexpensive."),
 'ru': ("Граждане многих стран могут посетить Узбекистан без визы или по простой электронной визе. Напишите страну паспорта — мы проверим актуальные правила.",
        "Весна (апрель–июнь) и осень (сентябрь–октябрь) — лучшее время для Самарканда, Бухары и Хивы. Летом хороши горы, Чарвак и Ферганская долина; зимой спокойно и недорого."),
 'uz': ("Ko'plab davlatlar fuqarolari O'zbekistonga vizasiz yoki oddiy elektron viza bilan kirishi mumkin. Pasportingiz qaysi davlatniki ekanini yozing — amaldagi qoidalarni tekshirib beramiz.",
        "Samarqand, Buxoro va Xiva uchun bahor (aprel–iyun) va kuz (sentabr–oktabr) eng qulay vaqt. Yozda tog'lar, Chorvoq va Farg'ona vodiysi yaxshi; qishda tinch va arzon."),
 'tr': ("Birçok ülkenin vatandaşları Özbekistan'a vizesiz veya basit bir e-vize ile girebilir. Pasaport ülkenizi yazın, güncel kuralları kontrol edelim.",
        "Semerkant, Buhara ve Hive için ilkbahar (Nisan–Haziran) ve sonbahar (Eylül–Ekim) idealdir. Yazın dağlar, Çarvak gölü ve Fergana Vadisi güzeldir; kışın sakin ve uygun fiyatlıdır."),
 'ar': ("يمكن لمواطني كثير من الدول زيارة أوزبكستان دون تأشيرة أو بتأشيرة إلكترونية بسيطة. أخبرنا بجنسية جوازك وسنتحقق من القواعد الحالية.",
        "الربيع (أبريل–يونيو) والخريف (سبتمبر–أكتوبر) هما الأفضل لسمرقند وبخارى وخيوة. الصيف مناسب للجبال وبحيرة تشارفاك ووادي فرغانة، والشتاء هادئ وأقل تكلفة."),
 'de': ("Bürger vieler Länder können Usbekistan visumfrei oder mit einem einfachen E-Visum besuchen. Nennen Sie uns Ihr Passland – wir prüfen die aktuellen Regeln.",
        "Frühling (April–Juni) und Herbst (September–Oktober) sind ideal für Samarkand, Buchara und Chiwa. Im Sommer locken Berge, der Tscharwak-See und das Ferganatal; der Winter ist ruhig und günstig."),
 'sv': ("Medborgare i många länder kan besöka Uzbekistan utan visum eller med ett enkelt e-visum. Berätta vilket land ditt pass är från så kontrollerar vi gällande regler.",
        "Vår (april–juni) och höst (september–oktober) är bäst för Samarkand, Buchara och Chiva. Sommaren passar bergen, Tjarvaksjön och Ferganadalen; vintern är lugn och billig."),
 'zh': ("许多国家的公民可免签或通过简便的电子签证前往乌兹别克斯坦。告诉我们您的护照国籍，我们为您核实最新规定。",
        "春季（4–6月）和秋季（9–10月）最适合游览撒马尔罕、布哈拉和希瓦。夏季适合山区、恰尔瓦克湖和费尔干纳盆地；冬季安静且实惠。"),
 'hi': ("कई देशों के नागरिक बिना वीज़ा या आसान ई-वीज़ा से उज़्बेकिस्तान आ सकते हैं। अपने पासपोर्ट का देश बताइए — हम मौजूदा नियम जाँच देंगे।",
        "समरकंद, बुख़ारा और ख़ीवा के लिए वसंत (अप्रैल–जून) और शरद (सितंबर–अक्टूबर) सबसे अच्छा समय है। गर्मियों में पहाड़, चारवाक झील और फ़रग़ाना घाटी; सर्दियों में शांति और कम ख़र्च।"),
 'ko': ("많은 국가의 국민은 무비자 또는 간단한 전자비자로 우즈베키스탄을 방문할 수 있습니다. 여권 국가를 알려 주시면 최신 규정을 확인해 드립니다.",
        "사마르칸트·부하라·히바는 봄(4–6월)과 가을(9–10월)이 가장 좋습니다. 여름에는 산, 차르바크 호수, 페르가나 계곡이 좋고, 겨울은 한적하고 저렴합니다."),
}
for _l, (_v, _b) in _FAQ_UZ.items():
    _f = list(T[_l]['faq'])
    _f[0] = (_f[0][0], _v); _f[1] = (_f[1][0], _b)
    T[_l]['faq'] = _f

# ---- 2026-11-28: 30 languages. New languages live in build/i18n/<code>.json:
#   {"live": false, "T": {...same keys as T["en"], only the translated ones...}, "<module>": {...}}
# Anything not translated falls back to English. A language appears on the site (switcher, pages, sitemap)
# only when its file says "live": true — so half-translated pages never reach Google.
import copy as _cp, json as _js, os as _os
NEW_LANGS = {  # code: (native name, direction)
    "kk": ("Қазақша", "ltr"), "ky": ("Кыргызча", "ltr"), "tg": ("Тоҷикӣ", "ltr"), "tk": ("Türkmençe", "ltr"), "az": ("Azərbaycanca", "ltr"),
    "hy": ("Հայերեն", "ltr"), "ka": ("ქართული", "ltr"), "be": ("Беларуская", "ltr"), "uk": ("Українська", "ltr"),
    "fr": ("Français", "ltr"), "es": ("Español", "ltr"), "it": ("Italiano", "ltr"), "pt": ("Português", "ltr"), "pl": ("Polski", "ltr"), "nl": ("Nederlands", "ltr"),
    "fa": ("فارسی", "rtl"), "ur": ("اردو", "rtl"), "ja": ("日本語", "ltr"), "id": ("Bahasa Indonesia", "ltr"), "ms": ("Bahasa Melayu", "ltr"),
}
def _deep(base, over):
    if isinstance(base, dict) and isinstance(over, dict):
        out = dict(base)
        for k, v in over.items(): out[k] = _deep(base.get(k), v) if k in base else v
        return out
    if isinstance(base, (list, tuple)) and isinstance(over, (list, tuple)) and len(base) == len(over):
        return type(base)(_deep(b, o) for b, o in zip(base, over))
    return over if over not in (None, "") else base
I18N = {}
_I18N_DIR = _os.path.join(_os.path.dirname(__file__), "i18n")
for _l, (_nm, _dr) in NEW_LANGS.items():
    _p = _os.path.join(_I18N_DIR, _l + ".json")
    I18N[_l] = _js.load(open(_p, encoding="utf-8")) if _os.path.exists(_p) else {}
    T[_l] = _deep(_cp.deepcopy(T["en"]), I18N[_l].get("T", {}))
    T[_l]["name"], T[_l]["dir"] = _nm, _dr
LANGS_ALL = LANGS + list(NEW_LANGS)
LANGS = LANGS + [l for l in NEW_LANGS if I18N[l].get("live") or _os.environ.get("MN_ALL_LANGS")]
def tr_module(lang, module, en_dict):
    """English dict of a module + this language's translations from build/i18n (for the new languages)."""
    return _deep(_cp.deepcopy(en_dict), I18N.get(lang, {}).get(module, {}))
