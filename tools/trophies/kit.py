"""Models and renders the ranking room's trophies with Blender (pip install bpy fonttools brotli). See README.md here.
Units: the trophy stands on z = 0, about 2 wide and 3 tall; the camera looks along +y, x goes right."""
import math, os, random, sys
import bpy, bmesh
from mathutils import Vector, Matrix, noise

HERE = os.path.dirname(os.path.abspath(__file__))
TAU = math.tau
def sm(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)          # smooth step
def span(t, a, b): return sm((t - a) / (b - a))
def wave(t, k=1, p=0): return math.sin(TAU * (t * k + p))
def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [*(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v), 1]

# ---------- materials ----------
class Mat:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree
        s.b = next(n for n in s.t.nodes if n.type == 'BSDF_PRINCIPLED'); s.out = next(n for n in s.t.nodes if n.type == 'OUTPUT_MATERIAL')
    def node(s, kind, **k):
        n = s.t.nodes.new(kind)
        for a, v in k.items(): setattr(n, a, v)
        return n
    def link(s, a, b): s.t.links.new(a, b)
    def set(s, **k):
        names = dict(col='Base Color', metal='Metallic', rough='Roughness', coat='Coat Weight', coat_rough='Coat Roughness', glow='Emission Color', power='Emission Strength', glass='Transmission Weight', ior='IOR', sheen='Sheen Weight', alpha='Alpha')
        for a, v in k.items(): s.b.inputs[names[a]].default_value = srgb(v) if isinstance(v, str) else v
        return s
    def noise(s, scale=6, detail=6, rough=.6, stretch=None):
        co = s.node('ShaderNodeTexCoord'); mp = s.node('ShaderNodeMapping'); n = s.node('ShaderNodeTexNoise')
        if stretch: mp.inputs['Scale'].default_value = stretch
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        s.link(co.outputs['Object'], mp.inputs['Vector']); s.link(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def ramp(s, fac, stops):
        r = s.node('ShaderNodeValToRGB'); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for x, (p, c) in zip(e, stops): x.position = p; x.color = srgb(c) if isinstance(c, str) else (c, c, c, 1)
        s.link(fac, r.inputs[0]); return r.outputs[0]
    def mix(s, fac, a, b, mode='MIX'):
        m = s.node('ShaderNodeMixRGB', blend_type=mode)
        for i, v in enumerate((fac, a, b)):
            if hasattr(v, 'node'): s.link(v, m.inputs[i])
            else: m.inputs[i].default_value = srgb(v) if isinstance(v, str) else v
        return m.outputs[0]
    def ao(s, dist=.12):     # 1 in the open, 0 deep in a corner
        a = s.node('ShaderNodeAmbientOcclusion', samples=4); a.inputs['Distance'].default_value = dist; return a.outputs[1]
    def bump(s, h, dist=.02, k=.6):
        b = s.node('ShaderNodeBump'); b.inputs['Strength'].default_value = k; b.inputs['Distance'].default_value = dist
        s.link(h, b.inputs['Height']); s.link(b.outputs[0], s.b.inputs['Normal'])

def metal(name, col, dark, rough=.24, wear=.12, dist=.07):
    m = Mat(name).set(metal=1); n = m.noise(7, 5)
    dirt = m.ramp(m.ao(dist), [(.25, 0.0), (.8, 1.0)])
    m.link(m.mix(dirt, dark, col), m.b.inputs['Base Color'])
    m.link(m.ramp(n, [(.2, rough), (.9, rough + wear)]), m.b.inputs['Roughness']); m.bump(m.noise(60, 3), .002, .25); return m.m
def paint(name, col, dark=None, rough=.35, coat=.6, dist=.08):
    m = Mat(name).set(rough=rough, coat=coat, coat_rough=.12)
    if dark: m.link(m.mix(m.ramp(m.ao(dist), [(.2, 0.0), (.85, 1.0)]), dark, col), m.b.inputs['Base Color'])
    else: m.set(col=col)
    return m.m
def wood(name, a, b, dark):
    m = Mat(name).set(coat=.5, coat_rough=.18); n = m.noise(3.2, 7, .65, (1, 1, 9))
    m.link(m.mix(m.ramp(m.ao(.06), [(.2, 0.0), (.8, 1.0)]), dark, m.ramp(n, [(.32, a), (.62, b)])), m.b.inputs['Base Color'])
    m.link(m.ramp(n, [(.3, .34), (.7, .5)]), m.b.inputs['Roughness']); m.bump(n, .006, .3); return m.m
def stone(name, a, b, dark, moss=None, grain=9, depth=.02):
    m = Mat(name).set(rough=.9); n = m.noise(2.6, 9, .68); f = m.noise(grain, 9, .72)
    c = m.mix(m.ramp(f, [(.35, 0.0), (.7, 1.0)]), m.ramp(n, [(.3, a), (.7, b)]), a)
    if moss:
        g = m.node('ShaderNodeNewGeometry'); z = m.node('ShaderNodeSeparateXYZ'); m.link(g.outputs['Normal'], z.inputs[0])
        up = m.node('ShaderNodeMath', operation='MULTIPLY'); m.link(m.ramp(z.outputs[2], [(.45, 0.0), (.85, 1.0)]), up.inputs[0]); m.link(m.ramp(m.noise(3.4, 6), [(.47, 0.0), (.58, 1.0)]), up.inputs[1])
        c = m.mix(up.outputs[0], c, m.ramp(f, [(.3, moss[0]), (.7, moss[1])]))
    m.link(m.mix(m.ramp(m.ao(.16), [(.15, 0.0), (.8, 1.0)]), dark, c), m.b.inputs['Base Color']); m.bump(f, depth, .8); return m.m
def lit(name, col, power=6):
    m = Mat(name).set(col='#000000', glow=col, power=power, rough=.4); return m.m
def gem(name, col, glow=None, power=0, rough=.03):
    m = Mat(name).set(col=col, glass=.82, ior=1.75, rough=rough, coat=1, coat_rough=.02)
    if glow: m.set(glow=glow, power=power)
    return m.m
def power(mat, v): next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = v

# ---------- shapes ----------
def obj(name, bm, mat=None, at=(0, 0, 0), rot=(0, 0, 0), parent=None, smooth=None, bevel=0, seg=2, limit=30):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for m in mat if isinstance(mat, (list, tuple)) else [mat]:
        if m: me.materials.append(m)
    o.location = at; o.rotation_euler = rot; o.parent = parent
    if smooth is not None or bevel:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(smooth if smooth is not None else 30))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(limit); b.harden_normals = True
    return o
def empty(name, at=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = rot; o.parent = parent; return o
def box(w, d, h, mat, at=(0, 0, 0), bevel=.02, top=None, **k):      # stands on its at; top = (w, d) of a tapered top
    bm = bmesh.new(); tw, td = top or (w, d)
    v = [bm.verts.new((x * a / 2, y * b / 2, z)) for z, a, b in ((0, w, d), (h, tw, td)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): bm.faces.new([v[i] for i in f])
    return obj('box', bm, mat, at, bevel=bevel, **k)
def lathe(profile, mat, at=(0, 0, 0), n=64, smooth=35, part=(0, TAU), **k):   # profile: (radius, z) from bottom to top
    bm = bmesh.new(); full = abs(part[1] - part[0] - TAU) < 1e-6; m = n if full else n + 1; rings = []
    for r, z in profile: rings.append([bm.verts.new((r * math.cos(part[0] + (part[1] - part[0]) * i / n), r * math.sin(part[0] + (part[1] - part[0]) * i / n), z)) for i in range(m)])
    for a, b in zip(rings, rings[1:]):
        for i in range(n): j = (i + 1) % m; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    return obj('lathe', bm, mat, at, smooth=smooth, **k)
def slabof(points, h, mat, at=(0, 0, 0), bevel=.01, holes=(), **k):       # an outline in x,z pushed h deep along y (towards the camera is -y)
    bm = bmesh.new(); loops = []
    for pts in (points, *holes): vs = [bm.verts.new((x, 0, z)) for x, z in pts]; loops += [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
    bmesh.ops.triangle_fill(bm, edges=loops, use_beauty=True); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges)
    r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, -h, 0))
    return obj('slab', bm, mat, at, bevel=bevel, **k)
def ball(r, mat, at=(0, 0, 0), scale=(1, 1, 1), n=32, **k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n // 2, radius=r); bmesh.ops.scale(bm, vec=scale, verts=bm.verts); return obj('ball', bm, mat, at, smooth=60, **k)
def tube(points, r, mat, n=10, closed=False, radii=None, **k):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = max(1, n // 4); cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(len(points) - 1)
    for i, (p, q) in enumerate(zip(s.points, points)): p.co = (*q, 1); p.radius = radii[i] if radii else 1
    s.use_cyclic_u = closed; s.use_smooth = True; cu.materials.append(mat); o = bpy.data.objects.new('tube', cu); bpy.context.collection.objects.link(o)
    o.location = k.get('at', (0, 0, 0)); o.rotation_euler = k.get('rot', (0, 0, 0)); o.parent = k.get('parent'); return o
def star(n, R, r, turn=0): return [((R if i % 2 == 0 else r) * math.sin(turn + math.pi * i / n), (R if i % 2 == 0 else r) * math.cos(turn + math.pi * i / n)) for i in range(2 * n)]
def ridged(points, h, mat, at=(0, 0, 0), **k):                              # a star with a ridge along every point
    bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in points]; c = bm.verts.new((0, -h, 0)); d = bm.verts.new((0, h * .3, 0))
    for i in range(len(vs)): bm.faces.new((vs[i], vs[(i + 1) % len(vs)], c)); bm.faces.new((vs[(i + 1) % len(vs)], vs[i], d))
    return obj('star', bm, mat, at, bevel=k.pop('bevel', .004), **k)
def cutgem(r, h, mat, at=(0, 0, 0), n=8, **k):                               # a brilliant, table up
    bm = bmesh.new(); rows = [(r * .55, h * .36, 0), (r * .86, h * .2, .5), (r, 0, 0), (r * .97, -h * .06, 0), (r * .5, -h * .4, .5)]
    rr = [[bm.verts.new((a * math.cos(TAU * (i + o) / n), a * math.sin(TAU * (i + o) / n), z)) for i in range(n)] for a, z, o in rows]; tip = bm.verts.new((0, 0, -h * .75))
    bmesh.ops.convex_hull(bm, input=bm.verts); return obj('gem', bm, mat, at, bevel=.004, seg=1, limit=8, **k)
def words(text, size, mat, at=(0, 0, 0), depth=.012, rot=(math.pi / 2, 0, 0), parent=None, width=None, gap=1.0):
    path = '/tmp/trophy-font.ttf'
    if not os.path.exists(path):
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(HERE, '../../fonts/saira-condensed-800.woff2')); f.flavor = None; f.save(path)
    font = next((f for f in bpy.data.fonts if 'trophy' in f.filepath), None) or bpy.data.fonts.load(path)
    cu = bpy.data.curves.new('words', 'FONT'); cu.body = text; cu.font = font; cu.size = size; cu.extrude = depth; cu.bevel_depth = min(size * .012, depth / 2); cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = gap; cu.materials.append(mat)
    o = bpy.data.objects.new('words', cu); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = rot; o.parent = parent; bpy.context.view_layer.update()
    if width and o.dimensions.x > width: o.scale.x = width / o.dimensions.x
    return o
def rock(pts, mat, at=(0, 0, 0), seed=1, rough=.05, size=.035, facet=.05, cut=260, **k):  # hull of points, chipped edges, then worn by noise
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=list({v for v in r['geom_interior'] + r['geom_unused'] if isinstance(v, bmesh.types.BMVert)}), context='VERTS')
    o = obj('rock', bm, mat, at, **k); wear(o, seed, rough, size, facet, cut=cut); return o
def wear(o, seed=1, rough=.05, size=.035, facet=.05, freq=2.2, round=.05, cut=0):
    if round: b = o.modifiers.new('b', 'BEVEL'); b.width = round; b.segments = 2; b.limit_method = 'ANGLE'
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = size; apply(o); me = o.data; s = Vector((seed * 7.3, seed * 3.1, seed * 1.7)); me.calc_loop_triangles() if hasattr(me, 'calc_loop_triangles') else None
    nor = [Vector(n.vector) for n in me.vertex_normals]
    for v, n in zip(me.vertices, nor):
        d = rough * noise.fractal(v.co * freq + s, 1, 2, 5) + facet * (noise.cell(v.co * freq * 1.7 + s) - .5) * .5 + facet * -abs(noise.noise(v.co * freq * 1.3 - s)) ; v.co += n * d
    if cut:                                                                 # broken faces like the cave's own walls
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, cut / len(me.polygons)); apply(o); me = o.data; b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = .3; b.harden_normals = True
    for p in me.polygons: p.use_smooth = True
    if cut: me.set_sharp_from_angle(angle=.2)
    return o
def apply(o):
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
def join(objs, mat, voxel=.03, smooth=8, **k):                              # melts parts into one carved body
    bm = bmesh.new(); dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for o in objs: me = o.evaluated_get(dg).to_mesh(); t = bmesh.new(); t.from_mesh(me); t.transform(o.matrix_world); tmp = bpy.data.meshes.new('t'); t.to_mesh(tmp); t.free(); bm.from_mesh(tmp)
    for o in objs: bpy.data.objects.remove(o)
    o = obj('body', bm, mat, **k); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel
    if smooth: s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
    apply(o)
    for p in o.data.polygons: p.use_smooth = True
    return o

def halve(o, side, mat):                                                     # keeps the half on one side of x = 0 and shows the cut
    apply(o); bm = bmesh.new(); bm.from_mesh(o.data); i = len(o.data.materials); o.data.materials.append(mat)
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(-side, 0, 0), clear_outer=True)
    new = bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])['faces']
    for f in new: f.material_index = i; f.smooth = False
    for f in new:
        for e in f.edges: e.smooth = False
    bm.to_mesh(o.data); bm.free(); return o
def chain(n, r, wire, mat):                                                  # links to lay along a line: chain(points) every frame
    links = []
    for i in range(n): links.append(tube([(r * 1.5 * math.cos(a) , r * math.sin(a), 0) for a in [TAU * k / 14 for k in range(14)]], wire, mat, 8, True))
    def lay(a, b, sag):
        P = lambda u: Vector(a).lerp(Vector(b), u) - Vector((0, 0, sag * 4 * u * (1 - u)))
        for i, l in enumerate(links): u = (i + .5) / n; d = (P(u + .01) - P(u - .01)).normalized(); l.location = P(u); l.rotation_euler = (Matrix.Rotation(-math.asin(d.z) if d.x >= 0 else math.pi + math.asin(d.z), 4, 'Y') @ Matrix.Rotation(math.pi / 2 * (i % 2) + .3, 4, 'X')).to_euler()
    return lay

# ---------- the shared base of style A ----------
def shared_base(name, lines=1):
    """Dark wood, two brass bands and a brass name plate; the season's own piece stands on z = BASE."""
    w1, w2 = wood('walnut', '#3a1a0c', '#6e3619', '#120703'), wood('walnut2', '#2c1409', '#552914', '#0e0502'); br = metal('brass', '#d9a441', '#4a2a08', .2); ink = paint('ink', '#1b0e05', rough=.5, coat=0)
    box(2.06, 1.6, .16, w2, bevel=.035, seg=3); box(1.98, 1.52, .035, br, (0, 0, .16), .012); box(1.86, 1.4, .46, w1, (0, 0, .19), .05, top=(1.7, 1.26), seg=3); box(1.78, 1.34, .05, br, (0, 0, .645), .018); box(1.62, 1.2, .05, w2, (0, 0, .69), .02)
    p = empty('plate', (0, -.688, .42), (-.15, 0, 0)); rr = lambda w, h, r: [(sx * (w / 2 - r) + r * math.cos(a), sz * (h / 2 - r) + r * math.sin(a)) for sx, sz, q in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in [math.pi / 2 * (q + i / 5) for i in range(6)]]
    slabof(rr(1.5, .36, .05), .03, br, (0, .01, 0), .008, parent=p); slabof(rr(1.42, .285, .035), .008, metal('platein', '#d8a94e', '#7a4c12', .38), (0, -.022, 0), .003, parent=p)
    for x in (-.69, .69): ball(.022, br, (x, -.03, 0), parent=p, n=16)
    rows = name.split('\n')
    for i, r in enumerate(rows): words(r, .3 if len(rows) == 1 else .175, ink, (0, -.031, -.004 + (.066 if len(rows) > 1 else 0) * (1 - 2 * i)), .006, parent=p, width=1.24, gap=1.06)
BASE = .74

# ---------- lights, camera, pictures ----------
W, H = 400, 500
def scene(yaw=0, zoom=1.0, look=1.4):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 40; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.transmission_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = W, H; s.render.use_persistent_data = True; s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam; cam.data.lens = 85; cam.data.sensor_width = 36; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36
    dist = 3.62 * zoom * 85 / 36; cam.location = (0, -dist * math.cos(.13), look + dist * math.sin(.13)); cam.rotation_euler = (math.pi / 2 - .13, 0, 0)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; t = w.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND'); co = t.nodes.new('ShaderNodeTexCoord'); sep = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB')
    t.links.new(co.outputs['Generated'], sep.inputs[0]); t.links.new(sep.outputs[2], r.inputs[0]); t.links.new(r.outputs[0], bg.inputs[0]); e = r.color_ramp.elements; e[0].color = srgb('#3a2415'); e[1].color = srgb('#a08a78'); e[0].position = .3; bg.inputs[1].default_value = .55
    def area(at, size, pw, col, to=(0, 0, 1.3)):
        l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = pw; l.color = srgb(col)[:3]; o = bpy.data.objects.new('a', l); s.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return o
    area((-3.2, -4.2, 5.2), 2.2, 330, '#ffe3b8'); area((4.4, -2.6, 2.2), 1.6, 110, '#ffc98a'); area((-3.4, 3.4, 3.6), 1.6, 330, '#bcd4ff'); area((3.6, 3, 3.4), 1.4, 170, '#ffd9b0'); area((-2.4, -6.6, 3.6), 2.4, 120, '#fff0da'); area((2.6, -6, .6), 2, 26, '#ffb978')
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6); f = obj('floor', bm, None); f.is_shadow_catcher = True
def fresh(): bpy.ops.wm.read_factory_settings(use_empty=True)

def picture(exr, out, glow=1.0, edge=.5):
    """Exr to png: the bright parts bloom past the outline, and a thin dark edge keeps the shape clear of the rock wall."""
    import numpy as np; from PIL import Image
    im = bpy.data.images.load(exr); a = np.array(im.pixels[:], dtype=np.float32).reshape(im.size[1], im.size[0], 4)[::-1].copy(); bpy.data.images.remove(im); rgb, al = a[..., :3], a[..., 3:]
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]] / [[[a.shape[0]]], [[a.shape[1]]]]; soft = lambda v, d: np.clip(v / d, 0, 1) ** 2 * (3 - 2 * np.clip(v / d, 0, 1))
    away = (soft(xx, .16) * soft(1 - xx, .16) * soft(1 - yy, .05) * soft(yy - .8, .09))[..., None]; al *= np.where((rgb.max(-1, keepdims=True) < .02) & (al < .97), away, 1)       # the shadow ends softly inside the picture
    h, w = al.shape[:2]; fy, fx = np.fft.fftfreq(h + 160)[:, None], np.fft.rfftfreq(w + 160)[None]
    def blur(x, r): return np.fft.irfft2(np.fft.rfft2(np.pad(x, ((80, 80), (80, 80), (0, 0))), axes=(0, 1)) * np.exp(-2 * (math.pi * r) ** 2 * (fx ** 2 + fy ** 2))[..., None], s=(h + 160, w + 160), axes=(0, 1))[80:-80, 80:-80].astype('float32')
    hot = np.minimum(np.maximum(rgb - 2.8, 0), 6); bloom = sum(k * blur(hot, r) for r, k in ((3, .4), (9, .55), (26, .8))) * glow
    solid = np.clip((al - .55) / .45, 0, 1); rim = np.clip(blur(solid, 1.3) * 1.7, 0, 1) * edge; ra = rim * (1 - al) + al          # edge colour is near black
    rgb = np.where(rgb < 1, rgb, 1 + (rgb - 1) * .15); lin = rgb + bloom; ra = np.clip(np.maximum(ra, bloom.max(-1, keepdims=True) * .9 + ra * (1 - np.clip(bloom.max(-1, keepdims=True) * .9, 0, 1))), 0, 1)
    col = np.clip(lin / np.maximum(ra, 1e-4), 0, 1); col = np.where(col <= .0031308, col * 12.92, 1.055 * np.power(np.maximum(col, 1e-6), 1 / 2.4) - .055)
    Image.fromarray((np.concatenate([col, ra], -1) * 255 + .5).astype('uint8'), 'RGBA').save(out)

def run(build, name, frames=96, glow=1.0, **view):
    """python3 file.py [out folder] [first frame] [last frame] [step] or a list like 0,24,48"""
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/trophies'; want = sys.argv[2] if len(sys.argv) > 2 else '0'; os.makedirs(out, exist_ok=True)
    step = [int(x) for x in os.environ['PART'].split('/')] if os.environ.get('PART') else None                # PART=0/2 and 1/2: two at once
    fresh(); random.seed(5); pose = build(); scene(**view)
    if os.environ.get('SAMPLES'): bpy.context.scene.cycles.samples = int(os.environ['SAMPLES'])
    if os.environ.get('SIZE'): k = float(os.environ['SIZE']); bpy.context.scene.render.resolution_x = int(W * k); bpy.context.scene.render.resolution_y = int(H * k)
    list_ = range(*map(int, want.split(':'))) if ':' in want else map(int, want.split(','))
    if step: list_ = [f for f in list_ if f % step[1] == step[0]]
    for f in list_:
        end = f'{out}/{name}-{f:03d}.png'
        pose(f / frames); tmp = f'{out}/{name}-{f:03d}.exr'; bpy.context.scene.render.filepath = tmp; bpy.ops.render.render(write_still=True); picture(tmp, end, glow); os.remove(tmp)
