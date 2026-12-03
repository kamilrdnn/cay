/* Çay Ocağı — başsız motor testi: bot birkaç gün oynar, tutarlılık denetlenir */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const A = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'js') + '/';
const depo = {};
const sandbox = { console, localStorage: { getItem: k => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: k => { delete depo[k]; } } };
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);
vm.runInContext('var UI={bildir:function(){}};', ctx);
['veri.js', 'durum.js', 'sim.js'].forEach(f => vm.runInContext(fs.readFileSync(A + f, 'utf8'), ctx, { filename: f }));
const D = vm.runInContext('D', ctx), SIM = vm.runInContext('SIM', ctx), VERI = vm.runInContext('VERI', ctx);

let hata = 0;
const bekle = (kosul, ad) => { if (!kosul) { hata++; console.log('  ✗ ' + ad); } else console.log('  ✓ ' + ad); };

/* tohumlu rastgele: sonuçlar tekrarlanabilir */
let tohum = 12345;
SIM.rnd = () => { tohum = (tohum * 1664525 + 1013904223) % 4294967296; return tohum / 4294967296; };

function bardakSay() {
  const s = D.s;
  let n = s.temiz + s.kirli + (s.aktif ? 1 : 0);
  s.tezgah.forEach(k => { if (SIM.bardakliMi(k)) n++; });
  s.donus.forEach(d => { n += d.n; });
  return n;
}

function yap(k) {
  const s = D.s, u = VERI.urunler[k];
  if (u.tur === 'tost') return;
  if (u.tur === 'hazir') { if ((s.stok[k] || 0) < 1) SIM.stokAl(k); SIM.hazirKoy(k); return; }
  if (u.tur === 'oralet') { if (SIM.tozKoy(k)) SIM.suBas(); else if (s.aktif) SIM.bardakDok(); return; }
  for (let i = 0; i < u.dem; i++) if (!SIM.demBas()) { if (s.aktif) SIM.bardakDok(); return; }
  if (u.limon) SIM.limonKoy();
  if (!SIM.suBas() && s.aktif) SIM.bardakDok();
}

function bot() {
  const s = D.s;
  if (s.benMesgul > 0) return;
  if (s.dem < 3 && s.demleniyor <= 0) { if (s.stok.cay < 1) SIM.stokAl('cay'); SIM.demle(); }
  while (s.kirli > 0 && s.temiz < 4) SIM.yika();
  for (const k in s.stok) if (s.stok[k] < 3 && k !== 'cay' && s.para > 400 && SIM.urunAcik(k in VERI.urunler ? k : 'acik')) SIM.stokAl(k);
  for (let i = 0; i < s.gozler.length; i++) if (s.gozler[i].kalan <= 0) { SIM.tostAl(i); break; }
  const sp = s.siparis.filter(x => x.durum === 'bekle').sort((a, b) => a.kalan - b.kalan)[0];
  /* kaçan siparişten artan ürünler tezgâhı tıkamasın */
  if (s.tezgah.length >= s.yuk.tezgah - 1) { const lazim = [].concat(...s.siparis.filter(x => x.durum === 'bekle').map(x => x.kalem)); const fazla = s.tezgah.findIndex(k => lazim.indexOf(k) < 0); if (fazla >= 0) SIM.tezgahAt(fazla); }
  if (!sp) return;
  const eksik = SIM.eksikler(sp);
  if (!eksik.length) { SIM.teslim(sp.id); return; }
  const k = eksik[0];
  if (VERI.urunler[k].tur === 'tost') {
    if (!s.gozler.some(g => g.tur === k)) SIM.tostKoy(k);
    const diger = eksik.filter(x => VERI.urunler[x].tur !== 'tost')[0];
    if (diger) yap(diger);
  } else yap(k);
}

console.log('1) Temel akış');
D.yeni();
bekle(SIM.demBas() === false, 'dem yokken DEM basılamaz');
bekle(SIM.demle() === true && D.s.demleniyor > 0, 'demleme başlar');
SIM.tik(VERI.ocaklar[0].sure + 0.1);
bekle(D.s.dem === VERI.ocaklar[0].kap, 'dem kapasite kadar dolar');
SIM.demBas(); SIM.demBas(); SIM.suBas();
bekle(D.s.tezgah[0] === 'demli' && D.s.dem === VERI.ocaklar[0].kap - 2, 'iki dem + su = demli çay');
SIM.tozKoy('kivi'); SIM.suBas();
bekle(D.s.tezgah[1] === 'kivi', 'oralet + su = kivi oralet');
SIM.demBas(); SIM.limonKoy(); SIM.suBas();
bekle(D.s.tezgah[2] === 'limonlu', 'dem + limon = limonlu çay');
bekle(bardakSay() === D.s.yuk.bardak, 'bardak sayısı korunur');
SIM.tostKoy('kasarli'); SIM.tik(VERI.tostcular[0].sure + 0.1);
bekle(SIM.tostAl(0) && D.s.tezgah.indexOf('kasarli') >= 0, 'tost pişer ve tezgâha gelir');

console.log('2) Sipariş ve veresiye');
D.s.siparis = [];
let sp = SIM.siparisAc('esnaf', VERI.esnaf[0]);
sp.kalem = ['demli']; sp.veresiye = true;
const p0 = D.s.para;
bekle(SIM.teslim(sp.id), 'esnaf siparişi teslim edilir');
bekle(D.s.esnaf.berber.borc === 15 && D.s.benMesgul > 0, 'veresiye deftere yazılır, çırak yokken usta gider');
bekle(D.s.para >= p0 && D.s.para < p0 + 15, 'veresiyede yalnızca bahşiş kasaya girer');
D.s.benMesgul = 0; D.s.para = 9999;
SIM.iseAl('cirak'); SIM.iseAl('cirak');
bekle(D.s.cirak.length === 2 && SIM.iseAl('cirak') === false, 'en fazla iki çırak');
sp = SIM.siparisAc('esnaf', VERI.esnaf[1]); sp.kalem = ['kivi'];
SIM.teslim(sp.id);
bekle(D.s.benMesgul === 0 && D.s.cirak[0].mesgul > 0, 'çırak varken tepsiyi çırak götürür');
D.s.siparis = []; D.s.itibar = 100; for (let i = 0; i < 4000; i++) SIM.siparisUret(1);
bekle(D.s.siparis.filter(x => x.durum === 'bekle').length === SIM.siparisUst() && SIM.siparisUst() <= 5, 'aynı anda en çok ' + SIM.siparisUst() + ' sipariş bekler');
D.s.siparis = []; D.s.su = 0; D.s.dem = 5; SIM.demBas();
bekle(SIM.suBas() === true, 'su sınırsız');
const once = VERI.ocaklar[0].sure;
D.s.para = 99999; SIM.ocakAl();
bekle(SIM.ocak().sure < once && SIM.ocak().kap > VERI.ocaklar[0].kap, 'ocak yükseltmesi süreyi kısaltır, kapasiteyi artırır');
const t0 = D.s.yuk.tabure; SIM.yukselt('tabure');
bekle(D.s.yuk.tabure === t0 + 1, 'tabure artar');

console.log('3) Bot 21 gün oynar');
D.yeni(); tohum = 777;
let gunler = [];
for (let adim = 0; adim < 21 * 2200 && D.s.gun <= 21; adim++) {
  if (D.s.gunSonu) {
    const r = D.s.gunSonu; gunler.push(r);
    const s = D.s;
    /* gün sonu yatırımları */
    for (const id in s.esnaf) if (s.esnaf[id].borc > 150) SIM.iste(id);
    if (s.kalfa < 1 && s.para > 9000) SIM.iseAl('kalfa');
    if (s.cirak.length < 2 && s.para > 2500) SIM.iseAl('cirak');
    if (s.bulasikci < 1 && s.para > 3000) SIM.iseAl('bulasikci');
    if (VERI.ocaklar[s.ocak + 1] && s.para > VERI.ocaklar[s.ocak + 1].fiyat * 1.6) SIM.ocakAl();
    if (VERI.tostcular[s.tost + 1] && s.para > VERI.tostcular[s.tost + 1].fiyat * 2) SIM.tostcuAl();
    ['tabure', 'tezgah', 'bardak', 'tabela'].forEach(k => { if (s.para > SIM.yukFiyat(k) * 3) SIM.yukselt(k); });
    VERI.subeler.forEach(b => { if (!s.subeler[b.id] && s.sev >= b.sev && s.para > b.fiyat * 1.3) { SIM.subeAc(b.id); SIM.subeIse(b.id, 'usta', 1); SIM.subeIse(b.id, 'cirak', 1); } });
    for (const k of ['ekmek', 'kasar', 'sucuk', 'salam', 'limon', 'cay']) if (s.stok[k] < 10 && s.para > 800) SIM.stokAl(k);
    if (bardakSay() !== s.yuk.bardak) { hata++; console.log('  ✗ bardak sayısı bozuldu gün ' + s.gun + ': ' + bardakSay() + '/' + s.yuk.bardak); }
    SIM.yeniGun();
    continue;
  }
  bot(); SIM.tik(0.25);
}
const son = gunler[gunler.length - 1];
gunler.filter((_, i) => i % 4 === 0 || i === gunler.length - 1).forEach(r => console.log('    gün ' + r.gun + ': ciro ' + r.ciro + ' servis ' + r.servis + ' kaçan ' + r.kacan + ' net ' + Math.round(r.net) + ' kasa ' + Math.round(r.para) + ' defter ' + r.borc));
console.log('    seviye ' + D.s.sev + ' · itibar ' + Math.round(D.s.itibar) + ' · ocak ' + SIM.ocak().ad + ' · şube ' + Object.keys(D.s.subeler).length);
bekle(gunler.length >= 20, '20+ gün tamamlandı');
bekle(Number.isFinite(D.s.para) && D.s.para > 1500, 'kasa büyüdü, sayı bozulmadı');
bekle(D.s.sev >= 4, 'seviye ilerledi');
bekle(gunler.some(r => r.gorevOdul > 0), 'görev ödülü kazanıldı');
bekle(gunler.some(r => r.enSeri >= 5), 'seri oluştu');
bekle(son.servis > gunler[0].servis, 'iş hacmi arttı');
D.kaydet(); const kopya = JSON.stringify(D.s);
bekle(D.yukle() && JSON.stringify(D.s) === kopya, 'kayıt geri yüklenir');

console.log(hata ? '\n' + hata + ' HATA' : '\nTüm testler geçti');
process.exit(hata ? 1 : 0);
