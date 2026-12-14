"""Original indexed-colour flipbook. Run python draw.py (Pillow) to rebuild the relay sprite sheets."""
import json
from pathlib import Path
from academy import tile
from flares import signal
from math import cos, sin, pi
from PIL import Image, ImageDraw

W, H = 208, 124
INK, DARK, GRID, STEEL, LIGHT = '#121b29', '#182638', '#25394a', '#546f76', '#b7ccc1'
BRONZE, BRASS, GOLD, CREAM = '#754437', '#ba7449', '#efb968', '#ffedab'
RED, YELLOW, BLUE = '#f66556', '#ffc550', '#58d2e7'
TEAMS = (RED, YELLOW, BLUE)
# Each two-letter-wide step in the movement comes from a separate silhouette.
# Coordinates are local to the animal; feet, flukes and wing tips change per pose.
def bird(d, pose):
    wings = [
        [(1,0),(-3,-3),(-10,-11),(-11,-8),(-9,-3),(-13,-5),(-9,1),(-2,4)],
        [(1,0),(-5,-2),(-15,-4),(-12,-1),(-16,-1),(-9,3),(-2,4)],
        [(1,0),(-6,1),(-12,6),(-8,5),(-10,9),(-3,6),(3,2)],
        [(1,0),(-5,-1),(-12,-6),(-10,-1),(-12,-2),(-8,3),(-1,4)]]
    d.poly([(-10,4),(-5,1),(2,0),(4,-3),(7,-3),(10,-1),(8,1),(4,2),(0,5),(-9,7)],RED)
    d.poly(wings[pose], RED)
    d.line([(-8,2),(-4,3),(1,1)],'#ffb38c')
    d.poly([(6,-3),(8,-2),(10,-1),(7,0),(4,0)],CREAM)
    d.dot(7,-2,INK)

def lion(d, pose):
    legs = [(-9,-5,5,9),(-6,-3,1,5),(-3,0,-2,3),(-8,-5,4,7)][pose]
    for x,foot in zip((-6,-4,3,5),legs):
        d.poly([(x,1),(x+2,1),(foot+2,6),(foot+3,7),(foot,7),(x-1,3)],BRASS)
    d.line([(-7,0),(-11,-1),(-13,-5),(-15,-4)],YELLOW)
    d.dot(-15,-5,BRASS)
    d.poly([(-8,1),(-8,-2),(-5,-4),(1,-4),(4,-3),(5,1),(2,3),(-5,3)],YELLOW)
    d.poly([(1,-5),(3,-8),(7,-8),(9,-5),(11,-3),(9,0),(7,0),(5,3),(2,2),(0,-1)],BRASS)
    d.poly([(4,-6),(7,-7),(8,-4),(11,-3),(10,-1),(6,-1),(4,-3)],YELLOW)
    d.dot(8,-4,INK)
    d.line([(-6,-3),(-2,-3)],CREAM)

def dolphin(d, pose):
    tail = [-5,-2,3,0][pose]
    d.poly([(-7,2),(-11,tail),(-16,tail-2),(-13,tail+1),(-16,tail+3),(-11,tail+2),(-6,5)],BLUE)
    d.poly([(-9,3),(-7,0),(-3,-3),(0,-4),(-1,-8),(3,-6),(4,-4),(8,-4),(11,-2),(12,0),(15,1),(12,2),(7,1),(3,3),(0,6),(-1,3),(-6,5)],BLUE)
    d.line([(-7,4),(-3,2),(3,0),(8,-1)],'#b5f7e7')
    d.dot(9,-2,INK)

class Sprite:
    def __init__(self, draw,x,y):
        self.d,self.x,self.y=draw,x,y
    def pts(self,points):
        return [(self.x+x,self.y+y) for x,y in points]
    def poly(self,points,colour):
        self.d.polygon(self.pts(points),fill=colour)
    def line(self,points,colour):
        self.d.line(self.pts(points),fill=colour)
    def dot(self,x,y,colour):
        self.d.point((self.x+x,self.y+y),fill=colour)

animals = (bird,lion,dolphin)
def frame(n, transparent=False, clock=None):
    clock = n if clock is None else clock
    im=Image.new('RGBA',(W,H)) if transparent else Image.new('RGB',(W,H),DARK)
    d=ImageDraw.Draw(im)
    if not transparent:
        for y in range(6,H,8):
            for x in range(4,W,8):
                d.point((x,y),GRID)
        for x in (8,199):
            for y in (8,115):
                sign=1 if x==8 else -1
                d.line([(x+sign*5,y),(x,y),(x,y+(4 if y==8 else -4))],fill=STEEL)
    d.ellipse((22,94,191,103),fill=INK)
    # The rail has three uncut brass tabs. Each handoff cuts a permanent ward.
    ends=(21,41,61)
    installed=sum(n>=end for end in ends)
    edge=[(182,76),(173,84)]
    for i,x in reversed(list(enumerate((115,137,159)))):
        edge.extend([(x+10,84),(x+10,77),(x+5,77),(x+5,81),(x,81),(x,84)]
                    if i<installed else [(x+10,84),(x,84)])
    outline=[(70,57),(89,57),(94,61),(168,61),(182,68)]+edge+[(92,84),(87,89),(70,89)]
    d.polygon([(x+1,y+3) for x,y in outline],fill=INK)
    d.polygon(outline,fill=BRASS,outline=GOLD)
    d.polygon([(93,62),(168,62),(178,68),(97,68)],fill=GOLD)
    d.line([(94,63),(166,63),(172,66)],fill=CREAM)
    d.polygon([(97,69),(177,69),(173,73),(97,73)],fill=BRONZE)
    for i,x in enumerate((115,137,159)):
        d.rectangle((x,69,x+9,71),fill=TEAMS[i] if installed>i else INK)
    # Octagonal gearbox: separate castings, screws, drum teeth and enamel dial.
    housing=[(23,45),(34,34),(72,34),(84,45),(84,79),(72,91),(34,91),(23,80)]
    d.polygon([(x+2,y+4) for x,y in housing],fill=INK)
    d.polygon(housing,fill=BRONZE,outline=GOLD)
    d.line([(25,77),(25,46),(35,36),(70,36)],fill=CREAM,width=2)
    d.line([(37,88),(71,88),(81,78),(81,48)],fill=BRASS,width=2)
    d.rectangle((82,56,91,85),fill=STEEL,outline=INK)
    for x in (84,87,90):
        d.line((x,58,x,82),fill=LIGHT)
    for x,y in [(32,45),(74,45),(32,80),(74,80)]:
        d.rectangle((x-1,y-1,x+1,y+1),fill=GOLD)
        d.point((x,y),fill=INK)
    cx,cy=54,62
    for r,col in [(25,INK),(23,STEEL),(21,BRASS),(19,INK),(17,'#21434b')]:
        d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=col)
    kind=int(min(2,max(0,(n-3)//20)))
    tick=(n-3)%20
    for a in range(24):
        theta=(a/12+min(tick,4)/48)*pi
        d.point((round(cx+22*cos(theta)),round(cy+22*sin(theta))),fill=CREAM)
    for i in range(3):
        start=148+i*120
        d.arc((cx-18,cy-18,cx+18,cy+18),start,start+94,fill=TEAMS[i] if i<=installed else STEEL,width=2)
    if n < 63:
        animals[kind](Sprite(d,cx+1,cy+1),int(clock//3)%4)
    else:
        # The completed dial is a three-colour pawl, with the tooth in its hub.
        for i,col in enumerate(TEAMS):
            def polar(angle,r):
                return (round(cx+r*cos(angle)),round(cy+r*sin(angle)))
            a=i*2*pi/3-pi/2
            d.polygon([polar(a,13),polar(a+.48,9),polar(a+.9,4),polar(a+.2,5)],fill=col)
        d.rectangle((cx-2,cy-2,cx+2,cy+2),fill=CREAM)
    for i in range(3):
        x=45+i*8
        d.rectangle((x,87,x+5,89),fill=TEAMS[i] if installed>i else DARK)
    # Flipbook beats: launch from the dial, carry a tooth down the rail, stamp it.
    if 3<=n<63:
        amount=min(1,tick/16)
        dx=(119,141,163)[kind]
        x=round(59+(dx-59)*amount)
        height=(24,7,18)[kind]
        y=round(57-16*min(amount*4,1)-height*abs(sin(amount*pi*(2 if kind==1 else 1))))
        if tick<17:
            for j in (1,2,3):
                d.line((x-10-j*4,y+2+j,x-9-j*4,y+2+j),fill=(STEEL,BRASS,TEAMS[kind])[3-j])
            animals[kind](Sprite(d,x,y),int(clock//2)%4)
            d.rectangle((x-1,y+9,x+2,y+11),fill=CREAM)
        else:
            y=round(46+(tick-16)*10)
            d.line((dx,y-9,dx,y-3),fill=TEAMS[kind])
            d.rectangle((dx-2,y-2,dx+2,y),fill=CREAM)
        if tick>=18:
            for j in range(5):
                a=(j+1)*pi/6
                xx=dx+round(cos(a)*(tick-16)*3)
                yy=79-round(sin(a)*(tick-16)*3)
                d.point((xx,yy),fill=CREAM)
    elif n>=63:
        # All three channels discharge toward the tip, then hold on the finished key.
        for i,col in enumerate(TEAMS):
            x=100+i*18+(n-63)*5
            if x<176:d.line((x,70,min(176,x+9),70),fill=col)
        for i,col in enumerate(TEAMS):
            d.line((174+i*2,74-i,178+i,70-i),fill=col)
    return im

def flight(n, key, clock):
    im = Image.new('RGB', (W,H), DARK)
    d = ImageDraw.Draw(im)
    reveal = min(1,(n-71)/16)
    travel = max(0,min(1,(n-88)/38))
    settle = max(0,min(1,(n-126)/8))
    # A tidal launch yard: far islands, lit breakwater, moving surf and a rail deck.
    sun_x=59+round(8*reveal)
    d.ellipse((sun_x-14,14,sun_x+14,42),fill='#cf7961')
    for y in range(29,44,3):
        d.line((sun_x-15,y,sun_x+15,y),fill=DARK)
    for base,amplitude,colour,speed in [(52,12,'#304359',4),(59,9,'#395467',10)]:
        ridge=[(x,base-round(amplitude*abs(sin((x+speed*reveal)/28)+.4*sin(x/8)))) for x in range(-2,W+4,3)]
        d.polygon(ridge+[(W,H),(0,H)],fill=colour)
    d.rectangle((0,62,W,96),fill='#214554')
    for lane in range(13):
        for column in range(5):
            x=round((column*47+lane*11+clock*(.22+lane*.025))%225)-10
            y=63+lane*2
            d.line((x,y,x+3+lane//2,y),fill='#599295' if column%3 else STEEL)
    for x in (7,24,38,181,197):
        d.rectangle((x,50,x+2,67),fill=INK)
        d.line((x,50,x+10,46,x+10,51),fill=STEEL)
    d.polygon([(0,100),(W,88),(W,H),(0,H)],fill='#233241')
    for x in range(-60,240,18):
        d.line((x,124,x+40,98),fill=STEEL)
    d.line((0,102,W,90),fill=LIGHT,width=2)
    d.line((0,106,W,94),fill=BRONZE)
    # Two beasts respond to the falcon: a runner on deck and a breaching escort.
    # The lion hits the switch to release the rail; the dolphin raises a guide buoy.
    release=min(1,max(0,(n-104)/8))
    buoy=min(1,max(0,(n-117)/8))
    d.rectangle((122,91,137,96),fill=BRONZE,outline=LIGHT)
    d.rectangle((125,88+round(3*release),134,92),fill=YELLOW)
    d.line((135,92,145,87,145,67,152,67),fill=YELLOW if release else STEEL)
    d.line((151-round(8*release),60,151,69),fill=GOLD,width=3)
    by=82-round(15*buoy)
    d.line((182,85,182,by),fill=LIGHT,width=2)
    d.ellipse((178,by-3,186,by+2),fill=BLUE if buoy else STEEL)
    if buoy:
        d.line((178,by-1,166,60),fill=BLUE)
    if n>=89:
        escort=min(1,(n-89)/15)
        lx=round(35+92*escort)
        answer=max(0,1-abs(n-163)/7)
        ly=round(82-7*abs(sin(escort*3*pi))-6*answer)
        lion(Sprite(d,lx,ly),int(clock//3)%4 if escort<1 or answer else 0)
        for i in range(4):
            d.point((lx-12-i*2,ly+5-i%2),fill=BRASS)
        swim=min(1,(n-89)/28)
        leap=abs(sin(swim*2.5*pi))
        dx=round(28+151*swim)
        dy=round(83-12*leap-12*max(0,1-abs(n-178)/7))
        dolphin(Sprite(d,dx,dy),int(clock//3)%4)
        for i in range(6):
            d.point((dx-12-i,82-round(abs(sin(clock*.18+i))*5*(1-leap))),fill=LIGHT)
    # Launch three signal shells from the quay when the head latches.
    for i,(sx,sy) in enumerate([(94,24),(128,18),(177,21)]):
        signal(d,sx,sy,(n-126)*2.4-i*8,TEAMS[i],17,24)
    # Pull the key onto the service platform as the waiting torso enters.
    k = key.resize((round(W*(1-.63*reveal)),round(H*(1-.63*reveal))),Image.Resampling.NEAREST)
    im.paste(k,(0,round(60*reveal)),k)
    mount=Sprite(d,round(161+78*(1-reveal)),72)
    mount.poly([(-28,11),(-23,1),(-8,-2),(8,-2),(23,1),(28,11),(19,19),(13,15),(9,34),(-9,34),(-13,15),(-20,19)],STEEL)
    mount.poly([(-19,4),(0,1),(19,4),(12,14),(0,19),(-13,14)],BRONZE)
    mount.line([(-19,5),(0,12),(19,5)],CREAM)
    for j in range(3):
        mount.line([(-7,21+j*4),(7,21+j*4)],LIGHT)
    mount.poly([(-6,-3),(-6,-12),(6,-12),(6,-3)],BRASS)
    for side in (-1,1):
        mount.poly([(side*8,0),(side*18,1),(side*23,7),(side*12,9)],'#394e61')
        mount.line([(side*9,1),(side*18,3),(side*21,6)],LIGHT)
        mount.poly([(side*18,14),(side*22,13),(side*25,31),(side*22,37),(side*19,30)],BRONZE)
        mount.line([(side*20,17),(side*22,29)],GOLD)
    for i,col in enumerate(TEAMS):
        mount.line([(-6+i*5,12),(-4+i*5,12)],col if n>140+i*8 else INK)
    x=round(65+96*travel)
    y=round(80-31*travel-40*sin(pi*travel)+3*settle)
    if 0<travel<1:
        # Parallel ribbons follow the actual flight arc and overtake one another.
        for i,col in enumerate(TEAMS):
            ribbon=[]
            for j in range(16):
                v=max(0,travel-(15-j)*.009)
                ribbon.append((round(65+96*v),round(80-31*v-40*sin(pi*v)+sin(v*23+i*2)*5*sin(v*pi))))
            d.line(ribbon,fill=col)
    if n>=86:
        for i,col in enumerate(TEAMS):
            if 0<travel<1:
                d.line((x-24+i*3,y+2+i*3,x-9,y+i*3), fill=col)
        d.rounded_rectangle((x-11,y-9,x+11,y+8),radius=4,outline=GOLD,width=3)
        d.line((x-8,y-6,x+8,y-6),fill=CREAM)
        d.line((x-13,y-3,x+13,y-3),fill=LIGHT)
        for side in (-1,1):
            d.line((x+side*8,y-4,x+side*7,y+3),fill=STEEL)
            d.point((x+side*9,y+5),fill=CREAM)
        for i,col in enumerate(TEAMS):
            d.rectangle((x-6+i*5,y+5,x-4+i*5,y+7),fill=col)
        rise=round(15*sin(pi*max(0,min(1,(n-126)/22))))+max(0,n-171)*3
        if rise<55:
            bird(Sprite(d,x,y-14-rise),int(clock//2)%4)
    if 126<=n<138:
        r=(n-126)*2+5
        for i in range(8):
            a=i*pi/4
            d.line([(161+round(cos(a)*v),52+round(sin(a)*v)) for v in (r,r+3)],fill=CREAM)
    if n>=137:
        # Signal from the installed head travels back down the quay, lamp by lamp.
        for i in range(13):
            xx=198-i*15
            yy=94+round(i*.84)
            active=n>=138+i*2
            d.rectangle((xx-2,yy,xx+2,yy+1),fill=TEAMS[i%3] if active else INK)
        if n<169:
            y=61+int((n-137)*1.55)
            d.line((145,y,177,y),fill=LIGHT)
    if n>=139:
        seal=badges[sum(n>=f for f in (146,161,176))]
        im.paste(seal,(20,6),seal)
    return im

if __name__=='__main__':
    folder=Path(__file__).parent
    chapters=json.loads((folder/'chapters.json').read_text())
    badges=[tile(3,i).resize((60,50),Image.Resampling.NEAREST) for i in range(4)]
    key=frame(71,transparent=True)
    index=0
    for chapter,following in zip(chapters,chapters[1:]):
        if 'shot' in chapter:
            continue
        count=(following['sec']-chapter['sec'])*12
        for elapsed in range(count):
            n=chapter['from']+(chapter['to']-chapter['from'])*elapsed/(count-1)
            clock=chapter['sec']*12+elapsed
            if index%306==0:
                sheet=Image.new('RGB',(W*18,H*17),DARK)
            im=frame(n,clock=clock) if n<72 else flight(n,key,clock)
            slot=index%306
            sheet.paste(im,(slot%18*W,slot//18*H))
            if slot==305:
                file='relay.png' if index<306 else 'relay-b.png'
                sheet.convert('P',palette=Image.Palette.ADAPTIVE,colors=64).save(folder/file,optimize=True)
            index+=1
    assert index==612
