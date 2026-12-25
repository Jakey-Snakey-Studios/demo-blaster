/* Makes the small police and army models in assets/units/ from the full-size downloads: fewer triangles, smaller pictures, named moving parts. node tools/units.mjs
   Needs the glTF tools that live in mech-storm/tools. */
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const REPO = path.resolve(import.meta.dirname, '../..'), NM = path.join(REPO, 'mech-storm/tools/node_modules'), HERE = path.resolve(import.meta.dirname, '..'), GA = path.resolve(REPO, '../../Game Assets/Models');
const use = async p => { const d = path.join(NM, p), j = JSON.parse(fs.readFileSync(path.join(d, 'package.json'))), e = j.exports?.['.'] ?? j.exports, f = (typeof e === 'string' ? e : e?.import?.default ?? e?.import ?? e?.default ?? e?.node?.import) || j.module || j.main; return import(pathToFileURL(path.join(d, typeof f === 'string' ? f : j.main)).href) };
const { NodeIO } = await use('@gltf-transform/core'), { ALL_EXTENSIONS } = await use('@gltf-transform/extensions'), FN = await use('@gltf-transform/functions'), MO = await use('meshoptimizer'), sharp = (await use('sharp')).default;
const { dedup, prune, weld, resample, simplify, textureCompress, flatten, join, meshopt, transformMesh, getBounds } = FN; await MO.MeshoptDecoder.ready; await MO.MeshoptEncoder.ready; await MO.MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MO.MeshoptDecoder, 'meshopt.encoder': MO.MeshoptEncoder });
const OUT = path.join(HERE, 'assets/units'); fs.mkdirSync(OUT, { recursive: true });
const tris = d => d.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0), 0);
const save = async (d, n) => { await io.write(path.join(OUT, n), d); const r = d.getRoot(); console.log(n, Math.round(fs.statSync(path.join(OUT, n)).size / 1024), 'KB', Math.round(tris(d)), 'tris', r.listNodes().filter(q => q.getMesh()).map(q => q.getName()).join(' | '), r.listMaterials().length, 'materials', JSON.stringify(getBounds(r.listScenes()[0]))) };
const cut = (d, px, ratio, error) => d.transform(dedup(), weld(), simplify({ simplifier: MO.MeshoptSimplifier, ratio, error }), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px], quality: 82 }));

/* the police car: the taxi in the same file goes */
{ const d = await io.read(path.join(REPO, 'dead-aim/assets/street/police_taxi.glb')); for (const n of d.getRoot().listNodes()) if (/^taxi/.test(n.getName())) n.dispose(); await d.transform(prune()); await cut(d, 512, 0.75, 0.004); await d.transform(meshopt({ encoder: MO.MeshoptEncoder, level: 'medium' })); await save(d, 'police.glb') }

/* the attack helicopter: everything that turns goes into its own part, each with its hub at the middle */
{ const d = await io.read(path.join(GA, 'Sketchfab Vehicles/Helicopters/AH-1W Supercobra.glb')), root = d.getRoot(); await d.transform(flatten()); const B = getBounds(root.listScenes()[0]); console.log('helicopter box', JSON.stringify(B));
  for (const n of root.listNodes()) { const m = n.getMesh(); if (!m) continue; const b = getBounds(n), mats = m.listPrimitives().map(p => p.getMaterial()?.getName()).join(','); if (/rotor/.test(mats)) console.log('  turning', n.getName(), mats, b.min.map(v => +v.toFixed(2)).join(' '), '|', b.max.map(v => +v.toFixed(2)).join(' ')) }
  if (process.argv[2] !== 'look') { /* set after looking at the list above: mid = middle of the long side */
    const sc = root.listScenes()[0], P = {}; for (const k of ['hull', 'main', 'tail']) sc.addChild(P[k] = d.createNode(k));
    for (const n of root.listNodes()) { const m = n.getMesh(); if (!m) continue; const b = getBounds(n), z = (b.min[2] + b.max[2]) / 2, mats = m.listPrimitives().map(p => p.getMaterial()?.getName()).join(','), k = !/rotor/.test(mats) ? 'hull' : z < -7 ? 'tail' : 'main'; P[k].addChild(n) }
    /* every blade uses the same picture under many names */
    const one = {}; for (const p of root.listMeshes().flatMap(m => m.listPrimitives())) { const m = p.getMaterial(), key = (m.getName().replace(/_\d+$/, '')); p.setMaterial(one[key] ??= m) }
    await d.transform(dedup(), join({ keepNamed: false })); await cut(d, 1024, 0.22, 0.01); await d.transform(meshopt({ encoder: MO.MeshoptEncoder, level: 'medium' })); await save(d, 'heli.glb') } }

/* people: the SWAT officer keeps only the moves the game uses; the soldier and the tank are already small */
{ const d = await io.read(path.join(REPO, 'steel-badge/assets/cast/mx/guard_swat.glb')), keep = ['idle', 'walk', 'run', 'kneel', 'die_f', 'die_b', 'die_sb', 'die_sf']; for (const a of d.getRoot().listAnimations()) if (!keep.includes(a.getName())) a.dispose(); await d.transform(prune(), resample()); await d.transform(dedup(), weld(), simplify({ simplifier: MO.MeshoptSimplifier, ratio: 0.55, error: 0.006 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), meshopt({ encoder: MO.MeshoptEncoder, level: 'medium' })); await save(d, 'officer.glb') }
{ const d = await io.read(path.join(REPO, 'bunker-zero/assets/models/city_trooper.glb')); await d.transform(simplify({ simplifier: MO.MeshoptSimplifier, ratio: 0.6, error: 0.006 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), meshopt({ encoder: MO.MeshoptEncoder, level: 'medium' })); await save(d, 'soldier.glb') }
{ const d = await io.read(path.join(REPO, 'bunker-zero/assets/models/city_tank.glb')); await cut(d, 1024, 0.3, 0.02); await d.transform(meshopt({ encoder: MO.MeshoptEncoder, level: 'medium' })); await save(d, 'tank.glb') }
