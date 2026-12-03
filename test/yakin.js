/* Karakterlere yakından bakar: model ve animasyon ayarı için. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('puppeteer-core');
const VARLIK = path.join(__dirname, '..', 'app', 'src', 'main', 'assets'), CIKTI = path.join(__dirname, 'cikti');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const sun = http.createServer((i, y) => {
    let p = decodeURIComponent(i.url.split('?')[0]); if (p === '/') p = '/index.html';
    const d = path.join(VARLIK, path.normalize(p));
    if (!d.startsWith(VARLIK) || !fs.existsSync(d)) { y.writeHead(404); y.end(); return; }
    y.writeHead(200, { 'Content-Type': TIP[path.extname(d)] || 'application/octet-stream' }); y.end(fs.readFileSync(d));
  });
  await new Promise(r => sun.listen(0, '127.0.0.1', r));
  const t = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = await t.newPage();
  s.on('pageerror', e => console.log('HATA', e.message));
  s.on('console', m => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
  await s.setViewport({ width: 873, height: 393, deviceScaleFactor: 2 });
  await s.evaluateOnNewDocument(t => { window.TASI_AN = t; }, Number(process.env.TASI || 3));
  await s.goto('http://127.0.0.1:' + sun.address().port + '/', { waitUntil: 'load' });
  await bekle(2500);
  await s.evaluate((kod) => {
    OYUN.basla(true); UI.modalKapat();
    const st = D.s; st.sev = 6; st.yuk.tabure = 5; st.dem = 10; st.para = 50000;
    SIM.iseAl('cirak'); SIM.iseAl('cirak');
    const a = SIM.siparisAc('tabure'); const b = SIM.siparisAc('tabure'); b.durum = 'iciyor'; b.kalan = 99; const c = SIM.siparisAc('tabure'); c.kalan = c.sure * 0.2;
    SIM.siparisAc('yolcu'); SIM.siparisAc('esnaf', VERI.esnaf[0]); SIM.siparisAc('esnaf', VERI.esnaf[2]);
    st.durak = false; st.hiz = 1; SIM.siparisUret = function () {};
    document.getElementById('oyun').style.display = 'none';
    if (kod) eval(kod);
  }, process.env.KOD || '');
  await bekle(Number(process.env.BEKLE || 4500));
  const kam = (process.env.KAM || '0,1.9,5.2,0,1.2,1.5').split(',').map(Number);
  await s.evaluate(k => { SAHNE.kamera.position.set(k[0], k[1], k[2]); SAHNE.kamera.lookAt(k[3], k[4], k[5]); SAHNE.boyutla = function () {}; }, kam);
  await bekle(700);
  await s.screenshot({ path: path.join(CIKTI, (process.env.AD || 'yakin') + '.png') });
  console.log(await s.evaluate(() => JSON.stringify({ uc: !!SAHNE.uc, yaya: SAHNE.yayalar.length, model: SAHNE.yayalar.filter(k => k.model).length })));
  await t.close(); sun.close();
})().catch(e => { console.error(e); process.exit(1); });
