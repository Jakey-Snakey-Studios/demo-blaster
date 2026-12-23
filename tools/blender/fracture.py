"""Breaks Poly Haven facade bays (CC0) into real chunks: facade skin + solid core with raw broken faces.
blender -b --factory-startup --python fracture.py -- <facade.gltf> <out.glb>"""
import bpy, bmesh, sys, random, math
from mathutils import Vector
ARGS = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT = ARGS[:2]; KIT = ARGS[2] if len(ARGS) > 2 else 'apartment'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
O = {o.name: o for o in bpy.data.objects if o.type == 'MESH'}
core = bpy.data.materials.new('core'); slab = bpy.data.materials.new('slab')
THICK = 0.34
# name: (parts, seeds across, seeds up, depth of core)
MODS = {
  'win':    (['wall_window_centered_large_01', 'window_centered_large_01'], 5, 5),
  'dbl':    (['wall_window_centered_double_01', 'window_centered_double_01'], 5, 5),
  'wall':   (['wall_standard_standard_01'], 5, 5),
  'door':   (['wall_door_centered_large_01', 'door_centered_large_01'], 5, 5),
  'crown':  (['crown_standard_standard_01'], 4, 1),
  'cornice':(['cornice_standard_standard_01'], 3, 1),
  'base':   (['base_standard_01'], 4, 1),
}
if KIT == 'factory': MODS = {
  # one window size per row, all from matching wall and window pairs, so rows and columns line up
  'fwin':    (['wall_window_tall_large_01', 'window_tall_large_01'], 5, 5),
  'fdbl':    (['wall_window_centered_large_01', 'window_centered_large_01'], 5, 5),
  'fwall':   (['wall_standard_standard_01'], 5, 5),
  'fdoor':   (['wall_door_centered_large_01', 'door_centered_large_01'], 5, 5),
  'fcrown':  (['crown_standard_standard_01'], 4, 1),
  'fcornice':(['cornice02_standard_standard_01'], 3, 1),
}
for k, (ps, a, b) in list(MODS.items()): MODS[k] = ([next(n for n in O if n == q or n.endswith('facade_' + q)) for q in ps], a, b)
def skin(parts):
    """one bmesh, local space: x -1.5..1.5, z up from 0, facade facing -Y, wall plane at y=0"""
    bm = bmesh.new(); mats = []
    ref = O[parts[0]]; mw = ref.matrix_world
    xs = [(mw @ v.co) for v in ref.data.vertices]
    cx = (min(p.x for p in xs) + max(p.x for p in xs)) / 2; z0 = min(p.z for p in xs); y0 = max(p.y for p in xs); fit = KIT == 'factory' and len(parts) > 1; HL = None
    if fit: y0 = min(p.y for p in xs); DEEP = max(p.y for p in xs) - y0  # flat front at y=0, window reveals run into the building
    for p in parts:
        ob = O[p]; me = ob.data.copy()
        if fit: me.transform(__import__('mathutils').Matrix.Translation((1.5, 0, 0)))
        else: me.transform(ob.matrix_world); me.transform(__import__('mathutils').Matrix.Translation((-cx, -y0, -z0)))
        remap = []
        for m in me.materials:
            if m not in mats: mats.append(m)
            remap.append(mats.index(m))
        for poly in me.polygons: poly.material_index = remap[poly.material_index]
        if KIT == 'factory' and p == parts[0] and p.split('facade_')[-1].startswith('wall_'):
            # the kit's dense brick sheet does not survive clipping: lay clean flat panels round the same opening
            q = bmesh.new(); q.from_mesh(me); hs = hole(q); q.free(); uv = bm.loops.layers.uv.verify(); xs = sorted({-1.5, 1.5, *[h[0] for h in hs], *[h[2] for h in hs]})
            for a, b in zip(xs, xs[1:]):
                g = [h for h in hs if h[0] < (a + b) / 2 < h[2]]
                for z0_, z1_ in ([(0, g[0][1]), (g[0][3], 3)] if g else [(0, 3)]):
                    if z1_ - z0_ < .02: continue
                    f = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in ((a, z0_), (b, z0_), (b, z1_), (a, z1_))]); f.material_index = 0
                    for l in f.loops: l[uv].uv = (l.vert.co.x / 3, l.vert.co.z / 3)
            bm.normal_update(); continue
        bm.from_mesh(me)
    return bm, mats
def hole(bm_wall):
    """largest empty rectangle in the wall sheet, found on a 5 cm grid"""
    N = 60; full = [[False] * N for _ in range(N)]
    for f in bm_wall.faces:
        a = [v.co for v in f.verts]
        for i in range(max(0, int((min(p.x for p in a) + 1.5) * 20)), min(N, int(math.ceil((max(p.x for p in a) + 1.5) * 20)))):
            for j in range(max(0, int(min(p.z for p in a) * 20)), min(N, int(math.ceil(max(p.z for p in a) * 20)))): full[i][j] = True
    seen = set(); R = []
    for i in range(N):
        for j in range(N):
            if full[i][j] or (i, j) in seen: continue
            q = [(i, j)]; seen.add((i, j)); c = []
            while q:
                a, b = q.pop(); c.append((a, b))
                for u, v in ((a+1, b), (a-1, b), (a, b+1), (a, b-1)):
                    if 0 <= u < N and 0 <= v < N and not full[u][v] and (u, v) not in seen: seen.add((u, v)); q.append((u, v))
            if len(c) > 60: R.append((min(a for a, _ in c)/20-1.5, min(b for _, b in c)/20, (max(a for a, _ in c)+1)/20-1.5, (max(b for _, b in c)+1)/20))
    return R
def clip(bm, planes, cap):
    for co, no in planes:
        g = bm.verts[:] + bm.edges[:] + bm.faces[:]
        if not g: return
        r = bmesh.ops.bisect_plane(bm, geom=g, plane_co=co, plane_no=no, clear_outer=True, dist=1e-5)
        if cap:
            ed = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
            if ed: bmesh.ops.contextual_create(bm, geom=ed)
def boxuv(bm, s=0.5):
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co; l[uv].uv = ((c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.x, c.y)); l[uv].uv *= s
def block(x0, x1, y0, y1, z0, z1):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((x0 + (v.co.x + .5) * (x1 - x0), y0 + (v.co.y + .5) * (y1 - y0), z0 + (v.co.z + .5) * (z1 - z0)))
    return bm
def rough(bm, amt, keep):
    """jagged broken faces: split long edges and push only points strictly inside the slab depth"""
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 0.28], cuts=1)
    for v in bm.verts:
        if keep(v.co): v.co += Vector((random.uniform(-1, 1), 0, random.uniform(-1, 1))) * amt
def emit(name, bms):
    me = bpy.data.meshes.new(name); out = bmesh.new(); mats = []
    for bm, ms in bms:
        t = bpy.data.meshes.new('t'); bm.to_mesh(t)
        for p in t.polygons: p.material_index += 0
        idx = [mats.index(m) if m in mats else (mats.append(m) or len(mats) - 1) for m in ms]
        for p in t.polygons: p.material_index = idx[min(p.material_index, len(idx) - 1)]
        out.from_mesh(t); bpy.data.meshes.remove(t)
    if not out.faces: return 0
    bmesh.ops.triangulate(out, faces=out.faces[:]); out.to_mesh(me); n = len(out.faces); out.free()
    for m in mats: me.materials.append(m)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); NEW.append(ob); return n
NEW = []; random.seed(7); INFO = {}
for mod, (parts, nx, nz) in MODS.items():
    bm, mats = skin(parts); w, _ = skin(parts[:1]); H = hole(w) if nz > 1 else None
    zs = [v.co.z for v in bm.verts]; h = max(zs) if nz == 1 else 3.0
    if nz > 1 and KIT != 'factory': bmesh.ops.dissolve_limit(bm, angle_limit=0.02, verts=bm.verts[:], edges=bm.edges[:], delimit={'UV', 'MATERIAL', 'NORMAL'})
    S = [Vector((-1.5 + 3 * (i + .5 + random.uniform(-.38, .38)) / nx, 0, h * (j + .5 + random.uniform(-.38, .38) * (nz > 1)) / nz)) for i in range(nx) for j in range(nz)]
    INFO[mod] = {'h': h, 'hole': H, 'seeds': [[round(s.x, 3), round(s.z, 3)] for s in S]}
    tot = 0
    for i, s in enumerate(S):
        pl = []
        for t in S:
            if t is s: continue
            n = (t - s).normalized(); pl.append(((s + t) / 2, Vector((n.x, random.uniform(-.0, .0), n.z)).normalized()))
        sk = bm.copy(); clip(sk, pl, False); bms = [(sk, mats)]
        if nz > 1:
            xs = sorted({-1.5, 1.5, *[r[0] for r in H or []], *[r[2] for r in H or []]}); rects = []
            for a, b in zip(xs, xs[1:]):
                g = [r for r in H or [] if r[0] < (a + b) / 2 < r[2]]
                rects += [(a, b, 0, g[0][1]), (a, b, g[0][3], h)] if g else [(a, b, 0, h)]
            for a, b, c, d in rects:
                if b - a < .02 or d - c < .02: continue
                q = block(a, b, 0.012, THICK, c, d); clip(q, pl, True)
                if q.faces:
                    q.normal_update(); lim = (a, b, c, d)
                    rough(q, 0.035, lambda p, L=lim: 0.03 < p.y < THICK - .01 and min(abs(p.x - L[0]), abs(p.x - L[1]), abs(p.z - L[2]), abs(p.z - L[3])) > .02)
                    bmesh.ops.recalc_face_normals(q, faces=q.faces[:]); q.normal_update(); boxuv(q); bms.append((q, [core]))
        tot += emit(f'{mod}_{i}', bms)
    print('MOD', mod, 'hole', H, 'chunks', len(S), 'tris', tot, 'y', round(min(v.co.y for v in bm.verts), 2), round(max(v.co.y for v in bm.verts), 2))
# structure: the columns that hold each floor up, and the low concrete parapet of a parking deck
if KIT == 'apartment':
    for mod, dims, n, h in (('col', (-.27, .27, -.27, .27), 7, 3.0), ('par', (-1.5, 1.5, 0, .2), 7, 1.15)):
        col = mod == 'col'; S = [Vector((0 if col else -1.5 + 3 * (i + .5 + random.uniform(-.3, .3)) / n, 0, h * (i + .5 + random.uniform(-.3, .3)) / n if col else h * random.uniform(.3, .7))) for i in range(n)]
        INFO[mod] = {'h': h, 'hole': None, 'seeds': [[round(s.x, 3), round(s.z, 3)] for s in S]}
        for i, s in enumerate(S):
            q = block(*dims, 0, h if col else 1.05)
            clip(q, [((s + t) / 2, (t - s + Vector((random.uniform(-.12, .12), random.uniform(-.12, .12), 0)) * (1 if col else 0)).normalized()) for t in S if t is not s], True)
            q.normal_update(); bmesh.ops.recalc_face_normals(q, faces=q.faces[:]); q.normal_update(); boxuv(q); emit(f'{mod}_{i}', [(q, [slab])])
# floor slab 3 x 3 x 0.28, broken in plan (apartment file only; every kit shares it)
S = [] if KIT != 'apartment' else [Vector((-1.5 + (i + .5 + random.uniform(-.38, .38)), 3 * (j + .5 + random.uniform(-.38, .38)) / 3, 0)) for i in range(3) for j in range(3)]
if S: INFO['slab'] = {'h': 3, 'hole': None, 'seeds': [[round(s.x, 3), round(s.y, 3)] for s in S]}
for i, s in enumerate(S):
    q = block(-1.5, 1.5, 0, 3, -.28, 0)
    clip(q, [((s + t) / 2, (t - s).normalized()) for t in S if t is not s], True); q.normal_update()
    bmesh.ops.recalc_face_normals(q, faces=q.faces[:]); q.normal_update(); boxuv(q); emit(f'slab_{i}', [(q, [slab])])
for o in list(O.values()): bpy.data.objects.remove(o)
bpy.ops.object.select_all(action='DESELECT')
for o in NEW: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=82, export_yup=True)
import json; json.dump(INFO, open(OUT.replace('.glb', '.json'), 'w')); print('DONE', len(NEW))
