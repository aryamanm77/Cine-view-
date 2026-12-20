"""Render the articulated mechanical hand for the CineView introduction.
Rebuild the CineView hand in the repository root with Blender 4.3 and ImageMagick.
    blender -b -P scripts/render-hands.py
    magick pose-00.png -quality 88 assets/effects/hand.webp
One render serves both sides of the overlay. The website has no Blender dependency.
"""

import bpy, os
from mathutils import Vector, Matrix
from math import sin, cos, pi

V = Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = int(os.getenv("SAMPLES", "42"))
s.cycles.use_denoising = False
s.cycles.max_bounces = 3
s.render.film_transparent = True
s.render.resolution_x = s.render.resolution_y = int(os.getenv("SIZE", "640"))
s.render.resolution_percentage = 100
s.render.image_settings.file_format = "PNG"
s.render.image_settings.color_mode = "RGBA"
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.world = bpy.data.worlds.new("Ambient")
s.world.color = (0.055, 0.09, 0.046)


def mat(name, rgb, rough, metal=1, emit=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    for k, v in {
        "Base Color": (*rgb, 1),
        "Metallic": metal,
        "Roughness": rough,
        "Emission Color": (*rgb, 1),
        "Emission Strength": emit,
    }.items():
        bs.inputs[k].default_value = v
    return m


iron = mat("Tungsten", (0.09, 0.114, 0.132), 0.3)
bright = mat("Machined steel", (0.46, 0.49, 0.51), 0.25)
shell = mat("Satin alloy", (0.29, 0.31, 0.335), 0.32, 0.95)
dark = mat("Carbon", (0.012, 0.019, 0.025), 0.52, 0.3)
brass = mat("Copper", (0.65, 0.31, 0.105), 0.27)
light = mat("Plasma", (0.09, 1, 0.57), 0.25, 0.35, 4)
bpy.ops.object.camera_add(location=(-1.5, -24, 0.07))
cam = bpy.context.object
cam.rotation_euler = (pi / 2, 0, 0)
cam.data.type = "ORTHO"
cam.data.ortho_scale = 8.4
s.camera = cam


def strip(loc, c, power, length, width):
    bpy.ops.object.light_add(type="AREA", location=loc)
    o = bpy.context.object
    o.rotation_euler = (V((-1, 0, 0)) - o.location).to_track_quat("-Z", "Y").to_euler()
    o.data.color = c
    o.data.energy = power
    o.data.shape = "RECTANGLE"
    o.data.size = length
    o.data.size_y = width


strip((-4, -2, 4), (0.42, 0.92, 0.4), 440, 3, 1)
strip((-4, -4, 7), (0.68, 1, 0.51), 1580, 6, 2.1)
strip((-4, 3, 4), (0.6, 1, 0.32), 1560, 5, 0.8)
strip((3, 1, 2), (0.56, 1, 0.21), 850, 5, 1.3)
strip((0, -6, -3), (0.45, 0.71, 0.31), 500, 4, 0.9)
strip((-5, -1, -4), (0.5, 0.85, 0.42), 190, 3, 2)
bpy.ops.object.light_add(type="POINT", location=(0.2, -2.4, 3))
energy = bpy.context.object
energy.data.color = (0.61, 1, 0.4)
energy.data.shadow_soft_size = 1.0
# Reuse primitive meshes with identical local dimensions and finish.
library = {}


def part(loc, rot, dims, m, b=0.04, shape="box"):
    key = (tuple(dims), m, b, shape)
    if key not in library:
        if shape == "box":
            bpy.ops.mesh.primitive_cube_add(size=1)
        elif shape == "cyl":
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.5, depth=1)
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=0.5)
        o = bpy.context.object
        o.data.transform(Matrix.Diagonal((*dims, 1)))
        o.data.materials.append(m)
        for f in o.data.polygons:
            f.use_smooth = True
        if shape != "round":
            bevel = o.modifiers.new("Rolled edge", "BEVEL")
            bevel.width = b
            bevel.segments = 3
            bevel.harden_normals = True
            o.modifiers.new("Normals", "WEIGHTED_NORMAL")
        library[key] = o
    else:
        o = library[key].copy()
        s.collection.objects.link(o)
    o.matrix_world = Matrix.Translation(loc) @ rot.to_4x4()
    return o


def basis(zz, yy):
    z = V(zz).normalized()
    x = V(yy).cross(z).normalized()
    y = z.cross(x)
    return Matrix((x, y, z)).transposed()


def body(center, rot):
    def piece(offset, dims, m, b=0.04, shape="box", turn=Matrix.Identity(3)):
        return part(V(center) + rot @ V(offset), rot @ turn, dims, m, b, shape)

    return piece


axis = V((0.97, 0.24, 0)).normalized()
hinge = Matrix.Rotation(pi / 2, 3, "X")


def link(a, b, w, idx, side=axis):
    delta = b - a
    h = delta.length
    add = body((a + b) / 2, basis(delta, side))
    add((0, 0, -h / 2), (0.86 * w, 0.96 * w, 0.86 * w), dark, shape="round")
    # Concentric pivot and fastener
    for scale, depth, material in [
        (0.745, 1, iron),
        (0.585, 1.045, bright),
        (0.455, 1.06, dark),
        (0.33, 1.07, brass),
        (0.17, 1.08, iron),
    ]:
        add(
            (0, 0, -h / 2),
            (scale * w, scale * w, depth * w),
            material,
            0.018,
            "cyl",
            hinge,
        )
    add((0, 0, 0), (0.78 * w, 0.85 * w, h * 0.91), dark, 0.135 * w)
    length = h * 0.69
    add(
        (-0.025 * w, 0, 0.034 * h),
        (w, w, length),
        shell if idx != 0 else iron,
        0.145 * w,
    )
    add((0.38 * w, 0, 0.04 * h), (0.32 * w, 0.89 * w, length * 0.83), dark, 0.105 * w)
    add((-0.47 * w, 0, 0.04 * h), (0.19 * w, 0.8 * w, length * 0.83), bright, 0.064 * w)
    add((0, 0, -h * 0.19), (1.017 * w, 1.016 * w, 0.043 * w), brass, 0.009)
    if idx == 0:
        for v in (-0.5, 0.5):
            add(
                (0.045 * w, v * w, 0.135 * h),
                (0.42 * w, 0.04 * w, 0.049 * w),
                iron,
                0.01,
            )
    if idx == 2:
        add((-0.04 * w, 0, 0.38 * h), (0.89 * w, 0.89 * w, 0.41 * h), bright, 0.12 * w)
        add((0.12 * w, 0, 0.48 * h), (0.67 * w, 0.83 * w, 0.33 * h), dark, 0.13 * w)


def hand(t):
    n = V((axis.y, -axis.x, 0))
    up = V((0, 0, 1))
    base = V((-1.42, 0, 0.18))
    palm = body(base - up * 1.16, basis(up, axis))
    palm((0, 0, 0), (1.21, 3.25, 2.58), dark, 0.5)
    palm((-0.18, 0, 0.03), (1.17, 3.46, 1.99), iron, 0.38)
    for i in range(4):
        lateral = (1.5 - i) * 0.86
        palm((0.51, lateral, 0.1), (0.34, 0.77, 1.8), iron, 0.14)
        palm((-0.56, lateral, -0.08), (0.46, 0.81, 1.87), shell, 0.18)
        palm((0.7, lateral, 0.26), (0.1, 0.44, 1.1), dark, 0.045)
        size = [0.78, 0.8, 0.74, 0.65][i]
        p = (
            base
            + axis * lateral
            + up * [0.03, 0.16, 0.06, -0.21][i]
            + n * [0, 0.01, 0.12, 0.29][i]
        )
        for j, length in enumerate([1.43, 1.08, 0.85]):
            angle = [-0.05, 0.26, 0.49][j] + t * [0.18, 0.25, 0.34][j] + i * 0.085
            splay = (-0.22 - i * 0.29) * (1 - 0.3 * t)
            direction = up * cos(angle) + n * sin(angle) + axis * splay
            q = p + direction.normalized() * length * [1, 1.1, 1, 0.86][i]
            link(p, q, size * (1 - j * 0.07), j)
            p = q
    wrist = V((-1.04, 0.1, -2.47))
    direction = V((-0.17, -0.03, 1))
    cuff = body(wrist, basis(direction, axis))
    cuff((0, 0, -3.34), (2.55, 2.55, 7.4), iron, 0.12, "cyl")
    for z, r, h, m in [
        (0, 2.9, 0.7, dark),
        (-0.41, 3.07, 0.22, brass),
        (-0.79, 3.22, 0.51, shell),
        (-1.1, 3.1, 0.1, light),
        (-1.48, 3.36, 0.55, iron),
        (-1.8, 3.36, 0.1, bright),
        (-4, 3.26, 4.2, shell),
    ]:
        cuff((0, 0, z), (r, r, h), m, 0.052, "cyl")
    # Thumb opposition in front of the palm
    a = V((-0.95, -0.78, -1.72))
    for j, point in enumerate(
        [
            (0.18, -1.27, -0.93),
            (1.03 - t * 0.18, -1.67, 0.13 + t * 0.12),
            (1.43 - t * 0.5, -1.9, 1.20 + t * 0.14),
        ]
    ):
        b = V(point)
        link(a, b, 1.08 - 0.088 * j, j, V((0, 0, -1)))
        a = b
    energy.data.energy = 230 + 240 * (1 - t)


hand(0)
s.render.filepath = os.path.abspath("pose-00.png")
bpy.ops.render.render(write_still=True)
