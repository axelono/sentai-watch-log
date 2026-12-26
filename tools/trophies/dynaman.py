"""Dynaman: five sticks of explosive ideas, burning up into one atom, on ground that something is breaking from below."""
from kit import *
FIVE = ['#e0162b', '#20222b', '#1c5fd0', '#f7bd1e', '#ff7ab8']; LIT = ['#ff3a3a', '#d8e4ff', '#3f8bff', '#ffd21f', '#ff6fb8']
def build():
    gold = metal('gold', '#f2b53a', '#7a430c', .2); steel = metal('steel', '#cfd6de', '#3b434d', .2); st = stone('earth', '#5a4030', '#8a6a4c', '#170d07', ('#4a5a22', '#7f9438'), 10, .03); cap = paint('cap', '#f2e6cc', '#8a7450', .55, .2); lava = lit('lava', '#ff5a14', 6); R = random.Random(11)
    # the ground, split open
    for i in range(7):
        a0 = TAU * i / 7 + .12; pts = [(r * math.cos(a0 + d), .82 * r * math.sin(a0 + d), z * (1.0 + .5 * (r < .5))) for r, d in ((.34, .07), (.34, .74), (.98 * R.uniform(.92, 1.05), .06), (1.0 * R.uniform(.92, 1.04), .42), (.97 * R.uniform(.92, 1.05), .76)) for z in (0, .27 * R.uniform(.85, 1.2))]; rock(pts, st, seed=20 + i, rough=.03, size=.022, facet=.04, cut=170).rotation_euler = (.05 * math.sin(a0), -.05 * math.cos(a0), 0)
    o = lathe([(0, .03), (.8, .03), (.8, .1), (0, .1)], lava, n=40); o.scale = (1, .82, 1)
    # five sticks in a brass strap
    bunch = empty('bunch', (0, 0, .24), (.02, 0, 0)); H = 1.16; spots = [(.3 * math.sin(a), -.3 * math.cos(a)) for a in [TAU * (i + .0) / 5 for i in range(5)]]; order = (0, 3, 1, 4, 2); ends = []
    for (x, y), c in zip(spots, order):
        q = empty('q', (x, y, 0), parent=bunch); h = H + (.0, .3, .05, .02, .26)[c]; lathe([(0, 0), (.165, 0), (.175, .012), (.175, h - .012), (.165, h), (0, h)], paint('stick' + str(c), FIVE[c], None, .42, .5), parent=q, n=48); lathe([(0, 0), (.15, 0), (.12, .03), (.03, .035), (0, .03)], cap, (0, 0, h), parent=q, n=36)
        for z in (.1, h - .14): lathe([(.176, 0), (.1785, 0), (.1785, .035), (.176, .035)], cap, (0, 0, z), parent=q, n=48)
        ends.append((x, y, .24 + h + .02))
    out = lambda k: [((.3 + k) * math.sin(a), -(.3 + k) * math.cos(a)) for a in [TAU * i / 60 for i in range(60)]]
    def strap(z, h, m, r):    # follows the five round sides
        P = [];
        for i in range(120):
            a = TAU * i / 120; b = (a + math.pi / 5) % (TAU / 5) - math.pi / 5; rr = .3 * math.cos(b) + math.sqrt(max(0, r * r - (.3 * math.sin(b)) ** 2)); P.append((rr * math.sin(a), -rr * math.cos(a)))
        bm = bmesh.new(); lo = [bm.verts.new((x, y, z)) for x, y in P]; hi = [bm.verts.new((x, y, z + h)) for x, y in P]
        for i in range(120): bm.faces.new((lo[i], lo[(i + 1) % 120], hi[(i + 1) % 120], hi[i]))
        o = obj('strap', bm, m, parent=bunch, smooth=50); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .022; s.offset = 1; return o
    strap(.38, .16, gold, .178); strap(.8, .1, gold, .178)
    badge = empty('badge', (0, -.5, .46), parent=bunch); lathe([(0, 0), (.2, 0), (.2, .03), (.17, .05), (0, .05)], steel, rot=(math.pi / 2, 0, 0), parent=badge, n=48); ridged(star(12, .175, .125), .035, paint('sun', '#e0162b', rough=.3), (0, -.045, 0), parent=badge); ball(.07, gold, (0, -.075, 0), (1, .5, 1), parent=badge, n=24)
    # the fuses twist together into the atom
    C = Vector((0, 0, 2.34)); hemp = Mat('fuse').set(rough=.8); hemp.link(hemp.ramp(hemp.noise(40, 3), [(.35, '#7a5a34'), (.65, '#d9bd8c')]), hemp.b.inputs['Base Color']); fuses = []
    for i, e in enumerate(ends):
        e = Vector(e); P = []
        for k in range(31): u = k / 30; tw = TAU * i / 5 + 5.5 * u * u; r = .055 * (1 - u) ** .5; m = Vector((r * math.sin(tw), -r * math.cos(tw), 1.62 + .56 * u)); w = sm(min(1, u * 2.4)); P.append(e.lerp(m, w) + Vector((0, 0, .16 * math.sin(math.pi * min(1, u * 2.4)) * (1 - u))))
        tube(P, .017, hemp.m, 8); fuses.append(P)
    atom = empty('atom', C); nuc = empty('nuc', parent=atom); mats = [paint('n0', '#ff4a1c', '#7a1004', .2, 1), paint('n1', '#ffd23a', '#7a4a02', .2, 1)]; parts = [Vector((0, 0, 0))] + [Vector((math.cos(TAU * i * .618) * math.sqrt(1 - (1 - 2 * (i + .5) / 12) ** 2), math.sin(TAU * i * .618) * math.sqrt(1 - (1 - 2 * (i + .5) / 12) ** 2), 1 - 2 * (i + .5) / 12)) * .135 for i in range(12)]
    for i, p in enumerate(parts): ball(.085, mats[i % 2], p, parent=nuc, n=24)
    halo = ball(.1, lit('halo', '#ffb03a', 4)); halo.parent = atom; rings = []
    for k in range(3): q = empty('ring', rot=(0, math.pi / 3 * k + math.pi / 6, 0), parent=atom); q2 = empty('r2', rot=(math.pi / 2, 0, 1.17), parent=q); tube([(.72 * math.cos(a), .72 * math.sin(a), 0) for a in [TAU * i / 96 for i in range(96)]], .0155, steel, 10, True, parent=q2); rings.append(q2)
    els = [(ball(.06, lit('e' + str(i), LIT[i], 7), parent=rings[i % 3], n=20), i) for i in range(5)]; spark = lit('spark', '#ffe08a', 12); heads = [ball(.032, spark, n=12) for _ in range(5)]; dust = [ball(1, spark, n=8) for _ in range(48)]; way = [(R.randrange(5), R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(.006, .013), R.random()) for _ in dust]
    lamp = bpy.data.lights.new('l', 'POINT'); lamp.color = (1, .62, .25); lamp.shadow_soft_size = .15; lo = bpy.data.objects.new('l', lamp); bpy.context.collection.objects.link(lo); lo.location = C + Vector((0, -.45, -.1)); under = bpy.data.lights.new('u', 'POINT'); under.color = (1, .35, .1); under.shadow_soft_size = .4; uo = bpy.data.objects.new('u', under); bpy.context.collection.objects.link(uo); uo.location = (0, -.75, .5)
    def pose(t):
        # five sparks climb the fuses, meet in the atom, and it swells and spins up
        burn = min(1, max(0, (t - .04) / .42)); k = span(t, .42, .58) - span(t, .68, .98); nuc.rotation_euler = (.3 * wave(t), 0, TAU * t); s = 1 + .22 * k; nuc.scale = (s, s, s); h = 1.2 + .7 * k; halo.scale = (h, h, h); atom.rotation_euler = (0, .16 * wave(t), .0); atom.location = C + Vector((0, 0, .04 * k + .015 * wave(t, 2)))
        lamp.energy = 3 + 15 * k; power(halo.data.materials[0], 3 + 4 * k); under.energy = 7 + 2.5 * wave(t, 1, .4); power(lava, 5 + 1.4 * wave(t, 1, .4))
        for e, i in els: a = TAU * (t * (1 if i % 2 else -1) * (2 if i < 3 else 1) + i * .37); e.location = (.72 * math.cos(a), .72 * math.sin(a), 0)
        at = []
        for i, o_ in enumerate(heads): u = min(1, burn * (1 + .04 * i)); f = u * 30; j = min(29, int(f)); p = fuses[i][j].lerp(fuses[i][j + 1], f - j); at.append(p); o_.location = p; q = sm(burn * 9) * (1 - sm((u - .93) / .07)); o_.scale = (q, q, q)
        for o_, (i, x, y, r, ph) in zip(dust, way):
            u = (t * 4 + ph) % 1; on = sm(burn * 9) * (1 - sm((burn - .93) / .07)); base = at[i] if on > .01 else C; g = on if on > .01 else k; q = r * math.sin(math.pi * u) * g; o_.scale = (q, q, q); o_.location = base + Vector((x * u, y * u * .7, .5 * u - .75 * u * u)) * (.3 if on > .01 else .95)
    return pose
if __name__ == '__main__': run(build, 'dynaman')
