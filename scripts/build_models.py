"""TensorVerse model builder (Blender 4.x / 5.x).

Run from the project root:
    blender --background --python scripts/build_models.py
"""
import math
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "models"
TARGET_SIZE = 2.0
MAX_TRIS = 8000


# ---------- materials ----------
def linear(hex_color):
    def channel(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(channel(int(hex_color[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


def set_input(node, names, value):
    for name in names:
        socket = node.inputs.get(name)
        if socket is not None:
            socket.default_value = value
            return


def material(name, color, metallic=0.0, rough=0.5, glow=0.0):
    mat = bpy.data.materials.new(name)
    if mat.node_tree is None:  # 5.x always has a node tree
        mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    set_input(bsdf, ("Base Color",), linear(color))
    set_input(bsdf, ("Metallic",), metallic)
    set_input(bsdf, ("Roughness",), rough)
    if glow:
        set_input(bsdf, ("Emission Color", "Emission"), linear(color))
        set_input(bsdf, ("Emission Strength",), glow)
    return mat


def palette():
    return {
        "obsidian": material("obsidian", "1b1b38", 0.75, 0.28),
        "steel": material("steel", "8b93b8", 0.7, 0.35),
        "slate": material("slate", "333b5c", 0.3, 0.65),
        "shell": material("shell", "c9d1f5", 0.3, 0.35),
        "cyan": material("cyan", "22d3ee", 0.0, 0.4, 1.8),
        "indigo": material("indigo", "6366f1", 0.0, 0.4, 1.6),
        "emerald": material("emerald", "34d399", 0.0, 0.4, 1.4),
        "orange": material("orange", "fb923c", 0.0, 0.4, 1.8),
    }


# ---------- geometry helpers ----------
def finish(mat, scale=None, smooth=False, bevel=0.0):
    obj = bpy.context.active_object
    if scale:
        obj.scale = scale
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mesh = obj.data
    mesh.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    if smooth:
        if hasattr(mesh, "set_sharp_from_angle"):
            mesh.set_sharp_from_angle(angle=math.radians(40))
        elif hasattr(mesh, "use_auto_smooth"):
            mesh.use_auto_smooth = True
            mesh.auto_smooth_angle = math.radians(40)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width, mod.segments = bevel, 2
    return obj


def ico(mat, r, loc=(0, 0, 0), sub=2, **kw):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    return finish(mat, **kw)


def ball(mat, r, loc, segments=24, rings=13, **kw):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=r, location=loc)
    return finish(mat, smooth=True, **kw)


def capsule(mat, r, length, loc):
    obj = ball(mat, r, loc)  # odd ring count: no vertex ring on the equator
    for v in obj.data.vertices:
        v.co.z += length / 2 if v.co.z > 0 else -length / 2
    obj.data.update()
    return obj


def box(mat, size, loc, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    return finish(mat, scale=size, bevel=bevel)


def cyl(mat, r, depth, loc, sides=24, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=r, depth=depth, location=loc, rotation=rot)
    return finish(mat, **kw)


def cone(mat, r_bottom, r_top, depth, loc, sides=24, **kw):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r_bottom, radius2=r_top, depth=depth, location=loc)
    return finish(mat, **kw)


def torus(mat, major, minor, loc=(0, 0, 0), rot=(0, 0, 0), seg=64, sides=6):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major, minor_radius=minor, major_segments=seg,
        minor_segments=sides, location=loc, rotation=rot)
    return finish(mat, smooth=seg > 8)


def rod(mat, start, end, r, sides=8):
    a, b = Vector(start), Vector(end)
    d = b - a
    rot = d.to_track_quat("Z", "Y").to_euler()
    return cyl(mat, r, d.length, (a + b) / 2, sides=sides, rot=rot, smooth=True)


# ---------- models (Z up, front faces -Y, which becomes +Z in glTF) ----------
def ai_brain(m):
    ico(m["obsidian"], 0.52, sub=3)
    lattice = ico(m["indigo"], 0.82)
    points = [v.co.copy() for v in lattice.data.vertices]
    wire = lattice.modifiers.new("wire", "WIREFRAME")
    wire.thickness = 0.022
    for i, p in enumerate(points[::3]):
        color = m["cyan"] if i % 2 else m["indigo"]
        ico(color, 0.07, p, smooth=True)
        rod(color, p.normalized() * 0.5, p, 0.009, sides=6)
    rings = (((70, 20, 0), 1.18, m["cyan"]), ((-60, -30, 0), 1.34, m["indigo"]))
    for degrees, radius, color in rings:
        rot = Euler([math.radians(a) for a in degrees])
        torus(m["steel"], radius, 0.018, rot=rot)
        for k in range(3):
            t = k * math.tau / 3 + 0.4
            p = rot.to_matrix() @ Vector((math.cos(t) * radius, math.sin(t) * radius, 0))
            box(color, (0.09, 0.09, 0.09), p, rot=rot)


def waiter_robot(m):
    capsule(m["shell"], 0.4, 0.36, (0, 0, 0))
    torus(m["indigo"], 0.405, 0.018, (0, 0, -0.18), seg=40)
    cyl(m["cyan"], 0.085, 0.04, (0, -0.395, 0.1), rot=(math.pi / 2, 0, 0))
    cyl(m["steel"], 0.11, 0.14, (0, 0, 0.6))
    capsule(m["shell"], 0.33, 0.06, (0, 0, 0.96))
    ball(m["obsidian"], 1, (0, -0.25, 0.99), scale=(0.27, 0.12, 0.12))
    for x in (-0.1, 0.1):
        ico(m["cyan"], 0.045, (x, -0.362, 0.99), smooth=True)
    rod(m["steel"], (0, 0, 1.3), (0, 0, 1.48), 0.018)
    ico(m["cyan"], 0.055, (0, 0, 1.5), smooth=True)
    cone(m["obsidian"], 0.12, 0.27, 0.24, (0, 0, -0.73), smooth=True)
    torus(m["cyan"], 0.22, 0.025, (0, 0, -0.93), seg=32)
    for x in (-1, 1):
        shoulder, hand = (0.54 * x, -0.02, 0.22), (0.43 * x, -0.66, -0.02)
        ball(m["steel"], 0.11, shoulder, segments=16, rings=9)
        rod(m["shell"], shoulder, hand, 0.065)
        ball(m["obsidian"], 0.09, hand, segments=16, rings=9)
    cyl(m["steel"], 0.44, 0.05, (0, -0.76, 0.08), sides=32, bevel=0.012)
    torus(m["indigo"], 0.44, 0.014, (0, -0.76, 0.108), seg=40)
    tilt = (0.45, 0.6, 0.6)
    box(m["cyan"], (0.19, 0.19, 0.19), (0, -0.76, 0.4), rot=tilt, bevel=0.025)
    cage = box(m["indigo"], (0.29, 0.29, 0.29), (0, -0.76, 0.4), rot=tilt)
    cage.modifiers.new("wire", "WIREFRAME").thickness = 0.018


def cloud_island(m):
    cyl(m["slate"], 1.0, 0.24, (0, 0, 0), sides=6, bevel=0.035)
    cone(m["obsidian"], 0.12, 0.97, 0.72, (0, 0, -0.48), sides=6)
    torus(m["cyan"], 1.0, 0.016, (0, 0, 0.1), rot=(0, 0, math.pi / 6), seg=6)
    for x, y, height, color in ((-0.42, 0.16, 0.86, "cyan"), (-0.04, 0.34, 0.66, "emerald")):
        box(m["obsidian"], (0.28, 0.24, height), (x, y, 0.12 + height / 2), bevel=0.03)
        for k in range(4):
            box(m[color], (0.18, 0.015, 0.028), (x, y - 0.125, 0.27 + k * 0.13))
    for x, y, r, color in ((0.45, -0.18, 0.21, "emerald"), (-0.02, -0.46, 0.15, "cyan")):
        cyl(m["obsidian"], r * 0.8, 0.4, (x, y, 0.32))
        for k in range(3):
            cyl(m[color], r, 0.09, (x, y, 0.18 + k * 0.14), smooth=True)
    tilt = Euler((math.radians(11), math.radians(-7), 0))
    torus(m["indigo"], 1.3, 0.018, (0, 0, 0.3), rot=tilt)
    for k in range(5):
        t = k * math.tau / 5
        p = tilt.to_matrix() @ Vector((1.3 * math.cos(t), 1.3 * math.sin(t), 0))
        ico(m["cyan"], 0.045, p + Vector((0, 0, 0.3)), sub=1)
    for loc, r in (((0.85, 0.3, -0.55), 0.13), ((-0.75, -0.35, -0.72), 0.09)):
        ico(m["slate"], r, loc, sub=1)


def agent_drone(m):
    face_front = (0, 0, math.pi / 6)
    cyl(m["obsidian"], 0.56, 0.26, (0, 0, 0), sides=6, rot=face_front, bevel=0.06)
    cyl(m["steel"], 0.34, 0.09, (0, 0, 0.16), sides=6, rot=face_front, bevel=0.025)
    ico(m["cyan"], 0.09, (0, 0, 0.21), smooth=True)
    torus(m["cyan"], 0.3, 0.018, (0, 0, -0.15), seg=32)
    front = (math.pi / 2, 0, 0)
    cyl(m["steel"], 0.18, 0.13, (0, -0.5, 0), rot=front, bevel=0.015)
    torus(m["cyan"], 0.13, 0.022, (0, -0.572, 0), rot=front, seg=32)
    ball(m["orange"], 0.09, (0, -0.56, 0), segments=16, rings=9)
    for deg in (45, 135, 225, 315):
        a = math.radians(deg)
        out = Vector((math.cos(a), math.sin(a), 0))
        tangent = Vector((-math.sin(a), math.cos(a), 0))
        center = out * 1.0
        tilt = Matrix.Rotation(math.radians(14), 3, tangent).to_euler()
        glow = m["orange"] if out.y < 0 else m["cyan"]
        rod(m["steel"], out * 0.45, center, 0.045)
        torus(m["obsidian"], 0.31, 0.048, center, rot=tilt, seg=32, sides=8)
        torus(glow, 0.235, 0.016, center, rot=tilt, seg=32)
        cyl(m["steel"], 0.065, 0.13, center, sides=12)
        for axis in (out, tangent):
            span = tilt.to_matrix() @ axis
            rod(m["steel"], center - span * 0.29, center + span * 0.29, 0.013, sides=6)


# ---------- assemble and export ----------
def bake(name):
    """Apply modifiers, join, recentre and normalise. Returns (object, triangles)."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = obj.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    axes = list(zip(*(v.co for v in obj.data.vertices)))
    low = Vector([min(a) for a in axes])
    high = Vector([max(a) for a in axes])
    scale = TARGET_SIZE / max(high - low)
    obj.data.transform(Matrix.Scale(scale, 4) @ Matrix.Translation(-(low + high) / 2))
    obj.data.update()
    obj.data.calc_loop_triangles()
    return obj, len(obj.data.loop_triangles)


def export(path):
    options = dict(
        filepath=str(path), export_format="GLB", export_apply=True, export_yup=True,
        export_draco_mesh_compression_enable=False, export_animations=False,
        export_cameras=False, export_lights=False)
    supported = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
    bpy.ops.export_scene.gltf(**{k: v for k, v in options.items() if k in supported})


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    builders = {
        "ai-brain": ai_brain, "waiter-robot": waiter_robot,
        "cloud-island": cloud_island, "agent-drone": agent_drone,
    }
    for name, build in builders.items():
        bpy.ops.wm.read_factory_settings(use_empty=True)
        build(palette())
        _, tris = bake(name)
        if tris >= MAX_TRIS:
            raise RuntimeError(f"{name}: {tris} triangles exceeds {MAX_TRIS}")
        path = OUT_DIR / f"{name}.glb"
        export(path)
        print(f"[ok] {path.name}: {tris} tris, {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
