"""Academia heraldry. Coordinates also build the engraved actors in the Rive file."""
from math import cos, sin, pi
from pathlib import Path
from PIL import Image, ImageDraw

COLOURS = ['#ef6558', '#f2b94d', '#55cde3']
SHADOW = ['#8b3841', '#9f623c', '#337895']
GOLD, IVORY, INK = '#e4bb79', '#fff0bd', '#182b39'
W,H = 96,80

def animal(kind, phase):
    light, shade = COLOURS[kind], SHADOW[kind]
    pieces = []
    def plate(colour,*points):
        pieces.append((colour,points))
    flap = [-18,-8,3,-9][phase]
    stride = [-4,0,4,0][phase]
    if kind == 0:
        plate(shade,(-19,3),(-32,-9),(-11,-7),(0,-1),(16,-10),(22,-4),(13,4),(-12,11),(-32,15))
        plate(light,(-6,4),(-25,flap-8),(-30,flap-17),(-15,flap-9),(-19,flap-17),(-6,flap-8),(-8,flap-14),(4,flap-6),(11,-1))
        plate(IVORY,(-18,flap-9),(0,-2),(-5,-3))
        plate(light,(-11,6),(8,0),(16,-12),(24,-12),(28,-7),(21,-2),(12,4),(-6,10))
        plate(GOLD,(22,-9),(31,-5),(27,0),(26,-4),(21,-4))
        plate(INK,(20,-10),(24,-9),(21,-7))
        for x in (-2,6):
            plate(GOLD,(x,6),(x+2,6),(x,15),(x+5,15),(x+4,18),(x-3,16))
    elif kind == 1:
        plate(shade,(-17,2),(-25,1),(-28,-13),(-34,-16),(-32,-22),(-26,-20),(-24,-15),(-21,-3),(-15,-3))
        for x,k in [(-14,stride),(8,-stride)]:
            plate(shade,(x,-1),(x+7,1),(x+3,11),(x+7+k,17),(x+2+k,18),(x-3,11))
        plate(light,(-21,2),(-17,-7),(2,-10),(15,-6),(14,4),(2,8),(-12,5))
        for x,k in [(-16,-stride),(11,stride)]:
            plate(light,(x,1),(x+6,2),(x+2,10),(x+k+2,15),(x+k+7,16),(x+k+7,19),(x+k-2,19),(x-4,9))
        plate(shade,(5,-9),(11,-17),(14,-21),(18,-18),(24,-17),(25,-11),(30,-7),(25,1),(17,4),(13,9),(8,3))
        plate(light,(13,-13),(20,-15),(23,-10),(30,-8),(29,-4),(23,-3),(19,0),(15,-3))
        plate(IVORY,(23,-6),(30,-7),(29,-4),(24,-3))
        plate(INK,(20,-12),(24,-11),(21,-10))
    else:
        plate(shade,(-18,4),(-25,4+stride),(-34,-3+stride),(-30,5+stride),(-37,9+stride),(-27,10+stride),(-18,7))
        plate(light,(-25,5),(-14,-3),(-5,-8),(-9,-18),(-1,-15),(4,-10),(14,-11),(22,-7),(25,-2),(34,0),(31,4),(22,4),(14,8),(4,10),(-3,16),(-4,10),(-16,8))
        plate(IVORY,(-21,6),(-3,7),(15,2),(25,1),(31,2),(21,5),(6,10),(-10,9))
        plate(shade,(4,3),(10,2),(6,11),(-1,16))
        plate(INK,(16,-6),(20,-5),(18,-3))
    return pieces

def portrait(draw,kind,phase,x,y,scale):
    for colour,points in animal(kind,phase):
        draw.polygon([(round(x+px*scale),round(y+py*scale)) for px,py in points],fill=colour)

def tile(row,col):
    im=Image.new('RGBA',(W,H))
    d=ImageDraw.Draw(im)
    if row<3:
        portrait(d,row,col,48,40,1)
        return im
    # A laurel encloses three separate enamel seals above the Academy ribbon.
    d.ellipse((16,4,80,68),fill=INK,outline=GOLD,width=2)
    d.ellipse((20,8,76,64),outline='#797865')
    for side in (-1,1):
        for k in range(7):
            a=.15+k*.21
            x=48+side*35*cos(a); y=33+31*sin(a)
            d.polygon([(x,y),(x+side*5,y-7),(x+side*6,y-2),(x+side*2,y+3)],fill=GOLD)
    for i,(x,y) in enumerate([(48,22),(34,43),(62,43)]):
        d.ellipse((x-12,y-12,x+12,y+12),fill=SHADOW[i] if i<col else '#344450',outline=GOLD)
        for colour,pts in animal(i,0):
            d.polygon([(x+px*.31,y+py*.31) for px,py in pts],fill=colour if i<col else '#9ba6a9')
    d.polygon([(10,61),(31,63),(48,62),(66,63),(86,61),(80,67),(84,73),(64,71),(48,72),(31,71),(12,73),(16,67)],fill=GOLD)
    d.text((48,67),'ACADEMIA',fill=INK,anchor='mm')
    return im

if __name__=='__main__':
    atlas=Image.new('RGBA',(W*4,H*4))
    for row in range(4):
        for col in range(4):
            atlas.paste(tile(row,col),(W*col,H*row))
    atlas.save(Path(__file__).with_name('academy.png'),optimize=True)
