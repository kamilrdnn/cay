# Çay Ocağı — ilerleme defteri

## Çalışma kuralları
- Her değişiklikten sonra: `node test/test.js` ve `cd test && npm i && node ekran.js` (çıktılar `test/cikti/`)
- `main`'e push → Actions imzalı APK üretir, Release yayınlar, `update.json` yazar.
- Keystore repoda değil; CI `KEYSTORE_BASE64` gizli anahtarıyla imzalar.
- Sürüm notları `js/main.js` içindeki `OYUN.NOTLAR` listesinde; güncellemeden sonra oyunda gösterilir.

## Tamamlananlar (v1.0)
- Dem/su mekaniği, oralet, limon, tost; tezgâh ve bardak döngüsü (temiz → dışarıda → kirli → yıka)
- Esnaf / tabure / ayaküstü siparişleri, sabır süresi, bahşiş, itibar, seviye
- Müdavim ("her zamanki") ve veresiye defteri
- Ocak (6), tost makinesi (5) ve dükkân yükseltmeleri (tabure, tezgâh, bardak, tabela, tepsi, lavabo)
- Çırak ×2, bulaşıkçı, kalfa; şubeler ve şube personeli
- Günün olayları, toptancı fiyat dalgalanması, çay kalitesi
- Canvas çarşı sahnesi, konuşma balonları, Türkçe TTS diyaloglar
- Oyun içi güncelleme ve güncelleme bildirimi

## Denge (bot, 21 gün)
Gün 1 ciro ≈1.500 ₺ · gün 21 ciro ≈2.600 ₺, kasa ≈8.000 ₺, seviye 7.

## Fikirler
- Okey masası, maç yayını için TV; müdavim hikâyeleri
- Şubelere girip oynama; günlük görevler
