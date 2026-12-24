"""Building site models (Sketchfab, CC BY), shrunk for the game. blender -b --factory-startup --python site.py -- <Models/Construction> <out dir>"""
import bpy, sys, os, re
from mathutils import Vector, Matrix
SRC, OUT = sys.argv[sys.argv.index('--') + 1:]
def box(L): P = [o.matrix_world @ Vector(c) for o in L for c in o.bound_box]; return [min(p[k] for p in P) for k in range(3)], [max(p[k] for p in P) for k in range(3)]
def load(n):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{SRC}/{n}.glb'); bpy.context.view_layer.update()
    return [o for o in bpy.data.objects if o.type == 'MESH']
def join(L, name):
    for o in L:
        mw = o.matrix_world.copy(); o.data = o.data.copy(); o.parent = None; o.matrix_world = mw
        for m in list(o.modifiers): o.modifiers.remove(m)
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = name; return o
def save(L, name, tris, px, ground=True, turn=0, size=None):
    if turn:
        for o in L: o.data.transform(Matrix.Rotation(turn, 4, 'Z'))
    bpy.context.view_layer.update(); lo, hi = box(L); k = size / max(b - a for a, b in zip(lo, hi)) if size else 1
    off = Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])) if ground else Matrix()
    for o in L: o.data.transform(Matrix.Scale(k, 4) @ off)
    n = 0
    for o in L: o.data.calc_loop_triangles(); n += len(o.data.loop_triangles)
    for o in L:
        if n > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n
    for i in bpy.data.images:
        if i.size[0] > px: i.scale(px, max(1, int(i.size[1] * px / i.size[0])))
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    out = f'{OUT}/{name}.glb'; bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_image_format='WEBP', export_image_quality=80, export_animations=False)
    bpy.context.view_layer.update(); lo, hi = box(L); print('OK', name, n, 'tris', [round(b - a, 2) for a, b in zip(lo, hi)], os.path.getsize(out) // 1024, 'KB', len({m for o in L for m in o.data.materials}), 'mats', flush=True)
def run(f):
    try: f()
    except Exception as e: import traceback; print('FAIL', f.__name__, traceback.format_exc()[-400:], flush=True)
def crane():
    M = load('tower_crane'); lo, hi = box(M)
    for o in sorted(M, key=lambda o: box([o])[0][2]):
        a, b = box([o])
        if max(b[k] - a[k] for k in range(3)) > 3: print('  part', o.name[:26], [round(v, 1) for v in a], [round(v, 1) for v in b])
    # anything reaching out sideways, or sitting above the mast, turns with the jib
    top = [o for o in M if box([o])[0][2] > lo[2] + (hi[2] - lo[2]) * .6]; mast = [o for o in M if o not in top]; a, b = join(mast, 'mast'), join(top, 'top'); save([a, b], 'crane', 26000, 1024)
def digger(): save([join(load('excavator'), 'digger')], 'digger', 26000, 1024)
def mixer(): M = load('mixer_truck'); M = [o for o in M if not re.search('interior|dashboard|button|arrow|pedal|shifter|steering|starter|navigator|phone|radio|flags|timer|sunshield|license|barometer|brake|wiper', o.parent.name if o.parent else '')]; save([join(M, 'mixer')], 'mixer', 26000, 1024, turn=1.5707963)
def scaffold():
    M = load('scaffolding')
    for o in M: a, b = box([o]); o.data.calc_loop_triangles(); print('  seg', o.name[:44], len(o.data.loop_triangles), [round(y - x, 2) for x, y in zip(a, b)])
    N = {re.sub(r'_(Scaffolding_Trim|M_Scaffolding_Tarp)_0$', '', o.name): o for o in M}
    a = join([N['Scaffolding_Segment_LOD2']], 'seg'); t = join([N['Scaffolding_Tarp1_LOD1']], 'net')
    for o in (a, t): lo, hi = box([o]); o.data.transform(Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])))
    save([a, t], 'scaffold', 9000, 1024, ground=False)
def pack():
    for name, pat, tris in (('pipes', 'pipe_stack', 7000), ('cement', r'Pallet1\.002|Cement\.012', 5000), ('planks', '^Planks', 3000), ('reel', r'Cylinder\.001', 3000), ('pipe', 'Concrete_Pipe1', 3000)):
        M = [o for o in load('site_pack') if re.search(pat, o.name)]; save([join(M, name)], name, tris, 512)
def tower():
    # four paint schemes in one file, by x: pick the one asked for; legs and tank stay apart so the tank can break off
    for k, x in enumerate((-25.3, -8.5, 8.4, 25.3)):
        M = [o for o in load('water_towers') if abs(sum(box([o])[j][0] for j in (0, 1)) / 2 - x) < 6]
        hi = [o for o in M if re.match('Tank|Floor|GuardRail', o.parent.name)]; lo = [o for o in M if o not in hi]
        save([join(lo, 'legs'), join(hi, 'tank')], 'tower%d' % k, 13000, 1024)
ONLY = os.environ.get('ONLY')
for f in (crane, digger, mixer, scaffold, pack, tower):
    if not ONLY or f.__name__ == ONLY: run(f)
print('DONE', flush=True)
