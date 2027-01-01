import bpy, math, sys, numpy as np
from mathutils import Matrix, Vector
OUT='/tmp/claude-0/s/841488261799/scratchpad/w/rn/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.render.film_transparent=True
sc.view_settings.view_transform='Standard'; sc.cycles.max_bounces=12; sc.cycles.sample_clamp_indirect=6; sc.cycles.transparent_max_bounces=8
def rev(prof,m,n=128,name='o'):
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1): a,b=i*k+j,((i+1)%n)*k+j; f.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(m)
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    bm=o.modifiers.new('w','WELD'); bm.merge_threshold=.0005
    for p in me.polygons: p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2
    return o
def porcelain(trans=.35):
    m=bpy.data.materials.new('p'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; b=n['Principled BSDF']; out=n['Material Output']
    b.inputs['Base Color'].default_value=(.86,.87,.85,1); b.inputs['Roughness'].default_value=.16; b.inputs['Coat Weight'].default_value=.6; b.inputs['Coat Roughness'].default_value=.04
    t=n.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(.95,.93,.88,1); x=n.new('ShaderNodeMixShader'); x.inputs[0].default_value=trans
    l.new(b.outputs[0],x.inputs[1]); l.new(t.outputs[0],x.inputs[2]); l.new(x.outputs[0],out.inputs[0]); return m
P=porcelain()
# outer then inner wall, closed at the axis
bowl=[(0.001,.45),(1.6,.45),(1.75,.1),(2.0,.1),(2.05,.5),(2.7,.95),(3.35,1.8),(3.8,2.9),(4.15,4.0),(4.55,4.75),(5.05,5.2),(5.1,5.27),(5.0,5.3),(4.45,4.85),(4.02,4.0),(3.68,2.9),(3.22,1.85),(2.55,1.05),(1.6,.7),(.001,.66)]
lid=[(.001,1.52),(.9,1.5),(.95,1.55),(.98,2.05),(1.18,2.2),(1.2,2.26),(1.1,2.28),(.86,2.1),(.8,1.66),(.001,1.64)]
lid=[(.001,1.45),(1.5,1.32),(2.8,.95),(3.8,.4),(4.25,-.02),(4.32,.0),(4.3,.07),(3.86,.54),(2.84,1.1),(1.5,1.47),(.92,1.56),(.9,1.95),(1.12,2.16),(1.15,2.22),(1.05,2.24),(.82,2.02),(.78,1.7),(.001,1.66)]
sau=[(.001,-.12),(2.2,-.12),(2.3,-.3),(2.6,-.3),(2.7,-.05),(4.4,.28),(5.9,.85),(6.05,.95),(5.95,.99),(4.4,.44),(2.5,.1),(2.2,.12),(.001,.12)]
B=rev(bowl,P,name='B'); L=rev(lid,P,name='L'); S=rev(sau,P,name='S')
# tea: a glowing body inside
def emis(pw): 
    m=bpy.data.materials.new('e'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=pw; o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0]); return m
E=emis(1)
T=rev([(0.001,.75),(1.55,.78),(2.45,1.1),(3.12,1.9),(3.56,2.9),(3.72,3.45),(0.001,3.45)],E,name='T')
def area(loc,size,power,col,to=(0,0,2.5)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=power; d.color=col; o=bpy.data.objects.new('a',d); o.location=loc; sc.collection.objects.link(o); o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
lights=[area((-13,7,11),5,1500,(.72,.83,1)),area((12,-4,13),9,260,(.8,.88,1)),area((-9,-12,5),10,120,(.8,.88,1))]
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
wo=next((x for x in w.node_tree.nodes if x.type=='OUTPUT_WORLD'),None) or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0],wo.inputs[0]); bg.inputs[0].default_value=(.5,.6,.75,1)
c=bpy.data.cameras.new('c'); c.lens=85; cam=bpy.data.objects.new('c',c); sc.collection.objects.link(cam); sc.camera=cam
def look(dist,el,tz,px,lens=85):
    c.lens=lens; cam.location=(0,-dist*math.cos(el),tz+dist*math.sin(el)); cam.rotation_euler=(math.pi/2-el,0,0); sc.render.resolution_x=sc.render.resolution_y=px
def shoot(name,spp=48):
    sc.cycles.samples=spp
    for o in lights: o.hide_render=False
    T.hide_render=True; bg.inputs[1].default_value=.035; sc.render.filepath=OUT+name+'_a.png'; bpy.ops.render.render(write_still=True)
    for o in lights: o.hide_render=True
    T.hide_render=False; bg.inputs[1].default_value=0; sc.render.filepath=OUT+name+'_g.png'; bpy.ops.render.render(write_still=True)
def pose(tilt=0,lift=None,ajar=0):
    R=Matrix.Translation((3.2-tilt*3.4,0,0))@Matrix.Rotation(tilt,4,'Y')@Matrix.Translation((-3.2,0,0))@Matrix.Translation((0,0,tilt*3.4))
    B.matrix_world=R; 
    L.matrix_world=R@Matrix.Translation((-ajar*.6,0,4.62+ajar*.35))@Matrix.Rotation(-ajar*.16,4,'Y') if lift is None else lift
    # the tea stays level: cut by moving it lower as it tips
    T.matrix_world=R
if __name__=='__main__':
    what=sys.argv[1]; px=int(sys.argv[2]); spp=int(sys.argv[3])
    look(40,math.radians(13),4.1,px,lens=70)
    S.location=(0,0,.25); 
    if what=='on': pose(); shoot('on',spp)
    if what=='off': pose(lift=Matrix.Translation((5.9,-1.5,2.75))@Matrix.Rotation(math.radians(66),4,'Y')); shoot('off',spp)
    if what=='tilt':
        S.hide_render=True
        for i in range(9):
            if len(sys.argv)>4 and i not in map(int,sys.argv[4].split(',')): continue
            a=i/8; pose(math.radians(58)*a,ajar=min(1,a*3)); shoot(f't{i}',spp)
    if what=='saucer':
        B.hide_render=L.hide_render=True; T.scale=(0,0,0); shoot('sau',spp)
