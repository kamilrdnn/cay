/* Çay Ocağı — üç boyutlu çarşı sahnesi (three.js). WebGL açılmazsa sahne.js içindeki iki boyutlu sahne kalır. */
import * as T from 'three';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from './jsm/utils/SkeletonUtils.js';
import { MeshoptDecoder } from './jsm/libs/meshopt_decoder.module.js';

const TEN = [0xf1c9a5, 0xe0ac7e, 0xc98d5e, 0xf5d5b8, 0xd9a273];
const SAC = [0x2b1d14, 0x4a3323, 0x8a8a8a, 0xd9d9d9, 0x1a1a1a, 0x6b4a2b, 0x9a5a2a];
const UST = [0x3b6ea5, 0xb3394a, 0x2f7d57, 0xc58a2a, 0x5b4b8a, 0x44505c, 0xa34d7a, 0xe8e2d4, 0x2a8fb5, 0x8a5a3a];
const ALT = [0x2c2c34, 0x3a4a66, 0x5a4a3a, 0x22252b, 0x4a5560];
const DUVAR = ['#f2d9b8', '#e9c3a8', '#f4e2c4', '#e3cdb4', '#f0cfae', '#ead6bd'];
const rs = d => d[Math.floor(Math.random() * d.length)];
const rr = (a, b) => a + Math.random() * (b - a);

/* paylaşılan geometri ve malzemeler: çizim yükü düşük kalsın */
const G = {
  govde: new T.CapsuleGeometry(0.2, 0.34, 4, 10), bas: new T.SphereGeometry(0.2, 14, 12),
  sac: new T.SphereGeometry(0.212, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), uzunSac: new T.CapsuleGeometry(0.19, 0.2, 4, 10),
  kol: new T.CapsuleGeometry(0.062, 0.36, 3, 8), bacak: new T.CapsuleGeometry(0.078, 0.44, 3, 8),
  el: new T.SphereGeometry(0.068, 8, 8), ayak: new T.BoxGeometry(0.13, 0.08, 0.24), goz: new T.SphereGeometry(0.024, 6, 6),
  etek: new T.CylinderGeometry(0.2, 0.3, 0.42, 12), kasket: new T.CylinderGeometry(0.21, 0.22, 0.07, 12), siper: new T.BoxGeometry(0.22, 0.025, 0.14),
  biyik: new T.BoxGeometry(0.15, 0.035, 0.03), golge: new T.CircleGeometry(0.34, 16), tepsi: new T.CylinderGeometry(0.2, 0.2, 0.02, 14),
  bardak: new T.CylinderGeometry(0.035, 0.03, 0.09, 8), onluk: new T.BoxGeometry(0.34, 0.5, 0.03), burun: new T.SphereGeometry(0.03, 6, 6)
};
const malz = {};
const M = renk => malz[renk] || (malz[renk] = new T.MeshLambertMaterial({ color: renk }));
const golgeM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });

function parca(geo, renk, x, y, z, ebeveyn) {
  const m = new T.Mesh(geo, M(renk));
  m.position.set(x || 0, y || 0, z || 0);
  if (ebeveyn) ebeveyn.add(m);
  return m;
}

/* ---------- gerçekçi 3B insan modelleri (Microsoft Rocketbox, MIT) ---------- */
const MOD = { hazir: false, sahne: {}, klip: { m: {}, f: {} }, boy: {} };
const ERKEK = ['Male_Adult_02', 'Male_Adult_03', 'Male_Adult_05', 'Male_Adult_06', 'Male_Adult_08', 'Male_Adult_13', 'Male_Adult_14', 'Wood_Male_01', 'Business_Male_07'];
const KADIN = ['Female_Adult_01', 'Female_Adult_02', 'Female_Adult_05', 'Female_Adult_06', 'Female_Adult_09', 'Female_Adult_14', 'Female_Adult_15'];
const OZEL = ['Business_Male_02', 'Business_Male_06', 'Business_Female_03', 'Medical_Male_01', 'Medical_Female_02', 'Construction_Male_02', 'Male_Adult_09', 'Male_Adult_11'];
const ESNAF_MODEL = { berber: 'Business_Male_06', kuyumcu: 'Business_Male_02', terzi: 'Business_Female_03', firin: 'Medical_Male_01', emlakci: 'Business_Male_07', ayakkabi: 'Male_Adult_05',
  kirtasiye: 'Female_Adult_09', eczane: 'Medical_Female_02', manav: 'Wood_Male_01', nalbur: 'Construction_Male_02', tuhafiye: 'Female_Adult_06', avukat: 'Male_Adult_03' };
const UST_KEMIK = /Spine|Neck|Head|Clavicle|UpperArm|Forearm|Hand/;
const BOS_KLIP = ['idle_neutral_01', 'idle_look_around_01', 'idle_waiting_01', 'idle_neutral_01', 'idle_scratch_head_01', 'idle_yawn_01', 'cell_phone_textmessage', 'idle_look_around_01'];
const OTUR_KLIP = ['sit_chair_idle_neutral_01', 'sit_chair_idle_look_around', 'sit_chair_idle_waiting_01'];
const DONGU = { walk_neutral_01: 1, walk_stroll_01: 1, run_neutral_01: 1, kos_tasi: 1, yuru_tasi: 1 };
const TASI_AN = (typeof window !== 'undefined' && window.TASI_AN) || 1.0;

async function modelleriYukle() {
  const y = new GLTFLoader(); y.setMeshoptDecoder(MeshoptDecoder);
  const al = ad => new Promise((tamam, hata) => y.load('models/' + ad + '.glb', tamam, undefined, hata));
  for (const c of ['m', 'f']) {
    const an = await al('anim_' + c), K = MOD.klip[c];
    an.animations.forEach(k => { K[k.name] = k; });
    /* otururken çay içme ve el sallama: bacaklar oturma klibinden, gövde ve kollar diğer klipten */
    const parca = (kaynak, ad, ust) => { const k = K[kaynak].clone(); k.name = ad; k.tracks = k.tracks.filter(t => UST_KEMIK.test(t.name) === ust); K[ad] = k; };
    parca('sit_chair_idle_neutral_01', 'otur_alt', false);
    parca('drink_drinking', 'ic_ust', true);
    parca('wave_02', 'el_ust', true);
    /* tepsi taşıma: sağ kol, çay içme klibindeki "bardağı göğüs hizasında tutma" anından sabitlenir */
    const SAG = /_R_(Clavicle|UpperArm|Forearm|Hand)/;
    const tut = K.drink_drinking.clone(); tut.name = 'tasi_kol';
    tut.tracks = tut.tracks.filter(t => SAG.test(t.name)).map(t => {
      const n = t.getValueSize(); let i = 0;
      while (i < t.times.length - 1 && t.times[i] < TASI_AN) i++;
      const v = Array.from(t.values.slice(i * n, i * n + n));
      return new t.constructor(t.name, [0, 1], v.concat(v));
    });
    tut.resetDuration(); K.tasi_kol = tut;
    ['run_neutral_01', 'walk_neutral_01'].forEach((kaynak, j) => { const k = K[kaynak].clone(); k.name = j ? 'yuru_tasi' : 'kos_tasi'; k.tracks = k.tracks.filter(t => !SAG.test(t.name)); K[k.name] = k; });
  }
  await Promise.all(ERKEK.concat(KADIN, OZEL).map(async ad => {
    const g = await al(ad);
    g.scene.traverse(m => {
      if (!m.isMesh) return;
      const e = m.material;
      m.material = new T.MeshLambertMaterial({ map: e.map, color: e.color, alphaTest: e.alphaTest || 0, side: e.side });
      m.frustumCulled = false; m.castShadow = true;
    });
    MOD.sahne[ad] = g.scene;
    g.scene.updateMatrixWorld(true);
    const kutu = new T.Box3().setFromObject(g.scene);
    MOD.boy[ad] = Math.max(0.01, kutu.max.y - kutu.min.y);
  }));
  MOD.hazir = true;
}

function modelInsan(o) {
  const kadin = o.kadin !== undefined ? o.kadin : Math.random() < 0.4;
  const ad = o.model && MOD.sahne[o.model] ? o.model : rs(kadin ? KADIN : ERKEK);
  const kok = SkeletonUtils.clone(MOD.sahne[ad]);
  const g = new T.Group(), ic = new T.Group();
  g.add(ic); ic.add(kok);
  const cins = /Female/.test(ad) ? 'f' : 'm';
  ic.scale.setScalar((cins === 'f' ? 1.64 : 1.76) / MOD.boy[ad] * (o.boy || rr(0.96, 1.04)));
  const k = { model: true, g: g, ic: ic, kok: kok, cins: cins, mixer: new T.AnimationMixer(kok), akt: {}, acik: {},
    bas: kok.getObjectByName('Bip01_Head'), elR: kok.getObjectByName('Bip01_R_Hand'),
    faz: Math.random() * 6, mod: 'dur', konus: 0, bosAd: rs(BOS_KLIP), bosKalan: rr(3, 7), oturAd: rs(OTUR_KLIP), yuruAd: Math.random() < 0.3 ? 'walk_stroll_01' : 'walk_neutral_01' };
  const golge = new T.Mesh(G.golge, golgeM); golge.rotation.x = -Math.PI / 2; golge.position.y = 0.012; g.add(golge); k.golge = golge;
  golge.visible = !GOLGE.acik;
  const t = new T.Group(); t.position.set(0.05, 1.08, 0.36); g.add(t);
  parca(G.tepsi, 0xc9ccd1, 0, 0, 0, t).scale.setScalar(1.2); parca(G.bardak, 0x9c2f14, -0.1, 0.06, 0, t); parca(G.bardak, 0x9c2f14, 0.1, 0.06, 0.03, t); parca(G.bardak, 0xd98a3a, 0, 0.06, -0.1, t);
  t.visible = false; k.tepsi = t;
  const b = parca(G.bardak, 0x9c2f14, 0, 0, 0, g); b.scale.setScalar(1.1); b.visible = false; k.bardak = b;
  return k;
}

/* İstenen klip kümesini yumuşak geçişle oynatır; küme dışındakileri söndürür. */
function oynat(k, adlar, hiz) {
  const K = MOD.klip[k.cins];
  adlar.forEach(ad => {
    if (k.acik[ad] || !K[ad]) return;
    const a = k.akt[ad] || (k.akt[ad] = k.mixer.clipAction(K[ad]));
    a.reset(); a.setLoop(DONGU[ad] ? T.LoopRepeat : T.LoopPingPong, Infinity);
    a.time = DONGU[ad] ? Math.random() * K[ad].duration : 0;
    a.setEffectiveWeight(1).fadeIn(0.3).play();
    k.acik[ad] = true;
  });
  for (const ad in k.acik) if (adlar.indexOf(ad) < 0) { k.akt[ad].fadeOut(0.3); delete k.acik[ad]; }
  if (hiz) adlar.forEach(ad => { if (k.akt[ad]) k.akt[ad].timeScale = hiz; });
}

const GOLGE = { acik: true };
const _v = new T.Vector3();
function modelCanlandir(k, dt, t) {
  const tepsili = k.tepsi.visible;
  if (k.mod === 'yuru') oynat(k, tepsili ? ['yuru_tasi', 'tasi_kol'] : [k.yuruAd], k.animHiz || 1);
  else if (k.mod === 'kos') oynat(k, tepsili ? ['kos_tasi', 'tasi_kol'] : ['run_neutral_01'], 1.1);
  else if (k.mod === 'otur') {
    if (k.alt === 'iciyor') oynat(k, ['otur_alt', 'ic_ust']);
    else if (k.alt === 'el') oynat(k, ['otur_alt', 'el_ust']);
    else oynat(k, [k.oturAd]);
  } else if (k.alt === 'el') oynat(k, ['wave_02']);
  else if (k.alt === 'iciyor') oynat(k, ['drink_drinking']);
  else if (k.konus > 0.3) oynat(k, ['gestic_talk_neutral_01']);
  else {
    /* ayakta beklerken birkaç saniyede bir başka bir hareket: etrafa bakma, kaşınma, esneme, telefona bakma */
    k.bosKalan -= dt;
    if (k.bosKalan <= 0) { k.bosAd = rs(BOS_KLIP); k.bosKalan = rr(4, 9); }
    oynat(k, [k.bosAd]);
  }
  /* yeni gelen karakter oyun duraklatılmışken de T duruşunda kalmasın */
  if (!k.isindi) { k.mixer.update(0.35); k.isindi = true; }
  k.mixer.update(dt);
  if (k.konus > 0) k.konus -= dt;
  /* oturuş sandalye yüksekliğinde; tabure biraz daha yüksek */
  k.ic.position.y += ((k.mod === 'otur' ? 0.3 : 0) - k.ic.position.y) * Math.min(1, dt * 6);
  if ((k.bardak.visible || k.tepsi.visible) && k.elR) {
    k.g.updateMatrixWorld(true); k.elR.getWorldPosition(_v); k.g.worldToLocal(_v);
    if (k.bardak.visible) k.bardak.position.copy(_v);
    /* tepsi elin üstünde, yere paralel durur */
    if (k.tepsi.visible) k.tepsi.position.set(_v.x, _v.y + 0.07, _v.z + 0.04);
  }
  if (k.yon !== undefined) {
    let fark = k.yon - k.g.rotation.y;
    while (fark > Math.PI) fark -= Math.PI * 2;
    while (fark < -Math.PI) fark += Math.PI * 2;
    k.g.rotation.y += fark * Math.min(1, dt * 7);
  }
}

/* İnsan modeli: dirsek ve diz eklemli kol/bacak, yüz (göz, kaş, ağız, kulak), giysi ayrıntıları. Ön yüz +z. */
const GK = {
  govde: new T.CylinderGeometry(0.2, 0.165, 0.46, 14), omuz: new T.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  kalca: new T.SphereGeometry(0.168, 12, 8), boyun: new T.CylinderGeometry(0.06, 0.07, 0.1, 8),
  ustKol: new T.CapsuleGeometry(0.058, 0.2, 3, 8), onKol: new T.CapsuleGeometry(0.05, 0.19, 3, 8),
  uyluk: new T.CapsuleGeometry(0.082, 0.24, 3, 8), baldir: new T.CapsuleGeometry(0.066, 0.25, 3, 8),
  ayak: new T.CapsuleGeometry(0.06, 0.13, 3, 8), goz: new T.SphereGeometry(0.036, 10, 8), bebek: new T.SphereGeometry(0.019, 8, 6),
  kas: new T.BoxGeometry(0.07, 0.014, 0.02), agiz: new T.SphereGeometry(0.03, 10, 6), kulak: new T.SphereGeometry(0.04, 8, 6),
  yaka: new T.TorusGeometry(0.085, 0.022, 6, 12), kemer: new T.CylinderGeometry(0.172, 0.172, 0.04, 14), dugme: new T.SphereGeometry(0.014, 6, 4),
  topuz: new T.SphereGeometry(0.09, 10, 8), etek: new T.CylinderGeometry(0.17, 0.3, 0.46, 14)
};

function insan(o) {
  o = o || {};
  if (MOD.hazir) return modelInsan(o);
  const kadin = o.kadin !== undefined ? o.kadin : Math.random() < 0.4;
  const ten = o.ten || rs(TEN), ust = o.ust || rs(UST), alt = o.alt || rs(ALT), sac = o.sac || rs(SAC);
  const etekli = kadin && !o.pantolon;
  const g = new T.Group(), ic = new T.Group();
  g.add(ic);
  /* gövde: göğüs ayrı grupta, nefes alırken hafifçe genişler */
  const gogus = new T.Group(); gogus.position.set(0, 0.98, 0); ic.add(gogus);
  parca(GK.govde, ust, 0, 0.08, 0, gogus).scale.set(1, 1, 0.74);
  parca(GK.omuz, ust, 0, 0.31, 0, gogus).scale.set(1, 0.42, 0.74);
  parca(GK.kalca, etekli ? (o.etek || ust) : alt, 0, 0.72, 0, ic).scale.set(1.03, 0.72, 0.8);
  if (etekli) parca(GK.etek, o.etek || ust, 0, 0.56, 0, ic).scale.set(1, 1, 0.82);
  else parca(GK.kemer, 0x3a2a1e, 0, 0.83, 0, ic).scale.set(1, 1, 0.76);
  if (o.onluk) { parca(G.onluk, 0xf7f4ec, 0, -0.06, 0.158, gogus).scale.set(0.95, 1.2, 1); parca(new T.BoxGeometry(0.3, 0.03, 0.02), 0xf7f4ec, 0, 0.22, 0.15, gogus); }
  else if (!kadin && Math.random() < 0.55) { [0.2, 0.08, -0.04].forEach(y => parca(GK.dugme, 0xf4f1ea, 0, y, 0.152, gogus)); }
  parca(GK.yaka, o.onluk ? 0xf7f4ec : ust, 0, 0.36, 0, gogus).rotation.x = Math.PI / 2;
  parca(GK.boyun, ten, 0, 0.4, 0, gogus);

  const bas = new T.Group(); bas.position.set(0, 1.56, 0); bas.scale.setScalar(1.14); ic.add(bas);
  parca(G.bas, ten, 0, 0, 0, bas).scale.set(0.96, 1.06, 0.95);
  parca(GK.kulak, ten, -0.19, -0.01, 0, bas).scale.set(0.5, 1, 0.8); parca(GK.kulak, ten, 0.19, -0.01, 0, bas).scale.set(0.5, 1, 0.8);
  const gozler = new T.Group(); bas.add(gozler);
  [-1, 1].forEach(y => {
    parca(GK.goz, 0xffffff, y * 0.072, 0.025, 0.165, gozler).scale.set(1, 1.1, 0.55);
    parca(GK.bebek, 0x2a1a10, y * 0.072, 0.022, 0.186, gozler).scale.set(1, 1.1, 0.5);
    parca(GK.kas, sac, y * 0.072, 0.082, 0.178, bas).rotation.z = -y * 0.12;
  });
  parca(G.burun, ten, 0, -0.03, 0.195, bas).scale.set(0.9, 1, 1);
  parca(G.goz, 0xe89a8a, -0.115, -0.055, 0.15, bas).scale.set(1.6, 1, 0.5); parca(G.goz, 0xe89a8a, 0.115, -0.055, 0.15, bas).scale.set(1.6, 1, 0.5);
  const agiz = parca(GK.agiz, kadin ? 0xb8404a : 0x7a3b30, 0, -0.095, 0.172, bas); agiz.scale.set(1.25, 0.32, 0.4);
  if (o.basortu) { parca(G.sac, o.basortu, 0, 0.012, -0.005, bas).scale.set(1.07, 1.12, 1.09); parca(G.uzunSac, o.basortu, 0, -0.13, -0.05, bas).scale.set(1.05, 0.95, 0.92); }
  else {
    parca(G.sac, sac, 0, 0.025, -0.012, bas).scale.set(1, 1.04, 1.02);
    if (kadin) { if (Math.random() < 0.4) parca(GK.topuz, sac, 0, 0.16, -0.13, bas); else parca(G.uzunSac, sac, 0, -0.1, -0.085, bas).scale.set(1.02, 1.05, 0.68); }
  }
  if (o.kasket) { parca(G.kasket, 0x5a5f66, 0, 0.175, 0, bas); parca(G.siper, 0x4a4f56, 0, 0.145, 0.2, bas); }
  if (o.biyik) parca(G.biyik, sac, 0, -0.068, 0.186, bas).scale.set(1, 1.2, 1);

  const kol = yan => {
    const om = new T.Group(); om.position.set(yan * 0.245, 1.27, 0); ic.add(om);
    parca(GK.ustKol, ust, 0, -0.14, 0, om);
    const di = new T.Group(); di.position.set(0, -0.28, 0); om.add(di);
    parca(GK.onKol, o.kisaKol ? ten : ust, 0, -0.12, 0, di);
    parca(G.el, ten, 0, -0.27, 0, di).scale.set(0.85, 1, 0.7);
    return { om: om, di: di };
  };
  const bacak = yan => {
    const ka = new T.Group(); ka.position.set(yan * 0.095, 0.7, 0); ic.add(ka);
    parca(GK.uyluk, etekli ? ten : alt, 0, -0.17, 0, ka);
    const dz = new T.Group(); dz.position.set(0, -0.34, 0); ka.add(dz);
    parca(GK.baldir, etekli ? ten : alt, 0, -0.16, 0, dz);
    const ay = parca(GK.ayak, o.ayakkabi || rs([0x2a2420, 0x4a3323, 0x1c1c22, 0x7a5a3a]), 0, -0.325, 0.05, dz); ay.rotation.x = Math.PI / 2; ay.scale.set(1, 1, 0.75);
    return { ka: ka, dz: dz };
  };
  const kS = kol(-1), kR = kol(1), bS = bacak(-1), bR = bacak(1);
  const k = { g: g, ic: ic, gogus: gogus, bas: bas, gozler: gozler, agiz: agiz, kolS: kS.om, kolR: kR.om, dirS: kS.di, dirR: kR.di, bacS: bS.ka, bacR: bR.ka, dizS: bS.dz, dizR: bR.dz,
    faz: Math.random() * 6, mod: 'dur', bos: 'sallan', bosKalan: rr(1, 4), kirp: rr(1, 4), konus: 0 };
  const golge = new T.Mesh(G.golge, golgeM); golge.rotation.x = -Math.PI / 2; golge.position.y = 0.012; g.add(golge);
  k.golge = golge;
  if (o.tepsi) {
    const t = new T.Group(); t.position.set(0, -0.3, 0.04); t.rotation.x = Math.PI / 2; k.dirR.add(t);
    parca(G.tepsi, 0xc9ccd1, 0, 0, 0, t); parca(G.bardak, 0x9c2f14, -0.08, 0.05, 0, t); parca(G.bardak, 0x9c2f14, 0.08, 0.05, 0.03, t); parca(G.bardak, 0xd98a3a, 0, 0.05, -0.08, t);
    k.tepsi = t; t.visible = false;
  }
  const b = parca(G.bardak, 0x9c2f14, 0, -0.3, 0.05, k.dirR); b.visible = false; k.bardak = b;
  g.scale.setScalar(o.boy || rr(0.94, 1.06));
  return k;
}

const BOS = ['sallan', 'bak', 'telefon', 'kasin', 'esne', 'kol', 'saat', 'sallan'];

/* Eklem hedeflerini moda göre belirler, sonra yumuşakça yaklaşır. Nefes, göz kırpma ve konuşma her modda sürer. */
function canlandir(k, dt, t) {
  if (k.model) return modelCanlandir(k, dt, t);
  const h = { kSx: 0, kSz: 0.1, kRx: 0, kRz: -0.1, dS: -0.15, dR: -0.15, bSx: 0, bRx: 0, zS: 0, zR: 0, basY: 0, basX: 0, basZ: 0, icY: 0, icX: 0, icZ: 0 };
  if (k.mod === 'yuru' || k.mod === 'kos') {
    const kos = k.mod === 'kos', hiz = kos ? 12.5 : 8, ac = kos ? 0.85 : 0.5;
    k.faz += dt * hiz;
    const s = Math.sin(k.faz), c = Math.cos(k.faz);
    h.bSx = s * ac; h.bRx = -s * ac;
    h.zS = Math.max(0, -c) * (kos ? 1.5 : 0.95); h.zR = Math.max(0, c) * (kos ? 1.5 : 0.95);
    h.kSx = -s * ac * 0.75; h.dS = kos ? -1.3 : -0.3 - Math.max(0, -s) * 0.4;
    if (k.tepsi && k.tepsi.visible) { h.kRx = -0.35; h.dR = -1.45; h.kRz = -0.05; }
    else { h.kRx = s * ac * 0.75; h.dR = kos ? -1.3 : -0.3 - Math.max(0, s) * 0.4; }
    h.icY = Math.abs(c) * (kos ? 0.07 : 0.035) - 0.02; h.icX = kos ? 0.16 : 0.04; h.icZ = s * 0.03; h.basY = Math.sin(t * 0.7 + k.faz * 0.1) * 0.25;
  } else if (k.mod === 'otur') {
    h.bSx = -1.5; h.bRx = -1.5; h.zS = 1.5; h.zR = 1.5; h.icY = 0.03; h.icX = 0.06;
    if (k.alt === 'iciyor') { const p = (t * 0.42 + k.faz) % 1, ic = p < 0.3; h.kRx = ic ? -1.0 : -0.5; h.dR = ic ? -2.0 : -1.25; h.basX = ic ? -0.25 : 0.05; h.kSx = -0.55; h.dS = -1.1; h.basY = ic ? 0 : Math.sin(t * 0.6 + k.faz) * 0.5; }
    else if (k.alt === 'el') { h.kRx = -0.2; h.kRz = -2.55; h.dR = -0.5 + Math.sin(t * 10 + k.faz) * 0.5; h.basY = Math.sin(t * 1.3 + k.faz) * 0.2; h.kSx = -0.55; h.dS = -1.1; h.icX = -0.02; }
    else { h.kSx = -0.55; h.kRx = -0.55; h.dS = -1.1; h.dR = -1.1; h.basY = Math.sin(t * 0.7 + k.faz) * 0.55; h.basZ = Math.sin(t * 0.45 + k.faz) * 0.08; h.zR = 1.5 + Math.max(0, Math.sin(t * 7 + k.faz)) * 0.14; }
  } else {
    /* ayakta boş durma: birkaç saniyede bir rastgele bir hareket */
    k.bosKalan -= dt;
    if (k.bosKalan <= 0) { k.bos = rs(BOS); k.bosKalan = rr(2.4, 5.5); }
    const b = k.alt || k.bos, s = Math.sin(t * 1.6 + k.faz);
    h.icZ = s * 0.03; h.bSx = s * 0.03; h.bRx = -s * 0.03;
    if (b === 'el') { h.kRx = -0.2; h.kRz = -2.6; h.dR = -0.5 + Math.sin(t * 10 + k.faz) * 0.5; h.icY = Math.abs(Math.sin(t * 5)) * 0.035; }
    else if (b === 'iciyor') { const p = (t * 0.45 + k.faz) % 1, ic = p < 0.35; h.kRx = ic ? -1.0 : -0.4; h.dR = ic ? -2.0 : -1.2; h.basX = ic ? -0.22 : 0; }
    else if (b === 'bak') { h.basY = Math.sin(t * 1.0 + k.faz) * 0.8; h.basX = -0.08; }
    else if (b === 'telefon') { h.kRx = -0.55; h.dR = -1.75; h.kRz = 0.2; h.basX = 0.42; }
    else if (b === 'kasin') { h.kRx = -0.6; h.kRz = -2.1; h.dR = -2.0 + Math.sin(t * 15) * 0.1; h.basZ = 0.12; h.basX = 0.08; }
    else if (b === 'esne') { h.kRz = -2.7; h.kSz = 2.7; h.dR = -0.4; h.dS = -0.4; h.basX = -0.3; h.icY = 0.03; h.icX = -0.06; }
    else if (b === 'kol') { h.kRx = 0.15; h.kSx = 0.15; h.kRz = -0.55; h.kSz = 0.55; h.dR = -1.6; h.dS = -1.6; h.basY = s * 0.3; }
    else if (b === 'saat') { h.kSx = -0.9; h.dS = -1.5; h.kSz = -0.3; h.basX = 0.35; h.basY = -0.25; }
    else { h.basY = Math.sin(t * 0.8 + k.faz) * 0.3; h.kSx = s * 0.06; h.kRx = -s * 0.06; }
  }
  const y = Math.min(1, dt * 9), yak = (a, hd) => a + (hd - a) * y;
  k.kolS.rotation.x = yak(k.kolS.rotation.x, h.kSx); k.kolS.rotation.z = yak(k.kolS.rotation.z, h.kSz);
  k.kolR.rotation.x = yak(k.kolR.rotation.x, h.kRx); k.kolR.rotation.z = yak(k.kolR.rotation.z, h.kRz);
  k.dirS.rotation.x = yak(k.dirS.rotation.x, h.dS); k.dirR.rotation.x = yak(k.dirR.rotation.x, h.dR);
  k.bacS.rotation.x = yak(k.bacS.rotation.x, h.bSx); k.bacR.rotation.x = yak(k.bacR.rotation.x, h.bRx);
  k.dizS.rotation.x = yak(k.dizS.rotation.x, h.zS); k.dizR.rotation.x = yak(k.dizR.rotation.x, h.zR);
  k.bas.rotation.y = yak(k.bas.rotation.y, h.basY); k.bas.rotation.x = yak(k.bas.rotation.x, h.basX); k.bas.rotation.z = yak(k.bas.rotation.z, h.basZ);
  k.ic.position.y = yak(k.ic.position.y, h.icY); k.ic.rotation.x = yak(k.ic.rotation.x, h.icX); k.ic.rotation.z = yak(k.ic.rotation.z, h.icZ);
  /* nefes */
  const nefes = 1 + Math.sin(t * 2.2 + k.faz) * 0.025;
  k.gogus.scale.set(nefes, 1, nefes);
  /* göz kırpma */
  k.kirp -= dt;
  if (k.kirp < 0) k.kirp = rr(2, 5.5);
  k.gozler.scale.y = k.kirp < 0.12 ? 0.12 : 1;
  /* konuşurken ağız oynar */
  if (k.konus > 0) { k.konus -= dt; k.agiz.scale.y = 0.35 + Math.abs(Math.sin(t * 16)) * 0.75; }
  else k.agiz.scale.y = k.alt === 'el' ? 0.6 : 0.32;
  if (k.yon !== undefined) {
    let fark = k.yon - k.g.rotation.y;
    while (fark > Math.PI) fark -= Math.PI * 2;
    while (fark < -Math.PI) fark += Math.PI * 2;
    k.g.rotation.y += fark * Math.min(1, dt * 7);
  }
}

/* x,z hedefine yürütür; varınca true */
function yurut(k, hx, hz, hiz, dt, kos) {
  const dx = hx - k.g.position.x, dz = hz - k.g.position.z, m = Math.hypot(dx, dz);
  if (m < 0.06) return true;
  const adim = Math.min(m, hiz * dt);
  k.g.position.x += dx / m * adim; k.g.position.z += dz / m * adim;
  k.yon = Math.atan2(dx, dz); k.mod = kos ? 'kos' : 'yuru';
  return false;
}

function tuvalDoku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  ciz(c.getContext('2d'), w, h);
  const d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 4;
  return d;
}

function yuvarlak(x, px, py, w, h, r) {
  x.beginPath(); x.moveTo(px + r, py); x.lineTo(px + w - r, py); x.quadraticCurveTo(px + w, py, px + w, py + r);
  x.lineTo(px + w, py + h - r); x.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
  x.lineTo(px + r, py + h); x.quadraticCurveTo(px, py + h, px, py + h - r); x.lineTo(px, py + r); x.quadraticCurveTo(px, py, px + r, py); x.closePath();
}

/* Dükkân cephesi dokusu: üst kat pencereleri, tabela, vitrin, kapı */
function cepheDoku(e, sira) {
  return tuvalDoku(384, 640, (x, W, H) => {
    x.fillStyle = DUVAR[sira % DUVAR.length]; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 14; i++) x.fillRect(0, i * 46 + (sira % 3) * 7, W, 2);
    x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 300, W, 10); x.fillRect(0, 0, W, 14);
    for (let p = 0; p < 2; p++) {
      const px = 54 + p * 172, py = 66;
      x.fillStyle = '#fff'; yuvarlak(x, px - 8, py - 8, 120, 196, 60); x.fill();
      x.fillStyle = '#5f9cc0'; yuvarlak(x, px, py, 104, 180, 52); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(px + 12, py + 30, 22, 120);
      x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(px + 52, py + 30); x.lineTo(px + 52, py + 180); x.moveTo(px, py + 96); x.lineTo(px + 104, py + 96); x.stroke();
      x.fillStyle = '#7fae5a'; x.fillRect(px - 26, py + 20, 20, 160); x.fillRect(px + 110, py + 20, 20, 160);
    }
    if (!e) {
      x.fillStyle = '#8f959b'; x.fillRect(40, 400, W - 80, 240);
      x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 3;
      for (let k = 0; k < 12; k++) { x.beginPath(); x.moveTo(40, 412 + k * 20); x.lineTo(W - 40, 412 + k * 20); x.stroke(); }
      x.fillStyle = '#6b7178'; x.font = '800 44px sans-serif'; x.textAlign = 'center'; x.fillText('KİRALIK', W / 2, 372);
      return;
    }
    x.fillStyle = '#fffaf0'; yuvarlak(x, 28, 316, W - 56, 70, 12); x.fill();
    x.strokeStyle = e.renk; x.lineWidth = 7; x.stroke();
    const yazi = e.ad.toLocaleUpperCase('tr'); let punto = 50;
    x.font = '900 ' + punto + 'px sans-serif';
    const sig = x.measureText(yazi).width;
    if (sig > W - 90) { punto = Math.floor(punto * (W - 90) / sig); x.font = '900 ' + punto + 'px sans-serif'; }
    x.fillStyle = e.renk; x.textAlign = 'center'; x.fillText(yazi, W / 2, 351 + punto * 0.36);
    x.fillStyle = '#3a2a1e'; x.fillRect(22, 424, W - 44, 216);
    x.fillStyle = '#cfe6f0'; x.fillRect(38, 440, 186, 176);
    x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.moveTo(38, 440); x.lineTo(120, 440); x.lineTo(60, 616); x.lineTo(38, 616); x.fill();
    x.font = '96px sans-serif'; x.fillText(e.ikon, 131, 570);
    x.fillStyle = '#8a5530'; x.fillRect(240, 444, 116, 196);
    x.fillStyle = '#a56a3e'; x.fillRect(252, 456, 92, 84); x.fillRect(252, 552, 92, 76);
    x.fillStyle = '#e6c15a'; x.beginPath(); x.arc(258, 548, 7, 0, 7); x.fill();
  });
}

const S3 = {
  uc: true, W: 0, H: 0, t: 0, r: null, sahne: null, kamera: null,
  yayalar: [], musteri: {}, esnafK: {}, esnafIcen: {}, fenerler: [], fenerIsik: [], cepheMalz: [], cirakK: [], ben: null, cepheler: null, cepheSayi: -1, tabureler: [], tabureSayi: -1,
  GEN: 25, ZC: -9, TZ: 1.75,

  kur: function () {
    const tuval = document.getElementById('tuval3');
    const r = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = T.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.r = r;
    const s = new T.Scene(); this.sahne = s;
    s.background = new T.Color(0x9fd3f2);
    s.fog = new T.Fog(0x9fd3f2, 22, 46);
    this.kamera = new T.PerspectiveCamera(38, 2, 0.1, 80);
    this.yarim = new T.HemisphereLight(0xffffff, 0x9a8f80, 1.15); s.add(this.yarim);
    this.gunes = new T.DirectionalLight(0xfff1d6, 1.5); this.gunes.position.set(-6, 12, 8); s.add(this.gunes);
    /* gerçek gölgeler: güneş bütün çarşıyı kapsayan tek bir gölge haritasına düşürür */
    const g = this.gunes; g.castShadow = true; g.target.position.set(0, 0, -3); s.add(g.target);
    g.shadow.mapSize.set(1024, 1024); g.shadow.bias = -0.0012; g.shadow.normalBias = 0.03;
    const gk = g.shadow.camera; gk.left = -17; gk.right = 17; gk.top = 13; gk.bottom = -9; gk.near = 1; gk.far = 45; gk.updateProjectionMatrix();
    this.zemin(); this.tezgah(); this.susKur(); this.kediKur();
    this.boyutla();
    for (let i = 0; i < 8; i++) this.yayaEkle(true);
    document.getElementById('tuval').style.display = 'none';
    tuval.style.display = 'block';
    modelleriYukle().then(() => this.karakterleriYenile()).catch(() => { /* modeller açılmazsa kodla çizilen karakterler kalır */ });
  },

  karakterleriYenile: function () {
    const sil = k => { if (k && k.g) this.sahne.remove(k.g); };
    this.yayalar.forEach(sil); this.yayalar = [];
    Object.values(this.musteri).forEach(sil); this.musteri = {};
    Object.values(this.esnafK).forEach(sil); this.esnafK = {};
    this.cirakK.forEach(sil); this.cirakK = [];
    sil(this.ben); this.ben = null;
    for (let i = 0; i < 8; i++) this.yayaEkle(true);
  },

  boyutla: function () {
    this.W = window.innerWidth; this.H = window.innerHeight;
    this.r.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    this.r.setSize(this.W, this.H, false);
    const oran = this.W / this.H;
    this.kamera.aspect = oran;
    /* dar ekranda çarşının tamamı görünsün diye görüş açısını genişlet */
    this.kamera.fov = oran >= 2 ? 34 : Math.min(60, 34 * 2.05 / oran);
    this.kamera.position.set(0, 3.0, 9.5); this.kamera.lookAt(0, 1.5, -2);
    this.kamera.updateProjectionMatrix();
  },

  zemin: function () {
    const s = this.sahne;
    const tas = tuvalDoku(256, 256, (x, W, H) => {
      x.fillStyle = '#8d8782'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const g = 120 + Math.floor(Math.random() * 30);
        x.fillStyle = 'rgb(' + (g + 12) + ',' + (g + 8) + ',' + g + ')';
        yuvarlak(x, j * 32 + (i % 2) * 16 - 14, i * 32 + 2, 28, 28, 6); x.fill();
      }
    });
    tas.wrapS = tas.wrapT = T.RepeatWrapping; tas.repeat.set(16, 6);
    const yol = new T.Mesh(new T.PlaneGeometry(60, 14), new T.MeshLambertMaterial({ map: tas }));
    yol.rotation.x = -Math.PI / 2; yol.position.set(0, 0, -1); yol.receiveShadow = true; s.add(yol);
    const kaldirim = new T.Mesh(new T.BoxGeometry(60, 0.14, 2.6), M(0xd4c2a6)); kaldirim.position.set(0, 0.07, this.ZC + 1.3); kaldirim.receiveShadow = true; s.add(kaldirim);
    parca(new T.BoxGeometry(60, 0.16, 0.14), 0xb5a184, 0, 0.08, this.ZC + 2.62, s);
    /* sokak lambaları ve saksılar */
    [-7.2, 0.6, 8.4].forEach(lx => {
      parca(new T.CylinderGeometry(0.06, 0.09, 3.4, 8), 0x20352c, lx, 1.7, this.ZC + 2.3, s).castShadow = true;
      const fener = new T.Mesh(new T.BoxGeometry(0.34, 0.42, 0.34), new T.MeshLambertMaterial({ color: 0xfff2c0, emissive: 0xffc860, emissiveIntensity: 0 }));
      fener.position.set(lx, 3.5, this.ZC + 2.3); s.add(fener); this.fenerler.push(fener);
      const isik = new T.PointLight(0xffc070, 0, 9, 1.6); isik.position.set(lx, 3.3, this.ZC + 2.6); s.add(isik); this.fenerIsik.push(isik);
      parca(new T.ConeGeometry(0.3, 0.2, 4), 0x20352c, lx, 3.82, this.ZC + 2.3, s).rotation.y = Math.PI / 4;
    });
    [-10.5, -3.4, 4.6, 11.2].forEach((sx, i) => {
      parca(new T.CylinderGeometry(0.26, 0.2, 0.36, 10), 0xb5651d, sx, 0.32, this.ZC + 0.5, s);
      parca(new T.SphereGeometry(0.34, 10, 8), i % 2 ? 0x4f9b4a : 0x3f8a52, sx, 0.72, this.ZC + 0.5, s);
      parca(new T.SphereGeometry(0.1, 6, 6), 0xe0483e, sx + 0.15, 0.9, this.ZC + 0.7, s);
      parca(new T.SphereGeometry(0.09, 6, 6), 0xf2c94c, sx - 0.18, 0.84, this.ZC + 0.72, s);
    });
    /* yağmur tanecikleri */
    const n = 500, konum = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { konum[i * 3] = rr(-16, 16); konum[i * 3 + 1] = rr(0, 9); konum[i * 3 + 2] = rr(-9, 4); }
    const yg = new T.BufferGeometry(); yg.setAttribute('position', new T.BufferAttribute(konum, 3));
    this.yagmur = new T.Points(yg, new T.PointsMaterial({ color: 0xd6e6ff, size: 0.07, transparent: true, opacity: 0.8 }));
    this.yagmur.visible = false; s.add(this.yagmur);
  },

  tezgah: function () {
    const s = this.sahne;
    parca(new T.BoxGeometry(22, 1.05, 6), 0xe9e1da, 0, 0.525, 5.5, s).receiveShadow = true;
    parca(new T.BoxGeometry(22, 0.07, 0.5), 0xc9762f, 0, 1.085, 2.72, s);
    parca(new T.BoxGeometry(22, 1.0, 0.06), 0xa5652a, 0, 0.5, 2.47, s);
    /* direkler ve çizgili tente */
    [-6.6, 6.6].forEach(dx => parca(new T.BoxGeometry(0.2, 5.4, 0.2), 0xb5651d, dx, 2.7, 2.6, s));
    const cizgi = tuvalDoku(256, 64, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fdf6e9' : '#c62828'; x.fillRect(i * 32, 0, 32, H); } });
    cizgi.wrapS = T.RepeatWrapping; cizgi.repeat.set(3, 1);
    const tente = new T.Mesh(new T.PlaneGeometry(14, 1.5), new T.MeshLambertMaterial({ map: cizgi, side: T.DoubleSide }));
    tente.position.set(0, 5.15, 2.2); tente.rotation.x = 0.5; s.add(tente);
    /* ocak, kazan ve cam demlik: demliğin içindeki çay seviyesi kalan demi gösterir */
    const o = new T.Group(); o.position.set(-3.2, 1.05, 3.25); s.add(o); this.ocakG = o;
    parca(new T.BoxGeometry(1.0, 0.16, 0.74), 0xb9c2cc, 0, 0.08, 0, o);
    parca(new T.BoxGeometry(0.12, 0.06, 0.04), 0x2a2a2a, 0.3, 0.08, 0.38, o);
    this.alev = parca(new T.CylinderGeometry(0.22, 0.26, 0.05, 14), 0x3c8cff, 0, 0.185, 0, o);
    this.kazan = parca(new T.CylinderGeometry(0.34, 0.38, 0.5, 20), 0xaeb7c2, 0, 0.46, 0, o);
    parca(new T.CylinderGeometry(0.3, 0.34, 0.06, 20), 0x8d96a1, 0, 0.74, 0, o);
    parca(new T.TorusGeometry(0.2, 0.032, 6, 14, Math.PI), 0x222222, -0.37, 0.48, 0, o).rotation.z = Math.PI / 2;
    parca(new T.CylinderGeometry(0.03, 0.065, 0.42, 8), 0xaeb7c2, 0.45, 0.52, 0, o).rotation.z = -1.0;
    /* üst demlik ayrı grupta: çay doldururken kalkıp bardağa eğilir */
    const dg = new T.Group(); o.add(dg); this.demlikG = dg;
    const cam = new T.Mesh(new T.CylinderGeometry(0.25, 0.27, 0.46, 20, 1, true), new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false }));
    cam.position.set(0, 1.01, 0); cam.renderOrder = 3; dg.add(cam);
    this.demSivi = new T.Mesh(new T.CylinderGeometry(0.235, 0.255, 0.44, 20), new T.MeshLambertMaterial({ color: 0x8e1f0c }));
    this.demSivi.position.set(0, 0.79, 0); dg.add(this.demSivi);
    parca(new T.CylinderGeometry(0.27, 0.27, 0.035, 20), 0xe07b2a, 0, 0.775, 0, dg);
    parca(new T.CylinderGeometry(0.2, 0.27, 0.07, 20), 0xe07b2a, 0, 1.27, 0, dg);
    parca(new T.SphereGeometry(0.05, 8, 8), 0x2a2a2a, 0, 1.34, 0, dg);
    parca(new T.TorusGeometry(0.15, 0.026, 6, 14, Math.PI), 0x222222, -0.27, 1.02, 0, dg).rotation.z = Math.PI / 2;
    parca(new T.CylinderGeometry(0.022, 0.045, 0.3, 8), 0xe07b2a, 0.33, 1.06, 0, dg).rotation.z = -1.0;
    /* tezgâhta doldurulan ince belli bardak, tabağı ve akan çay/su */
    const bg = new T.Group(); bg.position.set(0.95, 0, 0.12); o.add(bg); this.dolanBardak = bg;
    parca(new T.CylinderGeometry(0.13, 0.13, 0.015, 16), 0xfdf6e9, 0, 0.008, 0, bg);
    parca(new T.CylinderGeometry(0.1, 0.1, 0.012, 16), 0xc62828, 0, 0.014, 0, bg);
    const bcam = new T.Mesh(new T.LatheGeometry([[0.045, 0], [0.058, 0.03], [0.04, 0.1], [0.05, 0.16], [0.062, 0.2]].map(p => new T.Vector2(p[0], p[1])), 16), new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false }));
    bcam.position.y = 0.02; bcam.renderOrder = 4; bg.add(bcam);
    this.bardakSivi = new T.Mesh(new T.CylinderGeometry(0.043, 0.04, 0.17, 12), new T.MeshLambertMaterial({ color: 0x9c2f14 }));
    this.bardakSivi.position.y = 0.105; bg.add(this.bardakSivi);
    this.akis = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 6), new T.MeshLambertMaterial({ color: 0x8e1f0c }));
    this.akis.visible = false; o.add(this.akis);
    this.dokme = null; this.bardakDolu = 0;
    this.buhar = [0, 1, 2].map(i => { const b = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); o.add(b); b.userData.f = i / 3; return b; });
    /* tost makinesi */
    const tm = new T.Group(); tm.position.set(2.75, 1.05, 3.3); tm.scale.setScalar(0.75); s.add(tm);
    parca(new T.BoxGeometry(0.85, 0.2, 0.6), 0xc8cdd3, 0, 0.1, 0, tm);
    parca(new T.BoxGeometry(0.8, 0.05, 0.56), 0x3a3d42, 0, 0.22, 0, tm);
    const kapak = parca(new T.BoxGeometry(0.85, 0.12, 0.6), 0xdfe3e8, 0, 0.52, -0.26, tm); kapak.rotation.x = -1.05;
    /* bardak askılığı */
    for (let i = 0; i < 6; i++) parca(G.bardak, 0xffffff, -2.9 + (i % 3) * 0.13, 1.12, 3.4 + Math.floor(i / 3) * 0.13, s).material = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  },

  cepheKur: function () {
    const acik = SIM.acikEsnaf(), n = Math.max(6, acik.length), gen = this.GEN / n;
    if (this.cepheler) { this.sahne.remove(this.cepheler); this.cepheler.traverse(m => { if (m.material && m.material.map) { m.material.map.dispose(); m.material.dispose(); } if (m.geometry && m.userData.tek) m.geometry.dispose(); }); }
    const g = new T.Group(); this.cepheler = g; this.sahne.add(g); this.cepheMalz = [];
    for (let i = 0; i < n; i++) {
      const e = acik[i], cx = -this.GEN / 2 + (i + 0.5) * gen, yuk = 7 + (i % 2) * 0.5;
      const cd = cepheDoku(e, i), cm = new T.MeshLambertMaterial({ map: cd, emissive: 0xffd9a0, emissiveMap: cd, emissiveIntensity: 0 });
      this.cepheMalz.push(cm);
      const d = new T.Mesh(new T.PlaneGeometry(gen, 7), cm);
      d.userData.tek = true; d.position.set(cx, 3.5, this.ZC); d.receiveShadow = true; g.add(d);
      parca(new T.BoxGeometry(gen, 0.5 + (i % 2) * 0.5, 0.5), i % 2 ? 0xc98a5a : 0xb5764a, cx, yuk + 0.1, this.ZC - 0.2, g);
      if (e) {
        const tente = parca(new T.BoxGeometry(gen * 0.96, 0.06, 1.0), e.renk, cx, 2.72, this.ZC + 0.45, g);
        tente.rotation.x = 0.35; tente.castShadow = true;
      }
    }
    [-1, 1].forEach(y => parca(new T.BoxGeometry(12, 7.5, 0.4), 0xe3cdb4, y * (this.GEN / 2 + 6), 3.75, this.ZC, g));
    this.cepheSayi = acik.length;
  },

  dukkanMerkez: function (id) {
    const acik = SIM.acikEsnaf(), n = Math.max(6, acik.length);
    for (let i = 0; i < acik.length; i++) if (acik[i].id === id) return -this.GEN / 2 + (i + 0.5) * this.GEN / n;
    return 0;
  },
  kapiX: function (id) { const n = Math.max(6, SIM.acikEsnaf().length); return this.dukkanMerkez(id) + this.GEN / n * 0.28; },
  tabureWX: function (i) { const n = D.s.yuk.tabure, yarim = Math.min(2.7, 0.35 * (n - 1) + 0.5); return n === 1 ? -0.3 : -yarim + 2 * yarim * i / (n - 1) - 0.3; },
  /* eski arayüz çağrıları için */
  dukkanX: function () { return 0.5; }, tabureX: function () { return 0.5; },

  tabureKur: function () {
    const n = D.s.yuk.tabure;
    this.tabureler.forEach(t => this.sahne.remove(t));
    this.tabureler = [];
    for (let i = 0; i < n; i++) {
      const t = new T.Group(); t.position.set(this.tabureWX(i), 0, this.TZ);
      parca(new T.CylinderGeometry(0.2, 0.2, 0.06, 12), 0xa5652a, 0, 0.62, 0, t).castShadow = true;
      parca(new T.CylinderGeometry(0.035, 0.035, 0.6, 6), 0x7b4a2b, 0, 0.3, 0, t);
      parca(new T.CylinderGeometry(0.17, 0.2, 0.04, 10), 0x7b4a2b, 0, 0.02, 0, t);
      /* tabure numarası: kartla eşleşir */
      const et = new T.Sprite(new T.SpriteMaterial({ map: tuvalDoku(64, 64, (x) => { x.fillStyle = '#6b4226'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.fillStyle = '#fff3df'; x.font = '800 38px sans-serif'; x.textAlign = 'center'; x.fillText(String(i + 1), 32, 46); }), depthTest: false }));
      et.scale.set(0.3, 0.3, 1); et.position.set(0, 2.0, 0); et.renderOrder = 5; et.visible = false; t.userData.et = et; t.add(et);
      this.sahne.add(t); this.tabureler.push(t);
    }
    this.tabureSayi = n;
  },

  yayaEkle: function (rastgele) {
    const kadin = Math.random() < 0.42, yasli = Math.random() < 0.22;
    const k = insan({ kadin: kadin, sac: yasli ? rs([0x8a8a8a, 0xd9d9d9]) : undefined, kasket: !kadin && yasli && Math.random() < 0.6, biyik: !kadin && Math.random() < 0.35, basortu: kadin && Math.random() < 0.3 ? rs([0xb3394a, 0x2f7d57, 0xe8e2d4, 0x5b4b8a]) : null, pantolon: kadin && Math.random() < 0.4 });
    const yakin = Math.random() < 0.38;
    k.yonX = Math.random() < 0.5 ? 1 : -1; k.hiz = rr(0.8, 1.35) * (yasli ? 0.75 : 1);
    k.serit = yakin ? rr(-2.6, -0.6) : rr(this.ZC + 0.7, this.ZC + 2.1);
    k.g.position.set(rastgele ? rr(-15, 15) : -k.yonX * 16.5, yakin ? 0 : 0.14, k.serit);
    k.dur = 0; k.durSayac = rr(3, 12);
    this.sahne.add(k.g); this.yayalar.push(k);
  },

  yayalar_: function (dt, hiz) {
    const hedef = D.s.olay === 'pazar' ? 13 : D.s.olay === 'yagmur' ? 4 : 8;
    if (this.yayalar.length < hedef && Math.random() < dt * 0.8) this.yayaEkle(false);
    for (let i = this.yayalar.length - 1; i >= 0; i--) {
      const k = this.yayalar[i];
      if (k.dur > 0) {
        /* durup vitrine bakar, telefona bakar, esner… */
        k.dur -= dt * hiz; k.mod = 'dur';
        if (k.dur <= 0) k.durSayac = rr(5, 14);
      } else {
        k.g.position.x += k.yonX * k.hiz * dt * hiz; k.mod = 'yuru'; k.animHiz = k.hiz / 1.02; k.yon = k.yonX > 0 ? Math.PI / 2 : -Math.PI / 2;
        k.durSayac -= dt * hiz;
        if (k.durSayac <= 0 && Math.abs(k.g.position.x) < 11) {
          k.dur = rr(2.5, 6); k.yon = Math.random() < 0.6 ? Math.PI : 0; k.bos = rs(BOS); k.bosKalan = rr(2, 4);
          /* yakında biri varsa karşılıklı durup sohbet ederler */
          const es = this.yayalar.find(d => d !== k && d.dur <= 0 && Math.abs(d.serit - k.serit) < 1.2 && Math.abs(d.g.position.x - k.g.position.x) < 1.6 && Math.abs(d.g.position.x - k.g.position.x) > 0.5);
          if (es) {
            const sag = es.g.position.x > k.g.position.x;
            k.yon = sag ? Math.PI / 2 : -Math.PI / 2; es.yon = sag ? -Math.PI / 2 : Math.PI / 2;
            es.dur = k.dur = rr(4, 7); es.mod = 'dur'; k.konus = k.dur * 0.5; es.konus = k.dur; k.bos = 'kol'; es.bos = 'sallan'; k.bosKalan = es.bosKalan = 3;
          }
        }
      }
      canlandir(k, dt * hiz, this.t);
      if (Math.abs(k.g.position.x) > 17) { this.sahne.remove(k.g); this.yayalar.splice(i, 1); }
    }
  },

  musteriler_: function (dt, hiz) {
    const s = D.s, gorulen = {};
    let j = 0;
    this.tabureler.forEach(t => { t.userData.et.visible = false; });
    s.siparis.forEach(sp => {
      if (sp.tip === 'esnaf') return;
      gorulen[sp.id] = 1;
      let k = this.musteri[sp.id];
      const g = sp.gorunum, kadin = sp.c === 'k';
      if (!k) {
        k = insan({ kadin: kadin, ten: TEN[g % 5], sac: SAC[(g * 2 + (kadin ? 1 : 0)) % 7], ust: UST[(g * 3 + sp.id) % 10], alt: ALT[g % 5], kasket: !kadin && g % 3 === 0, biyik: !kadin && g % 2 === 0, basortu: kadin && g % 3 === 1 ? 0xb3394a : null });
        const yan = Math.random() < 0.5 ? -1 : 1;
        k.g.position.set(yan * rr(6, 9), 0, rr(-1.5, 0.2));
        this.sahne.add(k.g); this.musteri[sp.id] = k;
      }
      const hx = sp.tip === 'tabure' ? this.tabureWX(sp.koltuk) : 2.95 + (j++) * 0.6, hz = sp.tip === 'tabure' ? this.TZ : 1.5;
      if (!k.vardi) { k.vardi = yurut(k, hx, hz, 2.6, dt * hiz); if (k.vardi) k.yon = 0; }
      else {
        k.g.position.x = hx; k.g.position.z = hz; k.yon = 0;
        k.mod = sp.tip === 'tabure' ? 'otur' : 'dur';
        k.alt = sp.durum === 'iciyor' ? 'iciyor' : (sp.kalan / sp.sure < 0.45 || Math.sin(this.t * 0.7 + sp.id) > 0.3 ? 'el' : (sp.tip === 'tabure' ? 'bekle' : null));
        if (!k.model && sp.tip !== 'tabure' && k.alt === 'iciyor') k.alt = 'iciyor';
        k.bardak.visible = sp.durum === 'iciyor';
        if (sp.tip === 'tabure' && sp.durum === 'bekle' && this.tabureler[sp.koltuk]) this.tabureler[sp.koltuk].userData.et.visible = true;
      }
      canlandir(k, dt * hiz, this.t);
    });
    /* siparişi biten ya da vazgeçen müşteri yürüyüp gider */
    for (const id in this.musteri) {
      if (gorulen[id]) continue;
      const k = this.musteri[id];
      if (k.cikisX === undefined) { k.cikisX = k.g.position.x < 0 ? -17 : 17; k.alt = null; k.bardak.visible = false; if (!k.vardi) k.cikisX = k.g.position.x < 0 ? -17 : 17; }
      const bitti = yurut(k, k.cikisX, -1.4, 1.7, dt * hiz);
      canlandir(k, dt * hiz, this.t);
      if (bitti || Math.abs(k.g.position.x) > 16.5) { this.sahne.remove(k.g); delete this.musteri[id]; }
    }
  },

  esnaf_: function (dt, hiz) {
    const s = D.s, bekleyen = {};
    s.siparis.forEach(sp => { if (sp.esnaf && sp.durum === 'bekle') bekleyen[sp.esnaf] = sp; });
    VERI.esnaf.forEach((e, i) => {
      let k = this.esnafK[e.id];
      const ic = this.esnafIcen[e.id], iciyor = ic && this.t >= ic[0] && this.t < ic[1];
      if (ic && this.t >= ic[1]) delete this.esnafIcen[e.id];
      if (bekleyen[e.id] || iciyor) {
        if (!k) {
          k = insan({ kadin: e.c === 'k', model: ESNAF_MODEL[e.id], ust: e.renk, onluk: true, ten: TEN[i % 5], sac: SAC[i % 7], biyik: e.c === 'e' && i % 2 === 0, boy: 1.02 });
          this.esnafK[e.id] = k; this.sahne.add(k.g);
        }
        k.g.visible = true; k.g.position.set(this.kapiX(e.id), 0.14, this.ZC + 0.55); k.yon = 0; k.mod = 'dur'; k.alt = bekleyen[e.id] ? 'el' : 'iciyor'; k.bardak.visible = !bekleyen[e.id];
        canlandir(k, dt * hiz, this.t);
      } else if (k) k.g.visible = false;
    });
  },

  ciraklar_: function (dt, hiz) {
    const s = D.s;
    while (this.cirakK.length < s.cirak.length) {
      const i = this.cirakK.length, k = insan({ kadin: false, model: i ? 'Male_Adult_09' : 'Male_Adult_11', ust: i ? 0x2f7d57 : 0xc0392b, alt: 0x2c3a55, sac: 0x2b1d14, ten: TEN[i], tepsi: true, boy: 0.93 });
      this.sahne.add(k.g); this.cirakK.push(k);
    }
    while (this.cirakK.length > s.cirak.length) this.sahne.remove(this.cirakK.pop().g);
    s.cirak.forEach((c, i) => {
      const k = this.cirakK[i], evX = -5.3 + i * 0.7, evZ = 1.0;
      if (c.mesgul > 0 && c.hedef) {
        const il = 1 - c.mesgul / (c.toplam || 1), git = il < 0.5, o = git ? il * 2 : (1 - il) * 2;
        const hx = this.kapiX(c.hedef), hz = this.ZC + 0.9;
        k.g.position.set(evX + (hx - evX) * o, o > 0.82 ? 0.14 : 0, evZ + (hz - evZ) * o);
        k.yon = Math.atan2((hx - evX) * (git ? 1 : -1), (hz - evZ) * (git ? 1 : -1));
        k.mod = 'kos'; k.tepsi.visible = true;
      } else {
        k.g.position.set(evX, 0, evZ); k.mod = 'dur'; k.alt = null; k.yon = 0.4 - i * 0.8; k.tepsi.visible = false;
      }
      canlandir(k, dt * hiz, this.t);
    });
    /* çırak yokken tepsiyi usta götürür */
    if (s.benMesgul > 0) {
      if (!this.ben) { this.ben = insan({ kadin: false, model: 'Male_Adult_08', ust: 0xffffff, alt: 0x2c2c34, onluk: true, tepsi: true, biyik: true, sac: 0x1a1a1a }); this.sahne.add(this.ben.g); }
      const il = 1 - s.benMesgul / (s.benToplam || 1), git = il < 0.5, o = git ? il * 2 : (1 - il) * 2, k = this.ben;
      k.g.visible = true; k.g.position.set(0.4 + o * 1.5, 0, 1.2 + (this.ZC + 1 - 1.2) * o);
      k.yon = git ? Math.PI : 0; k.mod = 'kos'; k.tepsi.visible = git;
      canlandir(k, dt * hiz, this.t);
    } else if (this.ben) this.ben.g.visible = false;
  },

  isik: function () {
    const golge = D.s.ayar.golge !== false;
    if (golge !== GOLGE.acik) { GOLGE.acik = golge; this.gunes.castShadow = golge; this.yayalar.concat(Object.values(this.musteri), Object.values(this.esnafK), this.cirakK).forEach(k => { if (k.model) k.golge.visible = !golge; }); }
    const s = D.s, saat = s.dk / 60, aksam = Math.max(0, Math.min(1, (saat - 17) / 3)), yagmur = s.olay === 'yagmur';
    const gok = new T.Color(yagmur ? 0x97a4b0 : 0x9fd3f2).lerp(new T.Color(0xf0a060), yagmur ? aksam * 0.4 : aksam);
    this.sahne.background = gok; this.sahne.fog.color = gok;
    this.yarim.intensity = (yagmur ? 0.95 : 1.15) - aksam * 0.4;
    this.gunes.intensity = (yagmur ? 0.7 : 1.5) - aksam * 0.8;
    this.gunes.color.setHex(aksam > 0.3 ? 0xffb070 : 0xfff1d6);
    this.gunes.position.set(-6 + aksam * 14, 12 - aksam * 7, 8);
    this.yagmur.visible = yagmur;
    /* akşam: sokak lambaları yanar, vitrinler ışıldar */
    const yan = Math.max(0, Math.min(1, (saat - 16.5) / 2));
    this.fenerler.forEach(f => { f.material.emissiveIntensity = yan * 1.6; });
    this.fenerIsik.forEach(f => { f.intensity = yan * 14; });
    this.cepheMalz.forEach(m => { m.emissiveIntensity = yan * 0.38; });
  },

  /* sokağın üstünde bayraklı süs ipleri */
  susKur: function () {
    const renkler = [0xc62828, 0xfdf6e9, 0xf2a51b, 0x2f7d57, 0x2a8fb5], geo = new T.ConeGeometry(0.16, 0.3, 3);
    this.suslar = [];
    [[-12.5, 12.5, -4.2, 5.6], [-12.5, 12.5, -6.6, 5.9]].forEach((ip, j) => {
      for (let i = 0; i <= 44; i++) {
        const o = i / 44, x = ip[0] + (ip[1] - ip[0]) * o, sarkma = Math.sin(o * Math.PI * 4) * 0.28 - 0.28;
        const b = new T.Mesh(geo, M(renkler[(i + j) % renkler.length]));
        b.position.set(x, ip[3] + sarkma, ip[2]); b.rotation.x = Math.PI; b.scale.z = 0.15; b.userData.f = i * 0.7 + j;
        this.sahne.add(b); this.suslar.push(b);
      }
    });
  },

  /* çarşı kedisi: kaldırımda gezer, arada oturur */
  kediKur: function () {
    const k = new T.Group(), renk = 0xd98a3a;
    const govde = parca(new T.CapsuleGeometry(0.09, 0.26, 4, 8), renk, 0, 0.2, 0, k); govde.rotation.x = Math.PI / 2; govde.castShadow = true;
    const bas = new T.Group(); bas.position.set(0, 0.29, 0.22); k.add(bas);
    parca(new T.SphereGeometry(0.085, 10, 8), renk, 0, 0, 0, bas);
    [-1, 1].forEach(y => { parca(new T.ConeGeometry(0.03, 0.06, 4), renk, y * 0.05, 0.085, 0, bas); parca(G.goz, 0x1c1410, y * 0.035, 0.01, 0.075, bas).scale.setScalar(0.6); });
    parca(G.goz, 0xf6c0b0, 0, -0.02, 0.085, bas).scale.setScalar(0.5);
    const kuyruk = new T.Group(); kuyruk.position.set(0, 0.24, -0.2); k.add(kuyruk);
    parca(new T.CapsuleGeometry(0.022, 0.24, 3, 6), renk, 0, 0.13, 0, kuyruk);
    const bacaklar = [[-0.05, 0.14], [0.05, 0.14], [-0.05, -0.13], [0.05, -0.13]].map(p => { const b = new T.Group(); b.position.set(p[0], 0.15, p[1]); k.add(b); parca(new T.CapsuleGeometry(0.022, 0.1, 3, 6), 0xf3e2c8, 0, -0.07, 0, b); return b; });
    k.position.set(-9, 0.14, this.ZC + 0.9);
    this.sahne.add(k);
    this.kedi = { g: k, bas: bas, kuyruk: kuyruk, bacaklar: bacaklar, yon: 1, dur: 0, sayac: 6 };
  },

  susCiz: function (dt, hiz) {
    this.suslar.forEach(b => { b.rotation.z = Math.sin(this.t * 2.2 + b.userData.f) * 0.25; });
    const k = this.kedi, g = k.g;
    k.kuyruk.rotation.z = Math.sin(this.t * 2.5) * 0.5;
    if (k.dur > 0) {
      k.dur -= dt * hiz;
      /* oturur: arka bacaklar kıvrılır, başını çevirip etrafa bakar */
      g.rotation.x += (-0.35 - g.rotation.x) * Math.min(1, dt * 5); k.bas.rotation.y = Math.sin(this.t * 0.9) * 0.9;
      k.bacaklar.forEach((b, i) => { b.rotation.x += ((i > 1 ? 1.1 : 0) - b.rotation.x) * Math.min(1, dt * 5); });
      if (k.dur <= 0) { k.sayac = rr(5, 14); if (Math.random() < 0.4) k.yon = -k.yon; }
    } else {
      g.rotation.x += (0 - g.rotation.x) * Math.min(1, dt * 5); k.bas.rotation.y *= 0.9;
      g.position.x += k.yon * 0.55 * dt * hiz; g.rotation.y = k.yon > 0 ? Math.PI / 2 : -Math.PI / 2;
      k.bacaklar.forEach((b, i) => { b.rotation.x = Math.sin(this.t * 11 * (hiz ? 1 : 0) + (i % 3 ? Math.PI : 0)) * 0.6; });
      if (Math.abs(g.position.x) > 12) k.yon = g.position.x > 0 ? -1 : 1;
      k.sayac -= dt * hiz;
      if (k.sayac <= 0) k.dur = rr(4, 9);
    }
  },

  ciz: function (dt) {
    const s = D.s, hiz = s.durak || s.gunSonu ? 0 : s.hiz;
    this.t += dt;
    if (this.cepheSayi !== SIM.acikEsnaf().length) this.cepheKur();
    if (this.tabureSayi !== s.yuk.tabure) this.tabureKur();
    this.isik();
    this.yayalar_(dt, hiz); this.musteriler_(dt, hiz); this.esnaf_(dt, hiz); this.ciraklar_(dt, hiz); this.susCiz(dt, hiz);

    /* cam demlik: çay seviyesi kalan dem kadar; demlenirken açık renkle dolar */
    const o = SIM.ocak(), oran = Math.max(0.001, s.demleniyor > 0 ? 1 - s.demleniyor / o.sure : s.dem / o.kap);
    this.demSivi.scale.y = oran; this.demSivi.position.y = 0.79 + 0.22 * oran; this.demSivi.visible = oran > 0.01;
    this.demSivi.material.color.setHex(s.demleniyor > 0 ? 0xd9a066 : s.demYas > 150 ? 0x4a2a1a : 0x8e1f0c);
    this.ocakG.scale.setScalar(0.92 + s.ocak * 0.045);
    this.kazan.material = M(s.ocak >= 3 ? 0xc9a227 : 0xaeb7c2);
    this.alev.scale.setScalar(1 + Math.sin(this.t * 14) * 0.12);
    this.dokmeCiz(dt);
    this.buhar.forEach(b => {
      const f = (this.t * 0.5 + b.userData.f) % 1;
      b.visible = s.demleniyor > 0 || s.dem > 0;
      b.position.set(Math.sin(this.t * 2 + b.userData.f * 6) * 0.08, 1.45 + f * 0.9, 0); b.scale.setScalar(0.6 + f * 1.4); b.material.opacity = 0.5 * (1 - f);
    });
    if (this.yagmur.visible && dt > 0) {
      const p = this.yagmur.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 11; if (y < 0) y = 9; p.setY(i, y); }
      p.needsUpdate = true;
    }
    this.r.render(this.sahne, this.kamera);
  },

  balon: function () { /* konuşmalar yalnızca seslidir */ },

  /* DEM / SU / oralet basıldığında çağrılır: demlik eğilip çay akıtır, kazandan su akar */
  dok: function (tur) { this.dokme = { tur: tur, t: 0 }; },

  dokmeCiz: function (dt) {
    const a = D.s.aktif, dg = this.demlikG, bg = this.dolanBardak;
    let egim = 0, akis = null;
    if (this.dokme) {
      const d = this.dokme; d.t += dt;
      const p = Math.min(1, d.t / 0.55), git = Math.sin(p * Math.PI);
      if (d.tur === 'dem') { egim = git; if (p > 0.25 && p < 0.85) akis = [0.72, 1.0, 0.12, 0x7a1608, 0.012]; }
      else if (d.tur === 'su') { if (p < 0.8) akis = [0.82, 0.62, 0.12, 0xdcefff, 0.016]; }
      if (p >= 1) this.dokme = null;
    }
    /* demlik bardağa doğru kalkar ve eğilir */
    dg.position.x += (egim * 0.42 - dg.position.x) * Math.min(1, dt * 14);
    dg.position.y += (egim * 0.22 - dg.position.y) * Math.min(1, dt * 14);
    dg.rotation.z += (-egim * 0.95 - dg.rotation.z) * Math.min(1, dt * 14);
    if (akis) {
      const ust = akis[1], alt = 0.06;
      this.akis.visible = true; this.akis.material.color.setHex(akis[3]);
      this.akis.position.set(0.95, (ust + alt) / 2, akis[2]); this.akis.scale.set(akis[4] / 0.012, ust - alt, akis[4] / 0.012);
    } else this.akis.visible = false;
    /* bardak: içindeki dem / oralet / su kadar dolar */
    bg.visible = !!a || !!this.dokme;
    let hedef = 0, renk = 0x9c2f14;
    if (a) { if (a.toz) { hedef = 0.22; renk = new T.Color(VERI.urunler[a.toz].renk).getHex(); } else { hedef = a.dem * 0.2; renk = [0xd98a3a, 0x9c2f14, 0x6b0f0a][Math.max(0, a.dem - 1)]; } }
    else if (this.dokme && this.dokme.tur === 'su') hedef = 1;
    this.bardakDolu += (hedef - this.bardakDolu) * Math.min(1, dt * 9);
    const dl = Math.max(0.001, this.bardakDolu);
    this.bardakSivi.visible = dl > 0.02; this.bardakSivi.scale.y = dl; this.bardakSivi.position.y = 0.02 + 0.085 * dl;
    if (a) this.bardakSivi.material.color.setHex(renk);
  },

  /* tepsi ulaştıktan sonra esnaf kapıda çayını içer */
  esnafIc: function (id, gecikme, sure) { this.esnafIcen[id] = [this.t + gecikme, this.t + gecikme + sure]; },
  /* seslendirilen cümle sırasında ilgili karakterin ağzı oynar */
  konustur: function (sp, sure) {
    const k = sp.tip === 'esnaf' ? this.esnafK[sp.esnaf] : this.musteri[sp.id];
    if (k) k.konus = sure || 1.8;
  },
  cirakKonustur: function (sure) { if (this.cirakK[0]) this.cirakK[0].konus = sure || 1.6; }
};

try {
  const dene = document.createElement('canvas');
  if (!(dene.getContext('webgl2') || dene.getContext('webgl'))) throw new Error('webgl yok');
  window.SAHNE3 = S3;
} catch (e) { window.SAHNE3 = null; }
