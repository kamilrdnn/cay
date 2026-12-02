/* Çay Ocağı — çarşı sahnesi (canvas) */
'use strict';

var SAHNE = {
  c: null, x: null, W: 0, H: 0, t: 0,
  yayalar: [], balonlar: [], damlalar: [],
  TEN: ['#f1c9a5', '#e0ac7e', '#c98d5e', '#f5d5b8'],
  SAC: ['#2b1d14', '#4a3323', '#8a8a8a', '#d9d9d9', '#1a1a1a', '#6b4a2b'],
  KIYAFET: ['#3b6ea5', '#b3394a', '#2f7d57', '#c58a2a', '#5b4b8a', '#44505c', '#a34d7a', '#2c2c34'],

  kur: function (canvas) {
    this.c = canvas; this.x = canvas.getContext('2d');
    this.boyutla();
    for (var i = 0; i < 7; i++) this.yayalar.push(this.yayaUret(true));
  },

  boyutla: function () {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = window.innerWidth; this.H = window.innerHeight;
    this.c.width = Math.round(this.W * dpr); this.c.height = Math.round(this.H * dpr);
    this.c.style.width = this.W + 'px'; this.c.style.height = this.H + 'px';
    this.x.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  yayaUret: function (rastgeleYer) {
    var yon = Math.random() < 0.5 ? 1 : -1;
    return {
      x: rastgeleYer ? Math.random() : (yon > 0 ? -0.05 : 1.05), yon: yon,
      hiz: 0.025 + Math.random() * 0.03, serit: Math.random(),
      ten: this.sec(this.TEN), sac: this.sec(this.SAC), ust: this.sec(this.KIYAFET), alt: this.sec(['#2c2c34', '#3a4a66', '#5a4a3a', '#22252b']),
      kadin: Math.random() < 0.4, faz: Math.random() * 6
    };
  },
  sec: function (d) { return d[Math.floor(Math.random() * d.length)]; },

  /* dükkânın sahnedeki x merkezi (0-1) */
  dukkanX: function (id) {
    var acik = SIM.acikEsnaf(), n = Math.max(6, acik.length);
    for (var i = 0; i < acik.length; i++) if (acik[i].id === id) return (i + 0.5) / n;
    return 0.5;
  },
  tabureX: function (i) {
    var n = D.s.yuk.tabure, bas = 0.315, son = 0.655;
    return n === 1 ? 0.5 : bas + (son - bas) * (i / (n - 1));
  },

  balon: function () { /* konuşmalar yalnızca seslidir */ },
  balonEski: function (xOran, yOran, metin, sure) {
    this.balonlar.push({ x: xOran, y: yOran, m: metin, kalan: sure || 2.6, top: sure || 2.6 });
    if (this.balonlar.length > 3) this.balonlar.shift();
  },

  /* ---------------- çizim ---------------- */

  ciz: function (dt) {
    var x = this.x, W = this.W, H = this.H, s = D.s;
    this.t += dt;
    var saat = s.dk / 60, aksam = Math.max(0, Math.min(1, (saat - 17) / 3));
    var yagmur = s.olay === 'yagmur';

    /* gökyüzü */
    var g = x.createLinearGradient(0, 0, 0, H * 0.3);
    if (yagmur) { g.addColorStop(0, '#7d8b99'); g.addColorStop(1, '#aab4bd'); }
    else { g.addColorStop(0, this.kar('#7cc4f0', '#f08a4b', aksam)); g.addColorStop(1, this.kar('#cfeaf9', '#f7c98a', aksam)); }
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    this.dukkanlar(aksam);

    /* kaldırım ve yol */
    var kY = H * 0.53, yY = H * 0.61;
    x.fillStyle = '#cdb99c'; x.fillRect(0, kY, W, yY - kY);
    x.fillStyle = '#b5a184'; x.fillRect(0, yY - 3, W, 3);
    x.fillStyle = '#8f8a86'; x.fillRect(0, yY, W, H * 0.74 - yY);
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1;
    for (var i = 0; i < 26; i++) { x.beginPath(); x.moveTo(i * W / 25, yY); x.lineTo(i * W / 25 - 20, H * 0.74); x.stroke(); }

    this.yayalariCiz(dt);
    this.ciraklariCiz();
    this.tabureCiz();
    this.tezgahCiz(aksam);

    if (yagmur) this.yagmurCiz(dt);
    if (aksam > 0) { x.fillStyle = 'rgba(40,20,60,' + (0.22 * aksam) + ')'; x.fillRect(0, 0, W, H); }
    this.balonlariCiz(dt);
  },

  kar: function (a, b, o) {
    var p = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); };
    var r = [0, 1, 2].map(function (i) { return Math.round(p(a, i) + (p(b, i) - p(a, i)) * o); });
    return 'rgb(' + r.join(',') + ')';
  },

  dukkanlar: function (aksam) {
    var x = this.x, W = this.W, H = this.H, acik = SIM.acikEsnaf(), n = Math.max(6, acik.length);
    var gen = W / n, ust = H * 0.1, alt = H * 0.53;
    var DUVAR = ['#f2d9b8', '#e9c3a8', '#f4e2c4', '#e3cdb4', '#f0cfae', '#ead6bd'];
    var siparisli = {};
    D.s.siparis.forEach(function (sp) { if (sp.esnaf && sp.durum === 'bekle') siparisli[sp.esnaf] = sp; });

    for (var i = 0; i < n; i++) {
      var e = acik[i], bx = i * gen;
      x.fillStyle = DUVAR[i % DUVAR.length]; x.fillRect(bx, ust - (i % 2) * H * 0.02, gen, alt - ust + H * 0.02);
      x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(bx + gen - 2, ust, 2, alt - ust);
      /* üst kat pencereleri */
      for (var p = 0; p < 2; p++) {
        var px = bx + gen * (0.2 + p * 0.4), pw = gen * 0.2, py = ust + H * 0.03, ph = H * 0.1;
        x.fillStyle = '#fff'; this.yuvarlak(px - 2, py - 2, pw + 4, ph + 4, 4); x.fill();
        x.fillStyle = aksam > 0.5 ? '#ffd98a' : '#6fa3c4'; this.yuvarlak(px, py, pw, ph, pw / 2 > 6 ? 6 : 3); x.fill();
      }
      if (!e) {
        /* henüz açılmamış dükkân: kepenk */
        x.fillStyle = '#9aa0a6'; x.fillRect(bx + gen * 0.12, H * 0.39, gen * 0.76, alt - H * 0.39);
        x.strokeStyle = 'rgba(0,0,0,.15)';
        for (var k = 0; k < 7; k++) { x.beginPath(); x.moveTo(bx + gen * 0.12, H * 0.4 + k * H * 0.02); x.lineTo(bx + gen * 0.88, H * 0.4 + k * H * 0.02); x.stroke(); }
        x.fillStyle = '#5f6368'; x.font = '600 ' + Math.round(H * 0.03) + 'px sans-serif'; x.textAlign = 'center';
        x.fillText('KİRALIK', bx + gen / 2, H * 0.35);
        continue;
      }
      /* vitrin ve kapı */
      x.fillStyle = '#3a2a1e'; x.fillRect(bx + gen * 0.08, H * 0.39, gen * 0.84, alt - H * 0.39);
      x.fillStyle = aksam > 0.4 ? '#ffe2a6' : '#bfe0ee'; x.fillRect(bx + gen * 0.12, H * 0.415, gen * 0.44, alt - H * 0.43);
      x.fillStyle = '#7b4a2b'; x.fillRect(bx + gen * 0.62, H * 0.42, gen * 0.26, alt - H * 0.42);
      x.fillStyle = '#e6c15a'; x.beginPath(); x.arc(bx + gen * 0.66, H * 0.485, 2, 0, 7); x.fill();
      x.font = Math.round(H * 0.06) + 'px sans-serif'; x.textAlign = 'center';
      x.fillText(e.ikon, bx + gen * 0.34, H * 0.495);
      /* tente */
      x.fillStyle = e.renk; x.beginPath();
      x.moveTo(bx + gen * 0.04, H * 0.372); x.lineTo(bx + gen * 0.96, H * 0.372); x.lineTo(bx + gen, H * 0.41); x.lineTo(bx, H * 0.41); x.closePath(); x.fill();
      /* tabela */
      x.fillStyle = '#fffaf0'; this.yuvarlak(bx + gen * 0.1, H * 0.305, gen * 0.8, H * 0.058, 5); x.fill();
      x.strokeStyle = e.renk; x.lineWidth = 2; x.stroke();
      var yazi = e.ad.toLocaleUpperCase('tr'), punto = Math.round(H * 0.04);
      x.font = '800 ' + punto + 'px sans-serif';
      var sig = x.measureText(yazi).width;
      if (sig > gen * 0.72) { punto = Math.floor(punto * gen * 0.72 / sig); x.font = '800 ' + punto + 'px sans-serif'; }
      x.fillStyle = e.renk; x.fillText(yazi, bx + gen / 2, H * 0.334 + punto * 0.36);

      /* sipariş bekleyen esnaf kapıda el sallar */
      var sp = siparisli[e.id];
      if (sp) {
        var sal = Math.sin(this.t * 7) * 0.5;
        this.insan(bx + gen * 0.75, alt + H * 0.02, H * 0.115, { ten: this.TEN[i % 4], sac: this.SAC[i % 6], ust: e.renk, alt: '#2c2c34', kadin: e.c === 'k', el: sal });
        var oran = sp.kalan / sp.sure;
        x.fillStyle = oran > 0.5 ? '#2e9e4f' : oran > 0.25 ? '#e0a020' : '#d23b2f';
        x.beginPath(); x.arc(bx + gen * 0.75, H * 0.4, H * 0.022 + Math.sin(this.t * 6) * 1.5, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '800 ' + Math.round(H * 0.03) + 'px sans-serif'; x.fillText('!', bx + gen * 0.75, H * 0.411);
      }
    }
  },

  yuvarlak: function (px, py, w, h, r) {
    var x = this.x;
    x.beginPath(); x.moveTo(px + r, py); x.lineTo(px + w - r, py); x.quadraticCurveTo(px + w, py, px + w, py + r);
    x.lineTo(px + w, py + h - r); x.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
    x.lineTo(px + r, py + h); x.quadraticCurveTo(px, py + h, px, py + h - r); x.lineTo(px, py + r); x.quadraticCurveTo(px, py, px + r, py); x.closePath();
  },

  /* ayak tabanı (px,py), boy = toplam yükseklik */
  insan: function (px, py, boy, o) {
    var x = this.x, bas = boy * 0.2, govde = boy * 0.4, bacak = boy * 0.36, w = boy * 0.3;
    var adim = o.yuru ? Math.sin(o.yuru) * w * 0.35 : 0;
    x.lineCap = 'round';
    if (!o.oturuyor) {
      x.strokeStyle = o.alt; x.lineWidth = w * 0.36;
      x.beginPath(); x.moveTo(px - w * 0.18, py - bacak); x.lineTo(px - w * 0.18 + adim, py); x.stroke();
      x.beginPath(); x.moveTo(px + w * 0.18, py - bacak); x.lineTo(px + w * 0.18 - adim, py); x.stroke();
    }
    var gy = py - bacak - govde;
    x.fillStyle = o.ust; this.yuvarlak(px - w / 2, gy, w, govde + (o.kadin ? bacak * 0.35 : 0), w * 0.3); x.fill();
    /* kollar */
    x.strokeStyle = o.ust; x.lineWidth = w * 0.26;
    x.beginPath(); x.moveTo(px - w * 0.5, gy + govde * 0.18); x.lineTo(px - w * 0.7, gy + govde * 0.7 + adim * 0.5); x.stroke();
    x.beginPath(); x.moveTo(px + w * 0.5, gy + govde * 0.18);
    if (o.el !== undefined) x.lineTo(px + w * 0.9 + o.el * w * 0.3, gy - govde * 0.25);
    else x.lineTo(px + w * 0.7, gy + govde * 0.7 - adim * 0.5);
    x.stroke();
    if (o.tepsi) { x.fillStyle = '#c9ccd1'; x.beginPath(); x.ellipse(px + w * 0.95, gy + govde * 0.55, w * 0.55, w * 0.14, 0, 0, 7); x.fill(); x.fillStyle = '#9c2f14'; x.fillRect(px + w * 0.75, gy + govde * 0.3, w * 0.14, w * 0.3); x.fillRect(px + w * 1.02, gy + govde * 0.3, w * 0.14, w * 0.3); }
    /* baş */
    x.fillStyle = o.ten; x.beginPath(); x.arc(px, gy - bas * 0.42, bas * 0.5, 0, 7); x.fill();
    x.fillStyle = o.sac; x.beginPath(); x.arc(px, gy - bas * 0.52, bas * 0.5, Math.PI, 0); x.fill();
    if (o.kadin) { x.fillRect(px - bas * 0.5, gy - bas * 0.55, bas * 0.18, bas * 0.75); x.fillRect(px + bas * 0.32, gy - bas * 0.55, bas * 0.18, bas * 0.75); }
    if (o.kasket) { x.fillStyle = '#5a5f66'; x.beginPath(); x.ellipse(px, gy - bas * 0.72, bas * 0.6, bas * 0.2, 0, 0, 7); x.fill(); }
  },

  yayalariCiz: function (dt) {
    var W = this.W, H = this.H, hiz = D.s.durak || D.s.gunSonu ? 0 : D.s.hiz;
    var hedef = D.s.olay === 'pazar' ? 12 : D.s.olay === 'yagmur' ? 3 : 7;
    while (this.yayalar.length < hedef) this.yayalar.push(this.yayaUret(false));
    for (var i = this.yayalar.length - 1; i >= 0; i--) {
      var y = this.yayalar[i];
      y.x += y.yon * y.hiz * dt * hiz;
      if (y.x < -0.08 || y.x > 1.08) { if (this.yayalar.length > hedef) this.yayalar.splice(i, 1); else this.yayalar[i] = this.yayaUret(false); continue; }
      this.insan(y.x * W, H * (0.565 + y.serit * 0.04), H * 0.12, { ten: y.ten, sac: y.sac, ust: y.ust, alt: y.alt, kadin: y.kadin, yuru: this.t * 9 * hiz + y.faz });
    }
  },

  ciraklariCiz: function () {
    var W = this.W, H = this.H, self = this;
    D.s.cirak.forEach(function (c, i) {
      var evX = 0.19 + i * 0.045, px, py, o = { ten: self.TEN[i], sac: '#2b1d14', ust: i ? '#2f7d57' : '#c0392b', alt: '#2c3a55' };
      if (c.mesgul > 0 && c.hedef) {
        var ilerle = 1 - c.mesgul / (c.toplam || 1), git = ilerle < 0.5;
        var k = git ? ilerle * 2 : (1 - ilerle) * 2;
        px = (evX + (self.dukkanX(c.hedef) - evX) * k) * W; py = H * (0.69 - 0.12 * k);
        o.yuru = self.t * 14; o.tepsi = git;
      } else { px = evX * W; py = H * 0.69; o.oturuyor = false; }
      self.insan(px, py, H * 0.125, o);
      self.x.fillStyle = '#fff'; self.x.font = '700 ' + Math.round(H * 0.026) + 'px sans-serif'; self.x.textAlign = 'center';
      self.x.strokeStyle = 'rgba(0,0,0,.55)'; self.x.lineWidth = 3; self.x.strokeText(c.ad, px, py - H * 0.135); self.x.fillText(c.ad, px, py - H * 0.135);
    });
    if (D.s.benMesgul > 0) {
      var il = 1 - D.s.benMesgul / (D.s.benToplam || 1), kk = il < 0.5 ? il * 2 : (1 - il) * 2;
      self.insan((0.5 + (Math.sin(il * 3) * 0.1)) * W, H * (0.67 - 0.12 * kk), H * 0.13, { ten: '#e0ac7e', sac: '#1a1a1a', ust: '#fff', alt: '#2c2c34', yuru: self.t * 14, tepsi: il < 0.5 });
    }
  },

  tabureCiz: function () {
    var x = this.x, W = this.W, H = this.H, self = this, s = D.s, n = s.yuk.tabure;
    var oturan = {};
    s.siparis.forEach(function (sp) { if (sp.tip === 'tabure') oturan[sp.koltuk] = sp; });
    for (var i = 0; i < n; i++) {
      var px = this.tabureX(i) * W, py = H * 0.7;
      x.fillStyle = '#7b4a2b'; x.fillRect(px - H * 0.004, py - H * 0.06, H * 0.008, H * 0.06);
      x.fillStyle = '#a5652a'; x.beginPath(); x.ellipse(px, py - H * 0.06, H * 0.03, H * 0.01, 0, 0, 7); x.fill();
      var sp = oturan[i];
      if (!sp) continue;
      var g = sp.gorunum;
      this.insan(px, py - H * 0.045, H * 0.19, { ten: this.TEN[g % 4], sac: this.SAC[g % 6], ust: this.KIYAFET[(g * 3 + i) % 8], alt: '#2c2c34', kadin: sp.c === 'k', oturuyor: true, kasket: sp.c === 'e' && g % 3 === 0, el: sp.durum === 'bekle' ? Math.sin(this.t * 5 + i) * 0.4 : undefined });
      if (sp.durum === 'iciyor') { x.fillStyle = '#9c2f14'; x.fillRect(px + H * 0.03, py - H * 0.12, H * 0.012, H * 0.022); }
    }
    /* ayaküstü müşteriler sağda bekler */
    var j = 0;
    s.siparis.forEach(function (sp) {
      if (sp.tip !== 'yolcu') return;
      var g = sp.gorunum;
      self.insan((0.69 + j * 0.06) * W, H * 0.7, H * 0.18, { ten: self.TEN[g % 4], sac: self.SAC[(g + 2) % 6], ust: self.KIYAFET[(g * 5) % 8], alt: '#3a4a66', kadin: sp.c === 'k', el: Math.sin(self.t * 5 + j) * 0.4 });
      j++;
    });
  },

  tezgahCiz: function (aksam) {
    var x = this.x, W = this.W, H = this.H, s = D.s, o = SIM.ocak();
    /* direkler ve tente */
    x.fillStyle = '#b5651d'; x.fillRect(0, 0, W * 0.012, H * 0.74); x.fillRect(W * 0.988, 0, W * 0.012, H * 0.74);
    var dilim = W / 16;
    for (var i = 0; i < 16; i++) {
      x.fillStyle = i % 2 ? '#fdf6e9' : '#c62828';
      x.beginPath(); x.moveTo(i * dilim, 0); x.lineTo((i + 1) * dilim, 0); x.lineTo((i + 1) * dilim, H * 0.075); x.arc(i * dilim + dilim / 2, H * 0.075, dilim / 2, 0, Math.PI); x.closePath(); x.fill();
    }
    /* tahta servis rafı ve mermer tezgâh */
    x.fillStyle = '#c9762f'; this.yuvarlak(W * 0.26, H * 0.695, W * 0.5, H * 0.03, 4); x.fill();
    var m = x.createLinearGradient(0, H * 0.74, 0, H);
    m.addColorStop(0, '#e9e1da'); m.addColorStop(1, '#cfc4ba');
    x.fillStyle = m; x.fillRect(0, H * 0.74, W, H * 0.26);
    x.fillStyle = '#8a4a1c'; x.fillRect(0, H * 0.735, W, H * 0.012);

    /* ocak + demlik */
    var cx = W * 0.105, taban = H * 0.74, boy = H * (0.125 + s.ocak * 0.008);
    x.fillStyle = '#b9c2cc'; this.yuvarlak(cx - boy * 0.75, taban - boy * 0.2, boy * 1.5, boy * 0.2, 4); x.fill();
    var ates = 0.6 + Math.sin(this.t * 12) * 0.2;
    x.fillStyle = 'rgba(60,140,255,' + ates + ')'; x.fillRect(cx - boy * 0.35, taban - boy * 0.24, boy * 0.7, boy * 0.05);
    x.fillStyle = s.ocak >= 3 ? '#c9a227' : '#aeb7c2';
    this.yuvarlak(cx - boy * 0.5, taban - boy * 0.85, boy, boy * 0.62, boy * 0.2); x.fill();
    x.strokeStyle = '#2a2a2a'; x.lineWidth = boy * 0.07; x.beginPath(); x.arc(cx - boy * 0.55, taban - boy * 0.55, boy * 0.2, Math.PI * 0.5, Math.PI * 1.5); x.stroke();
    x.fillStyle = s.ocak >= 3 ? '#c9a227' : '#aeb7c2'; x.beginPath(); x.moveTo(cx + boy * 0.45, taban - boy * 0.5); x.lineTo(cx + boy * 0.85, taban - boy * 0.75); x.lineTo(cx + boy * 0.85, taban - boy * 0.66); x.lineTo(cx + boy * 0.45, taban - boy * 0.32); x.fill();
    /* üst demlik: içindeki dem seviyesi görünür */
    var dx = cx - boy * 0.34, dy = taban - boy * 1.36, dw = boy * 0.68, dh = boy * 0.5;
    x.fillStyle = '#e07b2a'; this.yuvarlak(dx, dy, dw, dh, boy * 0.16); x.fill();
    var oran = s.demleniyor > 0 ? 1 - s.demleniyor / o.sure : s.dem / o.kap;
    x.save(); this.yuvarlak(dx + 3, dy + 3, dw - 6, dh - 6, boy * 0.12); x.clip();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(dx, dy, dw, dh);
    x.fillStyle = s.demleniyor > 0 ? '#d9a066' : (s.demYas > 150 ? '#4a2a1a' : '#8e1f0c');
    x.fillRect(dx, dy + dh * (1 - oran), dw, dh * oran);
    x.restore();
    x.fillStyle = '#b85f1c'; x.beginPath(); x.arc(cx, dy, boy * 0.06, 0, 7); x.fill();
    x.fillStyle = '#e07b2a'; x.beginPath(); x.moveTo(dx + dw - 2, dy + dh * 0.5); x.lineTo(dx + dw + boy * 0.3, dy + dh * 0.15); x.lineTo(dx + dw + boy * 0.3, dy + dh * 0.3); x.lineTo(dx + dw - 2, dy + dh * 0.8); x.fill();
    /* buhar */
    if (s.demleniyor > 0 || s.dem > 0) {
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2;
      for (var b = 0; b < 3; b++) {
        var f = (this.t * 0.6 + b * 0.33) % 1;
        x.globalAlpha = 1 - f; x.beginPath(); x.arc(cx + (b - 1) * boy * 0.18 + Math.sin(this.t * 2 + b) * 4, dy - f * boy * 0.5, 3 + f * 5, 0, 7); x.stroke();
      }
      x.globalAlpha = 1;
    }
  },

  yagmurCiz: function (dt) {
    var x = this.x, W = this.W, H = this.H;
    while (this.damlalar.length < 70) this.damlalar.push({ x: Math.random(), y: Math.random(), h: 0.9 + Math.random() * 0.6 });
    x.strokeStyle = 'rgba(220,235,255,.55)'; x.lineWidth = 1.2; x.beginPath();
    this.damlalar.forEach(function (d) {
      d.y += d.h * dt * 1.4; d.x -= dt * 0.12;
      if (d.y > 0.72) { d.y = -0.05; d.x = Math.random() * 1.1; }
      x.moveTo(d.x * W, d.y * H); x.lineTo(d.x * W - 4, d.y * H + 12);
    });
    x.stroke();
  },

  balonlariCiz: function (dt) {
    var x = this.x, W = this.W, H = this.H;
    for (var i = this.balonlar.length - 1; i >= 0; i--) {
      var b = this.balonlar[i];
      b.kalan -= dt;
      if (b.kalan <= 0) { this.balonlar.splice(i, 1); continue; }
      x.font = '700 ' + Math.round(H * 0.034) + 'px sans-serif'; x.textAlign = 'center';
      var w = x.measureText(b.m).width + 18, h = H * 0.058;
      var px = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, b.x * W)), py = b.y * H - (1 - b.kalan / b.top) * 10;
      x.globalAlpha = Math.min(1, b.kalan * 2.5);
      x.fillStyle = '#fffdf5'; this.yuvarlak(px - w / 2, py - h, w, h, 9); x.fill();
      x.strokeStyle = '#7b4a2b'; x.lineWidth = 1.5; x.stroke();
      x.beginPath(); x.moveTo(px - 6, py - 1); x.lineTo(px, py + 8); x.lineTo(px + 6, py - 1); x.fillStyle = '#fffdf5'; x.fill();
      x.fillStyle = '#3a2412'; x.fillText(b.m, px, py - h * 0.3);
      x.globalAlpha = 1;
    }
  }
};

if (typeof window !== 'undefined') window.SAHNE = SAHNE;
