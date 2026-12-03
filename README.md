# Çay Ocağı

Çarşıda çay ocağı işletme oyunu (Android, yatay ekran, çevrimdışı).

## Oyun
- **Dem / su**: DEM'e 1 basış açık, 2 demli, 3 tavşan kanı; SU ile bardak tamamlanır. Limonlu çay, altı çeşit oralet, dört çeşit tost.
- **Ocak**: kalan dem cam demlikten görünür, sıcak su sınırsız; küçük çaydanlıktan çift gözlü kazana altı kademe (kapasite artar, demleme süresi kısalır).
- **Tost makinesi**: beş kademe (göz sayısı, pişme süresi, yanma).
- **Müşteriler**: çarşı esnafı (tepsi siparişi, çoğu veresiye), tabureye oturanlar, yoldan geçenler.
- **Siparişler**: üstte tek sırada, geliş sırasıyla; aynı anda en çok 4–5 sipariş bekler.
- **Sahne**: three.js ile üç boyutlu çarşı (WebGL yoksa iki boyutlu sahneye düşer).
- **Veresiye defteri**: haftalık hesap günü, elden isteme, esnafa veresiyeyi kapatma.
- **Personel**: iki çırak (eğitilebilir), bulaşıkçı, kalfa.
- **Şubeler**: altı şube; her birine usta, çırak, bulaşıkçı ve ekipman.
- **Günlük görevler ve seri**: her gün üç ödüllü görev; vaktinde yetişen siparişler bahşiş çarpanını büyütür. Müdavim (👑) ve aceleci (⚡) müşteriler.
- **Simit ve poğaça**: günlük alınır, satılmayan bayatlar.
- **Günün olayı**: maç akşamı, cuma, pazar, yağmur, zabıta, elektrik kesintisi, toptancı zammı/kampanyası.
- **Ses**: kayıtlı diyalog dosyaları (dokuz ayrı konuşmacı), çarşı uğultusu, efektler.

## Yapı
- `app/src/main/assets/` — oyunun tamamı (HTML + JS, canvas sahne)
  - `js/veri.js` sabitler · `js/durum.js` kayıt · `js/sim.js` motor · `js/sahne3d.js` 3B sahne · `js/sahne.js` 2B yedek · `js/arayuz.js` arayüz · `js/ses.js` ses · `js/guncelle.js` güncelleme
- `app/src/main/java/` — WebView kabuğu, indirme/kurulum, bildirim, konuşma köprüsü
- `test/test.js` — başsız motor testi (bot 21 gün oynar) · `test/ekran.js` — başsız Chrome ekran testi

## Derleme ve güncelleme
`main` dalına her gönderimde GitHub Actions testleri çalıştırır, sürüm numarasını artırır, imzalı APK derler,
Releases'a yükler ve `update.json` dosyasını yazar. Oyun açılışta bu dosyaya bakar; yeni sürüm varsa indirip kurar.

Gerekli tek gizli anahtar: `KEYSTORE_BASE64` (Settings → Secrets and variables → Actions).

## Kaynaklar
- Karakter modelleri ve animasyonlar: Microsoft Rocketbox Avatar Library (MIT) — `app/src/main/assets/models/KAYNAK.txt`
- 3B motor: three.js (MIT)
- Diyalog sesleri: Piper `tr_TR-dfki-medium` sinirsel konuşma modeliyle üretildi, Praat ile farklı konuşmacılara dönüştürüldü (`arac/ses/uret.py`)
