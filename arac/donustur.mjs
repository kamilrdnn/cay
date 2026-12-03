// Quaternius glTF dosyalarını oyuna uygun GLB'ye çevirir: animasyonlar tek dosyada, diğerleri yalnızca model.
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, resample, weld, simplify, reorder, meshopt } from '@gltf-transform/functions';
import { EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs'; import path from 'path';
const [,, girdi, cikti] = process.argv;
const TUT = ['Idle', 'Walk', 'Run', 'Walk_Carry', 'Run_Carry', 'SitDown', 'StandUp', 'Victory', 'PickUp', 'Defeat'];
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
fs.mkdirSync(cikti, { recursive: true });
for (const f of fs.readdirSync(girdi).filter(x => x.endsWith('.gltf')).sort()) {
  const doc = await io.read(path.join(girdi, f));
  const ad = f.replace('.gltf', '');
  if (ad === 'Casual_Male') {
    // animasyon dosyası: yalnızca iskelet + seçili klipler
    const d2 = await io.read(path.join(girdi, f));
    d2.getRoot().listAnimations().forEach(a => { if (!TUT.includes(a.getName())) a.dispose(); });
    d2.getRoot().listMeshes().forEach(m => m.dispose());
    d2.getRoot().listSkins().forEach(s => s.dispose());
    await d2.transform(resample({ tolerance: 0.001 }), prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    await io.write(path.join(cikti, 'animasyon.glb'), d2);
  }
  doc.getRoot().listAnimations().forEach(a => a.dispose());
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.6, error: 0.002 }), prune(), dedup(), reorder({ encoder: MeshoptEncoder }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(path.join(cikti, ad + '.glb'), doc);
}
for (const f of fs.readdirSync(cikti).sort()) console.log(String(Math.round(fs.statSync(path.join(cikti, f)).size / 1024)).padStart(5) + ' KB  ' + f);
