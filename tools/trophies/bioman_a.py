"""Bioman, on the shared base: a turning double helix that sheds the five colours of the bio particles into the air."""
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
    shared_base('BIOMAN'); chrome = metal('chrome', '#e4ebf2', '#3a4652', .12, .08); white = paint('shell', '#eef2f6', '#5a6472', .25); dark = paint('dark', '#1a222c', rough=.4)
    lathe([(0, 0), (.62, 0), (.62, .05), (.55, .09), (.46, .1), (.42, .15), (.3, .17), (0, .17)], chrome, (0, 0, BASE)); lathe([(.47, .1), (.55, .1), (.55, .11), (.47, .11)], lit('ring', '#8fe9ff', 5), (0, 0, BASE + .002))
    spin = empty('spin', (0, 0, BASE + .16)); R, Z, N = .4, 1.42, 60; rad = lambda u: R * (1 + .18 * math.sin(math.pi * u))
    rail = lambda q, r=0: [((rad(u) + r) * math.cos(TAU * u * 1.0 + q), (rad(u) + r) * math.sin(TAU * u * 1.0 + q), Z * u) for u in [i / N for i in range(N + 1)]]
    for q, m in ((0, chrome), (math.pi, white)):
        tube(rail(q), .058, m, 16, parent=spin); a = rail(q)
        for p in (a[0], a[-1]): ball(.085, chrome, p, parent=spin, n=20)
    for i in range(10):
        u = (i + .5) / 10; g = TAU * u; r = rad(u); col = FIVE[i % 5]; glass = Mat('rung' + str(i)).set(col=col, glow=col, power=1.5, rough=.15, coat=1).m
        a, b = Vector((r * math.cos(g), r * math.sin(g), Z * u)), Vector((-r * math.cos(g), -r * math.sin(g), Z * u)); tube([a.lerp(b, .1), a.lerp(b, .9)], .036, glass, 12, parent=spin)
        for k in (.1, .9): ball(.05, chrome, a.lerp(b, k), parent=spin, n=14)
    cores = [(ball(.085, lit('core' + str(i), c, 9), n=20), i) for i, c in enumerate(FIVE)]; halo = [bpy.data.lights.new('l', 'POINT') for _ in FIVE]; lamps = []
    for l, c in zip(halo, FIVE): l.color = srgb(c)[:3]; l.energy = 9; l.shadow_soft_size = .1; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); lamps.append(o)
    fly = motes(110, 3, .35, .95, BASE + .25, 2.95, .8)
    def pose(t):
        spin.rotation_euler = (0, 0, math.pi * t); fly(t)
        for (o, i), l in zip(cores, lamps): g = TAU * (i / 5 + t); o.location = l.location = (.86 * math.cos(g), .5 * math.sin(g), BASE + .98 + .42 * math.sin(g * 2 + i) * .6 + .1 * wave(t, 1, i * .37)); k = 1 + .08 * wave(t, 2, i / 5); o.scale = (k, k, k)
    return pose
if __name__ == '__main__': run(build, 'bioman-a')
