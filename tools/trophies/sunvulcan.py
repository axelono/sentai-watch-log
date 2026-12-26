"""Sun Vulcan: an eagle, a shark and a panther break out of one blazing sun wheel. Sky, sea and land."""
from kit import *
def fit(o, parent, at=(0, 0, 0), rot=(0, 0, 0)): o.parent = parent; o.location = at; o.rotation_euler = rot; return o
def cone(r, h, mat, **k): return lathe([(0, 0), (r, 0), (r * .55, h * .5), (0, h)], mat, n=14, **k)
def wedge(o, tools):
    for t in tools: m = o.modifiers.new('c', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = t
    apply(o)
    for t in tools: bpy.data.objects.remove(t)
    for p in o.data.polygons: p.use_smooth = True
    o.data.set_sharp_from_angle(angle=.7)
def build():
    gold = metal('gold', '#f2b53a', '#7a430c', .2); old = metal('bronze', '#a5682a', '#2c1405', .34); red = paint('red', '#d3172a', '#3a0208', .24, 1); blue = paint('blue', '#1a5ed2', '#05163e', .22, 1); white = paint('white', '#eef2f5', '#6f7886', .3, .7); black = paint('black', '#1b1a20', '#020203', .2, 1); yellow = paint('yellow', '#f7bd1e', '#6a4202', .28, .8); ivory = paint('ivory', '#fff4da', '#9a7c4a', .3, .6); mouth = paint('mouth', '#6a0c18', '#1c0206', .9, 0)
    fire, eye = lit('fire', '#ff7a14', 6), lit('eye', '#ffd23a', 5); st = stone('basalt', '#3a3431', '#5c524b', '#0c0908', None, 10, .03); R = random.Random(6)
    # an anvil of lava rock, glowing in its cracks
    ring = lambda w, d, h, k: [(w * s * math.cos(a) * R.uniform(.9, 1.05), d * s * math.sin(a) * R.uniform(.9, 1.05), z) for z, s in ((0, 1), (h * .5, .96), (h, k)) for a in [TAU * (i + .4 * R.random()) / 11 for i in range(11)]]
    rock(ring(.92, .7, .3, .78), st, seed=3, cut=300); rock(ring(.56, .46, .5, .7), st, (0, .03, .22), 5, cut=240)
    for path in ([(-.62, .02), (-.5, .12), (-.52, .2), (-.36, .27), (-.3, .4)], [(-.36, .27), (-.2, .22), (-.1, .26)], [(.2, .03), (.16, .13), (.3, .2), (.26, .32), (.36, .44)], [(.3, .2), (.46, .17), (.6, .24)]):
        tube([(x, -.72 * math.sqrt(max(0, 1 - (x / .96) ** 2)) - .015 + .3 * z * z, z) for x, z in path], .02, fire, 6, radii=[.45, 1, .85, .7, .35][:len(path)])
    # the sun wheel
    wheel = empty('wheel', (0, .16, 1.5)); lathe([(.5, -.07), (.66, -.07), (.68, -.04), (.68, .05), (.66, .08), (.5, .08), (.48, .05), (.48, -.04)], gold, rot=(math.pi / 2, 0, 0), parent=wheel, n=72); lathe([(0, -.05), (.5, -.05), (.5, .0), (0, .0)], old, rot=(math.pi / 2, 0, 0), parent=wheel, n=60)
    lathe([(0, .0), (.46, .0), (.43, .03), (0, .06)], fire, rot=(math.pi / 2, 0, 0), parent=wheel, n=48)
    for i in range(12):
        q = empty('q', rot=(0, TAU * i / 12, 0), parent=wheel); L = .36 if i % 2 == 0 else .24; bm = bmesh.new(); v = [bm.verts.new(p) for p in ((-.12, -.03, .66), (.12, -.03, .66), (0, -.02, .66 + L), (0, -.1, .68), (0, .05, .68))]
        for f in ((0, 3, 2), (3, 1, 2), (1, 4, 2), (4, 0, 2), (0, 1, 3), (1, 0, 4)): bm.faces.new([v[j] for j in f])
        obj('ray', bm, gold if i % 2 == 0 else old, parent=q, bevel=.006)
    # the eagle: wings open behind it, head on top
    E = empty('eagle', (0, -.1, 2.18)); wings = []
    for s in (-1, 1):
        w = empty('wing', (s * .12, .14, -.16), parent=E); wings.append((w, s))
        for k in range(7):
            f = empty('f', (s * .04 * k, .012 * k, .015 * k), (0, s * (.62 + .2 * k), 0), w); L = .98 - .085 * k; slabof([(-.075, 0), (.075, 0), (.085, L * .72), (.03, L), (-.045, L * .9), (-.085, L * .6)], .03, red if k % 2 == 0 else gold, parent=f, bevel=.009)
        for k in range(5): f = empty('f', (s * .035 * k, -.05, .0), (0, s * (.7 + .24 * k), 0), w); L = .5 - .04 * k; slabof([(-.07, 0), (.07, 0), (.075, L * .7), (0, L), (-.075, L * .7)], .03, gold if k % 2 == 0 else red, parent=f, bevel=.009)
    head = empty('ehead', (0, -.16, .1), (.12, 0, 0), E); fit(join([ball(.21, None, (0, .02, .06), (1, 1.08, 1)), ball(.2, None, (0, .08, -.12), (.95, 1, 1.2)), ball(.15, None, (0, -.12, .04), (.95, 1, .85))], red, .018, 10), head)
    fit(join([tube([(0, -.2, .05), (0, -.32, .045), (0, -.41, .0), (0, -.445, -.075), (0, -.435, -.13)], .1, None, 12, radii=[1.05, .85, .6, .34, .08]), ball(.1, None, (0, -.18, .03), (1, .8, .8))], gold, .014, 4), head)
    for s in (-1, 1): ball(.036, eye, (s * .125, -.2, .1), (.7, .8, 1), parent=head, n=14); fit(slabof([(-.09, -.012), (.075, .03), (.07, .06), (-.08, .035)], .12, gold, bevel=.01), head, (s * .11, -.13, .135), (0, s * -.42, s * .5))
    for k in range(5): fit(slabof([(-.05, 0), (.05, 0), (.03, .2), (0, .26), (-.03, .2)], .03, gold if k % 2 else red, bevel=.008), head, ((k - 2) * .06, .08, .17), (-.5, (k - 2) * .3, 0))
    # the shark, out of the left side: a lathe laid down with its nose to the left
    def lay(o):
        for v in o.data.vertices: x, y, z = v.co; v.co = (z, x, y)
        return o
    def half(o, z, keep): c = box(3, 3, 2, None, (0, 0, z if keep < 0 else z - 2), 0); wedge(o, [c]); return o
    S = empty('shark', (-.16, -.16, 1.2), (0, -.16, .42)); prof = [(0, -1.0), (.06, -.98), (.125, -.88), (.215, -.66), (.285, -.34), (.3, 0), (.24, .3), (0, .34)]
    top = half(lay(lathe(prof, blue, n=56)), -.045, 1); top.data.materials.append(white)
    for p in top.data.polygons: p.material_index = 1 if p.center.z < .045 and abs(p.normal.z) < .9 else 0
    top.parent = S; low = empty('low', (-.3, 0, -.06), parent=S); jaw = half(lay(lathe([(r * .88, z * .86) for r, z in prof], white, n=48)), .0, -1); fit(jaw, low, (.3, 0, .0)); fit(half(lay(lathe([(r * .97, z) for r, z in prof], white, n=48)), -.05, -1), S, (.36, 0, 0))
    m1 = lathe([(0, 0), (.2, 0), (.2, .012), (0, .012)], mouth, n=30); m1.scale = (1.9, .92, 1); fit(m1, S, (-.45, 0, -.058)); m2 = lathe([(0, 0), (.17, 0), (.17, .012), (0, .012)], mouth, n=30); m2.scale = (1.9, .9, 1); fit(m2, low, (-.1, 0, .0))
    for i in range(15):
        a = -1.25 + 2.5 * i / 14; x, y = -.93 + .52 * (1 - math.cos(a)) , .21 * math.sin(a); fit(cone(.026, .085, ivory), S, (x, y * (1 - .1 * abs(a)), -.05), (math.pi, 0, 0)); fit(cone(.022, .07, ivory), low, (x * .8 + .24, y * .82, .0))
    for s in (-1, 1): ball(.034, eye, (-.68, s * .165, .1), (1, .6, 1), parent=S, n=14); [fit(slabof([(0, -.09), (.018, -.09), (.05, .09), (.032, .09)], .02, black, bevel=.003), S, (-.3 + .075 * k, s * .29 + .01, .0)) for k in range(3)]
    slabof([(-.17, .24), (.16, .22), (.2, .36), (.17, .6), (.1, .56), (-.05, .4)], .05, blue, (0, .025, 0), .015, parent=S)
    for s in (-1, 1): fit(slabof([(-.12, 0), (.12, 0), (.24, -.42), (.12, -.36)], .035, blue, bevel=.011), S, (-.08, s * .24, -.08), (s * .75, 0, 0))
    # the panther, out of the right side, with a paw over the edge
    P = empty('panther', (.52, -.4, 1.24), (0, .05, .5)); P.scale = (1.2, 1.2, 1.2); G = lambda parts, mat, vox=.018, sm_=9, p=P: fit(join(parts, mat, vox, sm_), p)
    G([ball(.25, None, (0, .02, .04), (1, 1, .92)), ball(.135, None, (.075, -.21, -.045), (1, .95, .82)), ball(.135, None, (-.075, -.21, -.045), (1, .95, .82)), ball(.11, None, (0, -.18, .05), (.9, 1.2, .8)), ball(.09, None, (.13, -.12, .13), (1.1, .9, .5)), ball(.09, None, (-.13, -.12, .13), (1.1, .9, .5)), ball(.12, None, (.17, -.03, -.05)), ball(.12, None, (-.17, -.03, -.05)), ball(.24, None, (-.06, .22, -.1), (1.05, 1.2, 1.1))], black)
    for s in (-1, 1):
        ear = empty('ear', (s * .175, .05, .235), (.1, s * .45, 0), P); ball(.092, black, (0, 0, 0), (1, .45, 1.1), parent=ear, n=22); ball(.06, yellow, (0, -.028, -.005), (1, .4, 1.1), parent=ear, n=18)
        ball(.045, eye, (s * .105, -.225, .085), (1.05, .6, .72), parent=P, n=16); ball(.012, black, (s * .1, -.254, .085), (.6, .5, 2.2), parent=P, n=10); fit(slabof([(-.075, 0), (.07, .04), (.07, .062), (-.07, .025)], .05, yellow, bevel=.008), P, (s * .115, -.195, .13), (.1, s * -.35, s * .3)); fit(cone(.021, .1, ivory), P, (s * .065, -.29, -.1), (math.pi, 0, 0))
    ball(.036, paint('nose', '#c9485a', rough=.3), (0, -.335, .015), (1.25, .7, .75), parent=P, n=14); pj = empty('pj', (0, -.06, -.13), parent=P); G([ball(.12, None, (0, -.13, -.02), (.95, 1.15, .42)), ball(.1, None, (0, -.03, 0), (1.2, 1, .5))], black, .016, 6, pj); ball(.085, mouth, (0, -.14, .02), (1, 1.2, .25), parent=pj, n=18)
    for s in (-1, 1): fit(cone(.018, .07, ivory), pj, (s * .055, -.235, .01))
    paw = empty('paw', (.52, -.52, .76), (0, 0, .4)); paw.scale = (1.15, 1.15, 1.15); G([ball(.14, None, (0, -.03, 0), (1.05, 1.2, .72)), tube([(0, 0, .02), (.0, .1, .1), (-.03, .24, .3)], .1, None, 12)] + [ball(.055, None, (-.09 + .06 * k, -.17, -.02)) for k in range(4)], black, .016, 5, paw)
    for k in range(4): fit(cone(.017, .08, ivory), paw, (-.09 + .06 * k, -.215, -.02), (2.2, 0, 0))
    hot = bpy.data.lights.new('l', 'POINT'); hot.color = (1, .5, .15); hot.shadow_soft_size = .3; o = bpy.data.objects.new('l', hot); bpy.context.collection.objects.link(o); o.location = (0, -.55, 1.75); spk = [ball(1, fire, n=8) for _ in range(40)]; way = [(R.uniform(0, TAU), R.random(), R.uniform(.007, .015), R.uniform(-.25, .1)) for _ in spk]
    def pose(t):
        # the sun turns one ray, and the three wake one after the other
        wheel.rotation_euler = (0, TAU / 6 * t, 0); up = lambda a, b: span(t, a, a + .14) - span(t, b, b + .16); e, s_, p = up(.06, .7), up(.2, .74), up(.32, .78); g = (e + s_ + p) / 3
        for w, s in wings: w.rotation_euler = (0, -s * (.26 * e + .03 * wave(t, 2)), 0)
        head.rotation_euler = (.16 - .22 * e, 0, .2 * wave(t, 1, .1)); E.location.z = 2.18 + .05 * e; S.rotation_euler = (.05 * wave(t, 2), -.1 - .13 * s_, .42 + .06 * wave(t, 1)); S.location.x = -.16 - .06 * s_; low.rotation_euler = (0, -.16 - .32 * s_, 0)
        P.rotation_euler = (.04 - .16 * p, .05, .5 + .1 * wave(t, 1, .3)); pj.rotation_euler = (.12 + .5 * p, 0, 0); power(fire, 2.6 + 3 * g); power(eye, 3 + 3 * g); hot.energy = 6 + 14 * g
        for o_, (a, ph, r, y) in zip(spk, way): u = (t * 2 + ph) % 1; q = r * math.sin(math.pi * u) ** .6 * (.4 + .6 * g); o_.scale = (q, q, q); d = .5 + .75 * u; o_.location = (d * math.cos(a + u), y, 1.5 + d * math.sin(a + u) + .2 * u)
    return pose
if __name__ == '__main__': run(build, 'sunvulcan')
