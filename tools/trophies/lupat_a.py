"""Lupinranger VS Patranger, on the shared base: one hat, half phantom thief and half police, and the treasure both are after."""
from kit import *
def tophat(black, red, cut):
    h = lathe([(0, .1), (.5, .1), (.53, .03), (.6, 0), (.86, .05), (.94, .13), (.955, .125), (.88, .015), (.62, -.06), (0, -.06)][::-1], black, n=96); h.scale = (1, .86, 1)
    b = lathe([(0, 0), (.53, .0), (.525, .2), (.52, .5), (.56, .8), (.6, .94), (.595, .975), (.56, .985), (0, .97)], black, n=96); band = lathe([(0, .06), (.55, .06), (.545, .25), (0, .25)], red, n=96)
    return [halve(o, -1, cut) for o in (h, b, band)]
def policecap(white, navy, black, gold, cut):
    band = lathe([(0, 0), (.6, 0), (.61, .24), (0, .24)], navy, n=96); braid = [lathe([(0, z), (.622, z), (.622, z + .035), (0, z + .035)], gold, n=96) for z in (.0, .215)]
    top = lathe([(0, .24), (.6, .24), (.7, .36), (.9, .54), (.93, .6), (.9, .65), (.7, .7), (.35, .735), (0, .745)], white, n=96); pipe = lathe([(0, .575), (.94, .575), (.945, .6), (.94, .625), (0, .625)], navy, n=96)
    for v in top.data.vertices: v.co.z += .1 * max(0, -v.co.y) * (v.co.z > .3)              # the crown stands up at the front
    for v in pipe.data.vertices: v.co.z += .1 * max(0, -v.co.y)
    bm = bmesh.new(); rows = []                                                           # the peak
    for j in range(9):
        u = j / 8; rows.append([bm.verts.new(((.6 + .34 * u * math.sin(math.pi * i / 32) ** .7) * math.cos(math.pi + math.pi * i / 32), (.6 + .34 * u * math.sin(math.pi * i / 32) ** .7) * math.sin(math.pi + math.pi * i / 32), .03 - .2 * u * u * math.sin(math.pi * i / 32) - .02 * u)) for i in range(33)])
    for a, b in zip(rows, rows[1:]):
        for i in range(32): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    peak = obj('peak', bm, black, smooth=60); s = peak.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035
    return [halve(o, 1, cut) for o in (band, *braid, top, pipe, peak)]
def build():
    shared_base('LUPINRANGER VS\nPATRANGER')
    silk = paint('silk', '#17131c', '#020103', .28, 1); red = paint('ribbon', '#c8102a', '#38020a', .38, .4); cut = metal('cut', '#f0b440', '#7a430c', .25); gold = metal('gold', '#f2b53a', '#7a430c', .2)
    white = paint('white', '#eef1f6', '#68707e', .5, .1); navy = paint('navy', '#14245c', '#040818', .4, .3); black = paint('peak', '#0c0e14', rough=.12, coat=1)
    low = lathe([(0, 0), (.3, 0), (.3, .03), (.2, .07), (.1, .12), (.08, .3), (0, .3)], gold, (0, 0, BASE)); L, Rr = empty('thief', (0, 0, BASE + .42)), empty('police', (0, 0, BASE + .42))
    for o in tophat(silk, red, cut): o.parent = L
    for o in policecap(white, navy, black, gold, cut): o.parent = Rr
    lathe([(0, -.17), (.055, -.17), (.055, .17), (0, .17)], gold, (0, 0, BASE + .24), rot=(0, math.pi / 2, 0), n=32)      # a sleeve with two sliding rods carries the halves
    for s, half in ((-1, L), (1, Rr)): tube([(s * .4, -s * .02, .03), (s * .4, -s * .02, -.12), (s * .37, -s * .02, -.17), (s * .32, -s * .02, -.18), (-s * .1, -s * .02, -.18)], .028, gold, 12, parent=half)
    for i, c in enumerate(('#e01a30', '#2358e8', '#ffc21a')):                                # three calling cards tucked in the ribbon, one per thief
        a = math.pi * 1.5 - .42 - .3 * i; q = empty('q', (.57 * math.cos(a), .57 * math.sin(a), .12), (0, 0, a + math.pi / 2), L); k = empty('k', (0, 0, 0), (.06, -.18 + .14 * i, 0), q)
        slabof([(-.085, 0), (.085, 0), (.085, .33 + .03 * i), (-.085, .33 + .03 * i)], .012, paint('card' + str(i), c, rough=.4), bevel=.004, parent=k); ridged(star(2, .07, .032), .012, gold, (0, -.014, .2 + .02 * i), parent=k)
    a = math.pi * 1.5 + .62; q = empty('q', (.625 * math.cos(a), .625 * math.sin(a), .25), (-.18, 0, a + math.pi / 2), Rr)   # the badge
    slabof(star(5, .25, .17), .03, metal('silver', '#dfe5ec', '#4a525e', .2), parent=q, bevel=.008); ridged(star(5, .2, .085), .055, gold, (0, -.03, 0), parent=q); ball(.045, paint('dot', '#d0182a', rough=.2), (0, -.075, 0), (1, .5, 1), parent=q, n=16)
    jewel = empty('jewel'); g = gem('loot', '#ffffff', '#ffd98a', .7); cutgem(.2, .42, g, n=8, parent=jewel); fire = bpy.data.lights.new('f', 'POINT'); fire.color = (1, .8, .45); fire.shadow_soft_size = .08; fo = bpy.data.objects.new('f', fire); bpy.context.collection.objects.link(fo)
    ray = lit('ray', '#ffe9b0', 5); glints = [ball(1, ray, n=8) for _ in range(22)]; R = random.Random(2); way = [(R.uniform(-1, 1), R.random(), R.uniform(.006, .014), R.uniform(-.3, .1)) for _ in glints]
    def pose(t):
        o = span(t, .06, .34) - span(t, .66, .94); b = math.sin(math.pi * span(t, .3, .46)) * .02      # the hat opens, the treasure turns in the gap, and it snaps shut again
        L.location.x, Rr.location.x = -.035 - .2 * o - b, .035 + .2 * o + b; L.rotation_euler = (0, -.05 - .15 * o, 0); Rr.rotation_euler = (0, .05 + .15 * o, 0)
        jewel.location = fo.location = (0, -.2, BASE + .74 + .34 * o + .02 * wave(t, 2)); fo.location.y = -.5; fo.location.z -= .35; jewel.rotation_euler = (.25, .0, TAU * t); k = .55 + .5 * o; jewel.scale = (k, k, k); fire.energy = 1 + 6 * o; power(g, .05 + .35 * o)
        for s, (x, ph, r, y) in zip(glints, way): u = (t * 2 + ph) % 1; k = r * math.sin(math.pi * u) * o; s.hide_render = k < .002; s.scale = (k, k, k); s.location = (x * .25 * o + x * .3 * u, y - .3, BASE + .7 + 1.1 * u)
    return pose
if __name__ == '__main__': run(build, 'lupat-a')
