"""Denziman: the robot dog on its dead planet, with the last of that world's electricity crackling between its ears."""
from kit import *
def arc(n, r, mat, seed):                                                    # a bolt that changes shape smoothly and joins up with itself
    o = tube([(0, 0, i) for i in range(n)], r, mat, 6, radii=[1 - .5 * abs(2 * i / (n - 1) - 1) for i in range(n)]); R = random.Random(seed); w = [[(R.uniform(-1, 1), R.choice((1, 2, 3)), R.random()) for _ in range(6)] for _ in range(n)]
    def lay(a, b, t, wild, lift=0):
        a, b = Vector(a), Vector(b)
        for i, p in enumerate(o.data.splines[0].points):
            u = i / (n - 1); k = math.sin(math.pi * u); d = Vector([sum(w[i][q][0] * wave(t, w[i][q][1], w[i][q][2]) for q in (j, j + 3)) for j in range(3)]) * wild * k; q = a.lerp(b, u) + d + Vector((0, 0, lift * k)); p.co = (*q, 1)
    return lay
def build():
    steel = metal('steel', '#dfe6ee', '#3e4854', .18); dark = metal('joint', '#4a525e', '#12161c', .36); blue = paint('blue', '#1c5fd0', '#071c48', .28); white = paint('shell', '#eef2f6', '#5d6877', .26); gold = metal('gold', '#f2b53a', '#7a430c', .2); red = paint('red', '#d0182a', '#3c040a', .3)
    bolt, core = lit('bolt', '#8fd8ff', 11), lit('core', '#6fd0ff', 4); eye = lit('eye', '#ffd23a', 5); crack = lit('crack', '#4ab4ff', 5)
    # the dead planet: a broken grey globe, still lit inside
    ash = stone('ash', '#5a5f6c', '#8d92a0', '#14161d', None, 12, .02); globe = ball(1, None, n=110)
    for x, y, z, r in ((-.52, -.62, .52, .24), (.5, -.72, .42, .17), (.12, -.9, .3, .12), (-.86, -.2, .34, .17), (.8, -.3, .52, .14), (-.2, -.94, .12, .1)):  # craters are pressed in, with a rim
        c = Vector((x, y, z)).normalized()
        for v in globe.data.vertices: d = (v.co.normalized() - c).length / r; v.co *= 1 - .16 * max(0, 1 - d * d) ** .6 + .05 * math.exp(-((d - 1.08) / .2) ** 2)
    globe.data.materials.append(ash); wear(globe, 7, .025, .024, .02, 3, 0); globe.scale = (1.0, .84, .62); globe.location = (0, 0, .1)
    cutter = box(3, 3, 2, None, (0, 0, -2), 0); m = globe.modifiers.new('c', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = cutter; bpy.context.view_layer.update(); apply(globe); bpy.data.objects.remove(cutter)
    on = lambda a, e, k=1.0: (k * math.sin(a) * math.cos(e), -k * .84 * math.cos(a) * math.cos(e), .1 + k * .62 * math.sin(e))                                # a spot on the globe
    R = random.Random(3)
    for a0, e0, da, de, n in ((-.2, .72, .1, -.1, 6), (.3, .62, .13, -.07, 5), (-.55, .1, .12, .05, 5), (.05, .28, .11, -.06, 5)):
        pts = [on(a0 + da * i + R.uniform(-.05, .05), e0 + de * i + R.uniform(-.05, .05), 1.005) for i in range(n)]; tube(pts, .016, crack, 6, radii=[1 - .8 * i / n for i in range(n)])
    # the dog, sitting
    dog = empty('dog', (.04, .04, .655), (0, 0, .62)); dog.scale = (1.2, 1.2, 1.2); B = lambda w, d, h, m, at, p=dog, **k: box(w, d, h, m, at, k.pop('bevel', .035), parent=p, seg=3, **k)
    body = empty('body', (0, .22, .1), (.42, 0, 0), dog); B(.52, .46, .3, blue, (0, 0, -.06), body, top=(.56, .5)); B(.56, .5, .5, white, (0, 0, .24), body, top=(.48, .42)); B(.4, .06, .3, blue, (0, -.235, .3), body, bevel=.02, top=(.34, .06), rot=(-.08, 0, 0))
    for i, c in enumerate(('#ff2a2a', '#1fe05a', '#2f7bff', '#ffd21f', '#ff5fb4')): ball(.026, Mat('led' + str(i)).set(col=c, glow=c, power=1.6, rough=.2).m, (-.12 + .06 * i, -.262 - .0, .5), (1, .6, 1), parent=body, n=12)
    lathe([(0, 0), (.09, 0), (.09, .03), (.065, .05), (0, .05)], gold, (0, -.28, .37), rot=(math.pi / 2 - .1, 0, 0), parent=body, n=32); ball(.055, core, (0, -.31, .37), (1, .5, 1), parent=body, n=16)
    for s in (-1, 1):
        hip = empty('hip', (s * .27, .2, .08), (0, 0, s * .1), dog); lathe([(0, -.08), (.2, -.08), (.22, -.05), (.22, .05), (.2, .08), (0, .08)], steel, rot=(0, math.pi / 2, 0), parent=hip, n=36); lathe([(0, 0), (.09, 0), (.09, .03), (0, .03)], gold, (s * .08, 0, 0), rot=(0, s * math.pi / 2, 0), parent=hip, n=24)
        B(.15, .5, .13, white, (0, -.24, -.17), hip); B(.17, .16, .08, dark, (0, -.5, -.17), hip, bevel=.025)
        leg = empty('leg', (s * .19, -.2, .52), (-.1, 0, -s * .04), dog); lathe([(0, -.075), (.1, -.075), (.1, .075), (0, .075)], dark, rot=(0, math.pi / 2, 0), parent=leg, n=24); B(.13, .14, .34, white, (0, 0, -.38), leg, top=(.15, .16)); lathe([(0, 0), (.05, 0), (.05, .12), (0, .12)], dark, (0, 0, -.48), parent=leg, n=20); B(.15, .2, .1, blue, (0, -.035, -.6), leg)
    collar = lathe([(.17, 0), (.215, 0), (.215, .07), (.17, .07)], red, (0, -.07, .72), rot=(-.25, 0, 0), parent=dog, n=40); lathe([(0, 0), (.15, 0), (.15, .16), (0, .16)], dark, (0, -.04, .66), rot=(-.25, 0, 0), parent=dog, n=28)
    head = empty('head', (0, -.12, .82), parent=dog); head.scale = (1.16, 1.16, 1.16); B(.54, .46, .36, white, (0, .02, 0), head, bevel=.07, top=(.46, .4)); B(.29, .42, .17, white, (0, -.36, .03), head, bevel=.05, top=(.2, .36)); ball(.062, dark, (0, -.565, .185), (1.2, .8, .8), parent=head, n=16)
    jaw = empty('jaw', (0, -.16, .03), parent=head); B(.24, .4, .055, blue, (0, -.2, -.065), jaw, bevel=.018); B(.44, .05, .12, dark, (0, -.215, .19), head, bevel=.03)
    eyes = [ball(.047, eye, (s * .125, -.245, .25), (1.15, .5, 1), parent=head, n=16) for s in (-1, 1)]; B(.12, .1, .05, gold, (0, -.08, .345), head, bevel=.015)
    tips = []
    for s in (-1, 1):
        ear = empty('ear', (s * .21, .05, .31), (0, s * .2, 0), head); lathe([(0, 0), (.075, 0), (.075, .05), (.03, .08), (0, .08)], dark, parent=ear, n=24)
        slabof([(s * .02, .0), (s * .14, .05), (s * .2, -.1), (s * .16, -.3), (s * .08, -.33), (s * .05, -.16)], .05, blue, (s * .02, -.02, .06), .014, parent=ear)
        for k in range(4): lathe([(.015, 0), (.066 - .009 * k, .012), (.066 - .009 * k, .03), (.015, .042)], steel if k % 2 else gold, (0, 0, .1 + .055 * k), parent=ear, n=24)
        tube([(0, 0, .05), (0, 0, .36)], .016, steel, 8, parent=ear); tip = ball(.05, core, (0, 0, .385), parent=ear, n=16); tips.append(tip)
    tail = empty('tail', (0, .46, .2), parent=dog); rings = []; up = tail
    for k in range(6): j = empty('t', (0, 0, 0 if k == 0 else .085), parent=up); lathe([(0, 0), (.055 - .005 * k, .008), (.055 - .005 * k, .062), (0, .07)], dark if k % 2 else steel, parent=j, n=20); rings.append(j); up = j
    end = ball(.045, core, (0, 0, .1), parent=up, n=14)
    glow_ = bpy.data.lights.new('l', 'POINT'); glow_.color = (.45, .8, 1); glow_.shadow_soft_size = .2; lo = bpy.data.objects.new('l', glow_); bpy.context.collection.objects.link(lo); inside = bpy.data.lights.new('l2', 'POINT')
    main, side, leap = arc(17, .017, bolt, 1), arc(15, .009, bolt, 2), arc(15, .01, bolt, 5); small = [arc(9, .008, bolt, 8 + i) for i in range(2)]
    spk = [ball(1, bolt, n=8) for _ in range(34)]; way = [(R.uniform(-1, 1), R.uniform(-1, .3), R.random(), R.uniform(.006, .014), R.uniform(.5, 1)) for _ in spk]
    def pose(t):
        look = span(t, .1, .3) - span(t, .62, .84); head.rotation_euler = (.02 - .24 * look, .12 * wave(t, 1, .1) * (1 - look), -.42 + .24 * look); jaw.rotation_euler = (.1 + .34 * look, 0, 0)
        for i, j in enumerate(rings): j.rotation_euler = (-.24 if i else .55, .16 * wave(t, 5, -i * .06), 0)
        bpy.context.view_layer.update(); a, b = (q.matrix_world.translation.copy() for q in tips); m = (a + b) / 2; k = .5 + .5 * look
        main(a, b, t, .035 + .02 * k, .1 + .2 * k); side(a, b, t, .06 + .03 * k, .04 + .1 * k); leap(a, b, t, .05 + .03 * k, .2 + .34 * k); e = end.matrix_world.translation
        small[0](e, on(2.55, .5, 1.0), t, .05, .08); small[1](on(-.2, .72, 1.02), on(-.62, .2, 1.02), t, .05, .06)
        lo.location = m + Vector((0, -.2, .2)); glow_.energy = 5 + 9 * k + .8 * wave(t, 3); power(bolt, 9 + 3 * k); power(core, 3 + 2 * k)
        for s, (x, y, ph, r, v) in zip(spk, way): u = (t * 2 + ph) % 1; q = r * math.sin(math.pi * u) ** .5 * (.45 + .55 * k); s.scale = (q, q, q); s.location = m + Vector((x * .5 * u * v, y * .4 * u, .25 + .35 * u - .95 * u * u * v))
    return pose
if __name__ == '__main__': run(build, 'denziman')
