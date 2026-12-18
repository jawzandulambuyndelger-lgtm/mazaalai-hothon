"""Reference-based architectural interpretation, not survey/working drawings.
Run with Blender 4.5: blender --background --python scripts/build-model.py
All dimensions and A/B/C locations are visual modeling assumptions.
"""
import bpy, math, os, random
from collections import defaultdict
from mathutils import Vector

random.seed(24)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'models')
os.makedirs(OUT, exist_ok=True)
palette = {
 'ivory': ('#e5e1d5', .78), 'trim': ('#f4f1e8', .65),
 'green': ('#183d32', .58), 'glass': ('#344b50', .22),
 'dark': ('#202f2b', .48), 'brown': ('#5c4135', .82),
 'roof': ('#a3aaa1', .85), 'paving': ('#c4c6b7', .94),
 'asphalt': ('#696f6b', .94), 'white': ('#e9e9dc', .9),
 'grass': ('#678259', 1), 'leaf': ('#395e3d', 1),
 'leaflight': ('#688551', 1), 'pink': ('#b48c88', 1),
 'wood': ('#97764c', .87), 'gold': ('#c7a361', .55),
 'play': ('#ba6b42', .72), 'rubber': ('#b3a373', .97),
 'car': ('#d4d7cc', .35), 'carDark': ('#354344', .35),
}
materials = {}
for name, (hexcolor, rough) in palette.items():
 def linear(c): return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
 m = bpy.data.materials.new(name); m.diffuse_color = tuple(linear(int(hexcolor[i:i+2],16)/255) for i in (1,3,5))+(1,)
 m.use_nodes=True; bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=m.diffuse_color; bs.inputs['Roughness'].default_value=rough
 if name in ['glass','gold','car','carDark']: bs.inputs['Metallic'].default_value=.28
 materials[name]=m

class Batch:
 def __init__(self, name, pos=(0,0,0), block=None):
  self.name=name; self.data=defaultdict(lambda:[[],[]]); self.parent=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(self.parent)
  self.parent.location=(pos[0],-pos[2],pos[1])
  if block: self.parent['blockId']=block
 def poly(self, mat, verts, faces):
  v,f=self.data[mat]; offset=len(v); v.extend([(x,-z,y) for x,y,z in verts]); f.extend([tuple(offset+i for i in face) for face in faces])
 def box(self, mat, x,y,z, w,h,d, angle=0):
  pts=[]
  for xx,yy,zz in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
   a=xx*w/2; b=zz*d/2; pts.append((x+a*math.cos(angle)-b*math.sin(angle),y+yy*h/2,z+a*math.sin(angle)+b*math.cos(angle)))
  self.poly(mat,pts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
 def cone(self, mat,x,y,z,r,h,top=0,seg=8):
  pts=[]
  for hh,rr in [(-h/2,r),(h/2,top)]:
   pts.extend([(x+math.cos(i*math.tau/seg)*rr,y+hh,z+math.sin(i*math.tau/seg)*rr) for i in range(seg)])
  self.poly(mat,pts,[tuple(range(seg-1,-1,-1)),tuple(range(seg,seg*2))]+[(i,(i+1)%seg,(i+1)%seg+seg,i+seg) for i in range(seg)])
 def sphere(self,mat,x,y,z,rx,ry,rz):
  seg=9; rings=6; pts=[]
  for j in range(rings+1):
   a=j*math.pi/rings
   for i in range(seg):
    b=i*math.tau/seg; pts.append((x+rx*math.sin(a)*math.cos(b), y+ry*math.cos(a), z+rz*math.sin(a)*math.sin(b)))
  self.poly(mat,pts,[(j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i) for j in range(rings) for i in range(seg)])
 def finish(self):
  for mat,(verts,faces) in self.data.items():
   mesh=bpy.data.meshes.new(self.name+'_'+mat); mesh.from_pydata(verts,[],faces); mesh.update()
   obj=bpy.data.objects.new(self.name+'_'+mat,mesh); bpy.context.collection.objects.link(obj); obj.parent=self.parent; obj.data.materials.append(materials[mat])
   if mat in ['leaf','leaflight','pink']:
    for p in mesh.polygons: p.use_smooth=True

def building(block,pos):
 b=Batch('Block_'+block,pos,block)
 # Two commercial floors, ten residential floors. Floor height is a modeling assumption.
 b.box('brown',0,3.2,0,14,6.4,24)
 b.box('ivory',0,22.4,0,14,32,24)
 # Tall narrow ends with the restrained three-column window bands visible in references.
 for side in [-1,1]:
  z=side*12.04
  for x in [-3.6,0,3.6]:
   b.box('green',x,22.4,z,2.4,31.9,.13)
   for f in range(3,13):
    y=(f-.5)*3.2
    b.box('dark',x,y,z+side*.11,2.15,2.36,.15)
    b.box('glass',x,y+.05,z+side*.21,1.9,2.1,.08)
    b.box('trim',x,y,z+side*.28,.07,2.25,.04)
    b.box('trim',x,y+1.12,z+side*.23,2.2,.09,.13)
  # Storefront glazing on both commercial floors.
  for f in range(2):
   for x in [-4.6,-1.55,1.55,4.6]:
    b.box('dark',x,1.6+f*3.2,z,2.7,2.7,.16)
    b.box('glass',x,1.6+f*3.2,z+side*.12,2.45,2.45,.08)
    b.box('trim',x,1.6+f*3.2,z+side*.18,.07,2.55,.05)
  # Panel joints, without adding unverified specifications to published content.
  for x in [-6,-4.8,4.8,6]: b.box('roof',x,22.4,z,.026,31.9,.018)
 # Long facades with alternating window strips, recessed balcony bays and ivory piers.
 for side in [-1,1]:
  x=side*7.04
  for z in [-10,-6.7,-3.35,0,3.35,6.7,10]:
   balcony=z in [-6.7,3.35]
   b.box('green' if not balcony else 'dark',x,22.4,z,.12,31.9,2.72)
   for f in range(3,13):
    y=(f-.5)*3.2
    b.box('dark',x+side*.09,y,z,.17,2.35,2.32)
    b.box('glass',x+side*.2,y,z,.08,2.11,2.1)
    b.box('trim',x+side*.25,y,z,.06,2.2,.065)
    if balcony:
     b.box('dark',x+side*.63,y-1.22,z,1.35,.17,2.95)
     b.box('green',x+side*1.22,y-.79,z,.1,.76,2.9)
     b.box('dark',x+side*1.24,y-.32,z,.11,.08,2.95)
     for dz in [-1.4,1.4]: b.box('dark',x+side*.65,y-.8,z+dz,1.2,.78,.08)
     # Slender balustrade posts and a distinct top rail follow the scale model bays.
     for dz in [-1,-.5,0,.5,1]: b.box('dark',x+side*1.25,y-.77,z+dz,.045,.85,.045)
     b.box('glass',x+side*1.21,y-.77,z,.025,.62,2.7)
    else: b.box('trim',x+side*.17,y+1.17,z,.18,.12,2.5)
  for z in [-8.35,-5.02,-1.68,1.68,5.02,8.35]: b.box('trim',x+side*.13,22.4,z,.24,32,.32)
  for f in range(3,13):
   b.box('roof',x+side*.02,(f-1)*3.2+.08,0,.025,.025,23.9)
  for f in range(2):
   for z in [-10,-6.7,-3.35,0,3.35,6.7,10]:
    b.box('dark',x,1.6+f*3.2,z,.17,2.7,2.55)
    b.box('glass',x+side*.13,1.6+f*3.2,z,.08,2.4,2.3)
    b.box('trim',x+side*.19,1.6+f*3.2,z,.05,2.5,.07)
 # Continuous cornices and a flat roof with perimeter parapets and green rooftop volume.
 for f in range(3,13):
  y=(f-1)*3.2; b.box('ivory',0,y,0,14.2,.11,24.2)
 b.box('roof',0,38.52,0,14.2,.24,24.2)
 for x in [-7,7]: b.box('trim',x,39.05,0,.2,1.05,24.2)
 for z in [-12,12]: b.box('trim',0,39.05,z,14,1.05,.2)
 b.box('green',0,40.5,-2,7.8,3.6,8)
 b.box('dark',0,42.34,-2,8.1,.15,8.3)
 b.box('glass',1.8,40.2,2.04,1.4,1.6,.1)
 b.box('trim',1.8,40.2,2.12,.06,1.6,.05)
 for x in [-2.4,-1.8,-1.2]: b.box('dark',x,40.3,2.06,.28,1.4,.08)
 # Restrained entrance canopy and step details visible at the commercial plinth.
 b.box('dark',0,3.05,12.9,4.2,.18,2)
 for h,d in [(.15,2.8),(.3,2.1),(.45,1.4)]: b.box('paving',0,h/2,13.2,4.4,h,d)
 b.box('paving',0,.12,0,17,.24,27)
 b.box('paving',0,.3,13.3,4,.4,2)
 b.finish()

for block,pos in [('A',(-24,0,0)),('B',(24,0,-13)),('C',(24,0,13))]: building(block,pos)

site=Batch('Site')
site.box('paving',0,-.8,0,103,1.5,98)
site.box('grass',0,.02,0,100,.18,95)
# A loop road around the site and the courtyard parking layout seen in the aerial render.
for x in [-43,43]: site.box('asphalt',x,.13,0,7,.13,88)
for z in [-41,41]: site.box('asphalt',0,.13,z,86,.13,7)
site.box('asphalt',0,.14,18,31,.14,39)
site.box('paving',0,.15,-3,34,.16,3)
for x in [-38.5,38.5]: site.box('paving',x,.17,0,2,.15,83)
for z in [-36.5,36.5]: site.box('paving',0,.17,z,78,.15,2)
for x in [-43,43]:
 for z in range(-38,40,6): site.box('white',x,.22,z,.12,.02,2.6)
for z in [-41,41]:
 for x in range(-36,39,6): site.box('white',x,.22,z,2.6,.02,.12)
for row in [6,17,28]:
 site.box('white',0,.23,row-3,26,.025,.08)
 for x in [-11,-7,-3,3,7,11]:
  site.box('white',x,.23,row, .09,.03,5.8)
 for x in [-9,-5,5,9]:
  if random.random()>.35:
   site.box('car' if random.random()>.3 else 'carDark',x,.72,row,1.7,1.05,3.6)
   site.box('glass',x,1.35,row-.15,1.45,.65,1.8)
   site.box('white',x,1,row+1.82,1.25,.12,.03)
   for dx in [-.8,.8]:
    for dz in [-1.1,1.1]: site.sphere('dark',x+dx,.45,row+dz,.18,.37,.37)

def tree(x,z,size=1,mat='leaf',base=.2):
 site.cone('wood',x,base+1.5*size,z,.17*size,3*size,.12*size)
 site.sphere(mat,x,base+3.8*size,z,1.5*size,2.1*size,1.45*size)
 site.sphere(mat,x-.8*size,base+3.2*size,z+.3*size,1.15*size,1.35*size,1.1*size)
 site.sphere('leaflight' if mat=='leaf' else mat,x+.7*size,base+3.6*size,z-.3*size,1*size,1.5*size,1*size)
for x in range(-35,39,7):
 for z in [-35,33]:
  if z==-35 or x<-14 or x>15: tree(x,z,random.uniform(.75,1.12),'pink' if x in [-28,28] else 'leaf')
for z in range(-28,29,7):
 tree(-35,z,.8);tree(35,z,.8)
for x,z in [(-29,21),(-20,25),(-30,29),(-18,32),(-34,17)]: tree(x,z,.85,'pink' if x==-20 else 'leaf')
# Courtyard garden, paths, timber pergolas and benches.
site.box('paving',-25,.22,24,17,.12,2)
for x in [-30,-21]:
 site.cone('paving',x,.25,28,3,.18,3,20)
 for dx in [-1.3,1.3]:
  for dz in [-1.3,1.3]: site.box('wood',x+dx,1.65,28+dz,.14,2.8,.14)
 site.cone('wood',x,3.35,28,2.3,1.1,0,4)
for x in [-31,-21,-10,10]:
 site.box('wood',x,.75,33,2,.2,.65)
 site.box('wood',x,1.05,33.3,2,.6,.1)
 for dx in [-.7,.7]:site.box('dark',x+dx,.43,33,.12,.6,.5)
for z in [-32,32]:
 for x in [-34,-14,14,34]:
  site.cone('dark',x,2.8,z,.055,5.3,.04)
  site.box('gold',x,5.55,z,.5,.12,.5)
site.finish()

# Owner-confirmed rear parking, behind the central building. Bay counts and
# spacing remain visual modeling assumptions, not a published parking inventory.
rear=Batch('Rear_parking')
rear.box('paving',0,.12,-24.5,33,.15,20)
rear.box('asphalt',0,.22,-24.5,32,.12,19)
rear.box('paving',0,.2,-14.5,34,.18,1.5)
for row in [-19.5,-29.5]:
 rear.box('white',0,.3,row+(-2.8 if row<-25 else 2.8),28,.025,.08)
 for x in [-14,-10,-6,-2,2,6,10,14]:rear.box('white',x,.3,row,.075,.025,5.6)
 for index,x in enumerate([-12,-8,-4,4,8,12]):
  if (index+(1 if row<-25 else 0))%3==0:continue
  rear.box('car' if index%2 else 'carDark',x,.78,row,1.7,1.05,3.6)
  rear.box('glass',x,1.4,row-.1,1.44,.62,1.8)
  rear.box('white',x,1.05,row+1.82,1.2,.12,.03)
  for dx in [-.8,.8]:
   for dz in [-1.1,1.1]:rear.sphere('dark',x+dx,.5,row+dz,.18,.37,.37)
rear.finish()

podium=Batch('Central_two_floor_building',(0,0,-7))
podium.box('brown',0,3.2,0,34,6.4,13)
for side in [-1,1]:
 for x in range(-15,16,3):
  for f in range(2):
   podium.box('dark',x,1.6+f*3.2,side*6.53,2.6,2.65,.16)
   podium.box('glass',x,1.6+f*3.2,side*6.64,2.35,2.4,.09)
   podium.box('trim',x,1.6+f*3.2,side*6.7,.07,2.5,.06)
podium.box('grass',0,6.52,0,33.6,.22,12.6)
for z in [-6.4,6.4]:
 podium.box('dark',0,7,z,34,.08,.08)
 for x in range(-17,18,2): podium.box('dark',x,6.8,z,.06,.7,.06)
podium.box('rubber',-8,6.68,0,10,.08,8)
podium.box('rubber',9,6.68,0,9,.08,8)
podium.box('green',0,7.65,-2,4,2.1,4)
podium.box('dark',0,8.76,-2,4.2,.12,4.2)
for x in [-11,10]:
 for dx in [-1,1]:
  for dz in [-1,1]: podium.box('wood',x+dx,7.8,dz,.12,2.2,.12)
 podium.box('wood',x,7.4,0,2.5,.2,2.5)
 podium.cone('play',x,9.3,0,2.1,1.2,0,4)
 # Play slide: inclined ramp, side rails and access ladder.
 for i in range(8): podium.box('gold',x+1.8+i*.23,7.35-i*.085,0,.3,.1,1.1)
 for i in range(5): podium.box('wood',x-1.4,6.85+i*.16,.2,.5,.07,.07)
for x in [-5,5]:
 for z in [-4,4]:
  podium.cone('wood',x,7.1,z,.1,.9,.08)
  podium.sphere('leaflight',x,7.9,z,.8,.9,.8)
for x in [-13,-7,7,13]:
 podium.box('wood',x,7.06,4.9,2,.14,.6)
 for dx in [-.7,.7]: podium.box('dark',x+dx,6.85,4.9,.08,.42,.45)
# Glazed entrance and a narrow cornice keep the central building visibly two-storey.
podium.box('trim',0,3.2,6.65,33.8,.13,.22)
podium.box('dark',0,3.1,7.1,5.2,.16,1.2)
podium.finish()

# Studio light and camera are included in the editable Blender source, not the web asset.
world=bpy.context.scene.world; world.color=(.4,.45,.4)
light_data=bpy.data.lights.new('Sun','SUN'); light=bpy.data.objects.new('Sun',light_data); bpy.context.collection.objects.link(light); light.rotation_euler=(.5,-.4,-.6); light_data.energy=3
cam_data=bpy.data.cameras.new('Architectural_camera'); cam=bpy.data.objects.new('Architectural_camera',cam_data); bpy.context.collection.objects.link(cam)
cam.location=(105,-120,105); target=Vector((0,0,12)); cam.rotation_euler=(target-Vector(cam.location)).to_track_quat('-Z','Y').to_euler(); cam_data.type='ORTHO'; cam_data.ortho_scale=135
bpy.context.scene.camera=cam
bpy.context.scene.render.engine='CYCLES'; bpy.context.scene.cycles.samples=24
bpy.context.scene.render.resolution_x=1500; bpy.context.scene.render.resolution_y=1100; bpy.context.scene.render.resolution_percentage=100
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'reference-assets','mazaalai-reference-model.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'mazaalai-complex-source.glb'),export_format='GLB',export_extras=True,export_cameras=False,export_lights=False,export_yup=True)
print('Created reference-based complex: 3 detailed towers, central rooftop play building, roads, parking and gardens.')
