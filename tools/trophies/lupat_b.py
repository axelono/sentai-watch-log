"""Lupinranger VS Patranger, its own shape: a V with a thief's arm and a police arm, both chained to the same treasure."""
from kit import *
def arm(side, body, inset, trim):
    """One blade of the V. Its outline is in x,z, leaning outwards; returns the empty it hangs from."""
    a = empty('arm', (side * .1, 0, .3), (0, side * .3, 0)); s = side
    out = [(-.2, 0), (.2, 0), (.33, 1.62), (.05, 1.98), (-.27, 1.74)] if s > 0 else [(-.2, 0), (.2, 0), (.27, 1.74), (-.05, 1.98), (-.33, 1.62)]
    c = Vector((0, .9)); shrink = lambda k, m: [(x * k, .95 + (z - .95) * m) for x, z in out]
    slabof(shrink(1.13, 1.035), .3, trim, (0, .15, 0), .02, parent=a); slabof(out, .4, body, (0, .2, 0), .03, parent=a, seg=3); slabof(shrink(.8, .87), .03, trim, (0, -.2, 0), .008, parent=a); slabof(shrink(.7, .84), .03, inset, (0, -.215, 0), .008, parent=a); return a
def build():
    black = paint('black', '#15121a', '#020103', .22, 1); red = paint('red', '#c40f28', '#40020a', .25, 1); gold = metal('gold', '#f2b53a', '#7a430c', .2); silver = metal('silver', '#dfe5ec', '#4a525e', .16); white = paint('white', '#eef1f6', '#79818f', .28, .8); navy = paint('navy', '#152a72', '#040818', .25, 1)
    # the foot is split too
    for s, m, t in ((-1, black, gold), (1, white, silver)):
        for k, z, h, q in ((1, 0, .12, m), (.93, .12, .04, t), (.86, .16, .16, m), (.7, .32, .04, t)):
            pts = [(s * .012, -.62 * k), (s * .62 * k, -.62 * k), (s * .92 * k, -.3 * k), (s * .92 * k, .3 * k), (s * .62 * k, .62 * k), (s * .012, .62 * k)]; bm = bmesh.new(); a = [bm.verts.new((x, y, z)) for x, y in pts]; b = [bm.verts.new((x, y, z + h)) for x, y in pts]; bm.faces.new(a); bm.faces.new(b)
            for i in range(6): bm.faces.new((a[i], a[(i + 1) % 6], b[(i + 1) % 6], b[i]))
            obj('foot', bm, q, bevel=.018, seg=3)
    words('VS', .3, gold, (0, -.6, .235), .03, (math.pi / 2 - .12, 0, 0)); pad = box(.5, .05, .24, black, (0, -.56, .1), .012)
    T, P = arm(-1, black, red, gold), arm(1, white, navy, silver)
    # the thief: a domino mask, three cards, and a silk hat on the tip
    def domino(k): # half outline mirrored
        h = [(0, .03), (.1, .075), (.22, .1), (.33, .13), (.31, .0), (.24, -.09), (.14, -.1), (.05, -.05), (0, -.035)]; return [(x * k, z * k) for x, z in h] + [(-x * k, z * k) for x, z in h[-2:0:-1]]
    eye = lambda s, k: [(s * k * (.155 + .07 * math.cos(a)), k * (.005 + .036 * math.sin(a) + .018 * math.cos(a))) for a in [TAU * i / 14 for i in range(14)]]
    m = empty('mask', (-.02, -.27, 1.5), (0, .14, 0), T); slabof(domino(1.0), .05, gold, (0, .02, 0), .01, parent=m, holes=(eye(1, .9), eye(-1, .9))); slabof(domino(.9), .04, black, (0, -.03, 0), .01, parent=m, holes=(eye(1, 1), eye(-1, 1)))
    for i, c in enumerate(('#e01a30', '#2358e8', '#ffc21a')): k = empty('k', (-.1 + .1 * i, -.255 - .012 * i, .36), (0, -.3 + .3 * i, 0), T); slabof([(-.085, -.13), (.085, -.13), (.085, .13), (-.085, .13)], .012, paint('card' + str(i), c, rough=.35), bevel=.004, parent=k); ridged(star(2, .085, .036), .014, gold, (0, -.013, 0), parent=k)
    hat = empty('hat', (.0, 0, 1.9), (0, -.12, 0), T); lathe([(0, 0), (.3, -.02), (.47, .02), (.5, .06), (.49, .075), (.44, .05), (.29, .03), (.275, .3), (.3, .5), (.29, .52), (0, .515)], black, parent=hat, n=64); lathe([(.294, .035), (.3, .04), (.292, .15), (.28, .15)], red, parent=hat, n=64)
    # the police: a badge, three stripes, and a patrol lamp on the tip
    b = empty('badge', (.02, -.27, 1.46), (0, -.14, 0), P); slabof([(0, -.31), (.17, -.19), (.24, .02), (.24, .2), (.12, .17), (0, .26), (-.12, .17), (-.24, .2), (-.24, .02), (-.17, -.19)], .05, paint('badge', '#cfd6de', '#5a626e', .3, .8), (0, .02, 0), .014, parent=b); ridged(star(5, .2, .085), .07, gold, (0, -.03, -.0), parent=b); ball(.045, paint('dot', '#d0182a', rough=.2), (0, -.09, 0), (1, .5, 1), parent=b, n=16)
    for i, c in enumerate(('#e01a30', '#19b45a', '#ff6fb0')): slabof([(-.13, 0), (.13, .05), (.13, .11), (-.13, .06)], .02, paint('stripe' + str(i), c, rough=.3), (0, -.235, .3 + .1 * i), .006, parent=P)
    lamp = empty('lamp', (0, 0, 1.86), parent=P); lathe([(0, 0), (.27, 0), (.27, .09), (.22, .12), (0, .12)], silver, parent=lamp, n=48); dome = Mat('dome').set(col='#ff1020', glass=.9, ior=1.3, rough=.05, coat=1, glow='#ff0a18', power=.35).m; lathe([(.2, .12), (.2, .34), (.17, .43), (.1, .49), (0, .51)], dome, parent=lamp, n=48)
    beam = empty('beam', (0, 0, .28), parent=lamp); ball(.075, lit('bulb', '#ff5a40', 14), (0, -.03, 0), parent=beam, n=16); lathe([(.12, -.1), (.14, 0), (.12, .1)], silver, parent=beam, part=(0, math.pi), n=20)
    # the treasure, and the cuffs that hold it to both
    loot = empty('loot'); g = gem('gem', '#38d6ff', '#1590ff', .8); cutgem(.24, .5, g, n=8, parent=loot, rot=(.5, 0, 0)); lathe([(.235, -.03), (.265, -.03), (.265, .02), (.235, .02)], gold, parent=loot, rot=(.5, 0, 0), n=48)
    for s in (-1, 1): tube([(s * .3 + .05 * math.cos(a), 0, .05 * math.sin(a)) for a in [TAU * i / 16 for i in range(16)]], .014, gold, 8, True, parent=loot)
    cuffs = [tube([(.13 * math.cos(a), .02, .13 * math.sin(a)) for a in [TAU * i / 28 for i in range(28)]], .024, silver, 10, True) for _ in 'ab']; hooks = [lathe([(0, 0), (.05, 0), (.05, .32), (.075, .33), (.075, .36), (0, .36)], q, (s * -.02, -.2, 1.14), rot=(math.pi / 2, 0, 0), parent=p) for s, q, p in ((-1, gold, T), (1, silver, P))]
    left, right = chain(5, .034, .011, silver), chain(5, .034, .011, silver); fire = bpy.data.lights.new('f', 'POINT'); fire.color = (.3, .75, 1); fire.energy = 7; fire.shadow_soft_size = .1; fo = bpy.data.objects.new('f', fire); bpy.context.collection.objects.link(fo)
    def pose(t):
        # a tug of war: the thief pulls, the police pull back, and the treasure swings between them
        w = wave(t) + .22 * wave(t, 3, .1); T.rotation_euler = (0, -.3 - .075 * w, 0); P.rotation_euler = (0,   .3 - .075 * w, 0); bpy.context.view_layer.update()
        A, B = (p.matrix_world @ Vector((s * -.02, -.52, 1.12)) for p, s in ((T, -1), (P, 1))); c = Vector((-.2 * w, -.54, 1.03 + .035 * abs(w) + .012 * wave(t, 2))); loot.location = c; loot.rotation_euler = (0,   .4 * w, .45 * wave(t, 1, .25)); bpy.context.view_layer.update()
        l, r = (loot.matrix_world @ Vector((s * .33, 0, 0)) for s in (-1, 1)); ca, cb = A - Vector((-.03, 0, .1)), B - Vector((.03, 0, .1)); cuffs[0].location, cuffs[1].location = ca, cb; cuffs[0].rotation_euler = (0, .5 * w, .2); cuffs[1].rotation_euler = (0, .5 * w, -.2)
        left(ca + (l - ca).normalized() * .13, l, .03 + .02 * max(0, -w)); right(r, cb + (r - cb).normalized() * .13, .03 + .02 * max(0, w)); beam.rotation_euler = (0, 0, TAU * t); fo.location = c + Vector((0, -.3, .1)); hat.rotation_euler = (0, -.12 + .15 * wave(t, 1, -.1), 0)
    return pose
if __name__ == '__main__': run(build, 'lupat-b')
