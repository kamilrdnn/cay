/* Oyunu başsız Chrome'da açar, oynatır, ekran görüntüsü alır ve konsol hatalarını denetler. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('puppeteer-core');
const VARLIK = path.join(__dirname, '..', 'app', 'src', 'main', 'assets'), CIKTI = path.join(__dirname, 'cikti');
const TIP = { '.mjs': 'application/javascript', '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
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
  const t = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const s = await t.newPage();
  const hatalar = [];
  s.on('pageerror', e => hatalar.push(String(e.message)));
  s.on('console', m => { if (m.type() === 'error' && !/update\.json|ERR_|Failed to load/.test(m.text())) hatalar.push(m.text()); });
  await s.setViewport({ width: 873, height: 393, deviceScaleFactor: 2, isMobile: true, hasTouch: true, isLandscape: true });
  await s.goto('http://127.0.0.1:' + sun.address().port + '/', { waitUntil: 'load' });
  await bekle(500);
  const cek = async ad => { await bekle(250); await s.screenshot({ path: path.join(CIKTI, ad + '.png') }); console.log('  📷 ' + ad); };

  console.log('  sahne: ' + await s.evaluate(() => (window.SAHNE && SAHNE.uc ? '3B' : '2B')));
  await cek('0-acilis');
  await s.evaluate(() => { OYUN.basla(true); });
  await cek('1-hosgeldin');
  await s.evaluate(() => { UI.modalKapat(); });
  await cek('2-bos');

  /* gerçek dokunuşla: demle → DEM DEM SU */
  await s.tap('#caydanlik');
  await s.evaluate(() => { for (let i = 0; i < 120; i++) SIM.tik(0.25); });
  await s.tap('.yuvar.dem'); await s.tap('.yuvar.dem'); await s.tap('.yuvar.su');
  const tezgah = await s.evaluate(() => D.s.tezgah.join(','));
  console.log('  tezgâh: ' + tezgah);
  if (tezgah.indexOf('demli') < 0) hatalar.push('dokunuşla demli çay yapılamadı: ' + tezgah);

  /* dolu bir sahne kur */
  await s.evaluate(() => {
    const st = D.s;
    st.para = 48500; st.sev = 6; st.puan = VERI.seviyePuan(5) + 900; st.yuk.tabure = 6; st.yuk.tezgah = 9; st.gun = 12; st.dk = 11 * 60 + 22;
    st.ocak = 3; st.dem = 52; st.su = 40; st.tost = 2; st.yuk.bardak = 36; st.temiz = 14; st.kirli = 5;
    for (const k in st.stok) st.stok[k] = 40;
    SIM.iseAl('cirak'); SIM.iseAl('cirak'); SIM.iseAl('bulasikci');
    st.esnaf.berber.borc = 310; st.esnaf.emlakci.borc = 890; st.esnaf.kuyumcu.tanisma = 5; st.esnaf.berber.tanisma = 4;
    SIM.rnd = Math.random;
    const a = SIM.siparisAc('esnaf', VERI.esnaf[4]); a.kalem = ['acik', 'demli']; a.veresiye = true;
    const b = SIM.siparisAc('esnaf', VERI.esnaf[1]); b.kalem = ['tavsan', 'muz'];
    const t1 = SIM.siparisAc('tabure'); t1.kalem = ['acik']; t1.kalan = t1.sure * 0.2;
    SIM.siparisAc('tabure'); SIM.siparisAc('yolcu');
    const ic = SIM.siparisAc('tabure'); ic.durum = 'iciyor'; ic.kalan = 60;
    st.tezgah = ['acik', 'demli', 'kasarli', 'kivi'];
    st.gozler = [{ tur: 'sucuklu', kalan: 4, bekle: 0, yanik: false }, { tur: 'kasarli', kalan: 0, bekle: 0, yanik: false }];
    st.aktif = { dem: 2, limon: 1, toz: null }; st.temiz--;
    st.cirak[0].mesgul = 6; st.cirak[0].toplam = 14; st.cirak[0].hedef = 'terzi';
    UI.tazele();
  });
  await bekle(9000);
  await cek('3-oyun');
  for (const sk of ['toptanci', 'dukkan', 'personel', 'sube', 'defter', 'ayar']) {
    await s.evaluate(k => { if (k === 'sube') { SIM.subeAc('pasaj'); SIM.subeIse('pasaj', 'usta', 1); SIM.subeIse('pasaj', 'cirak', 1); } UI.menu(k); }, sk);
    await cek('4-' + sk);
  }
  /* menü düğmesine gerçek tıklama */
  await s.evaluate(() => UI.menu('dukkan'));
  const once = await s.evaluate(() => D.s.yuk.tabure);
  await s.evaluate(() => { const b = [...document.querySelectorAll('#modalIc .satir')].find(x => x.textContent.includes('Tabure')).querySelector('button'); b.click(); });
  if (await s.evaluate(() => D.s.yuk.tabure) !== once + 1) hatalar.push('tabure düğmesi çalışmadı');
  await s.evaluate(() => { UI.modalKapat(); D.s.olay = 'yagmur'; D.s.dk = 18.5 * 60; });
  await bekle(2500);
  await cek('5-yagmur-aksam');
  await s.waitForFunction(() => Object.keys(SES.tampon).length >= 120, { timeout: 60000 }).catch(() => {});
  const sesSay = await s.evaluate(() => Object.keys(SES.tampon).length);
  console.log('  yüklenen ses dosyası: ' + sesSay);
  if (sesSay < 100) hatalar.push('ses dosyaları yüklenmedi: ' + sesSay);
  if (!(await s.evaluate(() => { SES.sonLaf = 0; SES.calisiyor = false; return SES.konus([SES.sec('musteriE', 1)], true); }))) hatalar.push('diyalog çalınamadı');
  /* hazır siparişe dokun */
  const kasa = await s.evaluate(() => D.s.para + SIM.toplamBorc());
  await s.evaluate(() => { document.querySelector('.kart.hazir').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); });
  if (await s.evaluate(() => D.s.para + SIM.toplamBorc()) <= kasa) hatalar.push('karta dokununca teslim olmadı');
  await s.evaluate(() => { D.s.dk = VERI.GUN_SON - 0.1; SIM.tik(0.1); });
  await cek('6-gunsonu');
  await s.evaluate(() => OYUN.yeniGun());
  await bekle(1500);
  await cek('7-yenigun');

  await t.close(); sun.close();
  if (hatalar.length) { console.log('HATALAR:\n' + hatalar.join('\n')); process.exit(1); }
  console.log('Ekran testi geçti');
})().catch(e => { console.error(e); process.exit(1); });
