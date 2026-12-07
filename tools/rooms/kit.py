"""Modelling helpers for the What Year Is This Room? props (Blender 4.5, run by render.py).
Units are metres. A prop is built at the origin, standing on z=0, facing -y (toward the camera)."""
import math

import bpy
from mathutils import Matrix, Vector

_mats = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1,)


def mat(col, rough=0.5, metal=0.0, glow=0.0, alpha=1.0, pattern=None, col2="#FFFFFF", scale=10.0):
    """Plain material; `pattern` = wood | check | fabric | stripes mixes in col2."""
    key = (col, rough, metal, glow, alpha, pattern, col2, scale)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new("m")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(col)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if glow:
        b.inputs["Emission Color"].default_value = rgb(col)
        b.inputs["Emission Strength"].default_value = glow
    if alpha < 1:
        b.inputs["Transmission Weight"].default_value = 1 - alpha
        b.inputs["IOR"].default_value = 1.2
    if pattern:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        if pattern == "check":
            t = nt.nodes.new("ShaderNodeTexChecker")
            t.inputs["Scale"].default_value = scale
            mp.inputs["Location"].default_value = (0.001, 0.001, 0.001)
            out = t.outputs["Fac"]
        elif pattern == "fabric":
            t = nt.nodes.new("ShaderNodeTexNoise")
            t.inputs["Scale"].default_value = scale
            t.inputs["Detail"].default_value = 8
            out = t.outputs["Fac"]
        else:
            t = nt.nodes.new("ShaderNodeTexWave")
            t.inputs["Scale"].default_value = scale
            if pattern == "wood":
                t.bands_direction = "Z"
                t.inputs["Distortion"].default_value = 6
                t.inputs["Detail"].default_value = 3
                t.inputs["Detail Scale"].default_value = 1.5
                mp.inputs["Scale"].default_value = (0.25, 1, 1.6)
            out = t.outputs["Fac"]
        nt.links.new(mp.outputs["Vector"], t.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = rgb(col)
        ramp.color_ramp.elements[1].color = rgb(col2)
        if pattern == "stripes":
            ramp.color_ramp.interpolation = "CONSTANT"
            ramp.color_ramp.elements[1].position = 0.5
        nt.links.new(out, ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    _mats[key] = m
    return m


def M(m):
    return mat(m) if isinstance(m, str) else m


class Prop:
    """Collects the parts of one prop; place() moves them all."""

    def __init__(self, name):
        self.name, self.parts = name, []

    def _add(self, ob, m, at, rot):
        ob.data.materials.clear()
        ob.data.materials.append(M(m))
        ob.location = at
        ob.rotation_euler = [math.radians(a) for a in rot]
        self.parts.append(ob)
        return ob

    def box(self, size, at, m, bevel=0.006, rot=(0, 0, 0), seg=3):
        """`at` = centre of the bottom face."""
        bpy.ops.mesh.primitive_cube_add(size=1)
        ob = bpy.context.object
        ob.data.transform(Matrix.Diagonal((*size, 1)))
        ob.data.transform(Matrix.Translation((0, 0, size[2] / 2)))
        bevel = min(bevel, min(size) * 0.49)
        if bevel > 0:
            md = ob.modifiers.new("b", "BEVEL")
            md.width, md.segments, md.limit_method = bevel, seg, "NONE"
            for p in ob.data.polygons:
                p.use_smooth = True
            md.harden_normals = True
        return self._add(ob, m, at, rot)

    def cyl(self, r, h, at, m, rot=(0, 0, 0), r2=None, bevel=0.003, sides=48):
        """Upright cylinder or cone; `at` = centre of the bottom. rot=(90,0,0) points it at the camera."""
        bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r, radius2=r if r2 is None else r2, depth=h)
        ob = bpy.context.object
        ob.data.transform(Matrix.Translation((0, 0, h / 2)))
        for p in ob.data.polygons:
            p.use_smooth = len(p.vertices) == 4
        if bevel:
            md = ob.modifiers.new("b", "BEVEL")
            md.width, md.segments, md.angle_limit = min(bevel, h * 0.4, r * 0.4), 2, math.radians(40)
        return self._add(ob, m, at, rot)

    def ball(self, r, at, m, squash=(1, 1, 1), rot=(0, 0, 0)):
        """`at` = centre."""
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r)
        ob = bpy.context.object
        ob.data.transform(Matrix.Diagonal((*squash, 1)))
        for p in ob.data.polygons:
            p.use_smooth = True
        return self._add(ob, m, at, rot)

    def ring(self, r, thick, at, m, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, major_segments=48, minor_segments=12)
        ob = bpy.context.object
        for p in ob.data.polygons:
            p.use_smooth = True
        return self._add(ob, m, at, rot)

    def wire(self, pts, r, m):
        """Smooth cable through the points."""
        cu = bpy.data.curves.new("w", "CURVE")
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, 3
        sp = cu.splines.new("NURBS")
        sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts):
            p.co = (*q, 1)
        sp.use_endpoint_u, sp.order_u = True, min(4, len(pts))
        ob = bpy.data.objects.new("w", cu)
        bpy.context.collection.objects.link(ob)
        return self._add(ob, m, (0, 0, 0), (0, 0, 0))

    def text(self, s, size, at, m, rot=(90, 0, 0), depth=0.0005):
        cu = bpy.data.curves.new("t", "FONT")
        cu.body, cu.size, cu.align_x, cu.align_y, cu.extrude = s, size, "CENTER", "CENTER", depth
        cu.font = bold()
        ob = bpy.data.objects.new("t", cu)
        bpy.context.collection.objects.link(ob)
        return self._add(ob, m, at, rot)

    def flat(self, pts, at, m, rot=(90, 0, 0), depth=0.002):
        """Flat shape from 2D points, standing up and facing the camera by default."""
        me = bpy.data.meshes.new("f")
        n = len(pts)
        vs = [(x, y, 0) for x, y in pts] + [(x, y, depth) for x, y in pts]
        fs = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        me.from_pydata(vs, [], fs)
        ob = bpy.data.objects.new("f", me)
        bpy.context.collection.objects.link(ob)
        return self._add(ob, m, at, rot)

    def place(self, at, turn=0, tilt=0, scale=1):
        t = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(tilt), 4, "X") @ Matrix.Scale(scale, 4)
        bpy.context.view_layer.update()
        for ob in self.parts:
            ob.matrix_world = t @ ob.matrix_world
        return self

    def corners(self):
        bpy.context.view_layer.update()
        return [ob.matrix_world @ Vector(c) for ob in self.parts for c in ob.bound_box]


def bold():
    f = bpy.data.fonts.get("ArialBold") or bpy.data.fonts.load(r"C:\Windows\Fonts\arialbd.ttf")
    f.name = "ArialBold"
    return f
