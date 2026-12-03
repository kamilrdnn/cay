/* Çay Ocağı — arayüz */
'use strict';

const UI = {
  onbellek: {}, modalAcik: false, sekme: 'toptanci', sonBildirim: {},

  KISA: { acik: 'Açık', demli: 'Demli', tavsan: 'Tavşan', limonlu: 'Limonlu', kivi: 'Kivi', muz: 'Muz', portakal: 'Portakal', limonO: 'Limon or.', kusburnu: 'Kuşburnu', elma: 'Elma', simit: 'Simit', pogaca: 'Poğaça', kasarli: 'Kaşarlı', sucuklu: 'Sucuklu', karisik: 'Karışık', ayvalik: 'Ayvalık', yanik: 'Yanık' },
  IKON: { cay: '🍵', oralet: '🥤', tost: '🥪', hazir: '🥯' },

  el: function (id) { return document.getElementById(id); },
  para: function (n) { return Math.round(n).toLocaleString('tr-TR') + ' ₺'; },
  yaz: function (id, html) { if (this.onbellek[id] === html) return; this.onbellek[id] = html; this.el(id).innerHTML = html; },
  urunIkon: function (k) { return k === 'yanik' ? '⬛' : this.IKON[VERI.urunler[k].tur]; },
  nokta: function (k) { var r = k === 'yanik' ? '#222' : VERI.urunler[k].renk; return '<i class="nk" style="background:' + r + '"></i>'; },

  /* ---------------- oyun ekranı ---------------- */

  tazele: function () {
    var s = D.s;
    if (!s) return;
    this.hud(s); this.kartlar(s); this.ocak(s); this.tezgah(s); this.tost(s); this.alt(s); this.ipucu(s);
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
      (s.seri >= 3 ? '<span class="seri">🔥 ' + s.seri + ' · ×' + SIM.seriCarpan().toFixed(2).replace('.', ',') + '</span>' : '') +
      '<span class="gorevc" data-e="menu" data-a="gorev">🎯 ' + (s.gorev || []).filter(function (g) { return g.bitti; }).length + '/' + (s.gorev || []).length + '</span>' +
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

  /* Siparişler üstte tek sırada, geliş sırasıyla. Kartlar yeniden yaratılmaz: yumuşak girip çıkarlar. */
  kartEl: {},
  kartlar: function (s) {
    var self = this, kutu = this.el('siparisler'), gorulen = {};
    var liste = s.siparis.filter(function (sp) { return sp.durum === 'bekle'; }).sort(function (a, b) { return a.id - b.id; }).slice(0, 5);
    liste.forEach(function (sp) {
      gorulen[sp.id] = 1;
      var k = self.kartEl[sp.id];
      if (!k) {
        var baslik, ikon, etiket = '';
        if (sp.tip === 'esnaf') { var e = SIM.esnafBul(sp.esnaf); baslik = e.ad; ikon = e.ikon; etiket = sp.veresiye ? '<em class="ver">veresiye</em>' : '<em class="pes">peşin</em>'; }
        else if (sp.tip === 'tabure') { baslik = 'Tabure ' + (sp.koltuk + 1); ikon = '🪑'; }
        else { baslik = 'Ayaküstü'; ikon = '🚶'; }
        if (sp.ozel === 'vip') etiket = '<em class="vip">👑 müdavim</em>';
        else if (sp.ozel === 'acele') etiket = '<em class="acl">⚡ acele</em>' + (sp.tip === 'esnaf' && sp.veresiye ? '' : '');
        var d = document.createElement('div');
        d.className = 'kart ' + sp.tip + (sp.ozel ? ' ' + sp.ozel : '');
        d.setAttribute('data-e', 'teslim'); d.setAttribute('data-a', sp.id);
        d.innerHTML = '<div class="kb"><span class="ki">' + ikon + '</span><b>' + baslik + '</b>' + etiket + '</div><div class="kg"></div><div class="cb"><i></i></div><div class="gonder">Gönder ▶</div>';
        kutu.appendChild(d);
        k = self.kartEl[sp.id] = { d: d, g: d.querySelector('.kg'), c: d.querySelector('.cb i'), son: '' };
      }
      var hazir = !SIM.eksikler(sp).length, oran = Math.max(0, sp.kalan / sp.sure);
      var govde = self.kalemHtml(sp, s.tezgah);
      if (k.son !== govde) { k.son = govde; k.g.innerHTML = govde; }
      k.d.classList.toggle('hazir', hazir);
      k.d.classList.toggle('acele', oran < 0.25);
      k.c.style.width = (oran * 100).toFixed(1) + '%';
      k.c.style.background = oran > 0.5 ? '#3fb56a' : oran > 0.25 ? '#f0b030' : '#e2503f';
    });
    Object.keys(this.kartEl).forEach(function (id) {
      if (gorulen[id]) return;
      var k = self.kartEl[id];
      delete self.kartEl[id];
      k.d.removeAttribute('data-e'); k.d.classList.add('cik');
      setTimeout(function () { if (k.d.parentNode) k.d.parentNode.removeChild(k.d); }, 260);
    });
  },

  /* Çaydanlığın kendisi göstergedir; burada yalnızca dokunma alanı ve küçük bir etiket var. */
  ocak: function (s) {
    var o = SIM.ocak(), h;
    if (s.demleniyor > 0) h = '<span class="ce">⏳ ' + Math.ceil(s.demleniyor) + ' sn</span>';
    else if (s.dem < 3) h = '<span class="ce acil">🍃 Dokun: demle</span>';
    else h = '<span class="ce sade">' + s.dem + ' / ' + o.kap + (s.demYas > 150 ? ' · bayat' : '') + '</span>';
    this.yaz('caydanlik', h);
  },

  tezgah: function (s) {
    var self = this, h = '', a = s.aktif;
    if (a) {
      var renk = a.toz ? VERI.urunler[a.toz].renk : a.dem ? ['#d98a3a', '#9c2f14', '#6b0f0a'][a.dem - 1] : 'transparent';
      var yuk = a.toz ? 30 : a.dem * 22;
      h += '<div class="bardak aktif" data-e="dok"><span style="height:' + yuk + '%;background:' + renk + '"></span>' + (a.limon ? '<u>🍋</u>' : '') + '<small>' + (a.toz ? self.KISA[a.toz] + ' + su' : a.dem ? a.dem + ' dem' : 'boş') + '</small></div>';
    }
    s.tezgah.forEach(function (k, i) {
      if (k === 'yanik' || VERI.urunler[k].tur === 'tost' || VERI.urunler[k].tur === 'hazir') h += '<div class="tabak" data-e="at" data-a="' + i + '"><span>' + (k === 'yanik' ? '⬛' : k === 'simit' ? '🥯' : k === 'pogaca' ? '🥐' : '🥪') + '</span><small>' + self.KISA[k] + '</small></div>';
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
      if (u.tur === 'oralet') h += '<button class="ub' + (s.stok[k] < 1 ? ' yok' : '') + '" data-e="toz" data-a="' + k + '"><i class="kav" style="--r:' + u.renk + '"></i>' + self.KISA[k] + '<small>' + s.stok[k] + '</small></button>';
    }
    h += '<button class="ub' + (s.stok.limon < 1 ? ' yok' : '') + '" data-e="limon"><i style="background:#f4e64e"></i>Dilim 🍋<small>' + s.stok.limon + '</small></button>';
    ['simit', 'pogaca'].forEach(function (hz) {
      if (!SIM.urunAcik(hz)) return;
      h += '<button class="ub hzr' + ((s.stok[hz] || 0) < 1 ? ' yok' : '') + '" data-e="hazir" data-a="' + hz + '"><b>' + (hz === 'simit' ? '🥯' : '🥐') + '</b>' + self.KISA[hz] + '<small>' + (s.stok[hz] || 0) + '</small></button>';
    });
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
      if (s.dem < 1 && s.demleniyor <= 0 && !s.aktif) m = '① Soldaki çaydanlığa dokun: çay demle.';
      else if (s.demleniyor > 0 && !s.tezgah.length) m = 'Çay demleniyor… Bu arada oralet kavanozuna, sonra SU’ya basabilirsin.';
      else if (!s.tezgah.length && !s.aktif) m = '② DEM’e bas: 1 = açık, 2 = demli, 3 = tavşan kanı. Sonra SU’ya bas.';
      else if (s.aktif) m = '③ SU’ya basınca bardak tezgâha gelir.';
      else if (s.siparis.length) m = '④ Kalemleri tamamlanan sipariş kartına dokun: gönder.';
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
    else if (e === 'demle') { if (s.demleniyor <= 0 && s.dem >= 3) { this.bildir('Demlik dolu', 'Dem azalınca yeniden demle (kalan ' + s.dem + ').'); return; } tamam = SIM.demle(); }
    else if (e === 'yika') tamam = SIM.yika();
    else if (e === 'dok') tamam = SIM.bardakDok();
    else if (e === 'at') tamam = SIM.tezgahAt(parseInt(a, 10));
    else if (e === 'tostKoy') tamam = SIM.tostKoy(a);
    else if (e === 'hazir') { tamam = SIM.hazirKoy(a); if (tamam) SES.efekt('toz'); }
    else if (e === 'tostAl') tamam = SIM.tostAl(parseInt(a, 10));
    else if (e === 'teslim') tamam = SIM.teslim(parseInt(a, 10));
    else if (e === 'menu') { this.menu(a); return; }
    else if (e === 'hiz') { s.hiz = s.hiz === 1 ? 2 : s.hiz === 2 ? 3 : 1; }
    else if (e === 'durak') { s.durak = !s.durak; }
    else if (e === 'olay') { var o = SIM.olayBilgi(); this.bildir(o.ad, o.acik, 'uyari'); }
    if (tamam === false && (e === 'dem' || e === 'su' || e === 'teslim' || e === 'toz' || e === 'tostKoy')) SES.efekt('hata');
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

  SEKMELER: [['gorev', '🎯 Görevler'], ['toptanci', '🛒 Toptancı'], ['dukkan', '⬆ Yükselt'], ['personel', '👥 Personel'], ['sube', '🏬 Şubeler'], ['defter', '📒 Defter'], ['ayar', '⚙ Ayarlar']],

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
    if (SIM[fn].apply(SIM, a)) SES.efekt('para'); else SES.efekt('hata');
    this.menu();
  },
  satir: function (ikon, ad, acik, dugme) {
    return '<div class="satir"><div class="si">' + ikon + '</div><div class="sm"><b>' + ad + '</b><small>' + acik + '</small></div><div class="sd">' + dugme + '</div></div>';
  },
  dugme: function (yazi, cagri, pasif) { return '<button class="btn" ' + (pasif ? 'disabled' : 'onclick="' + cagri + '"') + '>' + yazi + '</button>'; },

  s_gorev: function () {
    var s = D.s, self = this, h = '<div class="not">Her gün üç görev gelir; bitirince ödül hemen kasaya girer. 🔥 Seri: vaktinde yetişen her sipariş bahşişi %5 artırır, müşteri kaçırınca sıfırlanır.</div>';
    (s.gorev || []).forEach(function (g) {
      var y = Math.round(100 * g.ilerleme / g.hedef);
      h += '<div class="gorev' + (g.bitti ? ' bitti' : '') + '"><div class="gb"><b>' + (g.bitti ? '✅ ' : '🎯 ') + g.ad + '</b><span>' + (g.bitti ? 'ödül alındı: ' : 'ödül: ') + self.para(g.odul) + '</span></div>' +
        (g.tip === 'kacirma' ? '<small>Bugün kaçan: ' + s.gunluk.kacan + ' · gün sonunda bakılır</small>' : '<div class="cubuk"><i style="width:' + y + '%;background:#2f9e4f"></i><b>' + Math.floor(g.ilerleme) + ' / ' + g.hedef + '</b></div>') + '</div>';
    });
    h += '<div class="bolum">Bugün</div>' + this.satir('🔥', 'Seri', 'Şu an ' + s.seri + ' · bugünün en iyisi ' + s.gunluk.enSeri + ' · bahşiş çarpanı ×' + SIM.seriCarpan().toFixed(2).replace('.', ','), '');
    h += this.satir('👑', 'Müdavim', 'Taç işaretli müşteri 2,5 kat bahşiş bırakır.', '') + this.satir('⚡', 'Aceleci', 'Az bekler ama yetiştirirsen üstüne %30 verir.', '');
    return h;
  },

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
      if (k === 'simit' || k === 'pogaca') v = { ad: v.ad, paket: v.paket, ikon: v.ikon };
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
    h += self.satir(o.ikon, o.ad, 'Kapasite <b>' + o.kap + ' dem</b> (≈' + Math.floor(o.kap / 2) + ' demli çay) · demleme <b>' + o.sure + ' sn</b>',
      oy ? self.dugme(oy.ad + '<br>' + self.para(oy.fiyat), 'UI.yap(\'ocakAl\')') : '<span class="tam">en üst</span>');
    if (oy) h += '<div class="not kucuk">Sonraki: ' + oy.ad + ' → kapasite ' + oy.kap + ' dem, demleme ' + oy.sure + ' sn</div>';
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
      var zevk = 'En çok istediği: <b>' + e.zevk.filter(function (z, i, d) { return d.indexOf(z) === i; }).map(function (z) { return VERI.urunler[z].ad; }).join(', ') + '</b>';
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
    h += this.satir('🗣️', 'Diyalog sesleri', 'Müşteri, esnaf, çırak ve usta ayrı ayrı seslerle konuşur.',
      '<button class="btn" onclick="UI.ayar(\'konusma\')">' + (s.ayar.konusma ? 'Açık' : 'Kapalı') + '</button><button class="btn" onclick="UI.sesDene()">Dene</button>');
    h += '<div class="bolum">Görüntü</div>';
    h += this.satir('🌤️', 'Gölgeler', 'Telefon ısınır ya da takılırsa kapat.', '<button class="btn" onclick="UI.ayar(\'golge\')">' + (s.ayar.golge !== false ? 'Açık' : 'Kapalı') + '</button>');
    h += '<div class="bolum">Oyun</div>';
    h += this.satir('📊', 'Genel durum', 'Toplam servis ' + s.toplam.servis + ' · toplam ciro ' + this.para(s.toplam.ciro) + ' · kaçan ' + s.toplam.kacan + ' · itibar ' + Math.round(s.itibar) + '/100', '');
    h += this.satir('⬇️', 'Güncelleme', 'Sürüm ' + (surum || 'tarayıcı'), '<button class="btn" onclick="GUNCELLE.kontrol(true)">Denetle</button>');
    h += this.satir('🗑️', 'Baştan başla', 'Bütün ilerleme silinir', '<button class="btn kirmizi" onclick="UI.sifirSor()">Sıfırla</button>');
    return h;
  },
  ayar: function (k) { D.s.ayar[k] = k === 'golge' ? D.s.ayar.golge === false : !D.s.ayar[k]; if (k === 'ses') SES.ortam(false); this.menu(); },
  sesDene: function () {
    SES.hazirla();
    SES.konus([{ g: 'musteriE', i: 0, k: 'e2', yon: -0.4 }, { g: 'benE', i: 0, k: 'b' }, { g: 'tesekkurK', i: 0, k: 'k1', yon: 0.4 }, { g: 'cirakGit', i: 0, k: 'c1', yon: -0.6 }, { g: 'tesekkurE', i: 2, k: 'e3', yon: 0.3 }], true);
  },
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
    h += kv('Servis / kaçan', r.servis + ' / ' + r.kacan) + kv('En uzun seri', '🔥 ' + (r.enSeri || 0));
    if (r.gorevOdul) h += kv('Görev ödülleri', '+' + self.para(r.gorevOdul), 'arti');
    h += '</div><div>';
    h += kv('Toptancı alımı', '−' + self.para(r.alim), 'eksi') + kv('Maaşlar', '−' + self.para(r.maas), 'eksi') + kv('Kira', '−' + self.para(r.kira), 'eksi');
    r.subeler.forEach(function (b) { h += kv('Şube: ' + b.ad, (b.net >= 0 ? '+' : '−') + self.para(Math.abs(b.net)), b.net >= 0 ? 'arti' : 'eksi'); });
    h += kv('Günün neti', (r.net >= 0 ? '+' : '−') + self.para(Math.abs(r.net)), r.net >= 0 ? 'arti' : 'eksi');
    h += '</div></div>';
    if (r.gorev && r.gorev.length) { h += '<div class="bolum">Günün görevleri</div>'; r.gorev.forEach(function (g) { h += kv((g.bitti ? '✅ ' : '❌ ') + g.ad, g.bitti ? '+' + self.para(g.odul) : '—', g.bitti ? 'arti' : ''); }); }
    if (r.bayat) h += '<div class="not kucuk" style="margin-left:0">Satılmayan ' + r.bayat + ' simit / poğaça bayatladı.</div>';
    if (r.tahsilat.length) {
      h += '<div class="bolum">Hesap günü</div>';
      r.tahsilat.forEach(function (t) { h += kv(t.ad, t.tutar > 0 ? '+' + self.para(t.tutar) + (t.kalan > 0 ? ' (kalan ' + self.para(t.kalan) + ')' : ' · kapattı') : '“Haftaya” dedi', t.tutar > 0 ? 'arti' : 'eksi'); });
    }
    h += '<div class="kv buyuk"><span>Kasa</span><b>' + self.para(D.s.para) + '</b></div><div class="kv"><span>Defterdeki alacak</span><b>' + self.para(r.borc) + '</b></div>';
    h += '<div class="iki" style="margin-top:10px"><button class="btn genis ikincil" onclick="UI.menu(\'toptanci\')">🛒 Toptancı / Dükkân</button><button class="btn genis" onclick="OYUN.yeniGun()">☀️ ' + (r.gun + 1) + '. güne başla</button></div>';
    this.modal(r.gun + '. gün bitti', h, true);
  },

  /* ---------------- motor olayları ---------------- */

  /* konuşan kişinin sahnedeki yeri: sağ-sol ses dengesi ve uzaklığa göre ses düzeyi */
  sesYeri: function (sp) {
    if (sp.tip === 'esnaf') { var x = SAHNE.dukkanMerkez ? SAHNE.dukkanMerkez(sp.esnaf) / 13 : 0; return { yon: x, ses: 0.5 }; }
    if (sp.tip === 'tabure') return { yon: SAHNE.tabureWX ? SAHNE.tabureWX(sp.koltuk) / 5 : 0, ses: 1 };
    return { yon: 0.6, ses: 0.9 };
  },
  /* aynı kişi hep aynı sesle konuşur */
  sesSira: function (sp) {
    if (sp.tip === 'esnaf') { for (var i = 0; i < VERI.esnaf.length; i++) if (VERI.esnaf[i].id === sp.esnaf) return i; }
    return sp.gorunum + sp.id;
  },

  olay: function (ad, v) {
    var s = D.s;
    if (ad === 'dem' || ad === 'su' || ad === 'toz' || ad === 'yika') { SES.efekt(ad); if (ad !== 'yika' && SAHNE.dok) SAHNE.dok(ad); }
    else if (ad === 'demle') SES.efekt('toz');
    else if (ad === 'demHazir') { SES.efekt('zil'); UI.bildir('Çay demlendi', 'Demlik doldu, tavşan kanı.', 'iyi'); }
    else if (ad === 'tostHazir') SES.efekt('zil');
    else if (ad === 'tostYandi') {
      SES.efekt('hata');
      if (s.cirak.length) { SES.konus([SES.sec('yanik', 0, { yon: -0.6 })]); if (SAHNE.cirakKonustur) SAHNE.cirakKonustur(1.4); }
      else UI.bildir('Tost yandı', 'Makinede fazla kaldı.', 'kotu');
    }
    else if (ad === 'siparis') {
      SES.efekt('siparis');
      var y = UI.sesYeri(v.sp), sp = v.sp;
      SES.konus([SES.sec(sp.c === 'k' ? 'musteriK' : 'musteriE', UI.sesSira(sp), { yon: y.yon, ses: y.ses, basla: function (sure) { if (SAHNE.konustur) SAHNE.konustur(sp, sure); } })]);
    }
    else if (ad === 'teslim') {
      SES.efekt('para'); SES.efekt('bardak');
      var sp2 = v.sp, y2 = UI.sesYeri(sp2);
      if (sp2.tip !== 'esnaf') {
        SES.konus([SES.sec(v.c === 'k' ? 'benK' : 'benE', 0, { ses: 1 }),
          SES.sec(v.c === 'k' ? 'tesekkurK' : 'tesekkurE', UI.sesSira(sp2), { yon: y2.yon, ses: y2.ses, basla: function (sure) { if (SAHNE.konustur) SAHNE.konustur(sp2, sure); } })]);
      } else if (SAHNE.esnafIc) { var es = SIM.esnafBul(sp2.esnaf); SAHNE.esnafIc(es.id, es.uzak * 0.9, 14); }
    }
    else if (ad === 'cirakGit') {
      var ci = s.cirak.indexOf(v.cirak);
      SES.konus([SES.sec('cirakGit', ci, { yon: -0.6, basla: function (sure) { if (SAHNE.cirakKonustur) SAHNE.cirakKonustur(sure); } })]);
    }
    else if (ad === 'cirakDon') {
      SES.efekt('bardak');
      if (Math.random() < 0.6) SES.konus([SES.sec('cirakDon', s.cirak.indexOf(v.cirak), { yon: -0.6 })]);
    }
    else if (ad === 'kacti') {
      SES.efekt('hata');
      var sp3 = v.sp, y3 = UI.sesYeri(sp3);
      /* kızgın cümle de o müşterinin kendi sesiyle: kadınlar listenin ikinci yarısında */
      var ks = SES.sec('kizgin', (UI.sesSira(sp3) % 3) + (sp3.c === 'k' ? 3 : 0), { yon: y3.yon, ses: y3.ses });
      SES.konus([ks], true);
    }
    else if (ad === 'gorev') { SES.efekt('seviye'); UI.bildir('Görev tamam', v.gorev.ad + ' · +' + UI.para(v.gorev.odul), 'iyi'); }
    else if (ad === 'seviye') {
      SES.efekt('seviye');
      UI.bildir('Seviye ' + v.sev, v.yeni.length ? 'Açıldı: ' + v.yeni.join(', ') : 'Çarşıda adın duyuluyor.', 'iyi');
    }
    else if (ad === 'gunSonu') { SES.ortam(false); UI.gunSonuGoster(); }
    else if (ad === 'yeniGun') { SES.ortam(true); var o = SIM.olayBilgi(); UI.bildir(s.gun + '. gün · ' + o.ad, o.acik, 'uyari'); }
  }
};

if (typeof window !== 'undefined') window.UI = UI;
