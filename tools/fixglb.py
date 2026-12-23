"""Removes references to pictures a GLB does not hold, and gives those materials a plain colour. python fixglb.py <glb>..."""
import json, struct, sys
for f in sys.argv[1:]:
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); rest = d[20 + n:]
    ok = lambda t: any(s is not None and ('bufferView' in j['images'][s] or 'uri' in j['images'][s]) for s in [j['textures'][t].get('source'), *[e.get('source') for e in j['textures'][t].get('extensions', {}).values()]])
    out = []
    def walk(o, mat):
        for k in list(o):
            v = o[k]
            if isinstance(v, dict):
                if 'index' in v and k.endswith('Texture'):
                    if not ok(v['index']):
                        del o[k]; out.append((mat['name'], k))
                        if k == 'baseColorTexture': nm = mat['name'].lower(); o['baseColorFactor'] = [.05, .05, .05, 1] if 'rope' in nm or 'rubber' in nm or 'tire' in nm else [.16, .16, .17, 1]; o['metallicFactor'] = .2; o['roughnessFactor'] = .7
                else: walk(v, mat)
    for m in j['materials']: walk(m, m)
    # a texture with no picture must not stay in the file, even unused
    keep = [i for i in range(len(j.get('textures', []))) if ok(i)]; mp = {a: b for b, a in enumerate(keep)}
    def fix(o):
        for k, v in o.items():
            if isinstance(v, dict):
                if 'index' in v and k.endswith('Texture'): v['index'] = mp[v['index']]
                else: fix(v)
    for m in j['materials']: fix(m)
    if keep: j['textures'] = [j['textures'][i] for i in keep]
    else: j.pop('textures', None)
    b = json.dumps(j, separators=(',', ':')).encode(); b += b' ' * (-len(b) % 4); open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 20 + len(b) + len(rest)) + struct.pack('<I4s', len(b), b'JSON') + b + rest); print(f, out)
