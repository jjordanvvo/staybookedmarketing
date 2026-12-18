# Renders the 3D Meta, Google and Instagram tiles for the ad, frame by frame, matched to the
# page's own animation (tp.json, exported from ad.html). Transparent PNGs, 1000x1000 page units.
import bpy, sys, json, math, os
args = sys.argv[sys.argv.index('--') + 1:]
TP, OUT, RES, SAMPLES = args[0], args[1], int(args[2]), int(args[3])
ONLY = args[4].split(',') if len(args) > 4 else None
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c) + (1,)
W, D, R = 3.6, .72, .846               # tile width, depth, corner radius (page px / 100)
VB = {'meta': 34, 'g': 36, 'ig': 39}  # glyph viewBox size: glyph scale relative to the tile
U = 1 / 90 * .0254                    # SVG importer: 1 svg unit = 1/90 inch

def rounded_rect():
    cu = bpy.data.curves.new('rr', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); pts = []; h = W / 2 - R
    for cx, cy, a0 in [(h, h, 0), (-h, h, 90), (-h, -h, 180), (h, -h, 270)]:
        for i in range(17):
            a = math.radians(a0 + 90 * i / 16); pts.append((cx + R * math.cos(a), cy + R * math.sin(a), 0, 1))
    sp.points.add(len(pts) - 1)
    for p, v in zip(sp.points, pts): p.co = v
    sp.use_cyclic_u = True
    bev = .13; cu.extrude = D / 2 - bev; cu.bevel_depth = bev; cu.bevel_resolution = 8; cu.offset = -bev
    return cu

def nodes_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']

def ramp(nt, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], lin(stops[0][1]); el[1].position, el[1].color = stops[-1][0], lin(stops[-1][1])
    for pos, col in stops[1:-1]:
        e = el.new(pos); e.color = lin(col)
    return r

def tile_mat(kind):
    m, nt, b = nodes_mat('tile_' + kind)
    b.inputs['Roughness'].default_value = .3; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .04
    tc = nt.nodes.new('ShaderNodeTexCoord'); sepn = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Normal'], sepn.inputs[0])
    front = nt.nodes.new('ShaderNodeMapRange'); front.inputs[1].default_value = .55; front.inputs[2].default_value = .9
    nt.links.new(sepn.outputs[2], front.inputs[0])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    nt.links.new(front.outputs[0], mix.inputs['Factor'])
    if kind == 'ig':   # Instagram radial gradient on the face, pink sides
        sepo = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sepo.inputs[0])
        dx = nt.nodes.new('ShaderNodeMath'); dx.operation = 'SUBTRACT'; dx.inputs[1].default_value = -.792
        dy = nt.nodes.new('ShaderNodeMath'); dy.operation = 'SUBTRACT'; dy.inputs[1].default_value = -2.088
        nt.links.new(sepo.outputs[0], dx.inputs[0]); nt.links.new(sepo.outputs[1], dy.inputs[0])
        cmb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(dx.outputs[0], cmb.inputs[0]); nt.links.new(dy.outputs[0], cmb.inputs[1])
        ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; nt.links.new(cmb.outputs[0], ln.inputs[0])
        dv = nt.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 4.673
        nt.links.new(ln.outputs['Value'], dv.inputs[0])
        r = ramp(nt, [(0, '#ffe37a'), (.08, '#fdd35a'), (.42, '#fd5949'), (.62, '#d6249f'), (.88, '#6a3cf0'), (1, '#3d5af1')])
        nt.links.new(dv.outputs[0], r.inputs[0])
        mix.inputs['A'].default_value = lin('#b8306f'); nt.links.new(r.outputs[0], mix.inputs['B'])
    else:
        mix.inputs['A'].default_value = lin('#d9dde3'); mix.inputs['B'].default_value = lin('#eef0f4')
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m

def glyph_mat(kind):
    m, nt, b = nodes_mat('glyph_' + kind)
    b.inputs['Roughness'].default_value = .22; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .05
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs[0])
    if kind == 'ig':
        b.inputs['Base Color'].default_value = lin('#ffffff')
    elif kind == 'meta':   # left to right blue gradient, as in the logo
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 24 * U
        nt.links.new(sep.outputs[0], mr.inputs[0])
        r = ramp(nt, [(0, '#0064E0'), (.6, '#0073EE'), (1, '#0082FB')]); nt.links.new(mr.outputs[0], r.inputs[0])
        nt.links.new(r.outputs[0], b.inputs['Base Color'])
    else:                  # Google G: four colour wedges by angle around the centre
        dx = nt.nodes.new('ShaderNodeMath'); dx.operation = 'SUBTRACT'; dx.inputs[1].default_value = 12 * U
        nt.links.new(sep.outputs[0], dx.inputs[0])
        dy = nt.nodes.new('ShaderNodeMath'); dy.operation = 'MULTIPLY_ADD'; dy.inputs[1].default_value = -1; dy.inputs[2].default_value = 12 * U
        nt.links.new(sep.outputs[1], dy.inputs[0])
        at = nt.nodes.new('ShaderNodeMath'); at.operation = 'ARCTAN2'
        nt.links.new(dy.outputs[0], at.inputs[0]); nt.links.new(dx.outputs[0], at.inputs[1])
        nm = nt.nodes.new('ShaderNodeMapRange'); nm.inputs[1].default_value = -math.pi; nm.inputs[2].default_value = math.pi
        nt.links.new(at.outputs[0], nm.inputs[0])
        r = ramp(nt, [(0, '#FBBC05'), (.0694, '#EA4335'), (.4583, '#4285F4'), (.6111, '#34A853'), (.9167, '#FBBC05')])
        r.color_ramp.interpolation = 'CONSTANT'
        nt.links.new(nm.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    return m

ROOT = {}
for kind in ['meta', 'g', 'ig']:
    root = bpy.data.objects.new('root_' + kind, None); sc.collection.objects.link(root)
    spin = bpy.data.objects.new('spin_' + kind, None); sc.collection.objects.link(spin); spin.parent = root
    spin.rotation_mode = 'ZYX'
    body = bpy.data.objects.new('tile_' + kind, rounded_rect()); sc.collection.objects.link(body)
    body.parent = spin; body.location = (0, 0, -D / 2); body.data.materials.append(tile_mat(kind))
    before = set(sc.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(HERE, kind + '.svg'))
    new = [o for o in sc.objects if o not in before and o.type == 'CURVE']
    g = new[0]
    for o in new[1:]: sc.collection.objects.unlink(o)
    for col in list(g.users_collection):
        if col != sc.collection: col.objects.unlink(g)
    if g.name not in sc.collection.objects: sc.collection.objects.link(g)
    g.data.materials.clear(); g.data.materials.append(glyph_mat(kind))
    s = (W / VB[kind]) / U
    g.data.extrude = .045 / s; g.data.bevel_depth = .012 / s; g.data.bevel_resolution = 4
    g.parent = spin; g.scale = (s, s, s); g.location = (-12 * U * s, -12 * U * s, .07)
    ROOT[kind] = (root, spin)

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.02, .018, .016, 1); bg.inputs[1].default_value = 1
def area(loc, energy, color, size):
    bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object
    L.data.energy = energy; L.data.color = color; L.data.size = size
    from mathutils import Vector
    L.rotation_euler = (Vector((5, -5, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((10, 2, 26), 5200, (1, .99, .97), 8)     # soft key, upper right
area((-6, 2, 12), 2600, (.80, .68, .50), 5)   # brand tan rim, left
area((2, -16, 18), 1200, (.75, .85, 1), 10)   # cool fill from below
bpy.ops.object.camera_add(location=(5, -5, 24)); cam = bpy.context.object
cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; cam.data.lens = 18 / (15 / 24)
cam.data.clip_start = .01; cam.data.clip_end = 200; sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
if os.environ.get('BL_GPU'):             # set BL_GPU=1 to render on the graphics card
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind_ in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI', 'METAL'):
        try:
            prefs.compute_device_type = kind_; prefs.get_devices()
            if any(d.type == kind_ for d in prefs.devices): break
        except TypeError:
            pass
    for d in prefs.devices: d.use = True
    sc.cycles.device = 'GPU'
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = RES
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
os.makedirs(OUT, exist_ok=True)
for f in json.load(open(TP)):
    if ONLY and f'{f["k"]}_{f["n"]}' not in ONLY: continue
    path = os.path.join(OUT, f'{f["k"]}_{f["n"]:04d}.png')
    if os.path.exists(path): continue
    for kind, (root, spin) in ROOT.items():
        on = kind == f['k']
        for o in [root, spin] + list(spin.children): o.hide_render = not on
    root, spin = ROOT[f['k']]
    root.location = (f['X'] / 100, -f['Y'] / 100, f['tz'] / 100); root.scale = (f['sc2'],) * 3
    spin.rotation_euler = (math.radians(-f['rx']), math.radians(f['ry']), math.radians(-f['rz']))
    sc.cycles.samples = SAMPLES if f['sc2'] < 1.5 else 12   # dive frames fill the screen for a split second
    sc.render.filepath = path; bpy.ops.render.render(write_still=True); print('FRAME', path, flush=True)
