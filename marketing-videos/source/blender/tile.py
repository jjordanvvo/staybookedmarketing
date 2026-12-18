import bpy, sys, math
from mathutils import Vector
out = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
# tile: bevelled rounded box
bpy.ops.mesh.primitive_cube_add(size=2)
tile = bpy.context.object; tile.scale = (1, 1, .22)
bpy.ops.object.transform_apply(scale=True)
bv = tile.modifiers.new('bev', 'BEVEL'); bv.width = .42; bv.segments = 16; bv.limit_method = 'NONE'
bpy.ops.object.shade_smooth()
m = bpy.data.materials.new('white'); m.use_nodes = True
b = m.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (.93, .94, .96, 1); b.inputs['Roughness'].default_value = .28
b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .05
tile.data.materials.append(m)
# Meta glyph from the SVG
bpy.ops.import_curve.svg(filepath='meta.svg')
g = [o for o in bpy.context.scene.objects if o.type == 'CURVE']
bpy.ops.object.select_all(action='DESELECT')
for o in g: o.select_set(True)
bpy.context.view_layer.objects.active = g[0]
if len(g) > 1: bpy.ops.object.join()
gl = bpy.context.object
gl.data.extrude = .00016; gl.data.bevel_depth = .00002; gl.data.bevel_resolution = 4
gl.data.materials.clear()
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
d = max(gl.dimensions.x, gl.dimensions.y); s = 1.25 / d
gl.scale = (s, s, s); gl.location = (0, 0, .22 + .025)
gm = bpy.data.materials.new('blue'); gm.use_nodes = True
nt = gm.node_tree; gb = nt.nodes['Principled BSDF']
tc = nt.nodes.new('ShaderNodeTexCoord'); ramp = nt.nodes.new('ShaderNodeValToRGB'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs[0], ramp.inputs[0])
ramp.color_ramp.elements[0].color = (0, .03, .55, 1); ramp.color_ramp.elements[1].color = (0, .09, .9, 1)
nt.links.new(ramp.outputs[0], gb.inputs['Base Color'])
gb.inputs['Roughness'].default_value = .2; gb.inputs['Coat Weight'].default_value = 1
gl.data.materials.append(gm)
gl.parent = tile; gl.matrix_parent_inverse = tile.matrix_world.inverted()
tile.rotation_euler = (math.radians(14), math.radians(-22), math.radians(-5))
# world and lights
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.004, .0035, .003, 1)
def area(name, loc, energy, color, size):
    bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object
    L.data.energy = energy; L.data.color = color; L.data.size = size
    L.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area('key', (3, -2, 5), 900, (1, .97, .92), 3)
area('rim', (-4, 3, 1.5), 1800, (.80, .70, .55), 2)   # brand tan rim
area('fill', (-3, -4, 2), 150, (.6, .75, 1), 4)       # cool fill echoing the logo
area('glow', (0, 0, -2.5), 400, (.15, .5, 1), 3)       # blue bounce behind the tile
bpy.ops.object.camera_add(location=(0, -1.2, 6.5)); cam = bpy.context.object
cam.rotation_euler = (math.radians(10), 0, 0); cam.data.lens = 70
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tile; cam.data.dof.aperture_fstop = 2.8
sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 96; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1080, 1080
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
