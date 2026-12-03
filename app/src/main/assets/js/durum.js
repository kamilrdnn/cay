/* Çay Ocağı — oyun durumu ve kayıt */
'use strict';

const D = {
  ANAHTAR: 'cayocagi_kayit_v1',
  s: null,
  dinleyen: [],

  /* motor → arayüz/ses olayları */
  yay: function (ad, veri) {
    for (var i = 0; i < this.dinleyen.length; i++) {
      try { this.dinleyen[i](ad, veri || {}); } catch (e) { /* dinleyici hatası oyunu durdurmasın */ }
    }
  },

  yeni: function () {
    var s = {
      v: 1, para: 3000, gun: 1, dk: VERI.GUN_BAS, hiz: 1, durak: false,
      puan: 0, sev: 1, itibar: 50,
      stok: { cay: 6, seker: 100, limon: 10, ekmek: 10, kasar: 10, sucuk: 0, salam: 0, kivi: 15, muz: 15, portakal: 0, limonO: 0, kusburnu: 0, elma: 0, simit: 0, pogaca: 0 },
      cayKalite: 1,
      ocak: 0, dem: 0, demleniyor: 0, demYas: 0, su: 12,
      tost: 0, gozler: [],
      yuk: {},
      temiz: 12, kirli: 0, donus: [],
      aktif: null, tezgah: [], siparis: [], sipNo: 1,
      benMesgul: 0, seri: 0, gorev: [],
      cirak: [], bulasikci: 0, kalfa: 0, bulasikSayac: 0, kalfaSayac: 0,
      esnaf: {}, subeler: {},
      olay: 'normal', fiyatCarpan: 1, zabitaBakildi: false,
      gunluk: null, gunSonu: null,
      toplam: { servis: 0, ciro: 0, kacan: 0 },
      ayar: { ses: true, konusma: true },
      ogretici: 0, gorulenSurum: 0
    };
    for (var k in VERI.yukseltmeler) s.yuk[k] = VERI.yukseltmeler[k].bas;
    VERI.esnaf.forEach(function (e) {
      s.esnaf[e.id] = { borc: 0, tanisma: 0, sadakat: 50, veresiye: true, istendi: 0 };
    });
    s.gunluk = D.bosGunluk();
    this.s = s;
    return s;
  },

  bosGunluk: function () {
    return { ciro: 0, nakit: 0, veresiye: 0, bahsis: 0, servis: 0, kacan: 0, alim: 0, enSeri: 0, gorevOdul: 0 };
  },

  kaydet: function () {
    try { localStorage.setItem(this.ANAHTAR, JSON.stringify(this.s)); } catch (e) { /* depolama dolu/kapalı */ }
  },

  yukle: function () {
    try {
      var h = localStorage.getItem(this.ANAHTAR);
      if (!h) return false;
      var s = JSON.parse(h);
      if (!s || s.v !== 1) return false;
      /* sonradan eklenen alanlar için eksikleri taze kayıttan tamamla */
      var taze = this.yeni();
      for (var k in taze) if (!(k in s)) s[k] = taze[k];
      for (var y in taze.yuk) if (!(y in s.yuk)) s.yuk[y] = taze.yuk[y];
      for (var st in taze.stok) if (!(st in s.stok)) s.stok[st] = 0;
      for (var e in taze.esnaf) if (!(e in s.esnaf)) s.esnaf[e] = taze.esnaf[e];
      this.s = s;
      return true;
    } catch (e) { return false; }
  },

  sil: function () { try { localStorage.removeItem(this.ANAHTAR); } catch (e) {} }
};

if (typeof window !== 'undefined') window.D = D;
