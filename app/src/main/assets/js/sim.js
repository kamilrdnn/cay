/* Çay Ocağı — oyun motoru (arayüzden bağımsız) */
'use strict';

const SIM = {
  rnd: Math.random,
  r: function (a, b) { return a + this.rnd() * (b - a); },
  ri: function (a, b) { return Math.floor(this.r(a, b + 1)); },
  sec: function (d) { return d[Math.floor(this.rnd() * d.length)]; },

  ocak: function () { return VERI.ocaklar[D.s.ocak]; },
  tostcu: function () { return VERI.tostcular[D.s.tost]; },
  esnafBul: function (id) { for (var i = 0; i < VERI.esnaf.length; i++) if (VERI.esnaf[i].id === id) return VERI.esnaf[i]; return null; },
  acikEsnaf: function () { return VERI.esnaf.filter(function (e) { return e.sev <= D.s.sev; }); },
  urunAcik: function (k) { var u = VERI.urunler[k]; return !u.sev || u.sev <= D.s.sev; },
  saat: function () { var d = Math.floor(D.s.dk); return ('0' + Math.floor(d / 60)).slice(-2) + ':' + ('0' + (d % 60)).slice(-2); },
  toplamBorc: function () { var t = 0; for (var k in D.s.esnaf) t += D.s.esnaf[k].borc; return t; },
  bardakliMi: function (k) { return k !== 'yanik' && VERI.urunler[k] && VERI.urunler[k].tur !== 'tost'; },
  uyar: function (b, m, t) { if (typeof UI !== 'undefined' && UI.bildir) UI.bildir(b, m, t || 'uyari'); },

  /* ---------------- bardak hazırlama ---------------- */

  bardakAl: function () {
    var s = D.s;
    if (s.aktif) return true;
    if (s.temiz < 1) { this.uyar('Temiz bardak yok', 'Lavaboya dokunup bardak yıka.', 'kotu'); return false; }
    s.temiz--; s.aktif = { dem: 0, limon: 0, toz: null };
    return true;
  },

  demBas: function () {
    var s = D.s;
    if (s.benMesgul > 0) return false;
    if (s.demleniyor > 0) { this.uyar('Çay demleniyor', Math.ceil(s.demleniyor) + ' sn sonra hazır.'); return false; }
    if (s.dem < 1) { this.uyar('Dem bitti', 'Çaydanlığa dokunup yeni çay demle.', 'kotu'); return false; }
    if (!this.bardakAl()) return false;
    if (s.aktif.toz) { this.uyar('Bu bardakta oralet var', 'Su koyup tamamla ya da dök.'); return false; }
    if (s.aktif.dem >= 3) return false;
    s.dem--; s.aktif.dem++;
    D.yay('dem');
    return true;
  },

  tozKoy: function (k) {
    var s = D.s;
    if (s.benMesgul > 0) return false;
    if ((s.stok[k] || 0) < 1) { this.uyar('Stok yok', VERI.urunler[k].ad + ' kalmadı, toptancıdan al.', 'kotu'); return false; }
    if (!this.bardakAl()) return false;
    if (s.aktif.dem > 0 || s.aktif.toz) { this.uyar('Bardak dolu', 'Önce bu bardağı tamamla ya da dök.'); return false; }
    s.stok[k]--; s.aktif.toz = k;
    D.yay('toz');
    return true;
  },

  limonKoy: function () {
    var s = D.s;
    if (s.benMesgul > 0) return false;
    if (!s.aktif || s.aktif.dem < 1 || s.aktif.toz) { this.uyar('Limon', 'Önce bardağa dem koy.'); return false; }
    if (s.aktif.limon) return false;
    if (s.stok.limon < 1) { this.uyar('Stok yok', 'Limon kalmadı.', 'kotu'); return false; }
    s.stok.limon--; s.aktif.limon = 1;
    D.yay('toz');
    return true;
  },

  aktifUrun: function () {
    var a = D.s.aktif;
    if (!a) return null;
    if (a.toz) return a.toz;
    if (a.dem < 1) return null;
    if (a.limon) return 'limonlu';
    return a.dem === 1 ? 'acik' : a.dem === 2 ? 'demli' : 'tavsan';
  },

  suBas: function () {
    var s = D.s;
    if (s.benMesgul > 0) return false;
    var urun = this.aktifUrun();
    if (!urun) { this.uyar('Boş bardak', 'Önce DEM’e bas ya da oralet seç.'); return false; }
    if (s.su < 1) { this.uyar('Su ısınıyor', 'Sıcak su bitti, biraz bekle.', 'kotu'); return false; }
    if (s.tezgah.length >= s.yuk.tezgah) { this.uyar('Tezgâh dolu', 'Önce hazır olanları gönder.', 'kotu'); return false; }
    s.su--; s.tezgah.push(urun); s.aktif = null;
    if (VERI.urunler[urun].tur === 'cay' && s.stok.seker > 0) s.stok.seker--;
    D.yay('su');
    return true;
  },

  bardakDok: function () {
    var s = D.s;
    if (!s.aktif) return false;
    s.aktif = null; s.kirli++;
    return true;
  },

  tezgahAt: function (i) {
    var s = D.s, k = s.tezgah[i];
    if (k === undefined) return false;
    s.tezgah.splice(i, 1);
    if (this.bardakliMi(k)) s.kirli++;
    return true;
  },

  demle: function () {
    var s = D.s;
    if (s.demleniyor > 0) return false;
    if (s.stok.cay < 1) { this.uyar('Çay yok', 'Toptancıdan çay al.', 'kotu'); return false; }
    s.stok.cay--; s.dem = 0; s.demleniyor = this.ocak().sure; s.demYas = 0;
    D.yay('demle');
    return true;
  },

  yika: function () {
    var s = D.s;
    if (s.kirli < 1) return false;
    var n = Math.min(s.kirli, 1 + s.yuk.musluk);
    s.kirli -= n; s.temiz += n;
    D.yay('yika');
    return true;
  },

  /* ---------------- tost ---------------- */

  kesintiVar: function () { var s = D.s; return s.olay === 'kesinti' && s.dk >= 13 * 60 && s.dk < 15 * 60; },

  tostKoy: function (k) {
    var s = D.s, u = VERI.urunler[k];
    if (s.benMesgul > 0) return false;
    if (!this.urunAcik(k)) return false;
    if (this.kesintiVar()) { this.uyar('Elektrik yok', 'Kesinti bitene kadar tost yapılamaz.', 'kotu'); return false; }
    if (s.gozler.length >= this.tostcu().goz) { this.uyar('Makine dolu', 'Pişeni al ya da makineyi yükselt.'); return false; }
    for (var m in u.malz) if ((s.stok[m] || 0) < u.malz[m]) { this.uyar('Malzeme yok', VERI.stoklar[m].ad + ' kalmadı.', 'kotu'); return false; }
    for (var m2 in u.malz) s.stok[m2] -= u.malz[m2];
    s.gozler.push({ tur: k, kalan: this.tostcu().sure, bekle: 0, yanik: false });
    D.yay('tostKoy');
    return true;
  },

  tostAl: function (i) {
    var s = D.s, g = s.gozler[i];
    if (!g || g.kalan > 0) return false;
    if (s.tezgah.length >= s.yuk.tezgah) { this.uyar('Tezgâh dolu', 'Önce hazır olanları gönder.', 'kotu'); return false; }
    s.gozler.splice(i, 1);
    s.tezgah.push(g.yanik ? 'yanik' : g.tur);
    return true;
  },

  /* ---------------- siparişler ---------------- */

  eksikler: function (sp) {
    var kalan = D.s.tezgah.slice(), eksik = [];
    sp.kalem.forEach(function (k) {
      var i = kalan.indexOf(k);
      if (i >= 0) kalan.splice(i, 1); else eksik.push(k);
    });
    return eksik;
  },

  bosCirak: function () {
    var c = D.s.cirak;
    for (var i = 0; i < c.length; i++) if (c[i].mesgul <= 0) return c[i];
    return null;
  },

  teslim: function (id) {
    var s = D.s, sp = null, self = this;
    for (var i = 0; i < s.siparis.length; i++) if (s.siparis[i].id === id) sp = s.siparis[i];
    if (!sp || sp.durum !== 'bekle') return false;
    if (s.benMesgul > 0) return false;
    var eksik = this.eksikler(sp);
    if (eksik.length) {
      var say = {};
      eksik.forEach(function (k) { say[k] = (say[k] || 0) + 1; });
      this.uyar('Eksik var', Object.keys(say).map(function (k) { return say[k] + ' ' + VERI.urunler[k].ad; }).join(', '));
      return false;
    }
    var bardak = 0, tutar = 0;
    sp.kalem.forEach(function (k) {
      s.tezgah.splice(s.tezgah.indexOf(k), 1);
      tutar += VERI.urunler[k].fiyat;
      if (self.bardakliMi(k)) bardak++;
    });

    /* bahşiş: hız + çay kalitesi + bayat dem + müdavimi bilmek */
    var oran = sp.kalan / sp.sure;
    var kalite = VERI.cayKalite[s.cayKalite].carpan;
    var bahsis = tutar * (0.04 + 0.16 * oran) * kalite;
    if (s.demYas > 150) bahsis *= 0.3;
    if (sp.gizli) bahsis += tutar * 0.3;
    bahsis = Math.round(bahsis);

    var es = sp.tip === 'esnaf' ? this.esnafBul(sp.esnaf) : null, kayit = es ? s.esnaf[es.id] : null;
    var donusSure = 14;
    if (es) {
      var c = this.bosCirak();
      var yol = es.uzak * (1 - 0.1 * s.yuk.tepsi);
      if (c) {
        c.mesgul = yol * 2 * (1 - 0.12 * c.hiz); c.hedef = es.id; c.toplam = c.mesgul;
        D.yay('cirakGit', { cirak: c });
      } else {
        s.benMesgul = yol * 0.9; s.benToplam = s.benMesgul;
      }
      donusSure = yol * 2 + 30;
      kayit.tanisma++; kayit.sadakat = Math.min(100, kayit.sadakat + 2 + (sp.gizli ? 2 : 0));
      if (sp.veresiye) { kayit.borc += tutar; s.gunluk.veresiye += tutar; }
      else { s.para += tutar; s.gunluk.nakit += tutar; }
    } else {
      s.para += tutar; s.gunluk.nakit += tutar;
      donusSure = sp.tip === 'tabure' ? this.r(12, 20) : this.r(8, 12);
    }
    s.para += bahsis; s.gunluk.bahsis += bahsis;
    s.gunluk.ciro += tutar; s.gunluk.servis += sp.kalem.length;
    s.toplam.servis += sp.kalem.length; s.toplam.ciro += tutar;
    s.itibar = Math.min(100, s.itibar + 0.4 + 0.6 * oran);
    this.puanEkle(sp.kalem.length * 4 + (sp.gizli ? 4 : 0));

    if (bardak) s.donus.push({ kalan: donusSure, n: bardak });
    if (sp.tip === 'tabure') { sp.durum = 'iciyor'; sp.kalan = donusSure; }
    else s.siparis.splice(s.siparis.indexOf(sp), 1);

    D.yay('teslim', { sp: sp, tutar: tutar, bahsis: bahsis, c: sp.c });
    return true;
  },

  puanEkle: function (p) {
    var s = D.s;
    s.puan += p;
    while (s.puan >= VERI.seviyePuan(s.sev)) {
      s.sev++;
      var yeni = [];
      VERI.esnaf.forEach(function (e) { if (e.sev === s.sev) yeni.push(e.ad); });
      for (var k in VERI.urunler) if (VERI.urunler[k].sev === s.sev) yeni.push(VERI.urunler[k].ad);
      VERI.subeler.forEach(function (b) { if (b.sev === s.sev) yeni.push(b.ad + ' şubesi'); });
      D.yay('seviye', { sev: s.sev, yeni: yeni });
    }
  },

  talep: function () {
    var h = D.s.dk / 60, o = D.s.olay, t;
    if (h < 10) t = 1.25; else if (h < 12) t = 1.0; else if (h < 14) t = 1.35; else if (h < 17) t = 0.9; else t = 1.1;
    if (o === 'cuma' && h >= 12 && h < 14.5) t *= 1.7;
    return t;
  },

  kalemUret: function (adet, zevk, tip) {
    var self = this, cay = [], oralet = [], tost = [];
    for (var k in VERI.urunler) {
      if (!this.urunAcik(k)) continue;
      var u = VERI.urunler[k];
      (u.tur === 'cay' ? cay : u.tur === 'oralet' ? oralet : tost).push(k);
    }
    var cikti = [];
    for (var i = 0; i < adet; i++) {
      if (zevk && zevk.length && this.rnd() < 0.55) {
        var z = this.sec(zevk);
        if (this.urunAcik(z)) { cikti.push(z); continue; }
      }
      var x = this.rnd(), tostOran = tip === 'yolcu' ? 0.08 : 0.16;
      if (x < tostOran && tost.length) cikti.push(self.sec(tost));
      else if (x < tostOran + 0.24 && oralet.length) cikti.push(self.sec(oralet));
      else cikti.push(self.sec(cay));
    }
    return cikti;
  },

  sure: function (kalem, sabir) {
    var t = 34;
    kalem.forEach(function (k) { t += VERI.urunler[k].tur === 'tost' ? SIM.tostcu().sure + 10 : 9; });
    return t * sabir;
  },

  siparisAc: function (tip, es) {
    var s = D.s, kalem, gizli = false, sabir = 1, ver = false, c;
    if (tip === 'esnaf') {
      var k = s.esnaf[es.id];
      if (k.tanisma >= 3 && this.rnd() < 0.35 && es.zevk.every(function (z) { return SIM.urunAcik(z); })) {
        kalem = es.zevk.slice(); gizli = true;
      } else {
        kalem = this.kalemUret(this.ri(1, Math.min(4, 2 + Math.floor(s.sev / 3))), es.zevk, tip);
      }
      sabir = es.sabir * 1.25; ver = k.veresiye && this.rnd() < 0.55; c = es.c;
    } else if (tip === 'tabure') {
      kalem = this.kalemUret(this.rnd() < 0.3 ? 2 : 1, null, tip); c = this.rnd() < 0.3 ? 'k' : 'e';
    } else {
      kalem = this.kalemUret(1, null, tip); sabir = 0.75; c = this.rnd() < 0.4 ? 'k' : 'e';
    }
    var sure = this.sure(kalem, sabir);
    var sp = { id: s.sipNo++, tip: tip, esnaf: es ? es.id : null, kalem: kalem, sure: sure, kalan: sure, veresiye: ver, gizli: gizli, durum: 'bekle', c: c, gorunum: this.ri(0, 5) };
    if (tip === 'tabure') {
      var dolu = {};
      s.siparis.forEach(function (x) { if (x.tip === 'tabure') dolu[x.koltuk] = 1; });
      for (var i = 0; i < s.yuk.tabure; i++) if (!dolu[i]) { sp.koltuk = i; break; }
    }
    s.siparis.push(sp);
    D.yay('siparis', { sp: sp });
    return sp;
  },

  siparisUret: function (dkGecen) {
    var s = D.s, self = this, t = this.talep(), o = s.olay;
    var say = { esnaf: 0, tabure: 0, yolcu: 0 }, esnafta = {};
    s.siparis.forEach(function (x) { say[x.tip]++; if (x.esnaf) esnafta[x.esnaf] = 1; });

    var esnafUst = Math.min(6, 2 + Math.floor(s.sev / 2));
    var ec = o === 'yagmur' ? 1.6 : 1;
    this.acikEsnaf().forEach(function (e) {
      if (esnafta[e.id] || say.esnaf >= esnafUst) return;
      var p = 0.022 * t * ec * (0.5 + s.esnaf[e.id].sadakat / 100) * dkGecen;
      if (!s.esnaf[e.id].veresiye) p *= 0.6;
      if (self.rnd() < p) { self.siparisAc('esnaf', e); say.esnaf++; }
    });

    if (say.tabure < s.yuk.tabure) {
      var tc = (o === 'mac' && s.dk >= 17 * 60) ? 3 : 1;
      if (this.rnd() < 0.05 * t * tc * (0.4 + s.itibar / 80) * (1 + s.yuk.tabure / 8) * dkGecen) this.siparisAc('tabure');
    }
    if (say.yolcu < Math.min(4, 2 + Math.floor(s.yuk.tabela / 2))) {
      var yc = o === 'pazar' ? 2 : o === 'yagmur' ? 0.4 : 1;
      if (this.rnd() < 0.03 * t * yc * (1 + 0.4 * s.yuk.tabela) * dkGecen) this.siparisAc('yolcu');
    }
  },

  /* ---------------- zaman ---------------- */

  tik: function (dtGercek) {
    var s = D.s;
    if (s.durak || s.gunSonu) return;
    var dt = dtGercek * s.hiz, self = this;
    var dkGecen = dt / VERI.DK_SN;
    s.dk += dkGecen;

    /* dem */
    if (s.demleniyor > 0) {
      s.demleniyor -= dt;
      if (s.demleniyor <= 0) { s.demleniyor = 0; s.dem = this.ocak().kap; s.demYas = 0; D.yay('demHazir'); }
    } else if (s.dem > 0) s.demYas += dkGecen;
    s.su = Math.min(this.ocak().su, s.su + this.ocak().suHiz * dt);

    /* tost */
    var kesinti = this.kesintiVar(), yanma = this.tostcu().yanma;
    s.gozler.forEach(function (g) {
      if (g.kalan > 0) {
        if (!kesinti) { g.kalan -= dt; if (g.kalan <= 0) { g.kalan = 0; D.yay('tostHazir'); } }
      } else if (yanma && !g.yanik) {
        g.bekle += dt;
        if (g.bekle >= yanma) { g.yanik = true; D.yay('tostYandi'); }
      }
    });

    if (s.benMesgul > 0) s.benMesgul = Math.max(0, s.benMesgul - dt);
    s.cirak.forEach(function (c) {
      if (c.mesgul > 0) { c.mesgul -= dt; if (c.mesgul <= 0) { c.mesgul = 0; c.hedef = null; D.yay('cirakDon', { cirak: c }); } }
    });

    /* dönen boş bardaklar */
    for (var i = s.donus.length - 1; i >= 0; i--) {
      s.donus[i].kalan -= dt;
      if (s.donus[i].kalan <= 0) { s.kirli += s.donus[i].n; s.donus.splice(i, 1); }
    }

    /* bulaşıkçı */
    if (s.bulasikci > 0 && s.kirli > 0) {
      s.bulasikSayac += dt * s.bulasikci;
      while (s.bulasikSayac >= 2.2 && s.kirli > 0) { s.bulasikSayac -= 2.2; s.kirli--; s.temiz++; }
    } else s.bulasikSayac = 0;

    /* kalfa: bekleyen siparişlerin eksik çayını doldurur */
    if (s.kalfa > 0) {
      s.kalfaSayac += dt;
      if (s.kalfaSayac >= 3.2) { s.kalfaSayac = 0; this.kalfaCalis(); }
    }

    /* sipariş süreleri */
    for (var j = s.siparis.length - 1; j >= 0; j--) {
      var sp = s.siparis[j];
      sp.kalan -= dt;
      if (sp.kalan > 0) continue;
      s.siparis.splice(j, 1);
      if (sp.durum === 'iciyor') continue;
      s.gunluk.kacan++; s.toplam.kacan++;
      s.itibar = Math.max(0, s.itibar - 1.2);
      if (sp.esnaf) s.esnaf[sp.esnaf].sadakat = Math.max(5, s.esnaf[sp.esnaf].sadakat - 2);
      D.yay('kacti', { sp: sp });
    }

    if (s.dk < VERI.GUN_SON - 20) this.siparisUret(dkGecen);

    if (s.olay === 'zabita' && !s.zabitaBakildi && s.dk >= 15 * 60) {
      s.zabitaBakildi = true;
      if (s.kirli > s.yuk.bardak * 0.4) {
        var ceza = Math.min(s.para, 400 + s.sev * 120);
        s.para -= ceza; s.itibar = Math.max(0, s.itibar - 5);
        self.uyar('Zabıta ceza kesti', 'Kirli bardak birikmiş: −' + ceza + ' ₺', 'kotu');
      } else {
        s.itibar = Math.min(100, s.itibar + 4);
        self.uyar('Zabıta memnun', 'Ocak tertemiz, itibarın arttı.', 'iyi');
      }
    }

    if (s.dk >= VERI.GUN_SON) this.gunBitir();
  },

  kalfaCalis: function () {
    var s = D.s, ihtiyac = [], kalan = s.tezgah.slice();
    s.siparis.forEach(function (sp) {
      if (sp.durum !== 'bekle') return;
      sp.kalem.forEach(function (k) {
        var i = kalan.indexOf(k);
        if (i >= 0) kalan.splice(i, 1);
        else if (k === 'acik' || k === 'demli' || k === 'tavsan') ihtiyac.push(k);
      });
    });
    if (!ihtiyac.length || s.aktif) return;
    var k = ihtiyac[0], dem = VERI.urunler[k].dem;
    if (s.demleniyor > 0 || s.dem < dem || s.su < 1 || s.temiz < 1 || s.tezgah.length >= s.yuk.tezgah) {
      if (s.dem < 1 && s.demleniyor <= 0 && s.stok.cay > 0) this.demle();
      return;
    }
    s.dem -= dem; s.su--; s.temiz--; s.tezgah.push(k);
    if (s.stok.seker > 0) s.stok.seker--;
  },

  /* ---------------- gün sonu ---------------- */

  subeVerim: function (b) {
    if (!b || !b.usta) return 0;
    return (0.55 + 0.2 * b.cirak + 0.1 * b.bulasikci) * (1 + 0.25 * b.ekipman);
  },
  subeMaas: function (b) {
    var p = VERI.subePersonel;
    return b.usta * p.usta.maas + b.cirak * p.cirak.maas + b.bulasikci * p.bulasikci.maas;
  },
  subeTahmin: function (id) {
    var v = VERI.subeler.filter(function (x) { return x.id === id; })[0], b = D.s.subeler[id];
    return Math.round(v.taban * this.subeVerim(b) - this.subeMaas(b) - v.kira);
  },
  maasToplam: function () {
    var s = D.s, p = VERI.personel;
    return s.cirak.length * p.cirak.maas + s.bulasikci * p.bulasikci.maas + s.kalfa * p.kalfa.maas;
  },

  gunBitir: function () {
    var s = D.s, self = this, g = s.gunluk;
    var rapor = { gun: s.gun, ciro: g.ciro, nakit: g.nakit, veresiye: g.veresiye, bahsis: g.bahsis, servis: g.servis, kacan: g.kacan, alim: g.alim,
      maas: this.maasToplam(), kira: 80 + s.sev * 15, subeler: [], tahsilat: [], subeNet: 0 };

    for (var id in s.subeler) {
      var v = VERI.subeler.filter(function (x) { return x.id === id; })[0], b = s.subeler[id];
      var gelir = Math.round(v.taban * this.subeVerim(b) * this.r(0.85, 1.15));
      var net = gelir - this.subeMaas(b) - v.kira;
      rapor.subeler.push({ ad: v.ad, net: net, calisiyor: !!b.usta });
      rapor.subeNet += net;
    }

    /* veresiye: haftada bir hesap günü */
    if (s.gun % 7 === 0) {
      VERI.esnaf.forEach(function (e) {
        var k = s.esnaf[e.id];
        if (k.borc <= 0) return;
        var odenen = self.rnd() < e.odeme ? k.borc : Math.round(k.borc * self.r(0.3, 0.7));
        if (odenen > 0) { k.borc -= odenen; s.para += odenen; rapor.tahsilat.push({ ad: e.kisi, tutar: odenen, kalan: k.borc }); }
        else rapor.tahsilat.push({ ad: e.kisi, tutar: 0, kalan: k.borc });
      });
    }

    rapor.net = g.nakit + g.bahsis - g.alim - rapor.maas - rapor.kira + rapor.subeNet;
    s.para += rapor.subeNet - rapor.maas - rapor.kira;
    rapor.para = s.para; rapor.borc = this.toplamBorc();

    /* dükkânı topla */
    s.siparis = [];
    s.donus.forEach(function (d) { s.kirli += d.n; });
    s.donus = [];
    s.tezgah.forEach(function (k) { if (self.bardakliMi(k)) s.kirli++; });
    s.tezgah = []; s.gozler = [];
    if (s.aktif) { s.aktif = null; s.kirli++; }
    s.temiz += s.kirli; s.kirli = 0;
    s.dem = 0; s.demleniyor = 0; s.benMesgul = 0;
    s.cirak.forEach(function (c) { c.mesgul = 0; c.hedef = null; });
    s.gunSonu = rapor;
    D.kaydet();
    D.yay('gunSonu', { rapor: rapor });
  },

  olaySec: function () {
    var top = 0, self = this;
    VERI.olaylar.forEach(function (o) { top += o.agir; });
    var x = self.rnd() * top;
    for (var i = 0; i < VERI.olaylar.length; i++) { x -= VERI.olaylar[i].agir; if (x <= 0) return VERI.olaylar[i].id; }
    return 'normal';
  },
  olayBilgi: function () { var id = D.s.olay; return VERI.olaylar.filter(function (o) { return o.id === id; })[0]; },

  yeniGun: function () {
    var s = D.s;
    s.gun++; s.dk = VERI.GUN_BAS; s.gunSonu = null; s.gunluk = D.bosGunluk();
    s.olay = s.gun < 3 ? 'normal' : this.olaySec();
    s.fiyatCarpan = this.r(0.9, 1.12) * (s.olay === 'zam' ? 1.25 : s.olay === 'indirim' ? 0.8 : 1);
    s.zabitaBakildi = false; s.su = this.ocak().su;
    for (var k in s.esnaf) s.esnaf[k].istendi = 0;
    D.kaydet();
    D.yay('yeniGun');
  },

  /* ---------------- alım / yükseltme ---------------- */

  ode: function (tutar) {
    var s = D.s;
    if (s.para < tutar) { this.uyar('Para yetmiyor', Math.ceil(tutar - s.para) + ' ₺ eksik.', 'kotu'); return false; }
    s.para -= tutar; return true;
  },

  stokFiyat: function (k) {
    var f = VERI.stoklar[k].fiyat * D.s.fiyatCarpan;
    if (k === 'cay') f *= VERI.cayKalite[D.s.cayKalite].fiyat;
    return Math.round(f);
  },
  stokAl: function (k, paket) {
    paket = paket || 1;
    var t = this.stokFiyat(k) * paket;
    /* çay bitip para da yoksa toptancı bir paketi deftere yazar: oyun kilitlenmesin */
    if (k === 'cay' && D.s.stok.cay < 1 && D.s.para < t && paket === 1) { D.s.para -= t; this.uyar('Toptancı deftere yazdı', 'Çayı veresiye verdi, borcun kasadan düşülecek.'); }
    else if (!this.ode(t)) return false;
    D.s.stok[k] = (D.s.stok[k] || 0) + VERI.stoklar[k].paket * paket;
    D.s.gunluk.alim += t;
    return true;
  },
  kaliteSec: function (i) { if (VERI.cayKalite[i]) { D.s.cayKalite = i; return true; } return false; },

  ocakAl: function () {
    var s = D.s, y = VERI.ocaklar[s.ocak + 1];
    if (!y || !this.ode(y.fiyat)) return false;
    s.ocak++; s.su = y.su;
    if (s.demleniyor > 0) s.demleniyor = Math.min(s.demleniyor, y.sure);
    D.yay('yukseltme');
    return true;
  },
  tostcuAl: function () {
    var s = D.s, y = VERI.tostcular[s.tost + 1];
    if (!y || !this.ode(y.fiyat)) return false;
    s.tost++; D.yay('yukseltme');
    return true;
  },
  yukFiyat: function (k) {
    var v = VERI.yukseltmeler[k], n = (D.s.yuk[k] - v.bas) / (v.adim || 1);
    return Math.round(v.taban * Math.pow(v.carpan, n));
  },
  yukselt: function (k) {
    var s = D.s, v = VERI.yukseltmeler[k];
    if (s.yuk[k] >= v.ust) return false;
    if (!this.ode(this.yukFiyat(k))) return false;
    s.yuk[k] += v.adim || 1;
    if (k === 'bardak') s.temiz += v.adim;
    D.yay('yukseltme');
    return true;
  },

  iseAl: function (tip) {
    var s = D.s, v = VERI.personel[tip];
    var var_ = tip === 'cirak' ? s.cirak.length : s[tip];
    if (var_ >= v.ust) { this.uyar('Kadro dolu', 'En fazla ' + v.ust + ' ' + v.ad.toLowerCase() + ' çalışabilir.'); return false; }
    if (!this.ode(v.ise)) return false;
    if (tip === 'cirak') {
      var kullanilan = s.cirak.map(function (c) { return c.ad; });
      var ad = VERI.cirakAdlari.filter(function (a) { return kullanilan.indexOf(a) < 0; })[0];
      s.cirak.push({ ad: ad, hiz: 0, mesgul: 0, hedef: null, toplam: 0 });
    } else s[tip]++;
    D.yay('ise', { tip: tip });
    return true;
  },
  cikar: function (tip, i) {
    var s = D.s;
    if (tip === 'cirak') { if (!s.cirak[i]) return false; s.cirak.splice(i, 1); }
    else { if (s[tip] < 1) return false; s[tip]--; }
    return true;
  },
  egitFiyat: function (c) { return Math.round(VERI.egitim.taban * Math.pow(VERI.egitim.carpan, c.hiz)); },
  egit: function (i) {
    var c = D.s.cirak[i];
    if (!c || c.hiz >= VERI.egitim.ust) return false;
    if (!this.ode(this.egitFiyat(c))) return false;
    c.hiz++; return true;
  },

  /* ---------------- veresiye defteri ---------------- */

  iste: function (id) {
    var s = D.s, e = this.esnafBul(id), k = s.esnaf[id];
    if (!e || k.borc <= 0) return false;
    if (k.istendi) { this.uyar('Bugün istedin', e.kisi + ' ile yarın konuş.'); return false; }
    k.istendi = 1;
    var odenen;
    if (this.rnd() < e.odeme) odenen = k.borc;
    else { odenen = Math.round(k.borc * this.r(0.1, 0.45)); k.sadakat = Math.max(5, k.sadakat - 5); }
    k.borc -= odenen; s.para += odenen;
    this.uyar(e.kisi, k.borc > 0 ? odenen + ' ₺ verdi, “kalanı haftaya” dedi.' : 'Borcunu kapattı: ' + odenen + ' ₺', k.borc > 0 ? 'uyari' : 'iyi');
    return true;
  },
  veresiyeDegis: function (id) { var k = D.s.esnaf[id]; if (!k) return false; k.veresiye = !k.veresiye; return true; },

  /* ---------------- şubeler ---------------- */

  subeAc: function (id) {
    var s = D.s, v = VERI.subeler.filter(function (x) { return x.id === id; })[0];
    if (!v || s.subeler[id]) return false;
    if (s.sev < v.sev) { this.uyar('Seviye yetmiyor', v.ad + ' için seviye ' + v.sev + ' gerekli.'); return false; }
    if (!this.ode(v.fiyat)) return false;
    s.subeler[id] = { usta: 0, cirak: 0, bulasikci: 0, ekipman: 0 };
    D.yay('yukseltme');
    return true;
  },
  subeIse: function (id, tip, yon) {
    var b = D.s.subeler[id], v = VERI.subePersonel[tip];
    if (!b || !v) return false;
    if (yon > 0) {
      if (b[tip] >= v.ust) return false;
      if (!this.ode(v.ise)) return false;
      b[tip]++;
    } else {
      if (b[tip] < 1) return false;
      b[tip]--;
    }
    return true;
  },
  subeEkipmanFiyat: function (id) { return Math.round(VERI.subeEkipman.taban * Math.pow(VERI.subeEkipman.carpan, D.s.subeler[id].ekipman)); },
  subeEkipman: function (id) {
    var b = D.s.subeler[id];
    if (!b || b.ekipman >= VERI.subeEkipman.ust) return false;
    if (!this.ode(this.subeEkipmanFiyat(id))) return false;
    b.ekipman++; return true;
  }
};

if (typeof window !== 'undefined') window.SIM = SIM;
