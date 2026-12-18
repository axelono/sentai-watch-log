"""Geometry and native keyframes for the four watchmaker cutaways."""
from math import pi, sin, cos
from academy import animal, COLOURS

def make_escapement(node,shape,layers):
    box=node('Cutaway clock',0,0)
    shape('Blue lacquer',208,124,416,248,'122734',box)
    shape('Engine block',208,124,400,230,'907354',box,radius=15)
    shape('Champleve well',208,124,394,224,'1c3540',box,radius=12)
    rotors=[]
    def wheel(x,y,r,count):
        shaft=node('Driven arbor',x,y,box)
        rotors.append(shaft)
        for j in range(count):
            a=2*pi*j/count
            shape('Cut tooth',r*cos(a),r*sin(a),9,8,'b89460',shaft,angle=a)
        for size,c in [(2*r,'a77b49'),(2*r-7,'d7b77d'),(2*r-13,'25404c')]:
            shape('Wheel rim',0,0,size,size,c,shaft,4)
        for j in range(6):
            a=j*pi/3
            shape('Spoke',.47*r*cos(a),.47*r*sin(a),r-7,5,'bc965f',shaft,angle=a)
        shape('Boss',0,0,17,17,'dcc592',shaft,4)
    wheel(114,128,71,36);wheel(213,111,29,16);wheel(253,158,29,16)
    for x in (22,394):
        for y in (23,225):
            shape('Case screw',x,y,9,9,'afb4a2',box,4)
            shape('Slot',x,y,6,1,'374852',box,angle=-.65)
    # A curved enamel wake follows each herald around the great wheel.
    wakes=[]
    for i in range(3):
        pivot=node('Comet wheel',137,124,box)
        wakes.append(pivot)
        for j in range(10):
            a=-j*.069
            shape('Enamel tracer',74*cos(a),74*sin(a),6-j*.39,6-j*.39,
                  COLOURS[i][1:],pivot,4)
    units=[]
    for i in range(3):
        x,y=332,50+72*i
        shape('Register',x,y,82,59,'8a7556',box,radius=10)
        shape('Register well',x,y,76,53,'162a37',box,radius=8)
        for j in range(5):
            shape('Index',x-22+j*11,y+19,1,4,'b49b73',box)
        pivot=node('Beast mechanism',0,0,box)
        # Each enamel plate rocks about its own rivet: wing, legs or tail.
        limbs=[]
        for j,(colour,pts) in enumerate(animal(i,0)):
            active=(i==0 and j in (1,2)) or (i==1 and j in (1,2,4,5)) or (i==2 and j in (0,3))
            layer=pivot
            if active:
                hx,hy=pts[0]
                layer=node('Pinned plate',hx,hy,pivot)
                limbs.append(layer)
                pts=[(px-hx,py-hy) for px,py in pts]
            layers.append((None,(layer,pts,colour[1:])))
        units.append((pivot,limbs))
    return box,rotors,units,wakes

def key_escapement(rig,animate):
    box,rotors,units,wakes=rig
    animate(box,{14:[(0,-300),(191,-300),(192,0)]})
    for i,shaft in enumerate(rotors):
        ratio=(1,-2.25,2.25)[i]
        animate(shaft,{15:[(192,0),(475,ratio*pi*4),(480,ratio*pi*4.15),
                            (649,ratio*pi*8),(718,ratio*pi*8.8),(731,ratio*pi*9)]})
    for i,pivot in enumerate(wakes):
        start=2*pi*(i/3-.20)
        grow=[(192,0),(502,0),(546,1)]
        animate(pivot,{16:grow,17:grow,15:[(480,start),(731,start+2*pi*.83)]})
    for i,(pivot,limbs) in enumerate(units):
        values={13:[],14:[],15:[],16:[],17:[]}
        for f in range(192,732):
            reel=min(3,(f-192)//96)
            t=(f-192-reel*96)/(251 if reel==3 else 95)
            x,y=332,50+72*i
            scale,angle=.65,0
            if reel==i:
                # Lift the engraving from its window, work the main arbor, return.
                reach=sin(pi*t)**.7
                x+=(116-x)*reach;y+=(119-y)*reach-26*sin(2*pi*t)*reach
                scale+=1.27*reach;angle=.18*sin(4*pi*t)*reach
            elif reel==3:
                move=min(1,t*4)
                move=move*move*(3-2*move)
                a=2*pi*i/3+2*pi*(t*.83-.20)
                x+=(137+74*cos(a)-x)*move
                y+=(124+65*sin(a)-y)*move
                scale+=.35*move;angle=.18*sin(a)*move
            for prop,v in [(13,x),(14,y),(15,angle),(16,scale),(17,scale)]:
                if f%3==0 or f in (287,383,479,731):
                    values[prop].append((f,v))
        animate(pivot,values)
        for j,limb in enumerate(limbs):
            times=range(192,732,2)
            animate(limb,{15:[(f,(.32 if i!=1 else .23)*sin((f-192)*.22+j*1.7)) for f in times]})
