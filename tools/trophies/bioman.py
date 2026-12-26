"""Bioman: the giant robot's open hand, letting the five colours of the bio particles go."""
from kit import *
FIVE = ['#ff2a2a', '#1fe05a', '#2f7bff', '#ffd21f', '#ff5fb4']
def motes(n, seed, r0, r1, z0, z1, turns, size=(.008, .02), pw=14):
    """Particles on rising spirals that start and end as nothing, so the loop has no seam."""
    R = random.Random(seed); mats = [lit('mote' + str(i), c, pw) for i, c in enumerate(FIVE)]
    all_ = [(ball(1, mats[i % 5], n=8), R.random(), R.random(), R.uniform(*size), R.uniform(.7, 1.25), R.random()) for i in range(n)]
    def fly(t):
        for o, phase, a, s, w, q in all_:
            u = (t + phase) % 1; r = (r0 + (r1 - r0) * u) * w; g = a * TAU + u * turns * TAU; k = s * math.sin(math.pi * u) ** .6 * (1 + .25 * wave(t, 3, q)); o.location = (r * math.cos(g), r * math.sin(g), z0 + (z1 - z0) * u + .04 * wave(u, 2, q)); o.scale = (k, k, k)
    return fly
def build():
    steel = metal('steel', '#cfd6de', '#3b434d', .22); dark = metal('joint', '#59626d', '#14181d', .34); blue = paint('blue', '#1746b8', '#071538', .3); red = paint('red', '#d0182a', '#3c040a', .3); yel = paint('yellow', '#f5b81c', '#5c3c02', .3); white = paint('white', '#e9edf1', '#56606c', .3); glow_ = lit('palm', '#a8f0ff', 5)
    # the forearm is the trophy's foot
    def oct_(w, d, c): return [(-w + c, -d), (w - c, -d), (w, -d + c), (w, d - c), (w - c, d), (-w + c, d), (-w, d - c), (-w, -d + c)]
    def trunk(rows, mat, bevel=.025):
        bm = bmesh.new(); rr = [[bm.verts.new((x, y, z)) for x, y in oct_(w, d, c)] for w, d, c, z in rows]
        for a, b in zip(rr, rr[1:]):
            for i in range(8): bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]))
        bm.faces.new(rr[0]); bm.faces.new(rr[-1]); return obj('trunk', bm, mat, bevel=bevel, seg=3, limit=20)
    trunk([(.86, .66, .2, 0), (.86, .66, .2, .13), (.78, .58, .18, .17)], steel); trunk([(.74, .54, .18, .17), (.58, .44, .16, .62), (.62, .47, .16, .78)], blue); trunk([(.66, .5, .17, .78), (.66, .5, .17, .88), (.56, .42, .14, .92)], yel, .015); trunk([(.5, .37, .12, .9), (.46, .34, .12, 1.0)], dark)
    for s in (-1, 1): box(.05, .1, .44, red, (s * .665, -.02, .2), .015, top=(.05, .08), rot=(0, -s * .32, 0)); 
    pl = empty('pl', (0, -.5, .4), (-.21, 0, 0)); slabof([(-.36, -.17), (.36, -.17), (.29, .17), (-.29, .17)], .05, white, parent=pl, bevel=.014); slabof([(-.27, -.1), (.27, -.1), (.225, .1), (-.225, .1)], .03, red, (0, -.045, 0), parent=pl, bevel=.008)
    for i, c in enumerate(FIVE): ball(.034, Mat('stud' + str(i)).set(col=c, glow=c, power=1.2, rough=.2, coat=1).m, (-.17 + .085 * i, -.08, 0), (1, .5, 1), parent=pl, n=16)
    for x, y in ((-.3, -.2), (.3, -.2), (0, -.3)): tube([(x, y, .85), (x * .8, y * .8, 1.2)], .045, steel, 12)
    lathe([(0, 0), (.27, 0), (.27, .16), (0, .16)], dark, (0, 0, .96)); wrist = empty('wrist', (0, 0, 1.13))
    palm = empty('palm', (0, 0, .05), (.3, 0, 0), wrist); ball(.2, dark, (0, 0, -.02), parent=palm)
    q = trunk([(.3, .26, .08, 0), (.5, .36, .12, .1), (.54, .4, .12, .2), (.54, .4, .12, .27)], steel); q.parent = palm
    for x in (-.41, -.137, .137, .41): box(.24, .17, .06, white, (x, .27, .25), .02, parent=palm)
    lathe([(0, 0), (.24, 0), (.24, .02), (.2, .035), (0, .035)], dark, (0, -.1, .26), parent=palm); lathe([(0, 0), (.17, 0), (.15, .03), (0, .04)], glow_, (0, -.1, .28), parent=palm)
    fingers = []
    def finger(at, turn, size, lean, curl, phase):
        root = empty('f', at, (0, 0, turn), palm); parts = []; up = root; L = 0
        for i, (l, w) in enumerate(((.38, .2), (.29, .185), (.25, .165))):
            j = empty('j', (0, 0, L), parent=up); lathe([(0, -w * .56 * size), (w * .46 * size, -w * .56 * size), (w * .46 * size, w * .56 * size), (0, w * .56 * size)], dark, rot=(0, math.pi / 2, 0), parent=j, n=24)
            box(w * size, w * .86 * size, l * size * .8, steel if i % 2 == 0 else white, (0, 0, w * .34 * size), .022, top=(w * .9 * size, w * (.8 if i < 2 else .5) * size), parent=j); 
            if i == 0: box(w * .7 * size, .03, l * size * .45, blue, (0, w * .43 * size, w * .7 * size), .008, parent=j)
            parts.append(j); up = j; L = l * size
        fingers.append((parts, lean, curl, phase))
    for i, x in enumerate((-.41, -.137, .137, .41)): finger((x, .25, .2), -.2 * (x / .41), (.92, 1.04, 1, .84)[i], -.34 - abs(x) * .1, .3, i * .13)     # they rise behind the particles and bend towards you
    finger((-.52, -.16, .12), math.pi / 2 + .35, 1.05, -.62, .46, .6)
    fly = motes(120, 8, .12, .8, 1.5, 2.95, 1.1); cores = [ball(.1, lit('core' + str(i), c, 9), n=20) for i, c in enumerate(FIVE)]; lamps = []
    for c in FIVE: l = bpy.data.lights.new('l', 'POINT'); l.color = srgb(c)[:3]; l.energy = 9; l.shadow_soft_size = .1; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); lamps.append(o)
    def pose(t):
        wrist.rotation_euler = (0, .03 * wave(t), .1 * wave(t, 1, .2)); fly(t)
        for parts, lean, curl, ph in fingers:
            k = .5 + .5 * wave(t, 1, -ph * .5)
            for i, j in enumerate(parts): j.rotation_euler = ((lean if i == 0 else curl) + (.2 if i else .09) * k, 0, 0)
        for i, (o, l) in enumerate(zip(cores, lamps)): g = TAU * (i / 5 + t); o.location = l.location = (.52 * math.cos(g), -.1 + .34 * math.sin(g), 2.44 + .13 * wave(t, 1, i * .4) + .05 * i); s = 1 + .08 * wave(t, 2, i / 5); o.scale = (s, s, s)
    return pose
if __name__ == '__main__': run(build, 'bioman')
