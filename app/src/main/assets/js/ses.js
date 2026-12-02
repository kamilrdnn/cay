/* Çay Ocağı — ses efektleri ve Türkçe diyalog seslendirme */
'use strict';

const SES = {
  ac: null, sonLaf: 0, kuyruk: [], calisiyor: false,

  hazirla: function () {
    if (this.ac) return;
    try { var C = window.AudioContext || window.webkitAudioContext; if (C) this.ac = new C(); } catch (e) { this.ac = null; }
  },

  ton: function (frekans, sure, tur, ses, kayma) {
    if (!D.s || !D.s.ayar.ses) return;
    this.hazirla();
    var a = this.ac; if (!a) return;
    try {
      if (a.state === 'suspended') a.resume();
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
      o.type = tur || 'sine'; o.frequency.setValueAtTime(frekans, t);
      if (kayma) o.frequency.exponentialRampToValueAtTime(kayma, t + sure);
      g.gain.setValueAtTime(ses || 0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + sure);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + sure);
    } catch (e) { /* ses yoksa oyun sürer */ }
  },

  cal: function (ad) {
    var s = this;
    if (ad === 'dem') s.ton(520, 0.16, 'sine', 0.1, 300);
    else if (ad === 'su') { s.ton(700, 0.22, 'sine', 0.1, 380); setTimeout(function () { s.ton(1250, 0.08, 'triangle', 0.08); }, 180); }
    else if (ad === 'toz') s.ton(900, 0.07, 'triangle', 0.08);
    else if (ad === 'para') { s.ton(1320, 0.09, 'square', 0.05); setTimeout(function () { s.ton(1760, 0.14, 'square', 0.05); }, 80); }
    else if (ad === 'zil') { s.ton(880, 0.25, 'sine', 0.12); setTimeout(function () { s.ton(1175, 0.35, 'sine', 0.1); }, 150); }
    else if (ad === 'hata') s.ton(180, 0.2, 'sawtooth', 0.07, 120);
    else if (ad === 'yika') s.ton(1500, 0.1, 'sine', 0.05, 2200);
    else if (ad === 'siparis') s.ton(660, 0.1, 'triangle', 0.09);
    else if (ad === 'seviye') [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { s.ton(f, 0.22, 'triangle', 0.1); }, i * 110); });
  },

  /* kim: 'e' erkek müşteri, 'k' kadın müşteri, 'ben' usta, 'cirak' */
  PERDE: { e: 0.78, k: 1.32, ben: 1.0, cirak: 1.55 },
  HIZ: { e: 0.95, k: 1.0, ben: 1.05, cirak: 1.2 },

  /** Cümleleri sırayla seslendirir. zorla: araya girme sınırını yok say. */
  konus: function (satirlar, zorla) {
    if (!D.s || !D.s.ayar.konusma) return;
    var simdi = Date.now();
    if (!zorla && (this.calisiyor || simdi - this.sonLaf < 2600)) return;
    this.sonLaf = simdi;
    this.kuyruk = satirlar.slice();
    if (!this.calisiyor) this.sonraki();
  },

  sonraki: function () {
    var self = this, s = this.kuyruk.shift();
    if (!s) { this.calisiyor = false; return; }
    this.calisiyor = true;
    this.soyle(s.m, s.kim);
    setTimeout(function () { self.sonraki(); }, 900 + s.m.length * 55);
  },

  soyle: function (metin, kim) {
    var perde = this.PERDE[kim] || 1, hiz = this.HIZ[kim] || 1;
    try {
      if (window.AndroidKabuk && AndroidKabuk.konus) { AndroidKabuk.konus(metin, perde, hiz); return; }
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        var u = new SpeechSynthesisUtterance(metin);
        u.lang = 'tr-TR'; u.pitch = Math.max(0.1, Math.min(2, perde)); u.rate = hiz;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      }
    } catch (e) { /* konuşma motoru yoksa yalnızca balon görünür */ }
  }
};

if (typeof window !== 'undefined') window.SES = SES;
