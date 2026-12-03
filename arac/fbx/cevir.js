/* Rocketbox FBX → GLB. Dönüştürme başsız Chrome içinde three.js ile yapılır (FBXLoader + GLTFExporter). */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('/home/claude/cay/test/node_modules/puppeteer-core');
const KOK = { '/three/': '/home/claude/cay/test/node_modules/three/', '/rb/': '/home/claude/rb/repo/Assets/', '/': __dirname + '/' };
const [,, is, ...arg] = process.argv;
(async () => {
  const sun = http.createServer((i, y) => {
    const p = decodeURIComponent(i.url.split('?')[0]);
    const on = Object.keys(KOK).find(k => p.startsWith(k));
    const d = path.join(KOK[on], path.normalize(p.slice(on.length)));
    if (!d.startsWith(KOK[on]) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { y.writeHead(404); y.end(); return; }
    y.writeHead(200, { 'Content-Type': d.endsWith('.html') ? 'text/html' : d.endsWith('.js') ? 'application/javascript' : 'application/octet-stream' });
    fs.createReadStream(d).pipe(y);
  });
  await new Promise(r => sun.listen(0, '127.0.0.1', r));
  const t = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], protocolTimeout: 600000 });
  const s = await t.newPage();
  s.on('pageerror', e => console.log('SAYFA HATASI', e.message));
  await s.goto('http://127.0.0.1:' + sun.address().port + '/sayfa.html');
  await s.waitForFunction('window.hazir === true');
  if (is === 'avatar') {
    const [cikti, boyut, ...yollar] = arg;
    fs.mkdirSync(cikti, { recursive: true });
    for (const yol of yollar) {
      const ad = path.basename(yol);
      const r = await s.evaluate((u, d, b) => window.avatar(u, d, b), '/rb/Avatars/' + yol + '/Export/' + ad + '.fbx', '/rb/Avatars/' + yol + '/Textures/', Number(boyut));
      fs.writeFileSync(path.join(cikti, ad + '.glb'), Buffer.from(r.veri, 'base64'));
      console.log(ad, Math.round(r.veri.length * 0.75 / 1024) + ' KB', JSON.stringify(r.bilgi));
    }
  } else {
    const [cikti, onek] = arg;
    const klasor = '/home/claude/rb/repo/Assets/Animations/';
    const liste = [];
    for (const k of fs.readdirSync(klasor)) for (const f of fs.readdirSync(klasor + k)) if (f.startsWith(onek + '_')) liste.push([f.replace('.max.fbx', '').slice(2), '/rb/Animations/' + k + '/' + f]);
    const r = await s.evaluate(l => window.animasyonlar(l), liste);
    fs.writeFileSync(cikti, Buffer.from(r.veri, 'base64'));
    console.log(r.bilgi.join('\n')); console.log(cikti, Math.round(r.veri.length * 0.75 / 1024) + ' KB');
  }
  await t.close(); sun.close();
})().catch(e => { console.error(e); process.exit(1); });
