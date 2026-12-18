"""Original cabinet fighters. Run with Pillow to rebuild fighters.png.
Rows: red, black, blue, yellow, pink, glitch, mecha. Cells: 128 px square.
Each attack shares a floor pivot (56, 121). The last column is a portrait.
"""
from math import hypot
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

SIZE = 128
INK, JOINT, STRUT, EDGE = '#121627', '#303447', '#596477', '#afc7c9'
PAPER, GOLD = '#fff1ce', '#ffc666'
# Shadow, midtone, light, overshoot highlight, emitted light.
PALETTES = [
    ('#783b50','#c5464d','#f46d57','#ffc491','#8affdc'),
    ('#293245','#455169','#74859c','#b9cbcf','#ffba66'),
    ('#294568','#356ba4','#55a2d4','#b3e0eb','#a8fce4'),
    ('#875635','#c68b3e','#f5c459','#fff0a3','#b6ffe6'),
    ('#713c63','#aa5684','#ed89af','#ffe0d2','#94f6e8'),
    ('#46274e','#83365f','#db5496','#ffadcf','#99ffcc'),
    ('#2e4968','#41698b','#74a0b4','#d6e7ce','#ffcf62'),
]
# Hip, collar, far elbow/hand, near elbow/hand, far knee/heel, near knee/heel.
STANCE = [(53,76),(59,47),(46,66),(56,52),(71,67),(79,51),(40,96),(32,116),(69,94),(76,116)]
POSES = {
    'idle': {},
    'idle2': {0:(53,79),1:(60,50),2:(47,68),3:(56,55),4:(71,69),5:(81,55),6:(38,97),8:(72,96)},
    'windup': {0:(50,80),1:(46,53),2:(57,63),3:(70,52),4:(33,67),5:(31,58),6:(36,98),8:(70,92)},
    'punch': {0:(58,77),1:(69,50),2:(48,65),3:(57,59),4:(88,50),5:(102,49),6:(37,96),7:(27,116),8:(79,91),9:(82,116)},
    'kick': {0:(53,72),1:(44,44),2:(28,56),3:(26,44),4:(54,58),5:(65,46),6:(45,95),7:(45,116),8:(77,71),9:(99,60)},
    'block': {0:(52,83),1:(56,58),2:(68,68),3:(64,44),4:(72,62),5:(63,40),6:(35,97),8:(73,98)},
    'hit': {0:(52,80),1:(40,52),2:(28,54),3:(19,44),4:(56,69),5:(45,84),6:(40,98),8:(74,100)},
    'upper': {0:(55,70),1:(62,42),2:(45,57),3:(51,48),4:(74,32),5:(78,14),6:(40,91),8:(70,92),9:(75,110)},
    'sweep': {0:(52,101),1:(59,77),2:(40,92),3:(32,100),4:(73,87),5:(79,72),6:(31,109),7:(28,116),8:(77,108),9:(101,115)},
    'special': {0:(56,81),1:(62,54),2:(72,64),3:(92,57),4:(83,59),5:(99,55),6:(36,99),7:(28,116),8:(78,96),9:(85,116)},
    'win': {0:(53,73),1:(55,42),2:(32,58),3:(41,71),4:(66,30),5:(67,12),6:(43,95),7:(41,116),8:(66,94),9:(67,116)},
}

class Ink:
    def __init__(self, image, x=0, y=0, scale=1):
        self.d=ImageDraw.Draw(image); self.x=x; self.y=y; self.scale=scale
    def points(self, coords):
        return [(round(self.x+x*self.scale),round(self.y+y*self.scale)) for x,y in coords]
    def panel(self, coords, colour, outline=INK):
        self.d.polygon(self.points(coords),fill=colour,outline=outline)
    def line(self, coords, colour, width=1):
        self.d.line(self.points(coords),fill=colour,width=max(1,round(self.scale*width)))
    def disc(self,x,y,r,colour,outline=INK):
        self.d.ellipse(self.points([(x-r,y-r),(x+r,y+r)]),fill=colour,outline=outline)

def head(art, row):
    """Device profiles: spool camera, radio, scope, scanner, twin reels, split core, turbine."""
    a,b,c,h,e=PALETTES[row]
    hulls=[
        [(-12,-9),(-6,-14),(5,-12),(12,-7),(14,4),(8,11),(-6,10),(-13,4)],
        [(-13,-8),(-9,-12),(7,-12),(13,-6),(12,7),(4,11),(-12,7)],
        [(-14,-8),(-3,-13),(11,-9),(15,-2),(11,8),(-4,11),(-13,5)],
        [(-10,-10),(2,-14),(11,-8),(15,1),(10,8),(-4,11),(-13,5)],
        [(-13,-8),(-8,-13),(8,-12),(14,-6),(13,5),(5,11),(-10,7)],
        [(-16,-8),(-9,-12),(-7,-17),(0,-11),(10,-14),(8,-8),(16,-5),(12,1),(16,3),(7,9),(2,14),(-3,8),(-12,10),(-10,4),(-16,2)],
        [(-14,-9),(-8,-14),(6,-13),(14,-7),(13,5),(5,12),(-7,11),(-13,5)]]
    art.panel(hulls[row],b)
    art.line(hulls[row][:4],h,2)
    if row==0:  # Bellows camera and a removable side spool.
        art.panel([(-9,-7),(4,-9),(13,-5),(15,-1),(14,4),(5,7),(-7,4)],a)
        art.disc(6,-1,6,STRUT);art.disc(7,-2,4,e);art.disc(8,-3,2,JOINT)
        art.disc(-9,-1,4,c);art.line([(-11,-1),(-7,-1)],PAPER)
        art.panel([(-7,6),(7,8),(4,11),(-4,10)],STRUT)
    elif row==1:  # Rugged radio, exposed aerial and amber meter.
        art.line([(-9,-7),(-11,-20),(-9,-22)],EDGE,2)
        art.panel([(-8,-6),(10,-6),(11,1),(-7,0)],JOINT)
        for j in range(5): art.line([(-5+j*3,-2),(-5+j*3,-3-j%3)],e)
        for j in range(3): art.line([(-4,3+j*2),(7-j,4+j*2)],EDGE)
    elif row==2:  # Oscilloscope with swept-back heat fins.
        for j in range(2): art.panel([(-7,-7+j*5),(-21,-15+j*6),(-15,-5+j*4),(-9,1+j*2)],c)
        art.panel([(-6,-7),(9,-6),(13,-2),(10,5),(-4,5),(-8,0)],INK)
        art.line([(-5,0),(-1,0),(1,-4),(3,3),(5,-1),(10,-1)],e,1.4)
    elif row==3:  # Brass surveyor with an offset magnifier.
        art.disc(-9,0,7,c);art.disc(-9,0,4,a);art.disc(-9,0,2,h)
        art.panel([(-3,-6),(10,-8),(16,-3),(14,3),(2,5),(-3,1)],STRUT)
        art.disc(9,-2,4,e);art.disc(10,-3,2,JOINT)
        art.line([(1,7),(7,6),(11,4)],h)
    elif row==4:  # Tape deck face, ceramic ears and two unequal tape reels.
        art.panel([(-12,-8),(-18,-16),(-11,-16),(-5,-10)],c)
        art.panel([(-6,-7),(10,-6),(13,1),(8,5),(-7,3)],a)
        for x,r in [(-3,4),(7,3)]: art.disc(x,-1,r,e);art.disc(x,-1,1,INK)
        art.line([(-2,7),(6,8)],h)
    elif row==5:
        art.panel([(-11,-7),(-1,-5),(6,-9),(12,-5),(4,1),(8,3),(-7,8),(-4,1)],INK)
        art.line([(-10,-5),(-3,-2),(5,-6)],'#ff6679',2)
        art.line([(-9,6),(1,2),(6,2)],e)
        art.line([(-18,1),(-11,1)],'#81caff',2)
    else:
        art.panel([(-11,-7),(7,-8),(14,-4),(11,2),(-9,2)],INK)
        art.line([(-6,-3),(1,-2),(9,-4)],e,2)
        art.panel([(-7,4),(3,2),(10,4),(4,10),(-5,8)],EDGE)
        art.line([(-2,5),(5,4)],STRUT)
    art.line(hulls[row][-3:-1],a)

def segment(d,start,end,r1,r2,colour,highlight):
    dx=end[0]-start[0];dy=end[1]-start[1];length=hypot(dx,dy) or 1
    def pt(t,offset):
        return (start[0]+dx*t-dy*offset/length,start[1]+dy*t+dx*offset/length)
    shell=[pt(0,r1*.55),pt(.16,r1),pt(.78,r2),pt(1,r2*.6),pt(.96,-r2*.65),pt(.70,-r2),pt(.12,-r1),pt(0,-r1*.55)]
    d.panel(shell,colour);d.line([pt(.17,-r1+.8),pt(.67,-r2+1)],highlight)
    d.line([pt(.63,r2-.5),pt(.88,r2*.65)],JOINT)
    d.disc(*start, max(2,int(r1*.49)),STRUT)

def fighter(row,pose):
    im=Image.new('RGBA',(SIZE,SIZE));d=Ink(im)
    hip,neck,eb,fb,ef,ff,kb,sb,kf,sf=[POSES[pose].get(i,p) for i,p in enumerate(STANCE)]
    a,b,c,h,e=PALETTES[row]
    heavy=row in (1,5,6)
    girth=1.2 if heavy else 1
    def leg(near,knee,heel):
        start=(hip[0]+(4 if near else -5),hip[1])
        segment(d,start,knee,6*girth,5,c if near else a,h if near else b)
        segment(d,knee,heel,6*girth,4.5,b if near else JOINT,c if near else a)
        x,y=heel
        d.panel([(x-5,y-2),(x-1,y-6),(x+4,y-4),(x+10,y),(x+10,y+3),(x-6,y+4)],STRUT)
        d.line([(x-4,y+2),(x+8,y+1)],h if near else EDGE)
    def arm(near,elbow,hand):
        shoulder=(neck[0]+(2 if near else -6),neck[1]+4)
        segment(d,shoulder,elbow,4.4*girth,3.3,STRUT if near else JOINT,EDGE if near else a)
        segment(d,elbow,hand,5.8*girth,4.2,b if near else a,h if near else b)
        x,y=hand
        if row==6:
            d.panel([(x-9,y-7),(x-3,y-11),(x+8,y-9),(x+12,y-4),(x+10,y+5),(x-4,y+7),(x-9,y+3)],STRUT)
            d.line([(x-6,y-6),(x-1,y-8),(x+8,y-7)],EDGE,2)
        if row==5:
            d.panel([(x-7,y-4),(x-5,y-7),(x+8,y-7),(x+12,y-11),(x+11,y-1),(x+4,y+6),(x-5,y+5)],'#477bba')
        d.panel([(x-4,y-4),(x,y-7),(x+6,y-6),(x+9,y-2),(x+7,y+4),(x+1,y+5),(x-5,y+1)],c if near else b)
        d.line([(x,y-4),(x+5,y-4),(x+7,y-2)],h)
        if near and pose=='special':
            for j in range(3):d.line([(x+5,y-4+j*3),(x+12-j,y-5+j*4)],h,2)
        if row==5:d.line([(x-1,y+1),(x+8,y),(x+12,y-2)],e,2)
    leg(False,kb,sb);arm(False,eb,fb);leg(True,kf,sf)
    nx,ny=neck;hx,hy=hip
    torso=Ink(im,nx,ny)
    d.panel([(nx-9,ny),(nx+9,ny+2),(nx+13,ny+9),(hx+8,hy-1),(hx+5,hy+5),(hx-7,hy+3),(nx-12,ny+10)],a)
    d.panel([(nx-10,ny+1),(nx+5,ny),(nx+12,ny+5),(nx+7,ny+15),(nx-4,ny+18),(nx-11,ny+10)],b)
    if row==6:torso.panel([(-14,1),(-4,-2),(2,4),(-2,11),(-13,10)],'#d76052')
    torso.line([(-8,3),(2,2),(8,5)],h,2)
    torso.panel([(-4,6),(4,5),(7,8),(2,12),(-4,12)],JOINT)
    torso.line([(-2,9),(1,9),(3,7)],e,2)
    d.line([(hx-6,hy-4),(hx,hy-2),(hx+6,hy-5)],EDGE,2)
    # Side-mounted hardware breaks the silhouette even at fighting-game size.
    pack=Ink(im,nx-10,ny+6)
    if row in (0,3):pack.disc(-2,3,6,b);pack.disc(-2,3,3,h)
    if row in (1,6):pack.panel([(-8,-5),(-2,-8),(3,-2),(1,13),(-7,16)],STRUT);pack.line([(-5,-2),(-5,8)],e,2)
    if row in (2,4,5):pack.panel([(-1,0),(-11,2),(-6,9),(-12,15),(1,9)],c)
    if row==6:
        # Broad thrust yoke and vaned intake; an industrial chassis beside the pilots.
        torso.panel([(-20,0),(-15,-7),(-6,-8),(0,-2),(12,0),(16,5),(12,14),(0,18),(-14,13)],'#3b577e')
        torso.panel([(-22,4),(-21,-4),(-13,-10),(-6,-8),(-6,1),(-13,7)],'#ca534c')
        torso.line([(-19,-4),(-13,-7),(-9,-7)],'#ffb38c',2)
        torso.panel([(-7,5),(8,3),(10,7),(5,13),(-5,14)],JOINT)
        for j in range(3):torso.line([(-4+j*4,7),(-3+j*4,11)],e)
    if row==5:
        torso.panel([(-18,-3),(-9,-9),(-5,-5),(9,-2),(13,4),(3,13),(-2,11),(-9,23),(-10,16),(-18,24),(-15,13),(-22,17),(-17,6)],a)
        torso.line([(-19,2),(-10,-4),(-5,-1)],c,2)
        torso.line([(-12,12),(-5,5),(1,7),(9,1)],e)
        for j in range(4):
            yy=8+j*4
            torso.line([(-20+j%2,yy),(-15+j%3,yy)],('#75d4e8',c)[j%2])
    head(Ink(im,nx+1,ny-12),row)
    arm(True,ef,ff)
    return ImageOps.mirror(im) if row==5 else im

def portrait(row):
    im=Image.new('RGBA',(SIZE,SIZE));d=Ink(im,62,70,2.9)
    a,b,c,h,e=PALETTES[row]
    d.panel([(-20,20),(-13,13),(-5,10),(7,10),(15,14),(21,20)],a)
    # The bust crops at the bottom of the select card. Keep the device screen clear.
    d.panel([(-19,19),(-14,13),(-9,12),(-7,16),(-11,20)],b)
    d.panel([(8,13),(13,13),(19,18),(15,20),(8,18)],b)
    d.line([(-16,16),(-12,13),(-10,13)],h)
    d.line([(-7,15),(0,17),(7,14)],EDGE)
    d.line([(-4,17),(0,19),(4,17)],e)
    head(d,row)
    return ImageOps.mirror(im) if row==5 else im

if __name__=='__main__':
    sheet=Image.new('RGBA',(12*SIZE,7*SIZE))
    for row in range(7):
        for col,name in enumerate(POSES):
            sheet.paste(fighter(row,name),(col*SIZE,row*SIZE))
        sheet.paste(portrait(row),(11*SIZE,row*SIZE))
    sheet.save(Path(__file__).with_name('fighters.png'),optimize=True)
