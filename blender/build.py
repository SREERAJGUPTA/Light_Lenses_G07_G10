"""Run Blender 5.3 in background from the project root. Geometry in mm, converted to SI."""
import bpy as b
import math as m
from pathlib import Path
root=Path(__file__).resolve().parents[1]
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
def material(name,color,metal=0,rough=.35):
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value=(*color,1)
    bs.inputs["Metallic"].default_value=metal
    bs.inputs["Roughness"].default_value=rough
    if name=='Crystal':
        bs.inputs["Transmission Weight"].default_value=1
        bs.inputs["IOR"].default_value=1.514
    if name=='Vermilion':
        bs.inputs['Emission Color'].default_value=(1,.045,.007,1)
        bs.inputs['Emission Strength'].default_value=.5
    return mat
gold=material('Champagne',(.76,.53,.295),.91,.23)
steel=material('Titanium',(.56,.586,.61),.9,.26)
black=material('Graphite',(.042,.051,.06),.68,.28)
ivory=material('Porcelain',(.92,.9,.83),.12,.32)
glass=material('Crystal',(.96,.995,1),0,.025)
red=material('Vermilion',(.82,.064,.02),.12,.22)
wood=material('Walnut',(.205,.085,.035),.1,.41)
def group(name,x=0):
    global parent
    parent=b.data.objects.new(name,None)
    scene.collection.objects.link(parent)
    parent.location.x=x*.001
    return parent
def finish(o,name,mat,bevel=0):
    o.name=name
    o.parent=parent
    o.data.materials.append(mat)
    if bevel:
        mod=o.modifiers.new('Machined edges','BEVEL')
        mod.width=bevel/1000
        mod.segments=3
        mod.harden_normals=True
        o.modifiers.new('Weighted','WEIGHTED_NORMAL')
    return o
def xyz(*v):return tuple(x*.001 for x in v)
def box(name,mat,x,y,z,l,w,h,bv=1):
    b.ops.mesh.primitive_cube_add(size=1,location=xyz(x,y,z))
    o=b.context.object
    o.dimensions=xyz(l,w,h)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,name,mat,bv)
def rod(mat,x,y,z,r,h,axis='Z',bv=.45):
    b.ops.mesh.primitive_cylinder_add(vertices=48,radius=r*.001,depth=h*.001,location=xyz(x,y,z),rotation=(m.pi/2 if axis=='Y' else 0,m.pi/2 if axis=='X' else 0,0))
    o=b.context.object
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return finish(o,'Turned_'+mat.name,mat,bv)
def mesh(name,verts,faces,mat,bv=0):
    data=b.data.meshes.new(name)
    data.from_pydata([xyz(*p) for p in verts],[],faces)
    data.update()
    o=b.data.objects.new(name,data)
    scene.collection.objects.link(o)
    return finish(o,name,mat,bv)
def lathe(name,profile,mat,z=185,bv=0,closed=True,N=112):
    verts=[];faces=[];rows=[]
    for x,r in profile:
        rows.append([len(verts)+i for i in range(N)] if r else [len(verts)]*N)
        verts.extend((x,r*m.cos(i*m.tau/N),z+r*m.sin(i*m.tau/N)) for i in range(N if r else 1))
    for a,c in zip(rows,rows[1:]+rows[:int(closed)]):
        for j in range(N):
            face=list(dict.fromkeys([a[j-1],a[j],c[j],c[j-1]]))
            faces.append(face)
    o=mesh(name,verts,faces,mat,bv)
    for p in o.data.polygons:p.use_smooth=True
    return o
def ring(name,mat,x,r,inner,depth,z=185):
    a=x-depth/2;c=x+depth/2
    return lathe(name,[(a,inner),(a,r),(c,r),(c,inner)],mat,z,.35)
def lens(name,r1,r2,t,r=68):
    def sag(R,y):return m.copysign(abs(R)-m.sqrt(R*R-y*y),R) if R else 0
    a=[(-t/2+sag(r1,y),y) for y in [r*i/22 for i in range(23)]]
    c=[(t/2+sag(r2,y),y) for x,y in a]
    assert all(v[0]-u[0]>1 for u,v in zip(a,c))
    return lathe(name,a+c[::-1],glass,closed=False)
def carriage(height):
    box('Slider',black,0,0,43,49,66,13,2)
    box('Saddle',steel,0,0,51,49,65,7,1.5)
    box('Inset',gold,0,-33,46,29,1.2,6,.35)
    for x in [-18,18]:
        for y in [-25,25]:
            rod(black,x,y,54.8,2.6,1)
    rod(black,0,0,56,18,4)
    rod(gold,0,0,59,16,3)
    rod(steel,0,0,72,12,24)
    rod(black,0,0,84,12.4,3)
    rod(gold,0,0,87,12,3)
    rod(steel,0,0,(height+88)/2,7,height-88)
    rod(black,0,-16,75,4.5,12,'Y')
    rod(gold,0,-24,75,7,7,'Y')
    rod(black,0,-28,75,4,2,'Y')
group('Rail')
box('Bed',black,0,0,23,560,54,24,2.5)
box('Ruler',steel,0,-27.1,24,554,1.2,18,.5)
for y in [-19,19]:
    box('Guide',steel,0,y,36,555,12,4,.65)
box('Track',gold,0,0,35,556,4,1,.2)
for sign in [-1,1]:
    x=sign*245
    box('Foot',black,x,0,8,32,87,11,3)
    for y in [-30,30]:
        rod(black,x,y,2.5,12,5)
        rod(steel,x,y,14,5,2)
    box('Endcap',gold,sign*280,0,25,6,56,28,1.5)
    for y in [-17,17]:rod(black,sign*283,y,25,3,2,'X')
# Graduations on a single mesh
v=[];faces=[]
for i in range(-275,276):
    j=len(v);d=9 if i%10==0 else 6 if i%5==0 else 3.2
    v.extend([(i+dx,-27.76,32-dz) for dx,dz in [(-.13,0),(-.13,d),(.13,d),(.13,0)]])
    faces.append([j,j+1,j+2,j+3])
mesh('Millimetres',v,faces,black)
group('Mount')
carriage(114)
rod(gold,0,0,109,11,8)
ring('Barrel',gold,0,76,68,17)
for side in [-1,1]:
    ring('Retainer',steel,side*8,73,67.5,2.5)
    ring('Gasket',black,side*7,68,66.6,2)
    ring('Edge',gold,side*9,75.7,73.4,1.6)
ring('Recess',black,0,76.2,75,2)
group('Optics')
shapes=[('Biconvex',140,-140,39),('Biconcave',-205,205,6),('PlanoConvex',165,0,19),('PlanoConcave',0,200,6),('PositiveMeniscus',150,350,15),('NegativeMeniscus',340,180,6)]
for i,args in enumerate(shapes):
    o=lens(*args)
    o.hide_render=i!=0
    o.hide_viewport=i!=0
group('Source',-200)
carriage(178)
rod(black,0,0,178,14,7)
rod(gold,0,0,182,16,4)
rod(ivory,0,0,184,13,2)
path=[(-5,0),(5,0),(5,39),(16,39),(0,60),(-16,39),(-5,39)]
arrow=mesh('Arrow',[(x,y,z) for x in [-3,3] for y,z in path],[list(range(7))[::-1],list(range(7,14))]+[[i,(i+1)%7,(i+1)%7+7,i+7] for i in range(7)],red,.95)
arrow.location.z=.185
group('Screen',200)
carriage(126)
box('ScreenFrame',gold,0,0,185,7,138,146,3)
box('Diffuser',ivory,-3,0,185,3,135,143,1)
box('Back',steel,3.5,0,185,2,135,143,1)
group('Cover')
box('Stop',black,-22,0,220,1,143,70,.3)
parent.hide_render=True
for o in parent.children:o.hide_render=True
# Export gallery profiles even though five are hidden in the still.
b.ops.export_scene.gltf(filepath=str(root/'public/bench.glb'),export_format='GLB',export_apply=True,export_yup=True,export_cameras=False,export_lights=False,use_visible=False,use_renderable=False)
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.render.resolution_x=800
scene.render.resolution_y=450
scene.render.resolution_percentage=100
scene.world=b.data.worlds.new('Daylight')
scene.world.color=(.7,.73,.78)
def aim(obj):
    from mathutils import Vector
    obj.rotation_euler=(Vector((0,0,.125))-obj.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(-.78,-.92,.47))
scene.camera=b.context.object
scene.camera.data.lens=61
aim(scene.camera)
for pos,power in [((-.6,.5,.85),18),((.7,-.5,.55),10)]:
    b.ops.object.light_add(type='AREA',location=pos)
    light=b.context.object
    light.data.energy=power;light.data.size=.65
    aim(light)
group('Studio')
box('Table',ivory,0,0,-20,5000,5000,40)
b.ops.wm.save_as_mainfile(filepath=str(root/'blender/Atelier.blend'),compress=True)
scene.render.filepath=str(root/'tmp/preview.png')
b.ops.render.render(write_still=True)
