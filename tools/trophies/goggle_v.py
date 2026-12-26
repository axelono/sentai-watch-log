"""Goggle-V: rhythmic gymnastics on a lost civilisation's pyramid. The ribbon spins inside a hoop set with the five gems."""
from kit import *
def build():
    gold = metal('gold', '#f2b53a', '#7a430c', .2); old = metal('old gold', '#a86a1c', '#3a1a04', .34); st = stone('sand', '#8f7750', '#c2a878', '#2c1f10', ('#5a6a26', '#87994a'), 10, .02); dark = paint('dark', '#2a1c12', rough=.8, coat=0); R = random.Random(4)
    # a stepped pyramid with a stair and carved bands
    z = 0
    for i, (w, h) in enumerate(((1.0, .2), (.82, .19), (.65, .18), (.48, .17))):
        o = box(2 * w, 1.52 * w, h, st, (0, 0, z), .02, top=(2 * w - .07, 1.52 * w - .07)); wear(o, 3 + i, .018, .022, .02, 3, .02)
        n = 9 - 2 * i
        for k in range(n):
            x = (k - (n - 1) / 2) * 1.76 * w / n
            if abs(x) > .2: box(.075, .03, .075, dark if k % 2 else old, (x, -.76 * w + .018, z + h * .36), .008)
        z += h
    for k in range(10): box(.32, .1, .076, st, (0, -.86 + .055 * k, .0 + .0745 * k), .008)
    for s in (-1, 1): o = slabof([(-.94, 0), (-.78, 0), (-.26, .77), (-.4, .77)], .07, st, bevel=.01); o.rotation_euler = (0, 0, math.pi / 2); o.location = (s * .195 - .035, 0, 0)
    top = z; lathe([(0, 0), (.24, 0), (.24, .05), (.19, .09), (0, .09)], gold, (0, 0, top - .01), n=40)
    # the hoop, with a gem in a claw at five places
    hoop = empty('hoop', (0, 0, top + 1.03)); HR = .93; tube([(HR * math.sin(a), 0, HR * math.cos(a)) for a in [TAU * i / 96 for i in range(96)]], .042, paint('hoop', '#f4f6f8', '#8b93a0', .22, 1), 16, True, parent=hoop)
    for k in range(20):
        a = TAU * (k + .5) / 20; q = empty('q', (HR * math.sin(a), 0, HR * math.cos(a)), (0, a, 0), hoop); lathe([(.043, -.035), (.047, -.035), (.047, .035), (.043, .035)], paint('tape' + str(k), ('#d0182a', '#1c1c22', '#1c5fd0', '#f7bd1e', '#ff7ab8')[k % 5], rough=.4), rot=(0, math.pi / 2, 0), parent=q, n=24)
    gems = []; tint = (('ruby', '#e00d22'), ('sapphire', '#1455ff'), ('emerald', '#06b551'), ('opal', '#ffc52e'), ('diamond', '#ff8ac6'))
    for k, i in enumerate((-2, -1, 0, 1, 2)):
        name, col = tint[(0, 1, 2, 3, 4)[(k + 3) % 5]]; a = i * .56; g = gem(name, col, col, .5); q = empty('g', (HR * math.sin(a), 0, HR * math.cos(a)), (0, a, 0), hoop); S = 1.2 if i == 0 else 1
        lathe([(0, -.05), (.13 * S, -.05), (.185 * S, 0), (.185 * S, .035), (.15 * S, .035), (0, .0)], gold, (0, -.03, .05), rot=(math.pi / 2, 0, 0), parent=q, n=36); cutgem(.155 * S, .3 * S, g, (0, -.08, .05), 8 if i else 6, rot=(math.pi / 2, 0, 0), parent=q); gems.append((g, k))
        for c in range(4): e = TAU * (c + .5) / 4; ball(.028 * S, gold, (.158 * S * math.cos(e), -.1, .05 + .158 * S * math.sin(e)), parent=q, n=12)
    # the ribbon: one long strip whose whole shape turns, so the loop closes
    satin = Mat('satin').set(col='#e2142c', rough=.3, coat=.5, sheen=.4); satin.b.inputs['Anisotropic'].default_value = .5; N, turns = 260, 4.6; bm = bmesh.new(); rows = [[bm.verts.new((i, j, 0)) for j in range(5)] for i in range(N)]
    for a, b in zip(rows, rows[1:]):
        for j in range(4): bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    rib = obj('ribbon', bm, satin.m, smooth=180); so = rib.modifiers.new('s', 'SOLIDIFY'); so.thickness = .008
    stick = empty('stick', (0, 0, top + .06)); lathe([(0, 0), (.026, 0), (.022, .34), (.012, .4), (0, .4)], gold, parent=stick, n=16)
    # two clubs and the ball, waiting on the steps
    for s, c in ((-1, '#1c5fd0'), (1, '#f7bd1e')): club = empty('club', (s * .66, -.62, .36), (0, s * 1.36, s * .25)); lathe([(0, -.03), (.035, -.02), (.035, .02), (.02, .05), (.024, .2), (.075, .4), (.085, .48), (.06, .55), (0, .57)], paint('club' + c, c, '#0a0f1c', .24, 1), (0, 0, -.28), parent=club, n=28)
    bl = empty('ball'); sphere = ball(.15, paint('ball', '#ff7ab8', '#7c1c4c', .2, 1), parent=bl, n=40); band = lathe([(.146, -.02), (.1535, -.02), (.1535, .02), (.146, .02)], gold, parent=sphere, n=48)
    lamp = bpy.data.lights.new('l', 'POINT'); lamp.color = (1, .85, .6); lamp.energy = 5; lamp.shadow_soft_size = .3; o = bpy.data.objects.new('l', lamp); bpy.context.collection.objects.link(o); o.location = (0, -.7, top + 1.1); glint = lit('glint', '#fff2cc', 9); gl = [ball(1, glint, n=8) for _ in range(26)]; way = [(R.uniform(0, TAU), R.random(), R.uniform(.006, .012), R.uniform(.35, .9)) for _ in gl]
    def pose(t):
        for i, row in enumerate(rows_index):
            u = i / (N - 1); r = (.06 + .56 * math.sin(math.pi * min(1, u * 1.06)) ** .8) * (1 + .07 * wave(t, 2, u * 3)); a = TAU * (u * turns - t); h = .44 + 1.12 * u + .05 * wave(t, 1, u * 2.2); y0 = r * math.sin(a) * .78; x = r * math.cos(a); wid = .062 * min(1, u * 14) * min(1, (1 - u) * 9 + .25); tilt = .5 * math.sin(a * 2 + 4 * u)
            for j, v in enumerate(row): k = (j - 2) / 2 * wid; rib.data.vertices[v].co = (x + k * tilt * math.cos(a) * .7, y0 + k * tilt * math.sin(a) * .7, top + .02 + h + k)
        rib.data.update(); stick.rotation_euler = (.12 * wave(t, 1, .25), .12 * wave(t), 0)
        s = .13 * wave(t); bl.location = (-.6 + s, -.98, .15); sphere.rotation_euler = (.5, s / .15, 0); hoop.rotation_euler = (0, .07 * wave(t, 1, -.08), .09 * wave(t, 1, .2))
        for g_, k in gems: power(g_, .18 + .9 * max(0, wave(t, 1, -k / 5)) ** 2)
        for o_, (a, ph, r, d) in zip(gl, way): u = (t * 2 + ph) % 1; q = r * math.sin(math.pi * u); o_.scale = (q, q, q); o_.location = (d * math.cos(a + u * 2), -.2 + .5 * d * math.sin(a + u * 2), top + .3 + 1.5 * ((ph * 7) % 1) + .15 * u)
    rows_index = [[i * 5 + j for j in range(5)] for i in range(N)]
    return pose
if __name__ == '__main__': run(build, 'goggle-v')
