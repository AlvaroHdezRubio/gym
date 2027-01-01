import bpy, numpy as np, math
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def malla(nombre,V,F,sub=0,smooth=True):
    m=bpy.data.meshes.new(nombre); m.from_pydata([(v[0],-v[2],v[1]) for v in V],[],F); m.update()
    o=bpy.data.objects.new(nombre,m); bpy.context.scene.collection.objects.link(o)
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def mat(nombre,c,rough=.6,metal=0):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    return m
def ajustes(w,h,spp=16):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.device='CPU'
    s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='Standard'; s.cycles.max_bounces=4
    s.render.image_settings.file_format='PNG'
    return s
def mira(o,p,a):
    from mathutils import Vector
    o.location=p; o.rotation_euler=(Vector(a)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def camara(p,a,orto=None,lente=50):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o)
    if orto: c.type='ORTHO'; c.ortho_scale=orto
    c.lens=lente; mira(o,p,a); bpy.context.scene.camera=o; return o
def luz(p,a,e,t):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); mira(o,p,a)
def mundo(c,f=1):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*c,1); w.node_tree.nodes['Background'].inputs[1].default_value=f
