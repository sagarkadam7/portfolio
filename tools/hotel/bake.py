"""Light for the hotel. Four separate passes, so the site can fade between them: sky, lamps, alarm, morning sun."""
import json
import os
import time

import bpy
import numpy as np
from mathutils import Vector

import hotel
import kit

LAYERS = ("sky", "lamps", "alarm", "sun")
STEP = (0.75, 1.0)  # spacing of the points where we measure light for people, in metres
DIRS = ((0, 0, 1), (0, -1, 0), (-1, 0, 0), (1, 0, 0))
FIELDS = [  # name, x0, x1, y0, y1, height
    ("ground", 0.35, 21.7, 0.35, 6.6, hotel.F0 + 1.0), ("first", 0.35, 21.7, 0.35, 6.6, hotel.F1 + 1.0),
    ("second", 0.35, 21.7, 0.35, 6.6, hotel.F2 + 1.0), ("garden", -12.0, 24.0, -13.5, 6.5, 1.0),
]


def grid(field):
    _, x0, x1, y0, y1, _ = field
    return round((x1 - x0) / STEP[0]) + 1, round((y1 - y0) / STEP[1]) + 1


def probes(mats):
    """Tiny cards that face up, front, left and right, everywhere somebody may stand."""
    verts, faces = [], []
    for field in FIELDS:
        _, x0, x1, y0, y1, z = field
        nx, ny = grid(field)
        for j in range(ny):
            for i in range(nx):
                p = Vector((x0 + (x1 - x0) * i / (nx - 1), y0 + (y1 - y0) * j / (ny - 1), z))
                for d in DIRS:
                    n = Vector(d)
                    u = (Vector((1, 0, 0)) if d[2] else Vector((0, 0, 1)).cross(n)).normalized()
                    v = n.cross(u)
                    k = len(verts)
                    verts += [p + n * 0.05 + (u * a + v * b) * 0.02 for a, b in ((-1, -1), (1, -1), (0, 1))]
                    faces.append([k, k + 1, k + 2])
    mesh = bpy.data.meshes.new("probes")
    mesh.from_pydata([tuple(v) for v in verts], [], faces)
    mesh.materials.append(mats)
    obj = bpy.data.objects.new("probes", mesh)
    bpy.context.collection.objects.link(obj)
    for see in ("shadow", "diffuse", "glossy", "transmission", "camera"):
        setattr(obj, f"visible_{see}", False)
    return obj


def lights(make, layer):
    scene = bpy.context.scene
    if layer == "sky":
        make.world((0.75, 0.85, 1.0), (1.0, 0.95, 0.92), 1.0)
        return
    w = bpy.data.worlds.new("dark")
    scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[1].default_value = 0
    if layer == "lamps":
        make.lamps(1.0, (1, 1, 1))
    elif layer == "alarm":
        for i, (x, y, z, watts, _) in enumerate(hotel.EMERGENCY):
            make.light(f"alarm{i}", (x, y, z), watts, 0.07, (1, 1, 1))
    else:
        data = bpy.data.lights.new("sun", "SUN")
        data.energy, data.angle = 3.0, 0.03
        obj = bpy.data.objects.new("sun", data)
        obj.rotation_euler = Vector(SUN).to_track_quat("-Z", "Y").to_euler()
        bpy.context.collection.objects.link(obj)


SUN = (0.72, 0.6, -0.36)


def denoise(image, size):
    """Clean the light map with the same denoiser film renders use."""
    scene = bpy.context.scene
    scene.use_nodes = True
    tree = scene.node_tree
    tree.nodes.clear()
    src, fix, out = tree.nodes.new("CompositorNodeImage"), tree.nodes.new("CompositorNodeDenoise"), tree.nodes.new("CompositorNodeComposite")
    src.image = image
    fix.use_hdr = True
    tree.links.new(src.outputs[0], fix.inputs[0])
    tree.links.new(fix.outputs[0], out.inputs[0])
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "OPEN_EXR"
    scene.render.image_settings.color_depth = "16"
    path = os.path.join(os.environ["HOTEL_OUT"], "clean.exr")
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    clean = bpy.data.images.load(path)
    data = np.empty(size * size * 4, dtype=np.float32)
    clean.pixels.foreach_get(data)
    return data.reshape(size, size, 4)[:, :, :3].mean(axis=2)


def run(make, args):
    layer = args[0]
    size = int(os.environ.get("HOTEL_MAP", "2048"))
    samples = int(os.environ.get("HOTEL_SAMPLES", "128"))
    t0 = time.time()
    scene = make.reset()
    objects = make.place(size=size)
    plain = bpy.data.materials.new("probe")
    objects["probes", "vc"] = probes(plain)
    lights(make, layer)
    cyc = scene.cycles
    cyc.max_bounces = cyc.diffuse_bounces = 6
    cyc.sample_clamp_indirect = 6
    cyc.use_denoising = False
    bake = scene.render.bake
    out = os.environ["HOTEL_OUT"]

    # corners first: few points, so they can have many samples
    corner = [(k[0], o) for k, o in objects.items() if k[1] == "vc"]
    bpy.ops.object.select_all(action="DESELECT")
    for _, obj in corner:
        attr = obj.data.color_attributes.new("light", "FLOAT_COLOR", "POINT")
        obj.data.color_attributes.active_color = attr
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
    cyc.samples = samples * 6
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="VERTEX_COLORS")
    points = {}
    for name, obj in corner:
        data = np.empty(len(obj.data.vertices) * 4, dtype=np.float32)
        obj.data.color_attributes["light"].data.foreach_get("color", data)
        points[name] = data.reshape(-1, 4)[:, :3].mean(axis=1)
    print(f"{layer}: corners {time.time() - t0:.0f}s")

    # then the light map
    surface = objects["static", "lm"]
    image = bpy.data.images.new("map", size, size, float_buffer=True, alpha=False)
    image.colorspace_settings.name = "Non-Color"
    for slot in surface.material_slots:
        nodes = slot.material.node_tree.nodes
        node = nodes.new("ShaderNodeTexImage")
        node.image = image
        nodes.active = node
    bpy.ops.object.select_all(action="DESELECT")
    surface.select_set(True)
    bpy.context.view_layer.objects.active = surface
    cyc.samples = samples
    bake.margin, bake.margin_type = 4, "EXTEND"
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES")
    print(f"{layer}: map {time.time() - t0:.0f}s")
    clean = denoise(image, size)
    np.savez_compressed(os.path.join(out, f"light-{layer}-{size}.npz"), map=clean.astype(np.float16), **{f"p:{k}": v for k, v in points.items()})
    print(f"{layer}: done {time.time() - t0:.0f}s, map mean {clean.mean():.4f} p99 {np.percentile(clean, 99):.3f} corners p99 {np.percentile(points['static'], 99):.3f}")
