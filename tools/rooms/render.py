"""Render one planned room in Blender (called by make_rooms.py):  blender -b -P render.py -- plan.json N out.png spots.json"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

import kit
import props_80s, props_90s, props_00s  # noqa: E401,F401 (they fill BUILD)
import rooms
from parts import BUILD

plan, n, out, spots_out = sys.argv[sys.argv.index("--") + 1:][:4]
day = json.load(open(plan))[int(n) - 1]
kit.reset()
sc = bpy.context.scene

CAMERA = {"bedroom": ((.15, -1.4, 1.5), (-.03, 1.6, .98)), "living": ((.1, -1.45, 1.42), (.06, 1.6, .7)),
          "kitchen": ((.05, -1.35, 1.6), (.02, 1.6, .74)), "office": ((.1, -1.4, 1.5), (.0, 1.6, .8))}
TARGET, MAX_UP = .18, 2.4  # small things are blown up toward 18 cm so they can be seen

rooms.shell(day["room"], day["year"], day["seed"])
placed = []
for slot, pid in day["props"].items():
    kind, at, turn = rooms.SLOTS[day["room"]][int(slot)]
    p = BUILD[pid]()
    c = p.corners()
    size = [max(v[k] for v in c) - min(v[k] for v in c) for k in range(3)]
    up = max(1, min(MAX_UP, TARGET / max(size[0], size[2]))) if kind in "sml" else 1
    if kind == "w" and size[0] < .3:
        up = 1.35
    if kind == "s" and size[0] * up > .3:
        up = .3 / size[0]
    # centre it sideways and stand its back edge where the slot is, so nothing pokes through the wall
    cx = (max(v.x for v in c) + min(v.x for v in c)) / 2 * up
    p.place((0, 0, 0), 0, 0, up)
    p.place((-cx, 0, 0))
    p.place(at, turn)
    back = max(v.y for v in p.corners())
    if kind not in "wg" and back > rooms.BACK - .02:
        p.place((0, rooms.BACK - .02 - back, 0))
    placed.append((pid, p))

cd = bpy.data.cameras.new("c")
cam = bpy.data.objects.new("c", cd)
sc.collection.objects.link(cam)
cd.lens = 32
loc, aim = CAMERA[day["room"]]
cam.location = loc
cam.rotation_euler = (Vector(aim) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.rotation_euler.rotate_axis("Z", math.radians((day["seed"] % 31 - 15) / 10))  # nobody holds a camera straight
sc.camera = cam


def lamp(kind, energy, colour, at, size):
    l = bpy.data.lights.new("l", kind)
    l.energy, l.color = energy, colour
    if kind == "AREA":
        l.size = size
    else:
        l.shadow_soft_size = size
    o = bpy.data.objects.new("l", l)
    sc.collection.objects.link(o)
    o.location = at
    return o


flash = lamp("AREA", 92, (1, .97, .93), cam.location + Vector((.13, 0, .16)), .05)
flash.rotation_euler = cam.rotation_euler
lamp("POINT", 8, (1, .72, .42), (0, .2, 2.3), .2)
sc.world = bpy.data.worlds.new("w")

sc.render.resolution_x, sc.render.resolution_y = 1800, 1200
bpy.context.view_layer.update()
spots = []
for pid, p in placed:
    v = [world_to_camera_view(sc, cam, c) for c in p.corners()]
    x0, x1 = max(0, min(q.x for q in v)), min(1, max(q.x for q in v))
    y0, y1 = max(0, 1 - max(q.y for q in v)), min(1, 1 - min(q.y for q in v))
    spots.append([pid] + [round(k, 4) for k in (x0, y0, x1 - x0, y1 - y0)])
json.dump(spots, open(spots_out, "w"))

pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "OPTIX"
pr.get_devices()
for dv in pr.devices:
    dv.use = dv.type == "OPTIX"
sc.render.engine = "CYCLES"
sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = "GPU", 72, True
sc.view_settings.view_transform, sc.view_settings.look = "Filmic", "Medium High Contrast"
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
