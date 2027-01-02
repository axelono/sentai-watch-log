"""Frame-addressable signal shells in the harbor's indexed palette."""
from math import cos, sin, pi

def signal(draw, x, y, age, colour, count, radius):
    # A rising tracer breaks into asymmetric trails that fall under gravity.
    if -9 <= age < 0:
        top=round(y+age*age*.31)
        draw.line((x,top,x-1,top+5),fill=colour)
        draw.point((x,top),fill='#ffedab')
    if not 0 <= age < 24:
        return
    speed=1-(1-age/24)**1.7
    for i in range(count):
        angle=i*2*pi/count+.13
        length=radius*(.68+.32*((i*7)%11)/10)
        def point(t):
            return (x+round(length*cos(angle)*t),y+round(length*sin(angle)*t*.79+9*t*t))
        tail=point(max(0,speed-.19*(1-age/25)))
        tip=point(speed)
        if age<16 or (i+int(age))%3:
            draw.line([tail,tip],fill=colour)
            if age<12:
                draw.point(tip,fill='#ffedab')
