/* Çay Ocağı — arayüz */
'use strict';

const UI = {
  onbellek: {}, modalAcik: false, sekme: 'toptanci', sonBildirim: {},

  KISA: { acik: 'Açık', demli: 'Demli', tavsan: 'Tavşan', limonlu: 'Limonlu', kivi: 'Kivi', muz: 'Muz', portakal: 'Portakal', limonO: 'Limon or.', kusburnu: 'Kuşburnu', elma: 'Elma', kasarli: 'Kaşarlı', sucuklu: 'Sucuklu', karisik: 'Karışık', ayvalik: 'Ayvalık', yanik: 'Yanık' },
  IKON: { cay: '🍵', oralet: '🥤', tost: '🥪' },

  el: function (id) { return document.getElementById(id); },
  para: function (n) { return Math.round(n).toLocaleString('tr-TR') + ' ₺'; },
  yaz: function (id, html) { if (this.onbellek[id] === html) return; this.onbellek[id] = html; this.el(id).innerHTML = html; },
  urunIkon: function (k) { return k === 'yanik' ? '⬛' : this.IKON[VERI.urunler[k].tur]; },
  nokta: function (k) { var r = k === 'yanik' ? '#222' : VERI.urunler[k].renk; return '<i class="nk" style="background:' + r + '"></i>'; },

  /* ---------------- oyun ekranı ---------------- */

  tazele: function () {
    var s = D.s;
    if (!s) return;
    this.hud(s); this.kartlar(s); this.musteriler(s); this.ocak(s); this.tezgah(s); this.tost(s); this.alt(s); this.ipucu(s);
    var y = this.el('yolda');
    if (s.benMesgul > 0) { y.style.display = 'flex'; y.textContent = 'Tepsiyi götürüyorsun… ' + Math.ceil(s.benMesgul) + ' sn (çırak alırsan tezgâhtan ayrılmazsın)'; }
    else y.style.display = 'none';
  },

  hud: function (s) {
    var o = SIM.olayBilgi(), sonraki = VERI.seviyePuan(s.sev), onceki = s.sev > 1 ? VERI.seviyePuan(s.sev - 1) : 0;
    var yuzde = Math.round(100 * (s.puan - onceki) / (sonraki - onceki));
    var h = '<div class="hgrup">' +
      '<span>🕐 ' + SIM.saat() + '</span><span>📅 ' + s.gun + '. gün</span>' +
      '<span class="altin">💰 ' + this.para(s.para) + '</span>' +
      '<span data-e="menu" data-a="defter">📒 ' + this.para(SIM.toplamBorc()) + '</span>' +
      '<span class="sev">⭐ ' + s.sev + '<b style="width:' + yuzde + '%"></b></span>' +
      (o.id !== 'normal' ? '<span class="olay" data-e="olay">' + o.ad + '</span>' : '') +
      '</div><div class="hgrup">' +
      '<button data-e="menu" data-a="toptanci" class="hb yesil">🛒 Toptancı</button>' +
      '<button data-e="menu" data-a="dukkan" class="hb">☰ Dükkân</button>' +
      '<button data-e="hiz" class="hb dar">' + s.hiz + '×</button>' +
      '<button data-e="durak" class="hb dar">' + (s.durak ? '▶' : 'II') + '</button></div>';
    this.yaz('hud', h);
  },

  kalemHtml: function (sp, tezgah) {
    var kalan = tezgah.slice(), self = this;
    return sp.kalem.map(function (k) {
      var i = kalan.indexOf(k), var_ = i >= 0;
      if (var_) kalan.splice(i, 1);
      return '<div class="kl' + (var_ ? ' var' : '') + '">' + self.nokta(k) + VERI.urunler[k].ad + '</div>';
    }).join('');
  },

  kartlar: function (s) {
    var self = this, h = '';
    s.siparis.forEach(function (sp) {
      if (sp.tip !== 'esnaf') return;
      var e = SIM.esnafBul(sp.esnaf), hazir = !SIM.eksikler(sp).length, oran = Math.max(0, sp.kalan / sp.sure);
      var gizle = sp.gizli;
      h += '<div class="kart' + (hazir ? ' hazir' : '') + '" data-e="teslim" data-a="' + sp.id + '">' +
        '<div class="cb"><i style="width:' + Math.round(oran * 100) + '%;background:' + (oran > 0.5 ? '#2e9e4f' : oran > 0.25 ? '#e0a020' : '#d23b2f') + '"></i></div>' +
        '<div class="kb"><b>' + e.ikon + ' ' + e.ad + '</b>' + (hazir ? '<em class="gonder">Gönder ▶</em>' : '<em class="' + (sp.veresiye ? 'ver' : 'pes') + '">' + (sp.veresiye ? 'veresiye' : 'peşin') + '</em>') + '</div>' +
        (gizle ? '<div class="kl gz">“Her zamankinden!”</div><div class="kl gz2">' + sp.kalem.length + ' kalem · defterine bak</div>' : self.kalemHtml(sp, s.tezgah)) +
        '</div>';
    });
    this.yaz('siparisler', h);
  },

  /* tabure ve ayaküstü müşterilerin sipariş balonları */
  musteriler: function (s) {
    var self = this, h = '', j = 0;
    s.siparis.forEach(function (sp) {
      if (sp.tip === 'esnaf' || sp.durum !== 'bekle') return;
      var xo = sp.tip === 'tabure' ? SAHNE.tabureX(sp.koltuk) : 0.69 + (j++) * 0.06;
      var hazir = !SIM.eksikler(sp).length, oran = Math.max(0, sp.kalan / sp.sure);
      var yukari = sp.tip === 'tabure' && s.yuk.tabure > 6 && sp.koltuk % 2 ? ';bottom:63vh' : '';
      h += '<div class="mb' + (hazir ? ' hazir' : '') + (sp.tip === 'yolcu' ? ' yolcu' : '') + '" style="left:' + (xo * 100).toFixed(1) + '%' + yukari + '" data-e="teslim" data-a="' + sp.id + '">' +
        sp.kalem.map(function (k) { return '<div>' + self.nokta(k) + self.KISA[k] + '</div>'; }).join('') +
        '<div class="cb"><i style="width:' + Math.round(oran * 100) + '%;background:' + (oran > 0.5 ? '#2e9e4f' : oran > 0.25 ? '#e0a020' : '#d23b2f') + '"></i></div></div>';
    });
    this.yaz('musteri', h);
  },

  ocak: function (s) {
    var o = SIM.ocak(), h;
    if (s.demleniyor > 0) {
      var y = Math.round(100 * (1 - s.demleniyor / o.sure));
      h = '<div class="cubuk dem"><i style="width:' + y + '%;background:#d9a066"></i><b>' + o.ad + ' · demleniyor ' + Math.ceil(s.demleniyor) + ' sn</b></div>';
    } else {
      var bayat = s.dem > 0 && s.demYas > 150;
      h = '<div class="cubuk dem"><i style="width:' + Math.round(100 * s.dem / o.kap) + '%;background:' + (bayat ? '#4a2a1a' : '#8e1f0c') + '"></i><b>' + o.ad + ' · Dem ' + s.dem + '/' + o.kap + (bayat ? ' · bayat' : '') + '</b></div>';
    }
    var acil = s.demleniyor <= 0 && s.dem < 3;
    h += '<div class="oalt"><div class="cubuk"><i style="width:' + Math.round(100 * s.su / o.su) + '%;background:#3d8fd1"></i><b>Su ' + Math.floor(s.su) + '/' + o.su + '</b></div>' +
      '<button data-e="demle" class="demle' + (acil ? ' acil' : '') + '"' + (s.demleniyor > 0 ? ' disabled' : '') + '>' + (s.demleniyor > 0 ? '⏳ bekle' : '🍃 Demle (' + s.stok.cay + ')') + '</button></div>';
    this.yaz('ocakKutu', h);
  },

  tezgah: function (s) {
    var self = this, h = '', a = s.aktif;
    if (a) {
      var renk = a.toz ? VERI.urunler[a.toz].renk : a.dem ? ['#d98a3a', '#9c2f14', '#6b0f0a'][a.dem - 1] : 'transparent';
      var yuk = a.toz ? 30 : a.dem * 22;
      h += '<div class="bardak aktif" data-e="dok"><span style="height:' + yuk + '%;background:' + renk + '"></span>' + (a.limon ? '<u>🍋</u>' : '') + '<small>' + (a.toz ? self.KISA[a.toz] + ' + su' : a.dem ? a.dem + ' dem' : 'boş') + '</small></div>';
    }
    s.tezgah.forEach(function (k, i) {
      if (k === 'yanik' || VERI.urunler[k].tur === 'tost') h += '<div class="tabak" data-e="at" data-a="' + i + '"><span>' + (k === 'yanik' ? '⬛' : '🥪') + '</span><small>' + self.KISA[k] + '</small></div>';
      else h += '<div class="bardak" data-e="at" data-a="' + i + '"><span style="height:82%;background:' + VERI.urunler[k].renk + '"></span>' + (k === 'limonlu' ? '<u>🍋</u>' : '') + '<small>' + self.KISA[k] + '</small></div>';
    });
    if (!h) h = '<div class="bos">Tezgâh boş · ' + s.yuk.tezgah + ' yer</div>';
    this.yaz('tezgah', h);
  },

  tost: function (s) {
    var t = SIM.tostcu(), h = '<div class="ob">🥪 ' + t.goz + ' gözlü</div><div class="gozler">', kesinti = SIM.kesintiVar();
    for (var i = 0; i < t.goz; i++) {
      var g = s.gozler[i];
      if (!g) h += '<div class="goz">' + (kesinti ? '⚡✖' : 'boş') + '</div>';
      else if (g.kalan > 0) h += '<div class="goz pisiyor"><i style="height:' + Math.round(100 * (1 - g.kalan / t.sure)) + '%"></i><b>' + Math.ceil(g.kalan) + '</b></div>';
      else h += '<div class="goz ' + (g.yanik ? 'yanik' : 'hazir') + '" data-e="tostAl" data-a="' + i + '">' + (g.yanik ? 'yandı' : 'AL') + '<small>' + this.KISA[g.tur] + '</small></div>';
    }
    this.yaz('tostKutu', h + '</div>');
  },

  alt: function (s) {
    var self = this, h = '<button class="yuvar dem" data-e="dem">🩸<small>DEM</small></button>';
    h += '<div class="bk" data-e="yika"><div>🥃 Temiz <b>' + s.temiz + '</b></div><div class="' + (s.kirli ? 'kirli' : '') + '">🚰 Kirli <b>' + s.kirli + '</b></div><small>' + (s.kirli ? 'dokun: yıka' : 'lavabo') + '</small></div>';
    h += '<div class="urunler">';
    for (var k in VERI.urunler) {
      var u = VERI.urunler[k];
      if (!SIM.urunAcik(k)) continue;
      if (u.tur === 'oralet') h += '<button class="ub' + (s.stok[k] < 1 ? ' yok' : '') + '" data-e="toz" data-a="' + k + '"><i style="background:' + u.renk + '"></i>' + self.KISA[k] + '<small>' + s.stok[k] + '</small></button>';
    }
    h += '<button class="ub' + (s.stok.limon < 1 ? ' yok' : '') + '" data-e="limon"><i style="background:#f4e64e"></i>Dilim 🍋<small>' + s.stok.limon + '</small></button>';
    for (var t in VERI.urunler) {
      var ut = VERI.urunler[t];
      if (ut.tur !== 'tost' || !SIM.urunAcik(t)) continue;
      var adet = 99;
      for (var m in ut.malz) adet = Math.min(adet, Math.floor((s.stok[m] || 0) / ut.malz[m]));
      h += '<button class="ub tost' + (adet < 1 ? ' yok' : '') + '" data-e="tostKoy" data-a="' + t + '"><i style="background:' + ut.renk + ';border-radius:3px"></i>' + self.KISA[t] + '<small>' + adet + '</small></button>';
    }
    h += '</div><button class="yuvar su" data-e="su">💧<small>SU</small></button>';
    this.yaz('alt', h);
  },

  ipucu: function (s) {
    var m = '';
    if (s.toplam.servis < 8 && !s.gunSonu) {
      if (s.dem < 1 && s.demleniyor <= 0 && !s.aktif) m = '① Soldaki “Çay demle” düğmesine dokun.';
      else if (s.demleniyor > 0 && !s.tezgah.length) m = 'Çay demleniyor… Bu arada oralet seçip SU’ya basabilirsin.';
      else if (!s.tezgah.length && !s.aktif) m = '② DEM’e bas: 1 = açık, 2 = demli, 3 = tavşan kanı. Sonra SU’ya bas.';
      else if (s.aktif) m = '③ SU’ya basınca bardak tezgâha gelir.';
      else if (s.siparis.length) m = '④ Kalemleri tamamlanan sipariş kartına / balonuna dokun: gönder.';
      else m = 'Sipariş bekleniyor… Esnaf kapıdan el sallar, müşteri tabureye oturur.';
    } else if (s.temiz < 1 && s.kirli > 0 && !s.bulasikci) m = 'Temiz bardak kalmadı: alttaki lavaboya dokunup yıka.';
    var e = this.el('ipucu');
    if (e.textContent !== m) { e.textContent = m; e.style.display = m ? 'block' : 'none'; }
  },

  /* ---------------- dokunuşlar ---------------- */

  dokun: function (e, a) {
    var s = D.s, tamam = true;
    SES.hazirla();
    if (e === 'dem') tamam = SIM.demBas();
    else if (e === 'su') tamam = SIM.suBas();
    else if (e === 'toz') tamam = SIM.tozKoy(a);
    else if (e === 'limon') tamam = SIM.limonKoy();
    else if (e === 'demle') tamam = SIM.demle();
    else if (e === 'yika') tamam = SIM.yika();
    else if (e === 'dok') tamam = SIM.bardakDok();
    else if (e === 'at') tamam = SIM.tezgahAt(parseInt(a, 10));
    else if (e === 'tostKoy') tamam = SIM.tostKoy(a);
    else if (e === 'tostAl') tamam = SIM.tostAl(parseInt(a, 10));
    else if (e === 'teslim') tamam = SIM.teslim(parseInt(a, 10));
    else if (e === 'menu') { this.menu(a); return; }
    else if (e === 'hiz') { s.hiz = s.hiz === 1 ? 2 : s.hiz === 2 ? 3 : 1; }
    else if (e === 'durak') { s.durak = !s.durak; }
    else if (e === 'olay') { var o = SIM.olayBilgi(); this.bildir(o.ad, o.acik, 'uyari'); }
    if (tamam === false && (e === 'dem' || e === 'su' || e === 'teslim' || e === 'toz' || e === 'tostKoy')) SES.cal('hata');
    if (tamam && window.AndroidKabuk && (e === 'dem' || e === 'su' || e === 'teslim')) { try { AndroidKabuk.titret(12); } catch (x) {} }
    this.tazele();
  },

  /* ---------------- bildirim ve modal ---------------- */

  bildir: function (baslik, metin, tur) {
    var anahtar = baslik + metin, simdi = Date.now();
    if (this.sonBildirim[anahtar] && simdi - this.sonBildirim[anahtar] < 2500) return;
    this.sonBildirim[anahtar] = simdi;
    var k = this.el('bildirimler');
    if (!k) return;
    var d = document.createElement('div');
    d.className = 'bld ' + (tur || 'uyari');
    d.innerHTML = '<b>' + baslik + '</b> ' + metin;
    k.appendChild(d);
    while (k.children.length > 2) k.removeChild(k.firstChild);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2800);
  },

  modal: function (baslik, html, kilitli) {
    this.modalAcik = true; this.kilitli = !!kilitli;
    this.el('modalIc').innerHTML = '<div class="mbas"><b>' + baslik + '</b>' + (kilitli ? '' : '<button class="kapat" onclick="UI.modalKapat()">✕</button>') + '</div><div class="mgov">' + html + '</div>';
    this.el('modal').style.display = 'flex';
  },
  modalKapat: function () {
    this.modalAcik = false; this.kilitli = false;
    this.el('modal').style.display = 'none';
    D.kaydet();
    if (D.s && D.s.gunSonu) this.gunSonuGoster();
    this.tazele();
  },
  perdeTik: function (e) { if (e.target === this.el('modal') && !this.kilitli) this.modalKapat(); },

  /* ---------------- menü ---------------- */

  SEKMELER: [['toptanci', '🛒 Toptancı'], ['dukkan', '⬆ Yükselt'], ['personel', '👥 Personel'], ['sube', '🏬 Şubeler'], ['defter', '📒 Defter'], ['ayar', '⚙ Ayarlar']],

  menu: function (sekme) {
    if (sekme) this.sekme = sekme;
    var self = this, h = '<div class="sekmeler">';
    this.SEKMELER.forEach(function (x) { h += '<button class="' + (x[0] === self.sekme ? 'sec' : '') + '" onclick="UI.menu(\'' + x[0] + '\')">' + x[1] + '</button>'; });
    h += '</div><div class="kasa">Kasa: <b>' + this.para(D.s.para) + '</b></div>';
    h += this['s_' + this.sekme]();
    this.modal('Çay Ocağı', h);
    var g = document.querySelector('#modalIc .mgov');
    if (g && this._kaydir && this._kaydirSekme === this.sekme) g.scrollTop = this._kaydir;
  },
  /* işlem sonrası aynı sekmeyi, kaydırma yerini koruyarak yeniden çiz */
  yap: function (fn) {
    var g = document.querySelector('#modalIc .mgov');
    this._kaydir = g ? g.scrollTop : 0; this._kaydirSekme = this.sekme;
    var a = Array.prototype.slice.call(arguments, 1);
    if (SIM[fn].apply(SIM, a)) SES.cal('para'); else SES.cal('hata');
    this.menu();
  },
  satir: function (ikon, ad, acik, dugme) {
    return '<div class="satir"><div class="si">' + ikon + '</div><div class="sm"><b>' + ad + '</b><small>' + acik + '</small></div><div class="sd">' + dugme + '</div></div>';
  },
  dugme: function (yazi, cagri, pasif) { return '<button class="btn" ' + (pasif ? 'disabled' : 'onclick="' + cagri + '"') + '>' + yazi + '</button>'; },

  s_toptanci: function () {
    var s = D.s, self = this, h = '';
    var o = SIM.olayBilgi();
    if (o.id === 'zam' || o.id === 'indirim') h += '<div class="not">' + o.ad + ': ' + o.acik + '</div>';
    h += '<div class="bolum">Çay kalitesi (bahşişi etkiler)</div><div class="secim">';
    VERI.cayKalite.forEach(function (k, i) { h += '<button class="' + (i === s.cayKalite ? 'sec' : '') + '" onclick="UI.yap(\'kaliteSec\',' + i + ')">' + k.ad + '</button>'; });
    h += '</div><div class="bolum">Malzeme</div>';
    for (var k in VERI.stoklar) {
      var v = VERI.stoklar[k];
      if (VERI.urunler[k] && !SIM.urunAcik(k)) continue;
      if (k === 'sucuk' && s.sev < 2 || k === 'salam' && s.sev < 5) continue;
      var f = SIM.stokFiyat(k);
      h += self.satir(v.ikon, v.ad, 'Elde: <b>' + (s.stok[k] || 0) + '</b> · paket ' + v.paket + ' adet',
        self.dugme('1 paket<br>' + self.para(f), 'UI.yap(\'stokAl\',\'' + k + '\',1)') + self.dugme('5 paket<br>' + self.para(f * 5), 'UI.yap(\'stokAl\',\'' + k + '\',5)', s.para < f * 5));
    }
    return h;
  },

  s_dukkan: function () {
    var s = D.s, self = this, h = '<div class="bolum">Çay ocağı</div>';
    var o = SIM.ocak(), oy = VERI.ocaklar[s.ocak + 1];
    h += self.satir(o.ikon, o.ad, 'Kapasite <b>' + o.kap + ' dem</b> (≈' + Math.floor(o.kap / 2) + ' demli çay) · demleme <b>' + o.sure + ' sn</b> · su ' + o.su,
      oy ? self.dugme(oy.ad + '<br>' + self.para(oy.fiyat), 'UI.yap(\'ocakAl\')') : '<span class="tam">en üst</span>');
    if (oy) h += '<div class="not kucuk">Sonraki: ' + oy.ad + ' → kapasite ' + oy.kap + ' dem, demleme ' + oy.sure + ' sn, su ' + oy.su + '</div>';
    var t = SIM.tostcu(), ty = VERI.tostcular[s.tost + 1];
    h += '<div class="bolum">Tost makinesi</div>';
    h += self.satir('🥪', t.ad, '<b>' + t.goz + ' göz</b> · pişme <b>' + t.sure + ' sn</b> · ' + (t.yanma ? t.yanma + ' sn sonra yanar' : 'yakmaz'),
      ty ? self.dugme(ty.ad + '<br>' + self.para(ty.fiyat), 'UI.yap(\'tostcuAl\')') : '<span class="tam">en üst</span>');
    if (ty) h += '<div class="not kucuk">Sonraki: ' + ty.ad + ' → ' + ty.goz + ' göz, pişme ' + ty.sure + ' sn' + (ty.yanma ? '' : ', yakmaz') + '</div>';
    h += '<div class="bolum">Dükkân</div>';
    for (var k in VERI.yukseltmeler) {
      var v = VERI.yukseltmeler[k], tam = s.yuk[k] >= v.ust;
      h += self.satir(v.ikon, v.ad + ' <em>' + s.yuk[k] + (k === 'tabela' || k === 'tepsi' || k === 'musluk' ? '. seviye' : ' adet') + '</em>', v.acik + ' · en çok ' + v.ust,
        tam ? '<span class="tam">tamam</span>' : self.dugme('Al<br>' + self.para(SIM.yukFiyat(k)), 'UI.yap(\'yukselt\',\'' + k + '\')'));
    }
    return h;
  },

  s_personel: function () {
    var s = D.s, self = this, p = VERI.personel, h = '<div class="not">Günlük maaş toplamı: <b>' + this.para(SIM.maasToplam()) + '</b> (gün sonunda kasadan çıkar)</div>';
    h += '<div class="bolum">Çıraklar (' + s.cirak.length + '/' + p.cirak.ust + ')</div>';
    s.cirak.forEach(function (c, i) {
      h += self.satir('🏃', c.ad + ' <em>hız ' + (c.hiz + 1) + '/' + (VERI.egitim.ust + 1) + '</em>', 'Tepsi götürür · maaş ' + self.para(p.cirak.maas),
        (c.hiz < VERI.egitim.ust ? self.dugme('Eğit<br>' + self.para(SIM.egitFiyat(c)), 'UI.yap(\'egit\',' + i + ')') : '<span class="tam">usta</span>') + self.dugme('Çıkar', 'UI.yap(\'cikar\',\'cirak\',' + i + ')'));
    });
    if (s.cirak.length < p.cirak.ust) h += self.satir(p.cirak.ikon, 'Çırak al', p.cirak.acik + ' · maaş ' + self.para(p.cirak.maas) + '/gün', self.dugme('İşe al<br>' + self.para(p.cirak.ise), 'UI.yap(\'iseAl\',\'cirak\')'));
    ['bulasikci', 'kalfa'].forEach(function (t) {
      var v = p[t];
      h += '<div class="bolum">' + v.ad + ' (' + s[t] + '/' + v.ust + ')</div>';
      h += self.satir(v.ikon, v.ad, v.acik + ' · maaş ' + self.para(v.maas) + '/gün',
        (s[t] < v.ust ? self.dugme('İşe al<br>' + self.para(v.ise), 'UI.yap(\'iseAl\',\'' + t + '\')') : '') + (s[t] > 0 ? self.dugme('Çıkar', 'UI.yap(\'cikar\',\'' + t + '\')') : ''));
    });
    return h;
  },

  s_sube: function () {
    var s = D.s, self = this, h = '<div class="not">Şubeler sen yokken çalışır. <b>Usta</b> koymadan şube açılmaz; çırak ve bulaşıkçı kazancı artırır.</div>';
    VERI.subeler.forEach(function (v) {
      var b = s.subeler[v.id];
      if (!b) {
        h += self.satir(v.ikon, v.ad, 'Günlük kazanç tabanı ' + self.para(v.taban) + ' · kira ' + self.para(v.kira) + (s.sev < v.sev ? ' · <b>seviye ' + v.sev + ' gerekli</b>' : ''),
          self.dugme('Şube aç<br>' + self.para(v.fiyat), 'UI.yap(\'subeAc\',\'' + v.id + '\')', s.sev < v.sev));
        return;
      }
      var tahmin = SIM.subeTahmin(v.id);
      h += '<div class="sube"><div class="sb"><b>' + v.ikon + ' ' + v.ad + '</b><span class="' + (tahmin >= 0 ? 'arti' : 'eksi') + '">' + (b.usta ? 'günlük ≈ ' + self.para(tahmin) : 'kapalı: usta yok (kira ' + self.para(v.kira) + ' işliyor)') + '</span></div><div class="sp">';
      for (var t in VERI.subePersonel) {
        var pv = VERI.subePersonel[t];
        h += '<div class="pk"><span>' + pv.ikon + ' ' + pv.ad + ' <b>' + b[t] + '/' + pv.ust + '</b></span>' +
          '<button class="btn kucuk" ' + (b[t] < 1 ? 'disabled' : 'onclick="UI.yap(\'subeIse\',\'' + v.id + '\',\'' + t + '\',-1)"') + '>−</button>' +
          '<button class="btn kucuk" ' + (b[t] >= pv.ust ? 'disabled' : 'onclick="UI.yap(\'subeIse\',\'' + v.id + '\',\'' + t + '\',1)"') + '>+ ' + self.para(pv.ise) + '</button></div>';
      }
      h += '<div class="pk"><span>🛠️ Ekipman <b>' + b.ekipman + '/' + VERI.subeEkipman.ust + '</b></span>' +
        (b.ekipman < VERI.subeEkipman.ust ? '<button class="btn kucuk" onclick="UI.yap(\'subeEkipman\',\'' + v.id + '\')">Yükselt ' + self.para(SIM.subeEkipmanFiyat(v.id)) + '</button>' : '<span class="tam">tamam</span>') + '</div>';
      h += '</div></div>';
    });
    return h;
  },

  s_defter: function () {
    var s = D.s, self = this, h = '<div class="not">Toplam alacak: <b>' + this.para(SIM.toplamBorc()) + '</b> · Hesap günü her 7 günde bir (sonraki: ' + (Math.ceil(s.gun / 7) * 7) + '. gün akşamı). “İste” günde bir kez; sağlam ödemeyen esnaf bozulabilir.</div>';
    SIM.acikEsnaf().forEach(function (e) {
      var k = s.esnaf[e.id];
      var zevk = k.tanisma >= 3 ? 'Her zamanki: <b>' + e.zevk.map(function (z) { return VERI.urunler[z].ad; }).join(' + ') + '</b>' : 'Damak zevki: ' + (3 - k.tanisma) + ' teslimat sonra öğrenirsin';
      h += self.satir(e.ikon, e.kisi + ' <em>alacak ' + self.para(k.borc) + '</em>', zevk + ' · sadakat ' + Math.round(k.sadakat) + ' · ' + (k.veresiye ? 'veresiye açık' : 'yalnızca peşin'),
        self.dugme('İste', 'UI.yap(\'iste\',\'' + e.id + '\')', k.borc <= 0 || k.istendi) + self.dugme(k.veresiye ? 'Veresiyeyi kapat' : 'Veresiye aç', 'UI.yap(\'veresiyeDegis\',\'' + e.id + '\')'));
    });
    return h;
  },

  s_ayar: function () {
    var s = D.s, surum = '';
    try { if (window.AndroidKabuk) surum = AndroidKabuk.surum(); } catch (e) {}
    var h = '<div class="bolum">Ses</div>';
    h += this.satir('🔊', 'Ses efektleri', 'Dem, su, para, zil', '<button class="btn" onclick="UI.ayar(\'ses\')">' + (s.ayar.ses ? 'Açık' : 'Kapalı') + '</button>');
    h += this.satir('🗣️', 'Türkçe diyalog sesleri', '“Çaycı çay ver”, “Buyur abim”, “Eline sağlık”… Telefonun Türkçe konuşma motorunu kullanır.',
      '<button class="btn" onclick="UI.ayar(\'konusma\')">' + (s.ayar.konusma ? 'Açık' : 'Kapalı') + '</button><button class="btn" onclick="SES.konus([{m:\'Çaycı, çay ver!\',kim:\'e\'},{m:\'Buyur abim.\',kim:\'ben\'},{m:\'Eline sağlık yavrum.\',kim:\'k\'},{m:\'Hemen götürüyorum usta!\',kim:\'cirak\'}],true)">Dene</button>');
    h += '<div class="bolum">Oyun</div>';
    h += this.satir('📊', 'Genel durum', 'Toplam servis ' + s.toplam.servis + ' · toplam ciro ' + this.para(s.toplam.ciro) + ' · kaçan ' + s.toplam.kacan + ' · itibar ' + Math.round(s.itibar) + '/100', '');
    h += this.satir('⬇️', 'Güncelleme', 'Sürüm ' + (surum || 'tarayıcı'), '<button class="btn" onclick="GUNCELLE.kontrol(true)">Denetle</button>');
    h += this.satir('🗑️', 'Baştan başla', 'Bütün ilerleme silinir', '<button class="btn kirmizi" onclick="UI.sifirSor()">Sıfırla</button>');
    return h;
  },
  ayar: function (k) { D.s.ayar[k] = !D.s.ayar[k]; this.menu(); },
  sifirSor: function () {
    this.modal('Emin misin?', '<div class="not">Bütün ilerleme silinecek.</div><button class="btn genis kirmizi" onclick="OYUN.sifirla()">Evet, baştan başla</button><button class="btn genis ikincil" style="margin-top:8px" onclick="UI.menu(\'ayar\')">Vazgeç</button>');
  },

  /* ---------------- gün sonu ---------------- */

  gunSonuGoster: function () {
    var r = D.s.gunSonu, self = this;
    if (!r) return;
    var kv = function (a, b, sinif) { return '<div class="kv"><span>' + a + '</span><b class="' + (sinif || '') + '">' + b + '</b></div>'; };
    var h = '<div class="iki"><div>';
    h += kv('Ciro', self.para(r.ciro)) + kv('· peşin', self.para(r.nakit)) + kv('· deftere yazılan', self.para(r.veresiye)) + kv('Bahşiş', self.para(r.bahsis), 'arti');
    h += kv('Servis / kaçan', r.servis + ' / ' + r.kacan);
    h += '</div><div>';
    h += kv('Toptancı alımı', '−' + self.para(r.alim), 'eksi') + kv('Maaşlar', '−' + self.para(r.maas), 'eksi') + kv('Kira', '−' + self.para(r.kira), 'eksi');
    r.subeler.forEach(function (b) { h += kv('Şube: ' + b.ad, (b.net >= 0 ? '+' : '−') + self.para(Math.abs(b.net)), b.net >= 0 ? 'arti' : 'eksi'); });
    h += kv('Günün neti', (r.net >= 0 ? '+' : '−') + self.para(Math.abs(r.net)), r.net >= 0 ? 'arti' : 'eksi');
    h += '</div></div>';
    if (r.tahsilat.length) {
      h += '<div class="bolum">Hesap günü</div>';
      r.tahsilat.forEach(function (t) { h += kv(t.ad, t.tutar > 0 ? '+' + self.para(t.tutar) + (t.kalan > 0 ? ' (kalan ' + self.para(t.kalan) + ')' : ' · kapattı') : '“Haftaya” dedi', t.tutar > 0 ? 'arti' : 'eksi'); });
    }
    h += '<div class="kv buyuk"><span>Kasa</span><b>' + self.para(D.s.para) + '</b></div><div class="kv"><span>Defterdeki alacak</span><b>' + self.para(r.borc) + '</b></div>';
    h += '<div class="iki" style="margin-top:10px"><button class="btn genis ikincil" onclick="UI.menu(\'toptanci\')">🛒 Toptancı / Dükkân</button><button class="btn genis" onclick="OYUN.yeniGun()">☀️ ' + (r.gun + 1) + '. güne başla</button></div>';
    this.modal(r.gun + '. gün bitti', h, true);
  },

  /* ---------------- motor olayları ---------------- */

  olay: function (ad, v) {
    var s = D.s, L = VERI.laf, sec = function (d) { return d[Math.floor(Math.random() * d.length)]; };
    var yer = function (sp) {
      if (sp.tip === 'esnaf') return [SAHNE.dukkanX(sp.esnaf), 0.3];
      if (sp.tip === 'tabure') return [SAHNE.tabureX(sp.koltuk), 0.4];
      return [0.75, 0.44];
    };
    if (ad === 'dem' || ad === 'su' || ad === 'toz' || ad === 'yika') SES.cal(ad);
    else if (ad === 'demle') SES.cal('toz');
    else if (ad === 'demHazir') { SES.cal('zil'); UI.bildir('Çay demlendi', 'Demlik doldu, tavşan kanı.', 'iyi'); }
    else if (ad === 'tostHazir') SES.cal('zil');
    else if (ad === 'tostYandi') {
      SES.cal('hata');
      if (s.cirak.length) { SAHNE.balon(0.22, 0.52, L.yanik[0]); SES.konus([{ m: L.yanik[0], kim: 'cirak' }]); }
      else UI.bildir('Tost yandı', 'Makinede fazla kaldı.', 'kotu');
    }
    else if (ad === 'siparis') {
      SES.cal('siparis');
      var m = sec(v.sp.c === 'k' ? L.musteriK : L.musteriE), p = yer(v.sp);
      if (v.sp.gizli) m = 'Çaycı, her zamankinden!';
      if (Math.random() < 0.45) { SAHNE.balon(p[0], p[1], m); SES.konus([{ m: m, kim: v.sp.c }]); }
    }
    else if (ad === 'teslim') {
      SES.cal('para');
      var p2 = yer(v.sp), ben = sec(v.c === 'k' ? L.benK : L.benE), tes = sec(v.c === 'k' ? L.tesekkurK : L.tesekkurE);
      SAHNE.balon(p2[0], p2[1] + 0.07, '+' + (v.tutar + v.bahsis) + ' ₺' + (v.sp.veresiye ? ' (deftere)' : ''), 1.8);
      if (v.sp.tip !== 'esnaf') {
        SAHNE.balon(0.5, 0.66, ben, 1.8);
        SES.konus([{ m: ben, kim: 'ben' }, { m: tes, kim: v.c }]);
        setTimeout(function () { SAHNE.balon(p2[0], p2[1], tes); }, 1300);
      } else if (v.sp.gizli) UI.bildir('Müdavimini bildin', 'Her zamankini götürdün: bahşiş arttı.', 'iyi');
    }
    else if (ad === 'cirakGit') { var g = sec(L.cirakGit); SAHNE.balon(0.22, 0.52, g, 1.8); SES.konus([{ m: g, kim: 'cirak' }]); }
    else if (ad === 'cirakDon') { if (Math.random() < 0.5) { var d = sec(L.cirakDon); SAHNE.balon(0.22, 0.52, d, 1.8); SES.konus([{ m: d, kim: 'cirak' }]); } }
    else if (ad === 'kacti') {
      SES.cal('hata');
      var k = sec(L.kizgin), p3 = yer(v.sp);
      SAHNE.balon(p3[0], p3[1], k); SES.konus([{ m: k, kim: v.sp.c }]);
    }
    else if (ad === 'seviye') {
      SES.cal('seviye');
      UI.bildir('Seviye ' + v.sev, v.yeni.length ? 'Açıldı: ' + v.yeni.join(', ') : 'Çarşıda adın duyuluyor.', 'iyi');
    }
    else if (ad === 'gunSonu') UI.gunSonuGoster();
    else if (ad === 'yeniGun') { var o = SIM.olayBilgi(); UI.bildir(s.gun + '. gün · ' + o.ad, o.acik, 'uyari'); }
  }
};

if (typeof window !== 'undefined') window.UI = UI;
