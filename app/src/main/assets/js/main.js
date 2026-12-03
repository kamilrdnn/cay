/* Çay Ocağı — başlatma ve oyun döngüsü */
'use strict';

const OYUN = {
  son: 0, kayitSayac: 0, tazeSayac: 0, calisiyor: false, arkada: false,

  /* Sürüm notları: güncellemeden sonra bir kez gösterilir */
  NOTLAR: [
    'İlk sürüm: çarşıda çay ocağı',
    'Dem / su ile açık, demli, tavşan kanı, limonlu çay; oralet ve tost çeşitleri',
    'Veresiye defteri ve haftalık hesap günü',
    'İki çırak, bulaşıkçı, kalfa; şubeler ve şube personeli',
    'Çaydanlıktan çay kazanına ocak yükseltmeleri, tost makinesi, tabure',
    'Günlük görevler, 🔥 seri bonusu, 👑 müdavim ve ⚡ aceleci müşteriler',
    'Simit ve poğaça; sokakta süsler, akşam yanan lambalar ve bir çarşı kedisi',
    'Gerçek ses dosyaları: dokuz ayrı konuşmacı, sağdan-soldan gelen sesler, çarşı uğultusu, yeni efektler',
    'Gölgeler, daha net karakter dokuları, daha yakın kamera',
    'Yeni animasyonlar: demlikten bardağa çay doldurma, çırakta tepsi taşıma, ayaküstü ve esnafta çay içme',
    'Gerçekçi 3B insanlar: yürüme, koşma, oturma, çay içme, el sallama, telefona bakma, esneme',
    'Üç boyutlu çarşı: yürüyen, bekleyen, el sallayan karakterler',
    'Siparişler üstte tek sırada, geliş sırasıyla (en çok 5)',
    'Sıcak su sınırsız; kalan dem cam demlikten görünür',
    'Türkçe sesli diyaloglar (yazı balonu yok)'
  ],

  ac: function () {
    var var_ = D.yukle();
    var h = '<div class="logo">🍵</div><h1>Çay Ocağı</h1><p>Çarşının çayı senden sorulur.</p>';
    if (var_) h += '<button class="btn genis" onclick="OYUN.basla(false)">Devam et · ' + D.s.gun + '. gün</button><button class="btn genis ikincil" onclick="OYUN.yeniSor()">Yeni oyun</button>';
    else h += '<button class="btn genis" onclick="OYUN.basla(true)">Ocağı yak</button>';
    UI.el('acilis').innerHTML = '<div class="ak">' + h + '</div>';
    UI.el('acilis').style.display = 'flex';
  },
  yeniSor: function () {
    UI.el('acilis').innerHTML = '<div class="ak"><h1>Yeni oyun</h1><p>Mevcut kayıt silinecek.</p><button class="btn genis kirmizi" onclick="OYUN.basla(true)">Sil ve başla</button><button class="btn genis ikincil" onclick="OYUN.ac()">Vazgeç</button></div>';
  },

  basla: function (yeni) {
    if (yeni) { D.sil(); D.yeni(); }
    SES.hazirla();
    UI.el('acilis').style.display = 'none';
    UI.el('oyun').style.display = 'block';
    UI.onbellek = {}; UI.kartEl = {}; UI.el('siparisler').innerHTML = '';
    if (!this.calisiyor) {
      this.calisiyor = true;
      D.dinleyen.push(function (ad, v) { UI.olay(ad, v); });
      this.son = performance.now();
      requestAnimationFrame(this.dongu.bind(this));
    }
    if (!D.s.gorev || !D.s.gorev.length) SIM.gorevUret();
    UI.tazele();
    if (D.s.gunSonu) UI.gunSonuGoster();
    else if (yeni) UI.modal('Hoş geldin usta', '<div class="not">Dedenden kalan ocağı devraldın. Kasada <b>' + UI.para(D.s.para) + '</b>, rafta biraz çay, oralet ve tostluk var.</div>' +
      '<div class="not"><b>Nasıl oynanır?</b><br>• Önce soldaki <b>çaydanlığa dokun</b>: çay demlenir. Cam demlikteki seviye kalan demi gösterir.<br>• <b>DEM</b>: 1 basış açık, 2 demli, 3 tavşan kanı. Sonra <b>SU</b>.<br>• Oralet için kavanoza, ardından SU’ya bas. Tost için tost düğmesine bas, pişince AL.<br>• Kalemleri tamamlanan <b>siparişe dokun</b>: gönder.<br>• Esnaf çoğu zaman <b>veresiye</b> içer; defterden takip et.</div>' +
      '<button class="btn genis" onclick="UI.modalKapat()">Başla</button>');
    this.surumNotu();
    setTimeout(function () { try { GUNCELLE.kontrol(false); } catch (e) {} }, 4000);
  },

  surumNotu: function () {
    var kod = 0;
    try { if (window.AndroidKabuk) kod = parseInt(AndroidKabuk.surumKodu(), 10) || 0; } catch (e) {}
    if (!kod) return;
    var eski = D.s.gorulenSurum;
    D.s.gorulenSurum = kod; D.kaydet();
    if (eski && eski < kod && !UI.modalAcik) {
      UI.modal('Güncellendi · v' + AndroidKabuk.surum(), '<div class="not">' + this.NOTLAR.map(function (n) { return '• ' + n; }).join('<br>') + '</div><button class="btn genis" onclick="UI.modalKapat()">Tamam</button>');
    }
  },

  dongu: function (simdi) {
    var dt = Math.min(0.1, (simdi - this.son) / 1000);
    this.son = simdi;
    if (!this.arkada && D.s) {
      if (!UI.modalAcik) SIM.tik(dt);
      /* çarşı uğultusu yalnızca oyun akarken duyulur */
      var akiyor = !UI.modalAcik && !D.s.durak && !D.s.gunSonu;
      if (akiyor !== this.ortamAcik) { this.ortamAcik = akiyor; SES.ortam(akiyor); }
      SAHNE.ciz(UI.modalAcik ? 0 : dt);
      this.tazeSayac += dt;
      if (this.tazeSayac >= 0.12) { this.tazeSayac = 0; UI.tazele(); }
      this.kayitSayac += dt;
      if (this.kayitSayac >= 12) { this.kayitSayac = 0; D.kaydet(); }
    }
    requestAnimationFrame(this.dongu.bind(this));
  },

  yeniGun: function () {
    SIM.yeniGun();
    UI.modalAcik = false; UI.kilitli = false;
    UI.el('modal').style.display = 'none';
    UI.tazele();
  },

  sifirla: function () { D.sil(); D.yeni(); D.kaydet(); UI.modalAcik = false; UI.el('modal').style.display = 'none'; UI.onbellek = {}; this.basla(true); }
};

/* oyun alanı: parmak değdiği anda tepki (yeniden çizimde dokunuş kaybolmasın) */
document.addEventListener('pointerdown', function (olay) {
  var h = olay.target;
  while (h && h !== document.body) {
    if (h.id === 'modal' || h.id === 'acilis') return;
    if (h.getAttribute && h.getAttribute('data-e')) {
      olay.preventDefault();
      if (h.disabled) return;
      UI.dokun(h.getAttribute('data-e'), h.getAttribute('data-a'));
      return;
    }
    h = h.parentNode;
  }
}, { passive: false });

window.addEventListener('resize', function () { if (window.SAHNE && (SAHNE.r || SAHNE.c)) SAHNE.boyutla(); });
document.addEventListener('visibilitychange', function () { OYUN.arkada = document.hidden; if (document.hidden && D.s) D.kaydet(); else OYUN.son = performance.now(); });

/* Android kabuğunun çağırdıkları */
window.oyunGeriTusu = function () {
  if (UI.modalAcik) { if (!UI.kilitli) UI.modalKapat(); return true; }
  if (D.s) { D.kaydet(); UI.menu('ayar'); return true; }
  return false;
};
window.oyunDurdur = function () { OYUN.arkada = true; OYUN.ortamAcik = false; SES.ortam(false); if (SES.ac) { try { SES.ac.suspend(); } catch (e) {} } if (D.s) D.kaydet(); };
window.oyunDevam = function () { OYUN.arkada = false; OYUN.son = performance.now(); if (SES.ac) { try { SES.ac.resume(); } catch (e) {} } };

window.OYUN = OYUN;
/* modül (üç boyutlu sahne) yüklendikten sonra başla; WebGL yoksa iki boyutlu sahne kalır */
window.addEventListener('load', function () {
  var uc = false;
  if (window.SAHNE3) {
    try { window.SAHNE3.kur(); window.SAHNE = window.SAHNE3; uc = true; } catch (e) { uc = false; }
  }
  if (!uc) { document.getElementById('tuval3').style.display = 'none'; document.getElementById('tuval').style.display = 'block'; SAHNE.kur(document.getElementById('tuval')); }
  D.yeni();
  OYUN.ac();
});
