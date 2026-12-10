# «Qishki O'zbekiston» — 1-variant (owner 08.12.2026) replaces the all-in-Tashkent program of winter_tash_5:
# arrive in Samarkand (1 night) → Afrosiyob to Tashkent (2 nights) → Amirsoy chalet (1 night) → Tashkent airport.
# Texts in the 30 site languages: 0 tour subtitle · 1 note day 1 (arrival in Samarkand) · 2 note day 2 (evening train)
TID = "winter_tash_5"

V = {
 "en": ["5 days — arrive in Samarkand, Tashkent and Magic City, a night in an Amirsoy chalet · 4★ hotels with breakfast",
        "Meeting at Samarkand airport; on the way — the Imam al-Bukhari complex", "In the evening — Afrosiyob fast train to Tashkent"],
 "ru": ["5 дней — прилёт в Самарканд, Ташкент и Magic City, ночь в шале Амирсой · отели 4★ с завтраком",
        "Встреча в аэропорту Самарканда, по пути — комплекс Имама аль-Бухари", "Вечером — скоростной поезд «Афросиаб» в Ташкент"],
 "uz": ["5 kun — Samarqandga kelish, Toshkent va Magic City, Amirsoyda shaleda bir kecha · nonushtali 4★ mehmonxonalar",
        "Samarqand aeroportida kutib olish, yo'lda — Imom Buxoriy majmuasi", "Kechqurun — «Afrosiyob» tezyurar poyezdida Toshkentga"],
 "tr": ["5 gün — Semerkant'a varış, Taşkent ve Magic City, Amirsoy'da dağ evinde bir gece · kahvaltılı 4★ oteller",
        "Semerkant havalimanında karşılama; yolda İmam Buhari külliyesi", "Akşam — Afrosiyob hızlı treniyle Taşkent'e"],
 "ar": ["5 أيام — الوصول إلى سمرقند، طشقند وماجيك سيتي، ليلة في شاليه أميرساي · فنادق 4★ مع الإفطار",
        "الاستقبال في مطار سمرقند، وفي الطريق — مجمع الإمام البخاري", "مساءً — قطار أفراسياب السريع إلى طشقند"],
 "de": ["5 Tage — Ankunft in Samarkand, Taschkent und Magic City, eine Nacht im Chalet in Amirsoy · 4★-Hotels mit Frühstück",
        "Abholung am Flughafen Samarkand, unterwegs — Imam-al-Buchari-Komplex", "Abends — Schnellzug Afrosiyob nach Taschkent"],
 "sv": ["5 dagar — ankomst till Samarkand, Tasjkent och Magic City, en natt i en stuga i Amirsoy · 4★-hotell med frukost",
        "Möte på Samarkands flygplats, på vägen — Imam al-Bukhari-komplexet", "På kvällen — snabbtåget Afrosiyob till Tasjkent"],
 "zh": ["5天 — 抵达撒马尔罕，塔什干与Magic City，在阿米尔赛木屋住一晚 · 含早餐4★酒店",
        "撒马尔罕机场接机，途中参观伊玛目布哈里陵园", "傍晚 — 乘阿夫罗西亚卜高速列车前往塔什干"],
 "hi": ["5 दिन — समरकंद आगमन, ताशकंद और मैजिक सिटी, अमीरसोय शैले में एक रात · नाश्ते सहित 4★ होटल",
        "समरकंद हवाई अड्डे पर स्वागत, रास्ते में इमाम अल-बुख़ारी परिसर", "शाम को — अफ़्रोसियोब तेज़ ट्रेन से ताशकंद"],
 "ko": ["5일 — 사마르칸트 도착, 타슈켄트와 매직 시티, 아미르소이 샬레 1박 · 조식 포함 4★ 호텔",
        "사마르칸트 공항 픽업, 가는 길에 이맘 알부하리 단지", "저녁 — 아프로시욥 고속열차로 타슈켄트"],
 "kk": ["5 күн — Самарқандқа келу, Ташкент және Magic City, Амирсой шалесінде бір түн · таңғы асы бар 4★ қонақүйлер",
        "Самарқанд әуежайында қарсы алу, жолда — Имам әл-Бұхари кешені", "Кешке — «Афросиаб» жүрдек пойызымен Ташкентке"],
 "ky": ["5 күн — Самаркандга келүү, Ташкент жана Magic City, Амирсой шалесинде бир түн · эртең мененки тамактуу 4★ мейманканалар",
        "Самарканд аэропортунда тосуп алуу, жолдо — Имам аль-Бухари комплекси", "Кечинде — «Афросиаб» ылдам поездинде Ташкентке"],
 "tg": ["5 рӯз — омадан ба Самарқанд, Тошкент ва Magic City, як шаб дар шалеи Амирсой · меҳмонхонаҳои 4★ бо наҳорӣ",
        "Пешвоз дар фурудгоҳи Самарқанд, дар роҳ — маҷмааи Имом ал-Бухорӣ", "Бегоҳ — қатори тезрави «Афросиёб» ба Тошкент"],
 "tk": ["5 gün — Samarkanda geliş, Daşkent we Magic City, Amirsoýda dag öýünde bir gije · ertirlik naharly 4★ myhmanhanalar",
        "Samarkant howa menzilinde garşylamak, ýolda — Imam al-Buhary toplumy", "Agşam — «Afrosiýab» çalt otlusy bilen Daşkende"],
 "az": ["5 gün — Səmərqəndə gəliş, Daşkənd və Magic City, Amirsoyda şaledə bir gecə · səhər yeməkli 4★ otellər",
        "Səmərqənd hava limanında qarşılama, yolda — İmam əl-Buxari kompleksi", "Axşam — «Afrosiyab» sürət qatarı ilə Daşkəndə"],
 "hy": ["5 օր — ժամանում Սամարղանդ, Տաշքենդ և Magic City, մեկ գիշեր Ամիրսոյի շալեում · 4★ հյուրանոցներ նախաճաշով",
        "Դիմավորում Սամարղանդի օդանավակայանում, ճանապարհին՝ Իմամ ալ-Բուխարիի համալիր", "Երեկոյան՝ «Աֆրոսիյաբ» արագընթաց գնացքով Տաշքենդ"],
 "ka": ["5 დღე — ჩამოსვლა სამარყანდში, ტაშკენტი და Magic City, ერთი ღამე ამირსოის შალეში · 4★ სასტუმროები საუზმით",
        "შეხვედრა სამარყანდის აეროპორტში, გზაში — იმამ ალ-ბუხარის კომპლექსი", "საღამოს — ჩქაროსნული მატარებელი „აფროსიაბი“ ტაშკენტამდე"],
 "be": ["5 дзён — прылёт у Самарканд, Ташкент і Magic City, ноч у шале Амірсой · гатэлі 4★ са сняданкам",
        "Сустрэча ў аэрапорце Самарканда, па дарозе — комплекс Імама аль-Бухары", "Увечары — хуткасны цягнік «Афрасіяб» у Ташкент"],
 "uk": ["5 днів — приліт до Самарканда, Ташкент і Magic City, ніч у шале Амірсой · готелі 4★ зі сніданком",
        "Зустріч в аеропорту Самарканда, дорогою — комплекс Імама аль-Бухарі", "Увечері — швидкісний потяг «Афросіаб» до Ташкента"],
 "fr": ["5 jours — arrivée à Samarcande, Tachkent et Magic City, une nuit en chalet à Amirsoy · hôtels 4★ avec petit-déjeuner",
        "Accueil à l'aéroport de Samarcande ; en route, le complexe de l'imam al-Boukhari", "Le soir — train rapide Afrosiyob pour Tachkent"],
 "es": ["5 días — llegada a Samarcanda, Taskent y Magic City, una noche en un chalet de Amirsoy · hoteles 4★ con desayuno",
        "Recepción en el aeropuerto de Samarcanda; de camino, el complejo del imán al-Bujari", "Por la tarde — tren rápido Afrosiyob a Taskent"],
 "it": ["5 giorni — arrivo a Samarcanda, Tashkent e Magic City, una notte in chalet ad Amirsoy · hotel 4★ con colazione",
        "Accoglienza all'aeroporto di Samarcanda; lungo la strada, il complesso dell'imam al-Bukhari", "In serata — treno veloce Afrosiyob per Tashkent"],
 "pt": ["5 dias — chegada a Samarcanda, Tashkent e Magic City, uma noite num chalé em Amirsoy · hotéis 4★ com café da manhã",
        "Recepção no aeroporto de Samarcanda; no caminho, o complexo do imã al-Bukhari", "À noite — trem rápido Afrosiyob para Tashkent"],
 "pl": ["5 dni — przylot do Samarkandy, Taszkent i Magic City, noc w domku w Amirsoy · hotele 4★ ze śniadaniem",
        "Powitanie na lotnisku w Samarkandzie, po drodze — kompleks imama al-Buchariego", "Wieczorem — szybki pociąg Afrosiyob do Taszkentu"],
 "nl": ["5 dagen — aankomst in Samarkand, Tasjkent en Magic City, een nacht in een chalet in Amirsoy · 4★-hotels met ontbijt",
        "Ontvangst op de luchthaven van Samarkand; onderweg het Imam al-Bukhari-complex", "'s Avonds — sneltrein Afrosiyob naar Tasjkent"],
 "fa": ["۵ روز — ورود به سمرقند، تاشکند و مجیک سیتی، یک شب در کلبه امیرسای · هتل‌های ۴★ با صبحانه",
        "استقبال در فرودگاه سمرقند، در مسیر — مجموعه امام بخاری", "عصر — قطار سریع‌السیر افراسیاب به تاشکند"],
 "ur": ["5 دن — سمرقند آمد، تاشقند اور میجک سٹی، امیرسائی شیلے میں ایک رات · ناشتے کے ساتھ 4★ ہوٹل",
        "سمرقند ہوائی اڈے پر استقبال، راستے میں امام بخاری کمپلیکس", "شام کو — افراسیاب تیز رفتار ٹرین سے تاشقند"],
 "ja": ["5日間 — サマルカンド到着、タシケントとマジックシティ、アミルソイのシャレーで1泊 · 朝食付き4★ホテル",
        "サマルカンド空港でお出迎え、途中イマーム・ブハーリー廟へ", "夜 — 高速列車アフロシヨブでタシケントへ"],
 "id": ["5 hari — tiba di Samarkand, Tashkent dan Magic City, satu malam di chalet Amirsoy · hotel 4★ dengan sarapan",
        "Penjemputan di bandara Samarkand; dalam perjalanan — kompleks Imam al-Bukhari", "Malam hari — kereta cepat Afrosiyob ke Tashkent"],
 "ms": ["5 hari — tiba di Samarkand, Tashkent dan Magic City, satu malam di chalet Amirsoy · hotel 4★ dengan sarapan",
        "Sambutan di lapangan terbang Samarkand; dalam perjalanan — kompleks Imam al-Bukhari", "Pada waktu petang — kereta laju Afrosiyob ke Tashkent"],
}


def merge_l10n(lang, mod):
    w = V.get(lang) or V["en"]
    if TID in mod["TOURS"]:
        mod["TOURS"][TID] = [mod["TOURS"][TID][0], w[0]]
    mod["UI"].update({"dn_sam_arrival": w[1], "dn_train_sam_tash": w[2]})


def pairs(lang):
    en, w = V["en"], V[lang]
    return {en[i]: w[i] for i in range(len(en)) if en[i] != w[i]}
