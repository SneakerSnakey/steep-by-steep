import sys; sys.argv=[sys.argv[0],'none','0','0']+sys.argv[1:]
exec(open('/tmp/claude-0/s/841488261799/scratchpad/w/gw.py').read().split("if __name__")[0])
OUT='/tmp/claude-0/s/841488261799/scratchpad/w/rc/'
what=sys.argv[4]; px=int(sys.argv[5]); spp=int(sys.argv[6])
T.hide_render=True
for o in lights: bpy.data.objects.remove(o)
# a window on the upper left
area((-16,15,17),9,5200,(1,.97,.92)); area((14,-10,20),16,900,(.86,.93,1)); bg.inputs[1].default_value=.32; bg.inputs[0].default_value=(.85,.92,1,1)
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.3)); pl=bpy.context.object; pl.is_shadow_catcher=True
c.type='ORTHO'; cam.location=(0,0,60); cam.rotation_euler=(0,0,0); sc.cycles.samples=spp
def go(n,half,p=px): c.ortho_scale=half*2; sc.render.resolution_x=sc.render.resolution_y=p; sc.render.filepath=OUT+n; bpy.ops.render.render(write_still=True)
S.location=(0,0,-.0); B.location=(0,0,.12); L.location=(0,0,4.75)
if what=='cup': L.hide_render=True; go('cup.png',6.6)
if what=='bare': L.hide_render=S.hide_render=True; go('bare.png',5.8)
if what=='lid': go('lid.png',6.6); 
if what=='lidonly': B.hide_render=S.hide_render=True; L.location=(0,0,.3); go('lidonly.png',6.6)
if what=='small':
    S.hide_render=L.hide_render=True
    cols={'green':'b9c763','yellow':'e2c251','white':'e4d092','light-oolong':'d0c257','dark-oolong':'c4702c','red':'b4401f','sheng':'d3a03f','shu':'5e2f1c'}
    for k,h in cols.items():
        m=bpy.data.materials.new('q'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; b=n['Principled BSDF']
        rgb=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]
        g=n.new('ShaderNodeTexCoord'); ln=n.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; mp=n.new('ShaderNodeVectorMath'); mp.operation='MULTIPLY'; mp.inputs[1].default_value=(1,1,0); l.new(g.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],ln.inputs[0])
        r=n.new('ShaderNodeValToRGB'); dv=n.new('ShaderNodeMath'); dv.operation='DIVIDE'; dv.inputs[1].default_value=4.2; l.new(ln.outputs['Value'],dv.inputs[0]); l.new(dv.outputs[0],r.inputs[0])
        e=r.color_ramp.elements; e[0].position=.05; e[1].position=1; e[0].color=(*[min(1,v**1.25*1.15) for v in rgb],1); e[1].color=(*[v**.55 for v in rgb],1)
        l.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.03; b.inputs['Coat Weight'].default_value=1
        D=rev([(.001,4.25),(2,4.25),(4.06,4.25),(4.14,4.33)],m,name='D'); go(k+'.png',6.0); D.hide_render=True
