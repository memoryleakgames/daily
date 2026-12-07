"""Contact sheet of the props, to check the models:  blender -b -P sheet.py -- out.png [id ...]"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector

import kit
import props_80s, props_90s, props_00s  # noqa: E401,F401 (they fill BUILD)
from parts import BUILD

a = sys.argv[sys.argv.index("--") + 1:]
kit.reset()
ids = a[1:] or list(BUILD)
cols = 10 if len(ids) > 30 else 5
rows = math.ceil(len(ids) / cols)
DY, DZ = 1.5, 1.0
for n, i in enumerate(ids):
    p = BUILD[i]()
    c = p.corners()
    lo, hi = [min(v[k] for v in c) for k in range(3)], [max(v[k] for v in c) for k in range(3)]
    print("SIZE", i, *["%.2f" % (hi[k] - lo[k]) for k in range(3)])
    s = .82 / max(hi[0] - lo[0], (hi[2] - lo[2]) + .35 * (hi[1] - lo[1]))
    x, r = n % cols, rows - 1 - n // cols
    p.place((x - (lo[0] + hi[0]) / 2 * s, r * DY, r * DZ), 0, 0, s)
    t = kit.Prop("t")
    t.text(i, .1, (x, r * DY - .7, r * DZ + .01), "#FFFFFF", (65, 0, 0))
    t.box((.98, 1.45, .02), (x, r * DY, r * DZ - .02), "#59636E", 0)
sc = bpy.context.scene
cd = bpy.data.cameras.new("c")
cd.type, cd.ortho_scale = "ORTHO", max(cols, rows * 1.6) + .1
cam = bpy.data.objects.new("c", cd)
sc.collection.objects.link(cam)
sc.camera = cam
d = Vector((0, 1, -.42)).normalized()
cam.location = Vector(((cols - 1) / 2, (rows - 1) * DY / 2, (rows - 1) * DZ / 2 + .3)) - d * 30
cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
l = bpy.data.lights.new("s", "SUN")
l.energy, l.angle = 3.2, .05
o = bpy.data.objects.new("s", l)
sc.collection.objects.link(o)
o.rotation_euler = (math.radians(50), 0, math.radians(-25))
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.25, .27, .3, 1)
cell = 190 if cols == 10 else 300
sc.render.resolution_x, sc.render.resolution_y = cols * cell, int(rows * cell * 1.55)
pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "OPTIX"
pr.get_devices()
for dv in pr.devices:
    dv.use = dv.type == "OPTIX"
sc.render.engine = "CYCLES"
sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = "GPU", 24, True
sc.render.filepath = a[0]
bpy.ops.render.render(write_still=True)
