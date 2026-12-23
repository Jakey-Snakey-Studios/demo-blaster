# Renders the Demo Blaster title: concrete letters with a brick core, broken at the end.
# python title.py <out.png> <width> <samples> <font.ttf>   (needs the bpy module; the font is Gasoek One as a .ttf)
import os
import bpy,bmesh,random,sys,math
from mathutils import Vector,Euler,noise
OUT,W,S=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
random.seed(11);T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/tex/')
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
cu=bpy.data.curves.new('t','FONT');cu.font=bpy.data.fonts.load(os.path.abspath(sys.argv[4]));cu.body='Demo\nBlaster';cu.size=1;cu.space_line=.69;cu.space_character=1.03;cu.extrude=.13;cu.bevel_depth=.012;cu.bevel_resolution=0;cu.resolution_u=6
o=bpy.data.objects.new('t',cu);col.objects.link(o);bpy.context.view_layer.update()
me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
xs=[v.co.x for v in bm.verts];ys=[v.co.y for v in bm.verts];x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys);print('size',x0,x1,y0,y1)
def mat(name,tex,sc_,tint,br=1.0,rough=.9,nor=1.0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=next(q for q in n if q.type=='BSDF_PRINCIPLED')
    g=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc_,)*3;at=n.new('ShaderNodeAttribute');at.attribute_name='rest';l.new(at.outputs['Vector'],mp.inputs['Vector'])
    c=n.new('ShaderNodeTexImage');c.image=bpy.data.images.load(T+tex+'_Color.jpg');c.projection='BOX';c.projection_blend=.2;l.new(mp.outputs[0],c.inputs[0])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1
    A=[i for i in mx.inputs if i.type=='RGBA'];l.new(c.outputs[0],A[0]);A[1].default_value=(*tint,1)
    hv=n.new('ShaderNodeBrightContrast');hv.inputs['Bright'].default_value=br-1;l.new([q for q in mx.outputs if q.type=='RGBA'][0],hv.inputs[0]);l.new(hv.outputs[0],p.inputs['Base Color'])
    b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.55*nor;b.inputs['Distance'].default_value=.02;l.new(c.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal']);p.inputs['Roughness'].default_value=rough;return m
skin=mat('skin','Concrete034',.9,(1.12,1.05,.94),.98,.9,2.2);core=mat('core','Bricks105',1.6,(1.25,.8,.62),1.0,.95,2)
B=Vector((x1+.2,y0-.02,0.02)) # blast centre: the foot of the last letters
seeds=[]
def add(n,r0,r1):
    k=0
    while k<n:
        p=Vector((random.uniform(x0,x1),random.uniform(y0,y1),random.uniform(-.14,.14)));d=(p-B).length
        if r0<=d<r1: seeds.append(p);k+=1
add(40,0,.5);add(34,.5,.95);add(12,.95,1.35)
def finish(m): 
    a=m.attributes.new('rest','FLOAT_VECTOR','POINT')
    for v in m.vertices: a.data[v.index].vector=v.co
    m.materials.append(skin);m.materials.append(core)
isl=[];left=set(bm.verts)
while left:
    st=[left.pop()];g=[st[0]]
    while st:
        v=st.pop()
        for e in v.link_edges:
            u=e.other_vert(v)
            if u in left: left.discard(u);st.append(u);g.append(u)
    isl.append(g)
far=[v for g in isl if min((v.co-B).length for v in g)>1.02 for v in g];fs=set(far)
b=bm.copy();b.verts.ensure_lookup_table();idx={v.index for v in far} if (bm.verts.index_update() or True) else 0;b.verts.index_update()
bmesh.ops.delete(b,geom=[v for v in b.verts if v.index not in idx],context='VERTS');m=bpy.data.meshes.new('whole');b.to_mesh(m);finish(m);col.objects.link(bpy.data.objects.new('whole',m));b.free()
bmesh.ops.delete(bm,geom=far,context='VERTS');print('islands',len(isl),'whole verts',len(far))
for i,s in enumerate(seeds):
    b=bm.copy()
    for t in sorted((q for q in seeds if q is not s),key=lambda q:(q-s).length)[:22]:
        nn=(t-s).normalized();mid=(s+t)/2
        r=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],dist=.00005,plane_co=mid,plane_no=nn,clear_outer=True)
        ed=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge) and e.is_valid and e.is_boundary]
        if ed:
            f=bmesh.ops.triangle_fill(b,edges=ed,use_beauty=True,normal=nn)
            for g in f['geom']:
                if isinstance(g,bmesh.types.BMFace): g.material_index=1
        if not b.faces: break
    if len(b.faces)<4: b.free();continue
    d=(s-B).length;m=bpy.data.meshes.new('c');b.normal_update();b.to_mesh(m);b.free()
    a=m.attributes.new('rest','FLOAT_VECTOR','POINT')
    for v in m.vertices: a.data[v.index].vector=v.co
    m.materials.append(skin);m.materials.append(core)
    c=sum((v.co for v in m.vertices),Vector())/len(m.vertices)
    for v in m.vertices: v.co-=c
    q=bpy.data.objects.new('c',m);col.objects.link(q);q.location=c
    k=max(0,1-d/.66);dirn=(c-B);dirn.z*=1.2
    if dirn.length<.05: dirn=Vector((.5,.5,.4))
    dirn.normalize()
    if k>0:
        o_=dirn*(k**1.6)*.75;o_.x=abs(o_.x)*1.1+.16*k**2 if c.x>B.x-.25 else o_.x*.35;o_.z+=random.uniform(.0,.9)*k**1.6;o_.y+=.1*k
        q.location=c+o_;e=k**1.5*2.2;q.rotation_euler=Euler([random.uniform(-e,e) for _ in range(3)]);f_=1-.25*k;q.scale=(f_,)*3
    elif d<1.35:
        k2=1-(d-.66)/.7;q.location=c+dirn*.022*k2;q.rotation_euler=Euler([random.uniform(-.03,.03)*k2 for _ in range(3)])
# small rubble thrown from the break
for i in range(90):
    bb=bmesh.new();bmesh.ops.create_icosphere(bb,subdivisions=1,radius=random.uniform(.008,.034)*random.uniform(.6,1.2))
    for v in bb.verts: v.co*=random.uniform(.6,1.3)
    m=bpy.data.meshes.new('r');bb.to_mesh(m);bb.free();a=m.attributes.new('rest','FLOAT_VECTOR','POINT')
    for v in m.vertices:a.data[v.index].vector=v.co+Vector((i*.37,i*.11,0))
    m.materials.append(random.choice([skin,core,core]));q=bpy.data.objects.new('r',m);col.objects.link(q)
    an=random.uniform(-.9,1.75);r=random.uniform(.0,1.0)**1.3;q.location=B+Vector((-.22+math.cos(an)*r*.95,math.sin(an)*r*.75,random.uniform(0,.5)));q.rotation_euler=Euler([random.uniform(0,6) for _ in range(3)])
def light(kind,loc,e,c,size=1,tgt=None):
    L=bpy.data.lights.new('l',kind);L.energy=e;L.color=c
    if kind=='AREA':L.size=size
    if kind=='POINT':L.shadow_soft_size=size
    ob=bpy.data.objects.new('l',L);col.objects.link(ob);ob.location=loc
    if tgt is not None: ob.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cx,cy=(x0+x1)/2,(y0+y1)/2
light('SUN',(-3,4,4),4.6,(1,.9,.76),tgt=(0,0,0));light('AREA',(cx+1,cy-3,5),60,(.55,.68,1),5,(cx,cy,0))
light('POINT',B+Vector((.05,.05,-.28)),26,(1,.36,.08),.12);light('POINT',B+Vector((.3,-.1,.45)),7,(1,.45,.14),.1)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=next(q for q in w.node_tree.nodes if q.type=='BACKGROUND');bg.inputs[0].default_value=(.5,.56,.66,1);bg.inputs[1].default_value=.26
cam=bpy.data.cameras.new('c');cam.lens=70;co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co
tg=Vector((cx+.18,cy+.0,0));co.location=tg+Vector((1.7,-1.9,8.3));f=(tg-co.location).normalized();r=f.cross(Vector((0,1,0))).normalized();u=r.cross(f);from mathutils import Matrix;co.rotation_euler=Matrix((r,u,-f)).transposed().to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.render.resolution_x=W;sc.render.resolution_y=int(W*.56);sc.render.threads_mode='FIXED';sc.render.threads=3
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=OUT
print('chunks',len(col.objects));bpy.ops.render.render(write_still=True)
