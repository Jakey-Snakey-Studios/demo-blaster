"""Street and roof objects, shrunk for the game. blender -b --python props.py -- <game assets> <out dir>"""
import bpy, sys, os
A, OUT = sys.argv[sys.argv.index('--') + 1:]; PH = os.path.join(A, 'Models', 'Poly Haven')
L = [('hydrant', PH + '/fire_hydrant/fire_hydrant.gltf', 5000, 512), ('bin', PH + '/metal_trash_can', 4000, 512), ('aircon', PH + '/exterior_aircon_unit/exterior_aircon_unit.gltf', 5000, 512),
     ('tree', PH + '/tree_small_02/tree_small_02_1k.gltf', 26000, 1024), ('planter', PH + '/planter_box_01', 4000, 512), ('bus', A + '/Models/Vehicles and City/Fleet New/generic_town_bus.glb', 22000, 1024), ('tank', A + '/Meshy/Dead Mans Hand/water_tower.glb', 14000, 1024)]
for name, src, tris, px in L:
    try:
        bpy.ops.wm.read_homefile(use_empty=True)
        if os.path.isdir(src): src = os.path.join(src, next(f for f in os.listdir(src) if f.endswith('.gltf')))
        bpy.ops.import_scene.gltf(filepath=src); M = [o for o in bpy.data.objects if o.type == 'MESH']; n = 0
        for o in M: o.data.calc_loop_triangles(); n += len(o.data.loop_triangles)
        for o in M:
            if n > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n
        for i in bpy.data.images:
            if i.size[0] > px: i.scale(px, max(1, int(i.size[1] * px / i.size[0])))
        out = f'{OUT}/{name}.glb'; bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_image_format='WEBP', export_image_quality=80, export_animations=False)
        lo = [min((o.matrix_world @ __import__('mathutils').Vector(c))[k] for o in M for c in o.bound_box) for k in range(3)]; hi = [max((o.matrix_world @ __import__('mathutils').Vector(c))[k] for o in M for c in o.bound_box) for k in range(3)]
        print('OK', name, n, 'tris', [round(b - a, 2) for a, b in zip(lo, hi)], os.path.getsize(out) // 1024, 'KB', [m.name for m in bpy.data.materials], flush=True)
    except Exception as e: print('FAIL', name, repr(e), flush=True)
print('DONE', flush=True)
