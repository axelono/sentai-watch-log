"""Build an original Rive 7 runtime artboard from keyed hinge rotations."""
from pathlib import Path
from struct import pack
from math import pi

data = bytearray(b'RIVE\x07\x00\x00\x00')
def uint(n):
    while n >= 128:
        data.append((n & 127) | 128)
        n >>= 7
    data.append(n)

def record(kind, props):
    uint(kind)
    for key, value in props.items():
        uint(key)
        if key in (4,55):
            encoded=value.encode()
            uint(len(encoded))
            data.extend(encoded)
        elif key == 37:
            data.extend(pack('<I',int(value,16)|0xff000000))
        elif key in (7,8,13,14,15,20,21,31,70):
            data.extend(pack('<f',value))
        else:
            uint(value)
    uint(0)

record(23,{})  # Backboard
record(1,{4:'Liveman | Feather lock',7:416,8:248})
index=0
def component(kind,props):
    global index
    index+=1
    record(kind,props)
    return index

def node(name,x,y,parent=0):
    return component(2,{4:name,5:parent,13:x,14:y})

layers = []
def shape(*args, **kwargs):
    layers.append((args, kwargs))

def write_shape(name,x,y,w,h,colour,parent=0,kind=7,radius=0,angle=0):
    obj=component(3,{4:name,5:parent,13:x,14:y,15:angle})
    path={5:obj,20:w,21:h}
    if kind==7:path[31]=radius
    component(kind,path)
    paint=component(20,{5:obj})
    component(18,{5:paint,37:colour})
    return obj

def pin(x,y,parent):
    shape('Pin bezel',x,y,14,14,'283a45',parent,4)
    shape('Pin brass',x,y,9,9,'eec995',parent,4)
    shape('Screw slot',x,y,5,1.5,'6e4e44',parent,angle=-.55)

key=node('Key carriage',0,0)
shape('Bow casting',92,124,90,75,'a98968',key,radius=22)
shape('Bow enamel',92,121,83,68,'293d4b',key,radius=19)
shape('Grip aperture',77,121,28,37,'142230',key,radius=12)
for i,c in enumerate(['ea6956','ecb957','55c9d7']):
    shape('Colour stud',103,108+12*i,7,7,c,key,kind=4)
joints=[]
parent=key
for i,c in enumerate(['df6054','e9b44e','47bdce']):
    hinge=node(['Shoulder','Elbow','Wrist'][i],124 if i==0 else 67,123 if i==0 else 0,parent)
    joints.append(hinge)
    shape('Lower casting',34,2,77,24,'8d745c',hinge,radius=8)
    shape('Brass shell',34,-1,75,22,'e6c294',hinge,radius=7)
    shape('Enamel feather',34,-2,63,14,c,hinge,radius=5)
    shape('Feather spine',32,-4,45,2,'fff1bd',hinge,radius=1)
    shape('Ward',51,10,10,14+3*i,'bf936b',hinge,radius=2)
    pin(0,0,hinge)
    parent=hinge
pin(66,0,parent)
bay=node('Shoulder assembly',490,146)
for side in (-1,1):
    shape('Shoulder plate',side*35,7,43,24,'647d86',bay,radius=6,angle=side*.29)
    shape('Breastplate',side*18,28,43,30,'344c5a',bay,radius=7,angle=-side*.38)
    shape('Inlay',side*19,22,36,5,'dbb887',bay,radius=2,angle=-side*.38)
for i in range(3):
    shape('Spine',0,46+8*i,24,5,'789295',bay,radius=2)
shape('Neck socket',0,-9,17,26,'977858',bay,radius=4)
head=node('Glider head frame',144,165)
for side in (-1,1):
    shape('Temple',side*18,0,6,29,'b79978',head,radius=3,angle=side*.09)
shape('Brow',0,-13,38,7,'e5c59b',head,radius=3)
shape('Jaw',0,13,34,7,'a98763',head,radius=3)
wings=[]
for side,colour in [(-1,'e36856'),(1,'51c5ce')]:
    pivot=node('Retracting feather',side*17,-7,head)
    wings.append(pivot)
    shape('Flight vane',side*15,0,33,8,colour,pivot,radius=4)
    pin(0,0,pivot)
shape('Jaw clasp',0,13,9,7,'efb54c',head,radius=2)
# Rive paints the earliest drawable on top. Emit the foreground first.
for args, kwargs in reversed(layers):
    write_shape(*args, **kwargs)

record(31,{55:'Unfold',56:12,57:143,59:0})
angles=[[-56,-56,12,-5,0,0,0,0], [129,129,129,110,-12,0,0,0],
        [-114,-114,-114,-114,-114,-60,8,0]]
for hinge,values in zip(joints,angles):
    record(25,{51:hinge})
    record(26,{53:15})
    for frame,deg in zip((0,5,18,24,38,44,60,71),values):
        record(30,{67:frame,68:1,70:deg*pi/180})
def animate(obj, tracks):
    record(25,{51:obj})
    for prop, points in tracks.items():
        record(26,{53:prop})
        for frame,value in points:
            record(30,{67:frame,68:1,70:value})

zoom=[(0,1),(71,1),(86,.44)]
animate(key,{16:zoom,17:zoom,14:[(0,0),(71,0),(86,111)]})
animate(bay,{13:[(0,490),(71,490),(87,325)]})
appear=[(0,0),(84,0),(89,1)]
animate(head,{16:appear,17:appear,13:[(0,144),(88,144),(100,185),(114,268),(126,325)],
              14:[(0,165),(88,165),(99,106),(109,79),(116,84),(126,107),(134,113)],
              15:[(0,0),(98,-.35),(112,.15),(126,0)]})
for i,wing in enumerate(wings):
    side=i*2-1
    animate(wing,{15:[(0,0),(91,-.55*side),(99,.25*side),(109,-.4*side),
                      (119,.08*side),(126,0),(137,1.68*side)]})
Path(__file__).with_name('feather-lock.riv').write_bytes(data)
