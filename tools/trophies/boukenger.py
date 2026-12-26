"""Boukenger: a temple guardian's head with the golden compass relic half stuck in its brow. When the relic stirs, the eyes light."""
from kit import *
def relic(parent, gold, dark, red, r=.8):
    lathe([(0, -.05), (r * .93, -.05), (r, -.02), (r, .05), (r * .95, .1), (r * .8, .1), (r * .76, .05), (r * .76, .02), (0, .02)], gold, rot=(math.pi / 2, 0, 0), parent=parent, n=96)
    lathe([(r * .48, .0), (r * .765, .0), (r * .765, .035), (r * .48, .035)], paint('enamel', '#0f7f86', '#02262c', .3, .8, .05), rot=(math.pi / 2, 0, 0), parent=parent, n=96)
    lathe([(0, .0), (r * .5, .0), (r * .5, .085), (r * .43, .085), (r * .4, .05), (0, .05)], gold, rot=(math.pi / 2, 0, 0), parent=parent, n=96)
    for i in range(24):                                                                    # marks round the rim, long and short like a bearing dial
        a = TAU * i / 24; q = empty('q', rot=(0, a, 0), parent=parent); box(.03 if i % 3 else .055, .03, .1 if i % 3 else .13, dark, (0, -.093, r * .82), .004, parent=q)
    for i in range(8):                                                                     # carved glyph blocks between rim and hub
        a = TAU * (i + .5) / 8; q = empty('q', rot=(0, a, 0), parent=parent); g = [[(-.07, 0), (.07, 0), (.07, .035), (-.035, .035), (-.035, .12), (-.07, .12)], [(-.07, .1), (0, .14), (.07, .1), (.045, .07), (0, .095), (-.045, .07)], [(-.06, 0), (-.02, 0), (-.02, .13), (-.06, .13)], [(-.07, .05), (.07, .05), (.07, .085), (-.07, .085)]][i % 4]
        slabof([(x, z + r * .555) for x, z in g], .045, gold, (0, -.03, 0), .008, parent=q)
    hub = empty('hub', (0, -.07, 0), parent=parent); ridged(star(4, r * .74, r * .13), .1, gold, parent=hub); ridged(star(4, r * .46, r * .12, math.pi / 4), .08, dark, (0, .012, 0), parent=hub)
    lathe([(0, 0), (.2, 0), (.2, .07), (.17, .1), (.15, .08), (0, .08)], gold, rot=(math.pi / 2, 0, 0), parent=hub, n=40); cutgem(.17, .3, red, (0, -.07, 0), 10, rot=(math.pi / 2, 0, 0), parent=hub); return hub
LIFT = .15
def cutout(o, tools):                                                        # carves the tools out of a finished stone
    for t in tools: m = o.modifiers.new('c', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = t
    apply(o)
    for t in tools: bpy.data.objects.remove(t)
def rope(points, r, mat, strands=3, twist=5.5):
    P = [Vector(p) for p in points]; L = 0; rows = [[] for _ in range(strands)]
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); b = d.cross(a); L += (p - P[i - 1]).length if i else 0
        for k in range(strands): g = TAU * (k / strands + L * twist); rows[k].append(p + (a * math.cos(g) + b * math.sin(g)) * r * .5)
    for q in rows: tube(q, r * .62, mat, 8)
def build():
    gold, dark, red = metal('gold', '#f2b53a', '#8a4c10', .2), metal('old gold', '#a86a1c', '#3a1a04', .34), gem('heart', '#e0122a', '#ff1018', 2)
    st = stone('stone', '#6d5f4e', '#a08a6c', '#1a120c', ('#4a5a22', '#7f9438'), 11, .025); inner, look = lit('fire', '#ffab38', 6), lit('eyes', '#ff9a24', 6); R = random.Random(9)
    B = lambda w, d, h, at, top=None, rot=(0, 0, 0): box(w, d, h, None, at, .05, top=top, rot=rot)
    head = join([B(1.3, 1.0, 1.0, (0, .1, .42), (1.42, 1.06)), B(1.42, 1.06, .5, (0, .1, 1.4), (1.2, .92)), B(1.5, 1.16, .16, (0, .08, 1.34), (1.5, 1.14)),      # skull, crown and its band
        B(1.22, .26, .17, (0, -.48, 1.13), (1.3, .3)), B(.27, .26, .5, (0, -.5, .72), (.17, .14)), B(.4, .2, .12, (0, -.52, .7), (.3, .16)),                    # brow, nose, nostrils
        B(.3, .16, .26, (-.42, -.44, .68), (.34, .1)), B(.3, .16, .26, (.42, -.44, .68), (.34, .1)), B(.62, .2, .075, (0, -.5, .575)), B(.52, .2, .075, (0, -.49, .45)), B(.78, .16, .1, (0, -.42, .32)),   # cheeks, lips, chin
        B(.2, .42, .62, (-.74, .06, .66), (.2, .46)), B(.2, .42, .62, (.74, .06, .66), (.2, .46))], st, .023, 2)                                                      # ears
    wear(head, 3, .03, .023, .022, 2.4, 0); W = lambda w, h, at, rot=0: box(w, .5, h, None, at, .02, rot=(0, rot, 0))
    tools = [W(.3, .15, (s * .32, -.45, .97), s * .1) for s in (-1, 1)] + [box(1.3, .3, .1, None, (.03, .1, 1.8), .01, rot=(0, .3, 0))]                    # eye sockets
    tools += [box(.14 if i % 2 else .07, .1, .07, None, (-.6 + .2 * i, -.52, 1.385), .008) for i in range(7)]                                             # marks on the crown's band
    cutout(head, tools)
    eyes = [box(.24, .05, .09, look, (s * .32, -.3, 1.0), .02, rot=(0, s * .1, 0)) for s in (-1, 1)]
    for s in (-1, 1): lathe([(0, 0), (.15, 0), (.15, .05), (.1, .07), (0, .05)], dark, (s * .83, .03, .8), rot=(0, s * math.pi / 2, 0), n=32)              # ear discs
    for o in list(bpy.context.collection.objects): o.location.z += LIFT * (o.parent is None)
    # broken ground it stands on
    ring = lambda w, d, h, k: [(w * s * math.cos(a) * R.uniform(.9, 1.06), d * s * math.sin(a) * R.uniform(.9, 1.06), z) for z, s in ((0, 1), (h * .6, 1), (h, k)) for a in [TAU * (i + .4 * R.random()) / 11 for i in range(11)]]
    rock(ring(1.0, .84, .42, .84), st, (0, .04, 0), 5, .05, .028, .06, cut=420); rock(ring(.74, .6, .5, .95), st, (0, .08, .22), 6, .03, .028, .04, cut=300)
    for x, y, r in ((-.86, -.5, .15), (.92, -.38, .12), (.7, -.68, .1), (-.55, -.76, .08)): rock([(r * R.uniform(.7, 1) * math.cos(a), r * R.uniform(.7, 1) * math.sin(a), z) for z in (0, r * .9) for a in [TAU * i / 6 for i in range(6)]], st, (x, y, 0), int(r * 100), .02, .014, .03, cut=70)
    for x, z, r, s in ((.36, 1.95, .13, 11), (-.5, 1.9, .1, 12), (.52, 1.84, .1, 13)): rock([(r * R.uniform(.7, 1.1) * math.cos(a), r * R.uniform(.7, 1.1) * math.sin(a), h) for h in (-.06, r * .8) for a in [TAU * i / 6 for i in range(6)]], st, (x, -.1, z - .02 + LIFT), s, .02, .014, .03, cut=60)
    # the climber's rope and hook are still on it
    hemp = Mat('hemp').set(rough=.85); hemp.link(hemp.ramp(hemp.noise(30, 4), [(.3, '#8a5a26'), (.7, '#d8a860')]), hemp.b.inputs['Base Color'])
    rope([((.86 + .03 * k) * math.cos(a) * (1 if abs(math.cos(a)) < .8 else .97), .08 + (.7 + .02 * k) * math.sin(a), .42 + .035 * u * 2) for k in (0,) for u in [i / 150 for i in range(301)] for a in [TAU * u - math.pi * .28]], .04, hemp.m)
    rope([(.52, -.52, .44), (.55, -.6, .5), (.58, -.66, .42), (.6, -.7, .28), (.61, -.74, .14)], .036, hemp.m); steel = metal('steel', '#c9d2dc', '#39414b', .2)
    hook = empty('hook', (.61, -.78, .2), (.1, .12, .2)); tube([(0, 0, 0), (0, 0, -.13)], .022, steel, parent=hook); tube([(.035 * math.cos(a), 0, .03 + .035 * math.sin(a)) for a in [TAU * i / 14 for i in range(14)]], .012, steel, 8, True, parent=hook)
    for k in range(3): q = empty('q', (0, 0, -.12), (0, 0, TAU * k / 3 + .5), hook); tube([(.11 * math.sin(a), 0, .09 - .1 * math.cos(a)) for a in [i / 10 * 2.3 for i in range(11)]], .017, steel, 8, parent=q, radii=[1 - .06 * i for i in range(11)])
    slot = empty('slot', (.03, .06, 2.0 + LIFT), (-.1, .3, 0)); disc = empty('disc', parent=slot); hub = relic(disc, gold, dark, red, .66)
    lamps = []
    for x, y, z, r in ((0, -.34, 1.98 + LIFT, .1), (-.32, -.62, 1.0 + LIFT, .05), (.32, -.62, 1.0 + LIFT, .05)): l = bpy.data.lights.new('l', 'POINT'); l.color = (1, .5, .14); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = (x, y, z); lamps.append(l)
    fire = ball(.12, inner, (.02, .0, 1.86 + LIFT), (2.4, .7, .5)); sand = [ball(R.uniform(.012, .02), st, n=8) for _ in range(26)]; seeds = [(R.uniform(-.55, .55), R.random(), R.uniform(.7, 1)) for _ in sand]
    def pose(t):
        up = span(t, .12, .4) - span(t, .72, .97); shake = .008 * math.sin(TAU * t * 26) * (span(t, .06, .14) - span(t, .32, .42)); disc.location = (0, 0, .13 * up); disc.rotation_euler = (0, .22 * up + shake * 2, 0)
        turn = span(t, .3, .56); over = math.sin(math.pi * span(t, .56, .7)) * .1; hub.rotation_euler = (0, TAU / 4 * turn + over * (1 - span(t, .6, .74)) - .22 * up, 0)
        g = .12 + .88 * (span(t, .22, .56) - span(t, .74, .98)); power(red, .1 + .5 * g); power(inner, .6 + 7 * g); power(look, .06 + 6.5 * max(0, g - .12)); lamps[0].energy = 2 + 13 * g
        for l in lamps[1:]: l.energy = 2.6 * g
        for s, (x, q, v) in zip(sand, seeds): k = (t - .1 - q * .42) / .22; s.hide_render = not 0 < k < 1; s.location = (x, -.56 - .12 * k, 1.84 + LIFT - .1 * abs(x) - 1.5 * k * k * v)
    return pose
if __name__ == '__main__': run(build, 'boukenger')
