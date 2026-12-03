/* Çay Ocağı — sabit veriler */
'use strict';

const VERI = {
  /* Ürünler. tur: cay | oralet | tost */
  urunler: {
    acik:     { ad: 'Açık çay',      tur: 'cay', dem: 1, fiyat: 15, renk: '#d98a3a' },
    demli:    { ad: 'Demli çay',     tur: 'cay', dem: 2, fiyat: 15, renk: '#9c2f14' },
    tavsan:   { ad: 'Tavşan kanı',   tur: 'cay', dem: 3, fiyat: 18, renk: '#6b0f0a' },
    limonlu:  { ad: 'Limonlu çay',   tur: 'cay', dem: 2, limon: 1, fiyat: 22, renk: '#b8551c' },
    kivi:     { ad: 'Kivi oralet',     tur: 'oralet', fiyat: 22, renk: '#9ccc4a', sev: 1 },
    muz:      { ad: 'Muz oralet',      tur: 'oralet', fiyat: 22, renk: '#f0d24a', sev: 1 },
    portakal: { ad: 'Portakal oralet', tur: 'oralet', fiyat: 22, renk: '#f39a2b', sev: 1 },
    limonO:   { ad: 'Limon oralet',    tur: 'oralet', fiyat: 22, renk: '#f4e64e', sev: 2 },
    kusburnu: { ad: 'Kuşburnu',        tur: 'oralet', fiyat: 25, renk: '#d8383d', sev: 3 },
    elma:     { ad: 'Elma çayı',       tur: 'oralet', fiyat: 25, renk: '#c9a44a', sev: 4 },
    kasarli:  { ad: 'Kaşarlı tost',  tur: 'tost', fiyat: 65, renk: '#e8b24c', malz: { ekmek: 1, kasar: 1 }, sev: 1 },
    sucuklu:  { ad: 'Sucuklu tost',  tur: 'tost', fiyat: 85, renk: '#c4582f', malz: { ekmek: 1, sucuk: 1 }, sev: 2 },
    karisik:  { ad: 'Karışık tost',  tur: 'tost', fiyat: 100, renk: '#b9722c', malz: { ekmek: 1, kasar: 1, sucuk: 1 }, sev: 3 },
    simit:    { ad: 'Simit',         tur: 'hazir', fiyat: 20, renk: '#c98a3a', sev: 2 },
    pogaca:   { ad: 'Poğaça',        tur: 'hazir', fiyat: 28, renk: '#e3b866', sev: 4 },
    ayvalik:  { ad: 'Ayvalık tostu', tur: 'tost', fiyat: 135, renk: '#a8562a', malz: { ekmek: 1, kasar: 1, sucuk: 1, salam: 1 }, sev: 5 }
  },

  /* Toptancı kalemleri: paket başına adet ve taban fiyat */
  stoklar: {
    cay:      { ad: 'Çay (demlik)',   paket: 10, fiyat: 180, ikon: '🍃' },
    seker:    { ad: 'Küp şeker',      paket: 100, fiyat: 60, ikon: '🧊' },
    limon:    { ad: 'Limon dilimi',   paket: 20, fiyat: 50, ikon: '🍋' },
    ekmek:    { ad: 'Tost ekmeği',    paket: 20, fiyat: 160, ikon: '🍞' },
    kasar:    { ad: 'Kaşar',          paket: 20, fiyat: 300, ikon: '🧀' },
    sucuk:    { ad: 'Sucuk',          paket: 20, fiyat: 420, ikon: '🌭' },
    salam:    { ad: 'Salam',          paket: 20, fiyat: 260, ikon: '🥓' },
    simit:    { ad: 'Simit (günlük)', paket: 10, fiyat: 90, ikon: '🥯' },
    pogaca:   { ad: 'Poğaça (günlük)', paket: 10, fiyat: 130, ikon: '🥐' },
    kivi:     { ad: 'Kivi oralet',    paket: 30, fiyat: 120, ikon: '🥝' },
    muz:      { ad: 'Muz oralet',     paket: 30, fiyat: 120, ikon: '🍌' },
    portakal: { ad: 'Portakal oralet', paket: 30, fiyat: 120, ikon: '🍊' },
    limonO:   { ad: 'Limon oralet',   paket: 30, fiyat: 120, ikon: '🍋' },
    kusburnu: { ad: 'Kuşburnu',       paket: 30, fiyat: 150, ikon: '🌺' },
    elma:     { ad: 'Elma çayı',      paket: 30, fiyat: 150, ikon: '🍎' }
  },

  /* Çay kalitesi: bahşiş ve memnuniyet çarpanı */
  cayKalite: [
    { ad: 'Ekonomik çay',  carpan: 0.85, fiyat: 0.75 },
    { ad: 'Orta harman',   carpan: 1.0,  fiyat: 1.0 },
    { ad: 'Rize birinci',  carpan: 1.2,  fiyat: 1.45 }
  ],

  /* Ocak kademeleri: kap = dem birimi (açık 1, demli 2, tavşan 3), sure = demleme sn. Sıcak su sınırsızdır. */
  ocaklar: [
    { ad: 'Küçük çaydanlık',  kap: 16,  sure: 24, su: 12, suHiz: 0.45, fiyat: 0,     ikon: '🫖' },
    { ad: 'Büyük çaydanlık',  kap: 30,  sure: 19, su: 20, suHiz: 0.7,  fiyat: 1800,  ikon: '🫖' },
    { ad: 'Çift demlik',      kap: 50,  sure: 15, su: 30, suHiz: 1.0,  fiyat: 5500,  ikon: '🫖' },
    { ad: 'Semaver',          kap: 80,  sure: 12, su: 50, suHiz: 1.5,  fiyat: 14000, ikon: '⚱️' },
    { ad: 'Çay kazanı',       kap: 130, sure: 9,  su: 80, suHiz: 2.2,  fiyat: 36000, ikon: '🛢️' },
    { ad: 'Çift gözlü kazan', kap: 220, sure: 6,  su: 140, suHiz: 3.5, fiyat: 90000, ikon: '🏭' }
  ],

  /* Tost makinesi kademeleri: goz = aynı anda tost, sure = pişme sn, yanma = hazır olduktan sonra yanma sn (0 = yanmaz) */
  tostcular: [
    { ad: 'Tek gözlü tost makinesi', goz: 1, sure: 16, yanma: 14, fiyat: 0 },
    { ad: 'Çift gözlü makine',       goz: 2, sure: 13, yanma: 16, fiyat: 2400 },
    { ad: 'Büfe tipi pres',          goz: 3, sure: 10, yanma: 20, fiyat: 8000 },
    { ad: 'Sanayi tipi ızgara',      goz: 4, sure: 7,  yanma: 26, fiyat: 22000 },
    { ad: 'Termostatlı çift pres',   goz: 6, sure: 5,  yanma: 0,  fiyat: 60000 }
  ],

  /* Diğer yükseltmeler: fiyat(n) = taban * carpan^n */
  yukseltmeler: {
    tabure:  { ad: 'Tabure',            acik: 'Tezgâh önüne oturan müşteri sayısı', bas: 2, ust: 10, taban: 600,  carpan: 1.55, ikon: '🪑' },
    tezgah:  { ad: 'Tezgâh genişliği',  acik: 'Hazır bekleyen ürün sayısı',        bas: 5, ust: 14, taban: 900,  carpan: 1.5,  ikon: '🧱' },
    bardak:  { ad: 'İnce belli bardak', acik: 'Her alımda +6 bardak',              bas: 12, ust: 96, adim: 6, taban: 240, carpan: 1.18, ikon: '🥃' },
    tabela:  { ad: 'Tabela ve tente',   acik: 'Yoldan geçen daha çok kişi uğrar',  bas: 0, ust: 6,  taban: 2500, carpan: 2.0,  ikon: '🪧' },
    tepsi:   { ad: 'Askılı tepsi',      acik: 'Dağıtım daha hızlı',                bas: 0, ust: 5,  taban: 1200, carpan: 1.9,  ikon: '🍽️' },
    musluk:  { ad: 'Lavabo ve batarya', acik: 'Her dokunuşta daha çok bardak yıkanır', bas: 0, ust: 4, taban: 2000, carpan: 2.0, ikon: '🚰' }
  },

  /* Çarşı esnafı. sev = açıldığı seviye, zevk = her zamanki siparişi, odeme = veresiyeyi ödeme güvenilirliği (0-1),
     sabir = bekleme çarpanı, uzak = dağıtım mesafesi (sn), c = cinsiyet (e/k) */
  esnaf: [
    { id: 'berber',    ad: 'Berber',     kisi: 'Berber Cemal',     c: 'e', sev: 1, zevk: ['demli', 'acik'],            odeme: 0.9,  sabir: 1.0, uzak: 5,  renk: '#3b6ea5', ikon: '💈' },
    { id: 'kuyumcu',   ad: 'Kuyumcu',    kisi: 'Kuyumcu Sabri',    c: 'e', sev: 1, zevk: ['tavsan', 'muz'],            odeme: 1.0,  sabir: 1.2, uzak: 6,  renk: '#c9a227', ikon: '💍' },
    { id: 'terzi',     ad: 'Terzi',      kisi: 'Terzi Nuriye',     c: 'k', sev: 1, zevk: ['acik', 'kivi'],             odeme: 0.8,  sabir: 1.3, uzak: 7,  renk: '#b3394a', ikon: '🧵' },
    { id: 'firin',     ad: 'Fırın',      kisi: 'Fırıncı Hasan',    c: 'e', sev: 1, zevk: ['demli', 'demli'],           odeme: 0.85, sabir: 0.9, uzak: 8,  renk: '#a5652a', ikon: '🥖' },
    { id: 'emlakci',   ad: 'Emlakçı',    kisi: 'Emlakçı Şükrü',    c: 'e', sev: 2, zevk: ['acik', 'demli', 'kasarli'], odeme: 0.45, sabir: 0.8, uzak: 9,  renk: '#1f7a4d', ikon: '🏠' },
    { id: 'ayakkabi',  ad: 'Ayakkabıcı', kisi: 'Ayakkabıcı Rıza',  c: 'e', sev: 2, zevk: ['tavsan'],                   odeme: 0.7,  sabir: 1.1, uzak: 9,  renk: '#5a3b22', ikon: '👞' },
    { id: 'kirtasiye', ad: 'Kırtasiye',  kisi: 'Kırtasiyeci Elif', c: 'k', sev: 3, zevk: ['portakal', 'limonlu'],      odeme: 0.95, sabir: 1.0, uzak: 10, renk: '#2a8fb5', ikon: '✏️' },
    { id: 'eczane',    ad: 'Eczane',     kisi: 'Eczacı Sevim',     c: 'k', sev: 4, zevk: ['kusburnu', 'limonlu'],      odeme: 1.0,  sabir: 1.1, uzak: 11, renk: '#c0392b', ikon: '💊' },
    { id: 'manav',     ad: 'Manav',      kisi: 'Manav İsmail',     c: 'e', sev: 5, zevk: ['demli', 'sucuklu'],         odeme: 0.6,  sabir: 0.9, uzak: 12, renk: '#3f9b3a', ikon: '🍉' },
    { id: 'nalbur',    ad: 'Nalbur',     kisi: 'Nalbur Kadir',     c: 'e', sev: 6, zevk: ['tavsan', 'tavsan', 'karisik'], odeme: 0.55, sabir: 0.8, uzak: 13, renk: '#6b6f76', ikon: '🔧' },
    { id: 'tuhafiye',  ad: 'Tuhafiye',   kisi: 'Tuhafiyeci Ayten', c: 'k', sev: 7, zevk: ['elma', 'acik'],             odeme: 0.9,  sabir: 1.3, uzak: 13, renk: '#9b4fb0', ikon: '🧶' },
    { id: 'avukat',    ad: 'Avukat',     kisi: 'Avukat Selim',     c: 'e', sev: 8, zevk: ['limonlu', 'ayvalik'],       odeme: 0.75, sabir: 0.7, uzak: 15, renk: '#2c3e63', ikon: '⚖️' }
  ],

  /* Personel. maas = günlük */
  personel: {
    cirak:     { ad: 'Çırak',      acik: 'Esnafa tepsi götürür, boşları toplar', ust: 2, ise: 800,  maas: 150, ikon: '🏃' },
    bulasikci: { ad: 'Bulaşıkçı',  acik: 'Kirli bardakları kendisi yıkar',       ust: 2, ise: 600,  maas: 120, ikon: '🧽' },
    kalfa:     { ad: 'Kalfa',      acik: 'Bekleyen siparişlerin çayını doldurur', ust: 1, ise: 3500, maas: 380, ikon: '👨‍🍳' }
  },
  cirakAdlari: ['Emre', 'Burak', 'Yusuf', 'Mert', 'Ali'],
  egitim: { ust: 5, taban: 400, carpan: 1.8 },

  /* Şubeler: taban = günlük ciro tabanı, kira = günlük */
  subeler: [
    { id: 'pasaj',   ad: 'Pasaj içi',     sev: 3,  fiyat: 15000,  taban: 2000,  kira: 250,  ikon: '🏬' },
    { id: 'sanayi',  ad: 'Sanayi sitesi', sev: 5,  fiyat: 40000,  taban: 4200,  kira: 450,  ikon: '🏭' },
    { id: 'adliye',  ad: 'Adliye önü',    sev: 7,  fiyat: 90000,  taban: 8000,  kira: 900,  ikon: '⚖️' },
    { id: 'otogar',  ad: 'Otogar',        sev: 9,  fiyat: 180000, taban: 14000, kira: 1500, ikon: '🚌' },
    { id: 'hastane', ad: 'Hastane kantini', sev: 11, fiyat: 350000, taban: 24000, kira: 2600, ikon: '🏥' },
    { id: 'sahil',   ad: 'Sahil çay bahçesi', sev: 13, fiyat: 650000, taban: 40000, kira: 4200, ikon: '🌊' }
  ],
  /* Şube personeli: verim katkısı ve günlük maaş */
  subePersonel: {
    usta:      { ad: 'Usta',      ust: 1, maas: 450, ise: 2000, ikon: '👨‍🍳' },
    cirak:     { ad: 'Çırak',     ust: 2, maas: 180, ise: 800,  ikon: '🏃' },
    bulasikci: { ad: 'Bulaşıkçı', ust: 1, maas: 150, ise: 600,  ikon: '🧽' }
  },
  subeEkipman: { ust: 5, taban: 8000, carpan: 2.1 },

  /* Günün olayı */
  olaylar: [
    { id: 'normal',  ad: 'Sakin bir gün',      acik: 'Çarşı her zamanki gibi.', agir: 5 },
    { id: 'mac',     ad: 'Maç akşamı',         acik: '17:00’den sonra tabureler dolup taşar.', agir: 2 },
    { id: 'cuma',    ad: 'Cuma kalabalığı',    acik: 'Öğle saatinde herkes çay ister.', agir: 2 },
    { id: 'pazar',   ad: 'Pazar kuruldu',      acik: 'Yoldan geçen iki katına çıktı.', agir: 2 },
    { id: 'yagmur',  ad: 'Yağmurlu gün',       acik: 'Sokak boş, esnaf dükkânda: tepsi siparişi artar.', agir: 2 },
    { id: 'zabita',  ad: 'Zabıta denetimi',    acik: 'Öğleden sonra kirli bardak birikmişse ceza yersin.', agir: 1 },
    { id: 'kesinti', ad: 'Elektrik kesintisi', acik: '13:00–15:00 arası tost makinesi çalışmaz.', agir: 1 },
    { id: 'zam',     ad: 'Toptancıda zam',     acik: 'Bugün her şey %25 pahalı.', agir: 1 },
    { id: 'indirim', ad: 'Toptancıda kampanya', acik: 'Bugün her şey %20 ucuz.', agir: 1 }
  ],

  /* Diyaloglar: her cümlenin assets/ses altında kayıtlı ses dosyaları var (arac/ses/uret.py ile üretilir; sırayı değiştirme) */
  laf: {
    musteriE: ['Çaycı, çay ver!', 'Evladım, bir çay ver.', 'Usta, bir demli at.', 'Koçum, çaylar nerede kaldı?', 'Bir tavşan kanı yap bakalım.', 'Çaycı, bize bak!', 'Usta, bizim çayları unutma.', 'Yeğenim, bir çay kap gel.'],
    musteriK: ['Yavrum, bir çay verir misin?', 'Evladım, çay ver.', 'Çaycı, bir açık çay lütfen.', 'Oğlum, bizim çaylar nerede?', 'Kuzum, bir çay getiriver.', 'Çaycı, bakar mısın?'],
    tesekkurE: ['Eline sağlık.', 'Eyvallah usta.', 'Sağ olasın evladım.', 'Oh, mis gibi olmuş.', 'Allah bereket versin.', 'Hah, çay dediğin böyle olur.'],
    tesekkurK: ['Eline sağlık yavrum.', 'Çok teşekkür ederim.', 'Ellerin dert görmesin.', 'Sağ ol evladım.', 'Ay, çok güzel olmuş.'],
    kizgin: ['Bu çay nerede kaldı?', 'Vazgeçtim, istemiyorum!', 'Çaycı, uyuyor musun?', 'Soğudu bu iş, kalsın.'],
    benE: ['Buyur abim.', 'Afiyet olsun abim.', 'Hemen geliyor abim.', 'Buyur ağabey, taze demledim.'],
    benK: ['Buyur ablam.', 'Afiyet olsun ablam.', 'Hemen geliyor ablam.', 'Buyur abla, taze demledim.'],
    cirakGit: ['Hemen götürüyorum usta!', 'Tamam usta, uçtum!', 'Geliyorum usta!', 'Emrin olur usta.'],
    cirakDon: ['Geldim usta!', 'Boşları topladım usta.', 'Verdim usta, selamı var.'],
    yanik: ['Usta, tost yanıyor!']
  },

  /* Günlük görevler: her gün üçü seçilir. hedef(sev) → sayı */
  gorevler: [
    { tip: 'servis', ad: '{n} ürün servis et',        hedef: function (s) { return 30 + s * 6; } },
    { tip: 'cay',    ad: '{n} bardak çay sat',        hedef: function (s) { return 20 + s * 4; } },
    { tip: 'oralet', ad: '{n} oralet sat',            hedef: function (s) { return 5 + s; } },
    { tip: 'tost',   ad: '{n} tost sat',              hedef: function (s) { return 4 + s; } },
    { tip: 'seri',   ad: '{n} siparişlik seri yap',   hedef: function (s) { return 8 + Math.min(12, s * 2); } },
    { tip: 'ciro',   ad: '{n} ₺ ciro yap',            hedef: function (s) { return 800 + s * 250; } },
    { tip: 'kacirma', ad: 'Gün boyu en fazla {n} müşteri kaçır', hedef: function () { return 2; } },
    { tip: 'vip',    ad: '{n} müdavimi memnun et',    hedef: function () { return 3; } }
  ],

  /* Seviye için gereken toplam puan */
  seviyePuan: function (sev) { return Math.round(200 * Math.pow(sev, 2.1)); },

  GUN_BAS: 8 * 60,   /* 08:00 */
  GUN_SON: 20 * 60,  /* 20:00 */
  DK_SN: 0.45        /* bir oyun dakikası kaç gerçek saniye */
};

if (typeof window !== 'undefined') window.VERI = VERI;
