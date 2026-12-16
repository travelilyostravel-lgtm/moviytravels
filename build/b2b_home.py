# -*- coding: utf-8 -*-
"""Moviy Nomad — B2B home first screen (16.12.2026, owner).

The home page opens like the Moviy Travel B2B portal: a banner picture, a row of tabs
(Tour search · Transfer · Guides · Hotels · Other services) and the tour-search window right under it.
Agents pick the start date, nights, travellers, hotel class and guide language and see the price at once
(assets/js/b2b-search.js, same price formulas as the tour pages). The other tabs open their own pages.
"""
import html, json

def e(s): return html.escape(str(s), quote=True)

S = {
 "en": {"eyebrow": "DMC in Uzbekistan & Kyrgyzstan · for travel agents", "title": "Uzbekistan tours for your clients — the price in seconds",
        "chips": ["Instant prices", "12% agent commission", "Licensed tour operator", "Reply within 24 h"],
        "tab_tour": "Tour search", "tab_trf": "Transfer", "tab_guide": "Guides", "tab_hotel": "Hotels", "tab_more": "Other services",
        "f_tour": "Tour", "any": "Any tour", "f_date": "Start date", "f_nights": "Nights", "from": "from", "to": "to",
        "f_adults": "Adults", "f_children": "Children", "f_hotel": "Hotel", "f_lang": "Guide language", "f_single": "Single rooms",
        "btn": "Search", "pp": "per person", "total": "total for {n} travellers", "comm": "Agent commission 12%: {x} per person",
        "prog": "Programme & booking", "ask": "Ask the manager", "req": "Price on request", "none": "No tours match — change the nights or write to us.",
        "nights": "{n} nights", "days": "{n} days", "reg": "Register as an agent", "help": "Need your own programme? Our manager replies in English within 24 hours.",
        "note": "Prices in USD per person, twin share. Children count as travellers. The manager confirms the final price.", "found": "Tours found: {n}"},
 "ru": {"eyebrow": "DMC в Узбекистане и Кыргызстане · для турагентов", "title": "Туры по Узбекистану для ваших клиентов — цена за секунды",
        "chips": ["Мгновенные цены", "Комиссия агента 12%", "Лицензированный туроператор", "Ответ в течение 24 ч"],
        "tab_tour": "Поиск тура", "tab_trf": "Трансфер", "tab_guide": "Гиды", "tab_hotel": "Отели", "tab_more": "Другие услуги",
        "f_tour": "Тур", "any": "Любой тур", "f_date": "Дата начала", "f_nights": "Ночей", "from": "от", "to": "до",
        "f_adults": "Взрослых", "f_children": "Детей", "f_hotel": "Отель", "f_lang": "Язык гида", "f_single": "Одноместные номера",
        "btn": "Искать", "pp": "на человека", "total": "итого за {n} чел.", "comm": "Комиссия агента 12%: {x} на человека",
        "prog": "Программа и бронь", "ask": "Спросить менеджера", "req": "Цена по запросу", "none": "Нет подходящих туров — измените число ночей или напишите нам.",
        "nights": "{n} ноч.", "days": "{n} дн.", "reg": "Регистрация агента", "help": "Нужна своя программа? Менеджер ответит на английском в течение 24 часов.",
        "note": "Цены в USD на человека при двухместном размещении. Дети считаются туристами. Итоговую цену подтверждает менеджер.", "found": "Найдено туров: {n}"},
 "uz": {"eyebrow": "O'zbekiston va Qirg'iziston bo'yicha DMC · turagentlar uchun", "title": "Mijozlaringiz uchun O'zbekiston turlari — narx bir necha soniyada",
        "chips": ["Darhol narx", "Agent komissiyasi 12%", "Litsenziyali turoperator", "24 soat ichida javob"],
        "tab_tour": "Tur qidirish", "tab_trf": "Transfer", "tab_guide": "Gidlar", "tab_hotel": "Mehmonxonalar", "tab_more": "Boshqa xizmatlar",
        "f_tour": "Tur", "any": "Istalgan tur", "f_date": "Boshlanish sanasi", "f_nights": "Tunlar", "from": "dan", "to": "gacha",
        "f_adults": "Kattalar", "f_children": "Bolalar", "f_hotel": "Mehmonxona", "f_lang": "Gid tili", "f_single": "Bir kishilik xonalar",
        "btn": "Qidirish", "pp": "bir kishi uchun", "total": "{n} kishi uchun jami", "comm": "Agent komissiyasi 12%: bir kishiga {x}",
        "prog": "Dastur va bron", "ask": "Menejerdan so'rash", "req": "Narx so'rov bo'yicha", "none": "Mos tur topilmadi — tunlar sonini o'zgartiring yoki bizga yozing.",
        "nights": "{n} tun", "days": "{n} kun", "reg": "Agent bo'lib ro'yxatdan o'tish", "help": "O'z dasturingiz kerakmi? Menejer 24 soat ichida ingliz tilida javob beradi.",
        "note": "Narxlar USD'da, ikki kishilik xonada bir kishi uchun. Bolalar ham sayohatchi hisoblanadi. Yakuniy narxni menejer tasdiqlaydi.", "found": "Topilgan turlar: {n}"},
 "de": {"eyebrow": "DMC für Usbekistan & Kirgisistan · für Reisebüros", "title": "Usbekistan-Reisen für Ihre Kunden — der Preis in Sekunden",
        "chips": ["Sofortpreise", "12 % Agenturprovision", "Lizenzierter Reiseveranstalter", "Antwort in 24 Std."],
        "tab_tour": "Reisesuche", "tab_trf": "Transfer", "tab_guide": "Reiseleiter", "tab_hotel": "Hotels", "tab_more": "Weitere Leistungen",
        "f_tour": "Reise", "any": "Alle Reisen", "f_date": "Reisebeginn", "f_nights": "Nächte", "from": "von", "to": "bis",
        "f_adults": "Erwachsene", "f_children": "Kinder", "f_hotel": "Hotel", "f_lang": "Sprache des Reiseleiters", "f_single": "Einzelzimmer",
        "btn": "Suchen", "pp": "pro Person", "total": "gesamt für {n} Reisende", "comm": "Agenturprovision 12 %: {x} pro Person",
        "prog": "Programm & Buchung", "ask": "Manager fragen", "req": "Preis auf Anfrage", "none": "Keine passende Reise — ändern Sie die Nächte oder schreiben Sie uns.",
        "nights": "{n} Nächte", "days": "{n} Tage", "reg": "Als Agentur registrieren", "help": "Eigenes Programm gewünscht? Unser Manager antwortet auf Englisch innerhalb von 24 Stunden.",
        "note": "Preise in USD pro Person im Doppelzimmer. Kinder zählen als Reisende. Den Endpreis bestätigt der Manager.", "found": "Gefundene Reisen: {n}"},
 "fr": {"eyebrow": "DMC Ouzbékistan & Kirghizistan · pour les agences", "title": "Circuits en Ouzbékistan pour vos clients — le prix en quelques secondes",
        "chips": ["Prix instantanés", "Commission agence 12 %", "Tour-opérateur agréé", "Réponse sous 24 h"],
        "tab_tour": "Recherche de circuit", "tab_trf": "Transfert", "tab_guide": "Guides", "tab_hotel": "Hôtels", "tab_more": "Autres services",
        "f_tour": "Circuit", "any": "Tous les circuits", "f_date": "Date de début", "f_nights": "Nuits", "from": "de", "to": "à",
        "f_adults": "Adultes", "f_children": "Enfants", "f_hotel": "Hôtel", "f_lang": "Langue du guide", "f_single": "Chambres individuelles",
        "btn": "Rechercher", "pp": "par personne", "total": "total pour {n} voyageurs", "comm": "Commission agence 12 % : {x} par personne",
        "prog": "Programme et réservation", "ask": "Demander au manager", "req": "Prix sur demande", "none": "Aucun circuit ne correspond — changez les nuits ou écrivez-nous.",
        "nights": "{n} nuits", "days": "{n} jours", "reg": "S'inscrire comme agent", "help": "Besoin d'un programme sur mesure ? Notre manager répond en anglais sous 24 heures.",
        "note": "Prix en USD par personne en chambre double. Les enfants comptent comme voyageurs. Le manager confirme le prix final.", "found": "Circuits trouvés : {n}"},
 "it": {"eyebrow": "DMC Uzbekistan e Kirghizistan · per agenzie di viaggio", "title": "Tour in Uzbekistan per i vostri clienti — il prezzo in pochi secondi",
        "chips": ["Prezzi immediati", "Commissione agenzia 12%", "Tour operator autorizzato", "Risposta entro 24 h"],
        "tab_tour": "Cerca tour", "tab_trf": "Transfer", "tab_guide": "Guide", "tab_hotel": "Hotel", "tab_more": "Altri servizi",
        "f_tour": "Tour", "any": "Qualsiasi tour", "f_date": "Data di inizio", "f_nights": "Notti", "from": "da", "to": "a",
        "f_adults": "Adulti", "f_children": "Bambini", "f_hotel": "Hotel", "f_lang": "Lingua della guida", "f_single": "Camere singole",
        "btn": "Cerca", "pp": "a persona", "total": "totale per {n} viaggiatori", "comm": "Commissione agenzia 12%: {x} a persona",
        "prog": "Programma e prenotazione", "ask": "Chiedi al manager", "req": "Prezzo su richiesta", "none": "Nessun tour corrisponde — cambia le notti o scrivici.",
        "nights": "{n} notti", "days": "{n} giorni", "reg": "Registrati come agente", "help": "Serve un programma su misura? Il manager risponde in inglese entro 24 ore.",
        "note": "Prezzi in USD a persona in camera doppia. I bambini contano come viaggiatori. Il prezzo finale è confermato dal manager.", "found": "Tour trovati: {n}"},
 "es": {"eyebrow": "DMC Uzbekistán y Kirguistán · para agencias de viajes", "title": "Circuitos por Uzbekistán para sus clientes — el precio en segundos",
        "chips": ["Precios al instante", "Comisión de agencia 12%", "Turoperador con licencia", "Respuesta en 24 h"],
        "tab_tour": "Buscar circuito", "tab_trf": "Traslado", "tab_guide": "Guías", "tab_hotel": "Hoteles", "tab_more": "Otros servicios",
        "f_tour": "Circuito", "any": "Cualquier circuito", "f_date": "Fecha de inicio", "f_nights": "Noches", "from": "de", "to": "a",
        "f_adults": "Adultos", "f_children": "Niños", "f_hotel": "Hotel", "f_lang": "Idioma del guía", "f_single": "Habitaciones individuales",
        "btn": "Buscar", "pp": "por persona", "total": "total para {n} viajeros", "comm": "Comisión de agencia 12%: {x} por persona",
        "prog": "Programa y reserva", "ask": "Preguntar al gestor", "req": "Precio a consultar", "none": "Ningún circuito coincide — cambie las noches o escríbanos.",
        "nights": "{n} noches", "days": "{n} días", "reg": "Registrarse como agente", "help": "¿Necesita un programa a medida? Nuestro gestor responde en inglés en 24 horas.",
        "note": "Precios en USD por persona en habitación doble. Los niños cuentan como viajeros. El gestor confirma el precio final.", "found": "Circuitos encontrados: {n}"},
 "tr": {"eyebrow": "Özbekistan ve Kırgızistan DMC · seyahat acenteleri için", "title": "Müşterileriniz için Özbekistan turları — fiyat saniyeler içinde",
        "chips": ["Anında fiyat", "%12 acente komisyonu", "Lisanslı tur operatörü", "24 saatte yanıt"],
        "tab_tour": "Tur ara", "tab_trf": "Transfer", "tab_guide": "Rehberler", "tab_hotel": "Oteller", "tab_more": "Diğer hizmetler",
        "f_tour": "Tur", "any": "Tüm turlar", "f_date": "Başlangıç tarihi", "f_nights": "Gece", "from": "en az", "to": "en çok",
        "f_adults": "Yetişkin", "f_children": "Çocuk", "f_hotel": "Otel", "f_lang": "Rehber dili", "f_single": "Tek kişilik oda",
        "btn": "Ara", "pp": "kişi başı", "total": "{n} kişi için toplam", "comm": "%12 acente komisyonu: kişi başı {x}",
        "prog": "Program ve rezervasyon", "ask": "Yöneticiye sor", "req": "Fiyat talep üzerine", "none": "Uygun tur yok — gece sayısını değiştirin veya bize yazın.",
        "nights": "{n} gece", "days": "{n} gün", "reg": "Acente olarak kaydolun", "help": "Size özel program mı? Yöneticimiz 24 saat içinde İngilizce yanıt verir.",
        "note": "Fiyatlar USD, çift kişilik odada kişi başı. Çocuklar yolcu sayılır. Nihai fiyatı yönetici onaylar.", "found": "Bulunan tur: {n}"},
 "ar": {"eyebrow": "شركة إدارة وجهات في أوزبكستان وقيرغيزستان · لوكالات السفر", "title": "رحلات أوزبكستان لعملائكم — السعر خلال ثوانٍ",
        "chips": ["أسعار فورية", "عمولة الوكيل 12%", "منظم رحلات مرخّص", "رد خلال 24 ساعة"],
        "tab_tour": "البحث عن رحلة", "tab_trf": "النقل", "tab_guide": "المرشدون", "tab_hotel": "الفنادق", "tab_more": "خدمات أخرى",
        "f_tour": "الرحلة", "any": "أي رحلة", "f_date": "تاريخ البدء", "f_nights": "الليالي", "from": "من", "to": "إلى",
        "f_adults": "البالغون", "f_children": "الأطفال", "f_hotel": "الفندق", "f_lang": "لغة المرشد", "f_single": "غرف فردية",
        "btn": "بحث", "pp": "للشخص", "total": "الإجمالي لـ {n} مسافرين", "comm": "عمولة الوكيل 12%: {x} للشخص",
        "prog": "البرنامج والحجز", "ask": "اسأل المدير", "req": "السعر عند الطلب", "none": "لا توجد رحلات مطابقة — غيّر عدد الليالي أو راسلنا.",
        "nights": "{n} ليالٍ", "days": "{n} أيام", "reg": "التسجيل كوكيل", "help": "تحتاج برنامجاً خاصاً؟ يرد مديرنا بالإنجليزية خلال 24 ساعة.",
        "note": "الأسعار بالدولار للشخص في غرفة مزدوجة. يُحتسب الأطفال كمسافرين. يؤكد المدير السعر النهائي.", "found": "رحلات موجودة: {n}"},
 "zh": {"eyebrow": "乌兹别克斯坦和吉尔吉斯斯坦地接社 · 面向旅行社", "title": "为您的客户提供乌兹别克斯坦线路 — 几秒得到报价",
        "chips": ["即时报价", "代理佣金 12%", "持证旅游运营商", "24 小时内回复"],
        "tab_tour": "线路搜索", "tab_trf": "接送", "tab_guide": "导游", "tab_hotel": "酒店", "tab_more": "其他服务",
        "f_tour": "线路", "any": "全部线路", "f_date": "出发日期", "f_nights": "晚数", "from": "从", "to": "到",
        "f_adults": "成人", "f_children": "儿童", "f_hotel": "酒店", "f_lang": "导游语言", "f_single": "单人间",
        "btn": "搜索", "pp": "每人", "total": "{n} 人合计", "comm": "代理佣金 12%：每人 {x}",
        "prog": "行程与预订", "ask": "咨询经理", "req": "价格面议", "none": "没有符合条件的线路 — 请修改晚数或联系我们。",
        "nights": "{n} 晚", "days": "{n} 天", "reg": "注册成为代理商", "help": "需要定制行程？经理将在 24 小时内用英语回复。",
        "note": "价格为美元，双人间每人价格。儿童按游客计算。最终价格由经理确认。", "found": "找到线路：{n}"},
 "ko": {"eyebrow": "우즈베키스탄·키르기스스탄 DMC · 여행사 전용", "title": "고객을 위한 우즈베키스탄 투어 — 몇 초 만에 가격 확인",
        "chips": ["즉시 가격", "에이전트 수수료 12%", "면허 투어 운영사", "24시간 내 답변"],
        "tab_tour": "투어 검색", "tab_trf": "트랜스퍼", "tab_guide": "가이드", "tab_hotel": "호텔", "tab_more": "기타 서비스",
        "f_tour": "투어", "any": "모든 투어", "f_date": "시작일", "f_nights": "박", "from": "최소", "to": "최대",
        "f_adults": "성인", "f_children": "어린이", "f_hotel": "호텔", "f_lang": "가이드 언어", "f_single": "싱글룸",
        "btn": "검색", "pp": "1인당", "total": "{n}명 합계", "comm": "에이전트 수수료 12%: 1인당 {x}",
        "prog": "일정 및 예약", "ask": "매니저에게 문의", "req": "가격 문의", "none": "조건에 맞는 투어가 없습니다 — 숙박 일수를 바꾸거나 문의하세요.",
        "nights": "{n}박", "days": "{n}일", "reg": "에이전트 등록", "help": "맞춤 일정이 필요하세요? 매니저가 24시간 내 영어로 답변합니다.",
        "note": "가격은 USD, 2인실 1인 기준입니다. 어린이도 여행자로 계산됩니다. 최종 가격은 매니저가 확정합니다.", "found": "찾은 투어: {n}"},
 "hi": {"eyebrow": "उज़्बेकिस्तान और किर्गिज़स्तान DMC · ट्रैवल एजेंटों के लिए", "title": "आपके ग्राहकों के लिए उज़्बेकिस्तान टूर — कीमत कुछ सेकंड में",
        "chips": ["तुरंत कीमत", "एजेंट कमीशन 12%", "लाइसेंस प्राप्त टूर ऑपरेटर", "24 घंटे में जवाब"],
        "tab_tour": "टूर खोजें", "tab_trf": "ट्रांसफर", "tab_guide": "गाइड", "tab_hotel": "होटल", "tab_more": "अन्य सेवाएँ",
        "f_tour": "टूर", "any": "कोई भी टूर", "f_date": "शुरुआत की तारीख", "f_nights": "रातें", "from": "से", "to": "तक",
        "f_adults": "वयस्क", "f_children": "बच्चे", "f_hotel": "होटल", "f_lang": "गाइड की भाषा", "f_single": "सिंगल कमरे",
        "btn": "खोजें", "pp": "प्रति व्यक्ति", "total": "{n} यात्रियों के लिए कुल", "comm": "एजेंट कमीशन 12%: प्रति व्यक्ति {x}",
        "prog": "कार्यक्रम और बुकिंग", "ask": "मैनेजर से पूछें", "req": "कीमत अनुरोध पर", "none": "कोई टूर मेल नहीं खाता — रातें बदलें या हमें लिखें।",
        "nights": "{n} रातें", "days": "{n} दिन", "reg": "एजेंट के रूप में पंजीकरण करें", "help": "अपना कार्यक्रम चाहिए? मैनेजर 24 घंटे में अंग्रेज़ी में जवाब देगा।",
        "note": "कीमतें USD में, डबल कमरे में प्रति व्यक्ति। बच्चे यात्री गिने जाते हैं। अंतिम कीमत मैनेजर पुष्टि करता है।", "found": "मिले टूर: {n}"},
 "sv": {"eyebrow": "DMC för Uzbekistan & Kirgizistan · för resebyråer", "title": "Uzbekistanresor för dina kunder — priset på sekunder",
        "chips": ["Direkta priser", "12 % agentprovision", "Licensierad researrangör", "Svar inom 24 h"],
        "tab_tour": "Sök resa", "tab_trf": "Transfer", "tab_guide": "Guider", "tab_hotel": "Hotell", "tab_more": "Andra tjänster",
        "f_tour": "Resa", "any": "Alla resor", "f_date": "Startdatum", "f_nights": "Nätter", "from": "från", "to": "till",
        "f_adults": "Vuxna", "f_children": "Barn", "f_hotel": "Hotell", "f_lang": "Guidens språk", "f_single": "Enkelrum",
        "btn": "Sök", "pp": "per person", "total": "totalt för {n} resenärer", "comm": "Agentprovision 12 %: {x} per person",
        "prog": "Program och bokning", "ask": "Fråga chefen", "req": "Pris på förfrågan", "none": "Inga resor matchar — ändra nätterna eller skriv till oss.",
        "nights": "{n} nätter", "days": "{n} dagar", "reg": "Registrera dig som agent", "help": "Behöver du ett eget program? Vår chef svarar på engelska inom 24 timmar.",
        "note": "Priser i USD per person i dubbelrum. Barn räknas som resenärer. Slutpriset bekräftas av chefen.", "found": "Hittade resor: {n}"},
}

# 16.12.2026 (2): the search window is laid out like the Moviy Travel B2B portal — tour chosen on top
S2 = {
 "en": {"age": "child's age", "city0": "Starting city", "country": "Country", "uzb": "Uzbekistan", "tash": "Tashkent", "d1": "start from", "d2": "to", "n1": "nights from", "n2": "to",
        "price": "price, USD", "anyf": "any", "cities": "city", "cat": "hotel category", "glang": "guide language", "extra": "options", "tour_col": "Tour", "dn": "Days / nights"},
 "ru": {"age": 'возраст ребёнка', "city0": "Город начала", "country": "Страна", "uzb": "Узбекистан", "tash": "Ташкент", "d1": "начало от", "d2": "до", "n1": "ночей от", "n2": "до",
        "price": "цена, USD", "anyf": "любой", "cities": "город", "cat": "категория отеля", "glang": "язык гида", "extra": "опции", "tour_col": "Тур", "dn": "Дней / ночей"},
 "uz": {"age": 'bola yoshi', "city0": "Boshlanish shahri", "country": "Davlat", "uzb": "O'zbekiston", "tash": "Toshkent", "d1": "boshlanish", "d2": "gacha", "n1": "tunlar", "n2": "gacha",
        "price": "narx, USD", "anyf": "istalgan", "cities": "shahar", "cat": "mehmonxona toifasi", "glang": "gid tili", "extra": "qo'shimcha", "tour_col": "Tur", "dn": "Kun / tun"},
 "de": {"age": 'Alter des Kindes', "city0": "Startort", "country": "Land", "uzb": "Usbekistan", "tash": "Taschkent", "d1": "Beginn ab", "d2": "bis", "n1": "Nächte von", "n2": "bis",
        "price": "Preis, USD", "anyf": "alle", "cities": "Stadt", "cat": "Hotelkategorie", "glang": "Sprache des Reiseleiters", "extra": "Optionen", "tour_col": "Reise", "dn": "Tage / Nächte"},
 "fr": {"age": "âge de l'enfant", "city0": "Ville de départ", "country": "Pays", "uzb": "Ouzbékistan", "tash": "Tachkent", "d1": "début du", "d2": "au", "n1": "nuits de", "n2": "à",
        "price": "prix, USD", "anyf": "tous", "cities": "ville", "cat": "catégorie d'hôtel", "glang": "langue du guide", "extra": "options", "tour_col": "Circuit", "dn": "Jours / nuits"},
 "it": {"age": 'età del bambino', "city0": "Città di partenza", "country": "Paese", "uzb": "Uzbekistan", "tash": "Tashkent", "d1": "inizio dal", "d2": "al", "n1": "notti da", "n2": "a",
        "price": "prezzo, USD", "anyf": "qualsiasi", "cities": "città", "cat": "categoria hotel", "glang": "lingua della guida", "extra": "opzioni", "tour_col": "Tour", "dn": "Giorni / notti"},
 "es": {"age": 'edad del niño', "city0": "Ciudad de inicio", "country": "País", "uzb": "Uzbekistán", "tash": "Taskent", "d1": "inicio desde", "d2": "hasta", "n1": "noches de", "n2": "a",
        "price": "precio, USD", "anyf": "cualquiera", "cities": "ciudad", "cat": "categoría de hotel", "glang": "idioma del guía", "extra": "opciones", "tour_col": "Circuito", "dn": "Días / noches"},
 "tr": {"age": 'çocuk yaşı', "city0": "Başlangıç şehri", "country": "Ülke", "uzb": "Özbekistan", "tash": "Taşkent", "d1": "başlangıç", "d2": "bitiş", "n1": "gece en az", "n2": "en çok",
        "price": "fiyat, USD", "anyf": "tümü", "cities": "şehir", "cat": "otel kategorisi", "glang": "rehber dili", "extra": "seçenekler", "tour_col": "Tur", "dn": "Gün / gece"},
 "ar": {"age": 'عمر الطفل', "city0": "مدينة البداية", "country": "الدولة", "uzb": "أوزبكستان", "tash": "طشقند", "d1": "البدء من", "d2": "إلى", "n1": "الليالي من", "n2": "إلى",
        "price": "السعر، دولار", "anyf": "الكل", "cities": "المدينة", "cat": "فئة الفندق", "glang": "لغة المرشد", "extra": "خيارات", "tour_col": "الرحلة", "dn": "أيام / ليالٍ"},
 "zh": {"age": '儿童年龄', "city0": "出发城市", "country": "国家", "uzb": "乌兹别克斯坦", "tash": "塔什干", "d1": "出发从", "d2": "到", "n1": "晚数从", "n2": "到",
        "price": "价格（美元）", "anyf": "任意", "cities": "城市", "cat": "酒店等级", "glang": "导游语言", "extra": "选项", "tour_col": "线路", "dn": "天 / 晚"},
 "ko": {"age": '아동 나이', "city0": "출발 도시", "country": "국가", "uzb": "우즈베키스탄", "tash": "타슈켄트", "d1": "시작일", "d2": "까지", "n1": "박 최소", "n2": "최대",
        "price": "가격, USD", "anyf": "전체", "cities": "도시", "cat": "호텔 등급", "glang": "가이드 언어", "extra": "옵션", "tour_col": "투어", "dn": "일 / 박"},
 "hi": {"age": 'बच्चे की उम्र', "city0": "शुरुआती शहर", "country": "देश", "uzb": "उज़्बेकिस्तान", "tash": "ताशकंद", "d1": "शुरुआत से", "d2": "तक", "n1": "रातें से", "n2": "तक",
        "price": "कीमत, USD", "anyf": "कोई भी", "cities": "शहर", "cat": "होटल श्रेणी", "glang": "गाइड की भाषा", "extra": "विकल्प", "tour_col": "टूर", "dn": "दिन / रातें"},
 "sv": {"age": 'barnets ålder', "city0": "Startstad", "country": "Land", "uzb": "Uzbekistan", "tash": "Tasjkent", "d1": "start från", "d2": "till", "n1": "nätter från", "n2": "till",
        "price": "pris, USD", "anyf": "alla", "cities": "stad", "cat": "hotellkategori", "glang": "guidens språk", "extra": "tillval", "tour_col": "Resa", "dn": "Dagar / nätter"},
}

LANG_NAMES = {"en": "English", "ru": "Русский", "de": "Deutsch", "fr": "Français", "it": "Italiano", "es": "Español", "tr": "Türkçe",
              "ar": "العربية", "zh": "中文", "ko": "한국어", "hi": "हिन्दी", "sv": "Svenska", "ja": "日本語", "pl": "Polski", "nl": "Nederlands", "pt": "Português"}


def tx(lang):
    d = dict(S["en"]); d.update(S.get(lang, {})); d.update(S2["en"]); d.update(S2.get(lang, {})); return d


def section(lang, pre, A, tours, main_img, wa):
    """tours: [{id, cover}] — the published tours, in catalogue order."""
    t = tx(lang)
    def img(k): return f'{A}img/{"" if k in main_img else "p/"}{k}.webp'
    opts = "".join(f'<option value="{x["id"]}"></option>' for x in tours)   # names filled in by JS (localized tour titles)
    nights = "".join(f'<option value="{n}">{n}</option>' for n in range(0, 15))
    adults = "".join(f'<option value="{n}"{" selected" if n == 2 else ""}>{n}</option>' for n in range(1, 51))
    kids = "".join(f'<option value="{n}">{n}</option>' for n in range(0, 11))
    chips = "".join(f'<span class="bsx-chip">{e(c)}</span>' for c in t["chips"])
    tabs = (f'<button type="button" class="bsx-tab is-on" aria-current="page">{e(t["tab_tour"])}</button>'
            f'<a class="bsx-tab" href="transport.html">{e(t["tab_trf"])}</a>'
            f'<a class="bsx-tab" href="guides.html">{e(t["tab_guide"])}</a>'
            f'<a class="bsx-tab" href="hotels.html">{e(t["tab_hotel"])}</a>'
            f'<a class="bsx-tab" href="services.html">{e(t["tab_more"])}</a>')
    data = {"lang": lang, "pre": pre, "img": {x["id"]: img(x["cover"]) for x in tours}, "wa": wa, "t": t, "langNames": LANG_NAMES}
    return f'''
  <section class="bsx" id="search">
    <div class="container">
      <div class="bsx-banner">
        <img src="{img("registan")}" alt="" fetchpriority="high">
        <div class="bsx-banner__txt"><span class="bsx-eyebrow">{e(t["eyebrow"])}</span><h1>{e(t["title"])}</h1></div>
        <div class="bsx-chips">{chips}</div>
        <a class="btn btn--gold bsx-reg" href="{pre}agent/{"index.html?lang=en" if lang == "en" else lang + ".html"}#register">{e(t["reg"])} →</a>
      </div>
      <nav class="bsx-tabs" aria-label="{e(t["tab_tour"])}">{tabs}</nav>
      <form class="bsx-form" id="bsx-form" novalidate>
        <div class="bsx-panel bsx-top">
          <label class="bsx-l"><span>{e(t["city0"])}</span><select name="city0"></select></label>
          <label class="bsx-l bsx-l--tour"><span>{e(t["f_tour"])}</span><select name="tour"><option value="">{e(t["any"])}</option>{opts}</select></label>
          <label class="bsx-l"><span>{e(t["country"])}</span><select name="country"><option>{e(t["uzb"])}</option></select></label>
        </div>
        <div class="bsx-two">
          <div class="bsx-panel bsx-grid4">
            <span class="bsx-k">{e(t["d1"])}</span><input type="date" name="date">
            <span class="bsx-k">{e(t["n1"])}</span><select name="nmin">{nights}</select>
            <span class="bsx-k">{e(t["d2"])}</span><input type="date" name="date2">
            <span class="bsx-k">{e(t["n2"])}</span><select name="nmax">{nights.replace('value="14">', 'value="14" selected>')}</select>
          </div>
          <div class="bsx-panel bsx-grid4">
            <span class="bsx-k">{e(t["f_adults"])}</span><select name="adults">{adults}</select>
            <span class="bsx-k">{e(t["price"])} {e(t["from"])}</span><input type="number" name="pmin" min="0" step="50" placeholder="{e(t["from"])}">
            <span class="bsx-k">{e(t["f_children"])}</span><select name="kids">{kids}</select>
            <span class="bsx-k">{e(t["to"])}</span><input type="number" name="pmax" min="0" step="50" placeholder="{e(t["to"])}">
            <div class="bsx-ages" id="bsx-ages" hidden></div>
          </div>
        </div>
        <div class="bsx-panel">
          <div class="bsx-lists">
            <div class="bsx-list"><div class="bsx-lh"><span>{e(t["cities"])}</span><label><input type="checkbox" data-any="city" checked> {e(t["anyf"])}</label></div><div class="bsx-box" id="bsx-cities"></div></div>
            <div class="bsx-list"><div class="bsx-lh"><span>{e(t["cat"])}</span><label><input type="checkbox" data-any="tier" checked> {e(t["anyf"])}</label></div><div class="bsx-box" id="bsx-tiers">
              <label><input type="checkbox" name="tier" value="5"> <i class="bsx-st">★★★★★</i></label><label><input type="checkbox" name="tier" value="4"> <i class="bsx-st">★★★★</i></label><label><input type="checkbox" name="tier" value="3"> <i class="bsx-st">★★★</i></label></div></div>
            <div class="bsx-list"><div class="bsx-lh"><span>{e(t["glang"])}</span></div><div class="bsx-box" id="bsx-langs"></div></div>
            <div class="bsx-list"><div class="bsx-lh"><span>{e(t["extra"])}</span></div><div class="bsx-box"><label><input type="checkbox" name="single"> {e(t["f_single"])}</label></div></div>
          </div>
          <div class="bsx-foot"><button class="btn btn--gold bsx-go" type="submit">{e(t["btn"])}</button></div>
        </div>
      </form>
      <div class="bsx-res" id="bsx-res" aria-live="polite"></div>
      <div class="bsx-help"><span>{e(t["help"])}</span><button type="button" class="btn btn--outline btn--sm" data-contact>{e(t["ask"])}</button></div>
      <p class="bsx-note">{e(t["note"])}</p>
    </div>
  </section>
<script>window.MNBS={json.dumps(data, ensure_ascii=False)};</script>'''
