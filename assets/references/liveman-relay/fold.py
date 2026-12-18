"""Build an original Rive 7 runtime artboard from keyed hinge rotations."""
from pathlib import Path
from struct import pack
from math import pi
from academy import animal, COLOURS
from escapement import make_escapement, key_escapement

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
        elif key in (7,8,13,14,15,20,21,24,25,31,70):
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

# An automaton behind the workbench opens its brass fan as the head locks.
theatre=node('Aviary back wall',0,-270)
shape('Deep lacquer',208,124,416,248,'152935',theatre)
for x in range(4,417,27):
    shape('Fluted steel',x,124,7,248,'203946',theatre)
    shape('Edge',x-3,124,1,248,'36515d',theatre)
for y in (12,224):
    shape('Gallery rail',208,y,416,8,'394a50',theatre)
    shape('Rail highlight',208,y-3,416,1,'b79367',theatre)
for radius,colour in [(76,'162733'),(73,'83684e'),(71,'304653'),(65,'233741'),(55,'344952')]:
    shape('Orrery',160,103,2*radius,2*radius,colour,theatre,4)
from math import sin, cos
for i in range(40):
    angle=i*pi/20
    shape('Engraving',160+68*sin(angle),103-68*cos(angle),2,6 if i%5 else 10,
          'baa07e',theatre,angle=angle)
plumage=[]
for side in (-1,1):
    for i in range(5):
        vane=node('Linked clockwork pinion',160+side*9,104+i*2,theatre)
        plumage.append((vane,side,i))
        length=76-i*7
        shape('Feather casting',side*length/2,0,length,11,'977858',vane,radius=5)
        shape('Enamel vane',side*length/2,-1,length-5,7,['984f49','ab844f','437988'][i%3],vane,radius=3)
        shape('Filigree',side*length/2,-2,length-11,1,'ddc59d',vane)
        for j in range(3):
            shape('Barb',side*(18+9*j),1,1,5,'c4ac89',vane,angle=side*.45)
shape('Keel',160,107,19,40,'b39571',theatre,radius=7)
shape('Falcon crown',163,88,22,15,'e1c59b',theatre,radius=5)
shape('Beak',175,92,10,5,'be8052',theatre,angle=.34)
shape('Eye',167,86,4,4,'263644',theatre,4)
for x in (18,397):
    for y in range(30,220,24):
        shape('Gantry strut',x,y,28,3,'6a7778',theatre,angle=.67 if y%48 else -.67)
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
# A radial bank of enamel shutters fans out behind the neck when its pawl catches.
iris=node('Docking iris',325,112)
shutters=[]
for i in range(15):
    rotor=node('Sector bearing',0,0,iris)
    blade=node('Sliding enamel ray',0,0,rotor)
    shutters.append((rotor,blade))
    for colour,outline in [
        ('d6b381',[(18,-4),(48,-8),(68,-2),(53,4),(20,4)]),
        (COLOURS[i%3][1:],[(24,-2),(48,-6),(63,-2),(51,1),(24,2)]),
        ('fff1bf',[(41,-4),(56,-3),(45,-2)])]:
        layers.append((None,(blade,outline,colour)))
bay=node('Shoulder assembly',490,146)
for side in (-1,1):
    shape('Shoulder plate',side*35,7,43,24,'647d86',bay,radius=6,angle=side*.29)
    shape('Breastplate',side*18,28,43,30,'344c5a',bay,radius=7,angle=-side*.38)
    shape('Inlay',side*19,22,36,5,'dbb887',bay,radius=2,angle=-side*.38)
for side in (-1,1):
    shape('Upper arm ram',side*49,35,12,39,'768689',bay,radius=4,angle=-side*.12)
    shape('Piston rod',side*51,57,6,20,'d5bfa0',bay,radius=2)
    pin(side*44,19,bay)
    for i in range(3):
        shape('Vent',side*(20+5*i),20+i,2,9,'85989a',bay,angle=side*.5)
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
shape('Brow rail',0,-4,44,3,'c6b79c',head,radius=1)
for side in (-1,1):
    shape('Cheek brace',side*12,3,2,16,'80939b',head,angle=side*.22)
    shape('Rivet',side*12,13,3,3,'e8dbba',head,4)
shape('Jaw clasp',0,13,9,7,'efb54c',head,radius=2)
def engraving(parent,kind,size,muted=False):
    for colour,points in animal(kind,0):
        polygon=[(x*size,y*size) for x,y in points]
        layers.append((None,(parent,polygon,'9ba6a9' if muted else colour[1:])))

def write_engraving(parent,points,colour):
    obj=component(3,{5:parent})
    path=component(16,{5:obj,32:1})
    for x,y in points:
        component(5,{5:path,24:x,25:y})
    paint=component(20,{5:obj})
    component(18,{5:paint,37:colour})

# Three mechanical familiars operate the flight harness and its two latches.
familiars=[]
for i in range(3):
    familiar=node(['Lift harness','Port latch','Starboard guide'][i],0,0)
    familiars.append(familiar)
    engraving(familiar,i,.66)
crest=node('Academia laurel',62,65)
shape('Gold rim',0,0,75,75,'dcba83',crest,4)
shape('Academy blue',0,0,71,71,'1a3040',crest,4)
for side in (-1,1):
    for k in range(6):
        a=.2+k*.22
        shape('Laurel leaf',side*39*cos(a),34*sin(a),4,11,'e4bb79',crest,radius=2,angle=side*.6)
shape('Scroll',0,34,67,7,'d1a970',crest,radius=2)
seals=[]
for i,(x,y) in enumerate([(0,-15),(-16,11),(16,11)]):
    socket=node('Medallion',x,y,crest)
    shape('Bezel',0,0,31,31,'ba9462',socket,4)
    shape('Silver',0,0,28,28,'344450',socket,4)
    engraving(socket,i,.36,True)
    enamel=node('Beast seal',0,0,socket)
    seals.append(enamel)
    shape('Enamel',0,0,28,28,'263b47',enamel,4)
    engraving(enamel,i,.36)
clock = make_escapement(node,shape,layers)
# Rive paints the earliest drawable on top. Emit the foreground first.
for args, kwargs in reversed(layers):
    if args is None:
        write_engraving(*kwargs)
    else:
        write_shape(*args, **kwargs)

record(31,{55:'Unfold',56:12,57:731,59:0})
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

extension=[(0,0),(121,0),(124,.27),(126,.22),(129,1.08),(132,.90),(137,.94),(143,0)]
animate(iris,{16:extension,17:extension,15:[(121,-.31),(129,.12),(143,.28)]})
for i,(rotor,blade) in enumerate(shutters):
    angle=i*2*pi/len(shutters)
    animate(rotor,{15:[(121,angle-.45),(130,angle+.05),(136,angle),(143,angle+.20)]})
    lag=i%3
    animate(blade,{13:[(122,0),(126+lag,0),(130+lag,10),(135+lag,4),(143,0)]})

animate(theatre,{14:[(0,-270),(70,-270),(91,0)]})
for vane,side,i in plumage:
    closed=(.78+i*.09)*side
    spread=(-.95+i*.32)*side
    animate(vane,{15:[(0,closed),(92,closed),(108+i*2,closed-.24*side),
                      (131+i*2,closed),(151+i*2,spread-.09*side),(166+i*2,spread)]})

zoom=[(0,1),(71,1),(86,.44)]
animate(key,{16:zoom,17:zoom,14:[(0,0),(71,0),(86,111)]})
animate(bay,{13:[(0,490),(71,490),(87,325)]})
appear=[(0,0),(84,0),(89,1)]
animate(head,{16:appear,17:appear,13:[(0,144),(88,144),(95,154),(100,185),(106,208),(110,229),(114,268),(126,325)],
              14:[(0,165),(88,165),(94,131),(99,106),(103,87),(106,84),(109,79),(113,82),(116,84),(126,107),(134,113)],
              15:[(0,0),(94,-.19),(98,-.35),(103,-.12),(106,.10),(109,-.06),(112,.15),(119,-.12),(126,0),(129,.06),(135,0)]})
for i,wing in enumerate(wings):
    side=i*2-1
    trigger=(103,117)[i]
    animate(wing,{15:[(0,0),(91,-.55*side),(99,.25*side),(trigger,.25*side),
                      (trigger+4,-.65*side),(126,0),(137,1.68*side)]})
tracks=[
    [(82,85,107),(88,144,133),(100,185,75),(114,268,49),(126,325,79),(139,320,72)],
    [(96,160,158),(104,213,113),(114,242,88),(126,289,105),(139,282,139)],
    [(109,368,194),(116,337,128),(122,343,96),(128,349,107),(139,368,136)]]
for i,(beast,points) in enumerate(zip(familiars,tracks)):
    first=points[0][0]
    wake=146+15*i
    x,y=points[-1][1:]
    grow=[(0,0),(first-1,0),(first+3,1)]
    animate(beast,{16:grow,17:grow,13:[(t,x) for t,x,y in points],
                   14:[(t,y) for t,x,y in points]+[(wake,y),(wake+4,y-8),(wake+9,y)],
                   15:[(first,-.26),(first+7,.12),(first+14,0)]})
    open_seal=[(0,0),(wake-1,0),(wake+2,1.15),(wake+5,1)]
    animate(seals[i],{16:open_seal,17:open_seal})
present=[(0,0),(138,0),(145,1)]
animate(crest,{16:present,17:present})
key_escapement(clock,animate)
Path(__file__).with_name('feather-lock.riv').write_bytes(data)
