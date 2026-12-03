// Ham GLB dosyalarını sıkıştırır (meshopt), animasyonları yeniden örnekler.
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, resample, reorder, meshopt, weld } from '@gltf-transform/functions';
import { EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs'; import path from 'path';
const [,, girdi, cikti] = process.argv;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
fs.mkdirSync(cikti, { recursive: true });
let toplam = 0;
for (const f of fs.readdirSync(girdi).filter(x => x.endsWith('.glb')).sort()) {
  const doc = await io.read(path.join(girdi, f));
  const adimlar = f.startsWith('anim_') ? [resample({ tolerance: 0.002 }), prune({ keepLeaves: true }), dedup()] : [weld(), prune(), dedup(), reorder({ encoder: MeshoptEncoder })];
  await doc.transform(...adimlar, meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(path.join(cikti, f), doc);
  const kb = Math.round(fs.statSync(path.join(cikti, f)).size / 1024); toplam += kb;
  console.log(String(kb).padStart(5) + ' KB  ' + f);
}
console.log('toplam ' + toplam + ' KB');
