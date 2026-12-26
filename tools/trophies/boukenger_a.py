"""Boukenger, on the shared base: a golden compass relic, half stuck in its stone, that keeps trying to wake up."""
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
def build():
    shared_base('BOUKENGER')
    gold, dark, red = metal('gold', '#f2b53a', '#8a4c10', .2), metal('old gold', '#a86a1c', '#3a1a04', .34), gem('heart', '#e0122a', '#ff1018', 2)
    st = stone('stone', '#6d5f4e', '#a08a6c', '#1e160f', ('#4a5a22', '#7f9438')); inner = lit('crack', '#ffab38', 9); R = random.Random(4)
    def lump(cx, cy, w, d, h, seed, lean=0): # a boulder: rings of points, narrower and pushed aside as it rises
        pts = [(cx + lean * z + w * s * math.cos(a) * R.uniform(.84, 1.08), cy + d * s * math.sin(a) * R.uniform(.84, 1.08), h * z * R.uniform(.92, 1.06)) for z, s in ((0, 1), (.38, 1.02), (.78, .8), (1, .46)) for a in [TAU * (i + R.random() * .5) / 8 for i in range(8)]]
        return rock(pts, st, (0, 0, BASE), seed, .045, .026, .05)
    lump(-.42, .1, .44, .5, 1.1, 1, .02); lump(.42, .12, .44, .48, .74, 2, .04); lump(.0, .42, .7, .2, .95, 4); lump(-.16, -.3, .5, .28, .52, 3, -.04); lump(.4, -.28, .32, .26, .4, 8, .03); lump(-.62, -.34, .2, .2, .3, 7)
    loose = lump(.6, -.5, .12, .1, .15, 6); lump(.1, -.56, .1, .08, .11, 9)
    slot = empty('slot', (.03, .06, BASE + .84), (-.16, .42, .1)); disc = empty('disc', parent=slot); hub = relic(disc, gold, dark, red)
    fire = [ball(.16, inner, (x, .04, BASE + z), (1.5, .35, .7)) for x, z in ((-.12, .5), (.16, .44))]; ember = bpy.data.lights.new('e', 'POINT'); ember.color = (1, .5, .14); ember.shadow_soft_size = .1; eo = empty('eo', (.02, -.16, BASE + .62)); lo = bpy.data.objects.new('e', ember); bpy.context.collection.objects.link(lo); lo.parent = eo
    sand = [ball(R.uniform(.011, .02), st, n=8) for _ in range(26)]; seeds = [(R.uniform(-.5, .5), R.random(), R.uniform(.6, 1)) for _ in sand]
    def pose(t):
        # it shudders, climbs a little out of the rock while the needle swings round to north, holds, and settles back
        up = span(t, .12, .4) - span(t, .72, .97); shake = .008 * math.sin(TAU * t * 26) * (span(t, .06, .14) - span(t, .32, .42)); disc.location = (0, 0, .15 * up); disc.rotation_euler = (0, .3 * up + shake * 2, 0)
        turn = span(t, .3, .56); over = math.sin(math.pi * span(t, .56, .7)) * .1; hub.rotation_euler = (0, TAU / 4 * turn + over * (1 - span(t, .6, .74)) - .3 * up, 0)
        g = .25 + .75 * (span(t, .16, .5) - span(t, .74, .98)); power(red,   .1 + .5 * g); power(inner, 1.5 + 7 * g); ember.energy = 2 + 16 * g; loose.rotation_euler = (shake * 1.5, 0, shake)
        for s, (x, q, v) in zip(sand, seeds): k = (t - .1 - q * .42) / .2; on = 0 < k < 1; s.hide_render = not on; s.location = (.03 + x * .9, -.3 - .3 * k * v, BASE + .95 - .3 * abs(x) - .9 * k * k * v)
    return pose
if __name__ == '__main__': run(build, 'boukenger-a')
