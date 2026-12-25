"""Four cutaway reels for the Liveman pixel film. Build with python harbor.py."""
from math import sin, cos, pi
from pathlib import Path
from PIL import Image, ImageDraw
from draw import W,H,Sprite,bird,lion,dolphin,TEAMS,DARK,INK,LIGHT,GOLD,CREAM,STEEL
from academy import tile
from flares import signal

def ease(a):
    a=max(0,min(1,a))
    return a*a*(3-2*a)

def coast(d,f,kind):
    sky=['#423453','#55504a','#274952','#34314b'][kind]
    d.rectangle((0,0,W,H),fill=sky)
    for y in range(28,72,3):
        d.line((0,y,W,y), fill=['#79515d','#947353','#40818a','#615066'][kind])
    x=154-round(f*.04)
    d.ellipse((x-17,15,x+17,49),fill='#edb47a')
    for z,(base,amp,tint) in enumerate([(61,14,'#4b5467'),(73,20,'#343f51')]):
        top=[(x,base-round(amp*abs(sin((x+f*(.16+z*.19))/29)+.32*sin((x+f*.25)/9)))) for x in range(-3,W+4,3)]
        d.polygon(top+[(W,H),(0,H)],fill=tint)
    d.rectangle((0,75,W,H),fill='#215166')
    for j in range(12):
        for k in range(6):
            x=int((k*39+j*9-f*(.4+j*.08))%234)-15
            d.line((x,77+j*4,x+2+j//2,77+j*4),fill='#53919a' if k%3 else '#81a9a6')

def reel(kind,f,count):
    im=Image.new('RGB',(W,H),DARK); d=ImageDraw.Draw(im)
    u=f/(count-1)
    coast(d,f,kind)
    if kind==0:
        # A survey falcon dives under a cloud shelf to retrieve the red pennant.
        for j in range(7):
            x=int((j*47-f*.8)%266)-29;y=12+6*(j%3)
            d.polygon([(x,y),(x+6,y-3),(x+14,y-3),(x+18,y-6),(x+25,y-4),(x+28,y),(x+35,y+2),(x-4,y+2)],fill='#b89899')
        x=round(16+171*u); y=round(23+44*sin(pi*u)**3)
        d.line((102,69,102,91),fill=LIGHT)
        px,py=(102,68) if u<.5 else (x,y+5)
        d.polygon([(px,py),(px-12,py+3),(px-5,py+6),(px-16,py+11),(px,py+7)],fill=TEAMS[0])
        for k in range(4):
            d.line((x-15-k*5,y+k,x-19-k*6,y+k+1),fill='#aebbc0')
        bird(Sprite(d,x,y),f//2%4)
    elif kind==1:
        # A pressure switch controls the crossing. Each footfall travels down a rail tie.
        for j in range(3):
            x=14+j*69
            d.rectangle((x,86,x+47,91),fill=STEEL)
            d.line((x,85,x+47,85),fill=GOLD)
            for dx in (4,40):
                d.line((x+dx,92,x+dx-4,H),fill=INK,width=4)
        x=round(15+178*u);y=round(78-24*abs(sin(3*pi*u)))
        for j in range(3):
            v=ease((u-(j+1)/3+.08)/.13)
            d.rectangle((49+69*j,83,57+69*j,85),fill=TEAMS[1] if v else STEEL)
            for k in range(4):
                xx=48+69*j+k*4
                d.point((xx,83-round(11*sin(v*pi))+k%2),fill=CREAM)
        lion(Sprite(d,x,y),f//2%4)
    elif kind==2:
        # Underwater section of the academy cable; sonar returns from three repeaters.
        d.rectangle((0,43,W,H),fill='#153f51')
        for j in range(8):
            x=j*32+(f//4)%12
            d.polygon([(x,44),(x+4,44),(x-17,102)],fill='#1d4d5b')
        points=[(x,107+round(4*sin(x/15))) for x in range(0,W,3)]
        d.line(points,fill=LIGHT,width=2)
        x=round(17+172*u);y=round(75+12*sin(4*pi*u))
        for j in range(3):
            xx=51+j*53; yy=104+round(4*sin(xx/15))
            d.line((xx,yy,xx,yy-10),fill=STEEL,width=3)
            d.ellipse((xx-3,yy-16,xx+3,yy-10),fill=TEAMS[2] if x>xx-8 else GOLD)
        r=f%20+3
        d.arc((x-r,y-r,x+r,y+r),-50,63,fill=LIGHT)
        dolphin(Sprite(d,x,y),f//3%4)
    else:
        # The commissioned harbour: track the same launch as it clears three beacons.
        ship=round(18+156*ease(u))
        for j in range(3):
            xx=44+j*57; yy=69-j*4
            active=ship>=xx-5
            d.polygon([(xx-6,83),(xx-3,yy),(xx+3,yy),(xx+7,83)],fill=INK)
            d.rectangle((xx-3,yy-5,xx+3,yy),fill=TEAMS[j] if active else STEEL)
            if active:
                dx=round(40*sin(f*.04+j))
                d.line((xx,yy-4,xx+dx,yy-31),fill=TEAMS[j])
        for j,(xx,yy) in enumerate([(47,34),(102,21),(160,32)]):
            signal(d,xx,yy,(f-(68+j*55))*.61,TEAMS[j],23,29)
        water=94+round(2*sin(f*.15))
        d.polygon([(ship-17,water-3),(ship+17,water-3),(ship+10,water+3),(ship-11,water+3)],fill=LIGHT)
        d.rectangle((ship-7,water-9,ship+5,water-4),fill=GOLD)
        for j in range(3):
            d.line((ship-14-j*6,water+j,ship-24-j*9,water+j+1),fill='#a9d7cc')
        bird(Sprite(d,ship+7,28+round(8*sin(u*4*pi))),f//3%4)
        dolphin(Sprite(d,ship-9,water+8-round(8*abs(sin(u*7*pi)))),f//3%4)
        d.rectangle((0,115,W,118),fill=STEEL)
        lion(Sprite(d,ship+1,108-round(3*abs(sin(f*.19)))),f//2%4)
        if u>.76:
            scale=ease((u-.76)/.17)
            badge=stamp.resize((max(1,int(51*scale)),max(1,int(43*scale))),Image.Resampling.NEAREST)
            im.paste(badge,(18,6),badge)
    return im

if __name__=='__main__':
    stamp=tile(3,3)
    for kind in range(4):
        count=252 if kind==3 else 96
        cols=14 if kind==3 else 12
        atlas=Image.new('RGB',(cols*W,(count//cols)*H))
        for f in range(count):
            atlas.paste(reel(kind,f,count),(f%cols*W,f//cols*H))
        atlas.convert('P',palette=Image.Palette.ADAPTIVE,colors=64).save(Path(__file__).with_name(f'harbor-{kind}.png'),optimize=True)
