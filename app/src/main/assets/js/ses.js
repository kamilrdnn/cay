/* Çay Ocağı — ses: kayıtlı diyalog dosyaları (dokuz ayrı konuşmacı), çarşı uğultusu ve efektler */
'use strict';

const SES = {
  ac: null, ana: null, tampon: {}, bekleyen: {}, sonLaf: 0, kuyruk: [], calisiyor: false, gurultu: null, ortamDugum: null, ortamKazanc: null,

  /* hangi cümle grubunu hangi konuşmacılar seslendirdi (assets/ses/<grup>_<sıra>_<kişi>.ogg) */
  KISI: {
    musteriE: ['e1', 'e2', 'e3'], tesekkurE: ['e1', 'e2', 'e3'], musteriK: ['k1', 'k2', 'k3'], tesekkurK: ['k1', 'k2', 'k3'],
    kizgin: ['e1', 'e2', 'e3', 'k1', 'k2', 'k3'], benE: ['b'], benK: ['b'], cirakGit: ['c1', 'c2'], cirakDon: ['c1', 'c2'], yanik: ['c1', 'c2']
  },

  hazirla: function () {
    if (this.ac) { if (this.ac.state === 'suspended') { try { this.ac.resume(); } catch (e) {} } return; }
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ac = new C();
      this.ana = this.ac.createGain(); this.ana.connect(this.ac.destination);
      /* efektler için beyaz gürültü (akan su, bulaşık) */
      var n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.gurultu = b;
      this.onYukle();
    } catch (e) { this.ac = null; }
  },

  dosya: function (ad) {
    var self = this;
    if (this.tampon[ad]) return Promise.resolve(this.tampon[ad]);
    if (this.bekleyen[ad]) return this.bekleyen[ad];
    this.bekleyen[ad] = fetch('ses/' + ad + '.ogg').then(function (r) { if (!r.ok) throw new Error('yok'); return r.arrayBuffer(); })
      .then(function (v) { return new Promise(function (tamam, hata) { self.ac.decodeAudioData(v, tamam, hata); }); })
      .then(function (t) { self.tampon[ad] = t; delete self.bekleyen[ad]; return t; })
      .catch(function () { delete self.bekleyen[ad]; return null; });
    return this.bekleyen[ad];
  },

  /* bütün diyalogları arka planda sırayla yükle: ilk konuşmada gecikme olmasın */
  onYukle: function () {
    var self = this, liste = ['ortam'];
    for (var g in this.KISI) for (var i = 0; i < VERI.laf[g].length; i++) this.KISI[g].forEach(function (k) { liste.push(g + '_' + i + '_' + k); });
    var sira = 0;
    function sonraki() { if (sira >= liste.length) return; self.dosya(liste[sira++]).then(function () { setTimeout(sonraki, 5); }); }
    for (var p = 0; p < 4; p++) sonraki();
  },

  cal: function (tampon, ses, yon, hiz) {
    var a = this.ac; if (!a || !tampon) return 0;
    var k = a.createBufferSource(); k.buffer = tampon; k.playbackRate.value = hiz || 1;
    var g = a.createGain(); g.gain.value = ses === undefined ? 1 : ses;
    k.connect(g);
    if (a.createStereoPanner) { var p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, yon || 0)); g.connect(p); p.connect(this.ana); } else g.connect(this.ana);
    k.start();
    return tampon.duration / (hiz || 1);
  },

  /* ---------------- diyalog ---------------- */

  /** satır: { g: grup, i: sıra, k: konuşmacı, yon: -1..1, ses: 0..1 }. Cümleler sırayla çalınır. */
  konus: function (satirlar, zorla) {
    if (!D.s || !D.s.ayar.konusma || !this.ac) return false;
    var simdi = Date.now();
    if (!zorla && (this.calisiyor || simdi - this.sonLaf < 1800)) return false;
    this.sonLaf = simdi;
    this.kuyruk = satirlar.slice();
    if (!this.calisiyor) this.sonraki();
    return true;
  },

  sonraki: function () {
    var self = this, s = this.kuyruk.shift();
    if (!s) { this.calisiyor = false; return; }
    this.calisiyor = true;
    this.dosya(s.g + '_' + s.i + '_' + s.k).then(function (t) {
      var sure = t ? self.cal(t, s.ses === undefined ? 1 : s.ses, s.yon, 0.97 + Math.random() * 0.06) : 0;
      if (t && s.basla) { try { s.basla(sure); } catch (e) {} }
      setTimeout(function () { self.sonraki(); }, sure * 1000 + 180);
    });
  },

  /** Gruptan rastgele bir cümle ve o kişiye ait sabit bir ses seçer. */
  sec: function (grup, kisiSira, ek) {
    var k = this.KISI[grup], s = { g: grup, i: Math.floor(Math.random() * VERI.laf[grup].length), k: k[Math.abs(kisiSira || 0) % k.length] };
    if (ek) for (var x in ek) s[x] = ek[x];
    return s;
  },

  /* ---------------- çarşı uğultusu ---------------- */

  ortam: function (acik) {
    var self = this, a = this.ac;
    if (!a) return;
    if (!acik || !D.s || !D.s.ayar.ses) { if (this.ortamKazanc) this.ortamKazanc.gain.setTargetAtTime(0, a.currentTime, 0.4); return; }
    if (this.ortamDugum) { this.ortamKazanc.gain.setTargetAtTime(0.16, a.currentTime, 0.8); return; }
    this.dosya('ortam').then(function (t) {
      if (!t || self.ortamDugum) return;
      var k = a.createBufferSource(); k.buffer = t; k.loop = true;
      var g = a.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.16, a.currentTime, 1.2);
      k.connect(g); g.connect(self.ana); k.start();
      self.ortamDugum = k; self.ortamKazanc = g;
    });
  },

  /* ---------------- efektler ---------------- */

  ton: function (frekans, sure, tur, ses, kayma, gecikme) {
    var a = this.ac; if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (gecikme || 0);
      o.type = tur || 'sine'; o.frequency.setValueAtTime(frekans, t);
      if (kayma) o.frequency.exponentialRampToValueAtTime(kayma, t + sure);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ses || 0.12, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + sure);
      o.connect(g); g.connect(this.ana); o.start(t); o.stop(t + sure + 0.02);
    } catch (e) { /* ses yoksa oyun sürer */ }
  },

  /* süzülmüş gürültü: akan çay, su, bulaşık */
  hisirti: function (sure, f1, f2, ses, q) {
    var a = this.ac; if (!a || !this.gurultu) return;
    try {
      var k = a.createBufferSource(); k.buffer = this.gurultu; k.loop = true;
      var f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1.4;
      var g = a.createGain(), t = a.currentTime;
      f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + sure);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ses, t + 0.05); g.gain.setValueAtTime(ses, t + sure * 0.7); g.gain.exponentialRampToValueAtTime(0.0005, t + sure);
      k.connect(f); f.connect(g); g.connect(this.ana); k.start(t, Math.random() * 0.5); k.stop(t + sure + 0.05);
    } catch (e) {}
  },

  /* cam şıngırtısı: birbirine uymayan birkaç tiz ton */
  sikirti: function (ses, gecikme) {
    var s = this;
    [2850, 4180, 5630, 7410].forEach(function (f, i) { s.ton(f * (0.98 + Math.random() * 0.04), 0.22 - i * 0.03, 'sine', (ses || 0.05) / (i + 1), null, gecikme || 0); });
  },

  efekt: function (ad) {
    if (!D.s || !D.s.ayar.ses) return;
    this.hazirla();
    var s = this;
    if (ad === 'dem') { s.hisirti(0.42, 900, 1700, 0.11, 2.2); s.ton(310, 0.4, 'sine', 0.035, 620); }
    else if (ad === 'su') { s.hisirti(0.55, 1400, 2600, 0.13, 1.2); s.ton(420, 0.5, 'sine', 0.03, 980); s.sikirti(0.035, 0.5); }
    else if (ad === 'toz') { s.hisirti(0.12, 3500, 2500, 0.06, 0.8); }
    else if (ad === 'para') { s.ton(1975, 0.09, 'triangle', 0.06); s.ton(2637, 0.22, 'triangle', 0.06, null, 0.07); s.ton(3951, 0.18, 'sine', 0.03, null, 0.07); }
    else if (ad === 'zil') { s.ton(1318, 0.5, 'sine', 0.1); s.ton(2637, 0.4, 'sine', 0.04); s.ton(1760, 0.6, 'sine', 0.08, null, 0.16); }
    else if (ad === 'hata') s.ton(190, 0.18, 'triangle', 0.1, 130);
    else if (ad === 'yika') { s.hisirti(0.3, 2200, 3800, 0.09, 0.7); s.sikirti(0.04, 0.12); }
    else if (ad === 'siparis') { s.sikirti(0.045); }
    else if (ad === 'bardak') { s.sikirti(0.06); s.sikirti(0.04, 0.09); }
    else if (ad === 'seviye') [523, 659, 784, 1047].forEach(function (f, i) { s.ton(f, 0.3, 'triangle', 0.09, null, i * 0.11); });
  }
};

if (typeof window !== 'undefined') window.SES = SES;
