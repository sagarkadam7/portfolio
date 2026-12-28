"""Run inside Blender: blender -b --factory-startup -P make.py -- <count|look|bake> [options]"""
import json
import math
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import kit  # noqa: E402
import hotel  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["count"]
WARM = (1.0, 0.66, 0.36)
OUT = os.environ.get("HOTEL_OUT", os.path.join(HERE, "out"))
os.makedirs(OUT, exist_ok=True)


def linear(hexa):
    c = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.render.threads_mode = "FIXED"
    scene.render.threads = int(os.environ.get("HOTEL_THREADS", "12"))
    return scene


def blender_materials(faces=False):
    mats = {}
    for name, (colour, kind) in kit.MATS.items():
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        nodes.clear()
        out = nodes.new("ShaderNodeOutputMaterial")
        rgb = (*linear(colour), 1)
        if kind in (kit.GLOW, hotel.PANE):
            node = nodes.new("ShaderNodeEmission")
            node.inputs[0].default_value = rgb
            node.inputs[1].default_value = 0.35 if kind == hotel.PANE else 2.6
        else:
            node = nodes.new("ShaderNodeBsdfPrincipled")
            node.inputs["Base Color"].default_value = rgb
            node.inputs["Roughness"].default_value = {kit.SATIN: 0.32, kit.METAL: 0.28, hotel.WOOD: 0.42}.get(kind, 0.85)
            node.inputs["Metallic"].default_value = 0.9 if kind == kit.METAL else 0
        if faces:
            geo, mix, bad = nodes.new("ShaderNodeNewGeometry"), nodes.new("ShaderNodeMixShader"), nodes.new("ShaderNodeEmission")
            bad.inputs[0].default_value = (1, 0, 1, 1)
            bad.inputs[1].default_value = 3
            links.new(geo.outputs["Backfacing"], mix.inputs[0])
            links.new(node.outputs[0], mix.inputs[1])
            links.new(bad.outputs[0], mix.inputs[2])
            links.new(mix.outputs[0], out.inputs[0])
        else:
            links.new(node.outputs[0], out.inputs[0])
        mats[name] = mat
    return mats


NAMES = []


def mesh_from(name, part, mats, uv=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(v) for v in part["v"]], [], part["f"])
    for m in NAMES:
        mesh.materials.append(mats[m])
    index = {m: i for i, m in enumerate(NAMES)}
    mesh.polygons.foreach_set("material_index", [index[m] for m in part["mat"]])
    mesh.polygons.foreach_set("use_smooth", [True] * len(part["f"]))
    if uv is not None:
        layer = mesh.uv_layers.new(name="light")
        loops = np.empty(len(mesh.loops), dtype=np.int32)
        mesh.loops.foreach_get("vertex_index", loops)
        layer.data.foreach_set("uv", uv[loops].ravel())
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def place(faces=False, size=2048):
    """Builds the model and puts it in the scene as a handful of objects."""
    hotel.build()
    NAMES[:] = list(kit.MATS)
    mats = blender_materials(faces)
    ppm, spots = kit.pack(0, size)
    print(f"lightmap: {len(kit.ISLANDS)} islands, {ppm:.1f} px per metre")
    objects = {}
    for name, part in kit.GROUPS.items():
        if part.lm["f"]:
            uv = np.array([kit.island_uv(spots[i], i, a, b, size) for i, a, b in part.lm["uv"]], dtype=np.float32)
            objects[name, "lm"] = mesh_from(f"{name}.lm", part.lm, mats, uv)
            objects[name, "uv"] = uv
        if part.vc["f"]:
            objects[name, "vc"] = mesh_from(f"{name}.vc", part.vc, mats)
    # what shines does not throw a shadow
    glowing = [i for i, m in enumerate(NAMES) if kit.MATS[m][1] == kit.GLOW]
    for key, obj in list(objects.items()):
        if key[1] == "vc" and any(m in glowing for m in np.unique([p.material_index for p in obj.data.polygons])):
            split_glow(obj, glowing)
    return objects


def split_glow(obj, glowing):
    """A copy of the lamps' glass that the light passes through; the original loses those faces."""
    import bmesh
    for keep in (True, False):
        target = obj if not keep else obj.copy()
        if keep:
            target.data = obj.data.copy()
            target.name = obj.name + ".glass"
            bpy.context.collection.objects.link(target)
            target.visible_shadow = target.visible_diffuse = target.visible_glossy = target.visible_transmission = False
        bm = bmesh.new()
        bm.from_mesh(target.data)
        gone = [f for f in bm.faces if (f.material_index in glowing) != keep]
        bmesh.ops.delete(bm, geom=gone, context="FACES_ONLY")
        bm.to_mesh(target.data)
        bm.free()


def light(name, at, watts, radius, colour):
    data = bpy.data.lights.new(name, "POINT")
    data.energy, data.shadow_soft_size, data.color = watts, max(0.02, radius), colour
    obj = bpy.data.objects.new(name, data)
    obj.location = at
    bpy.context.collection.objects.link(obj)
    return obj


def lamps(power=1.0, colour=WARM):
    return [light(f"lamp{i}", (x, y, z), w * power, r, colour if kind == "lamp" else (0.6, 0.95, 0.85)) for i, (x, y, z, w, r, zone, kind) in enumerate(kit.LAMPS)]


def world(top, side, strength):
    w = bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    nodes, links = w.node_tree.nodes, w.node_tree.links
    nodes.clear()
    out, bg = nodes.new("ShaderNodeOutputWorld"), nodes.new("ShaderNodeBackground")
    coord, split, ramp = nodes.new("ShaderNodeTexCoord"), nodes.new("ShaderNodeSeparateXYZ"), nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.5, 0.95
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*side, 1), (*top, 1)
    low = ramp.color_ramp.elements.new(0.47)
    low.color = (side[0] * 0.12, side[1] * 0.12, side[2] * 0.12, 1)
    links.new(coord.outputs["Generated"], split.inputs[0])
    links.new(split.outputs["Z"], ramp.inputs[0])
    links.new(ramp.outputs[0], bg.inputs[0])
    links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[1].default_value = strength


CAMERAS = {
    # name: where, looking at, lens (vertical degrees)
    "wide": ((3.0, -47.0, 13.0), (6.4, 0.0, 5.6), 24.0),
    "gate": ((-6.6, -11.5, 2.5), (-5.6, 0.0, 1.75), 30.0),
    "call": ((3.2, -5.2, 6.45), (3.15, 4.0, 5.95), 30.0),
    "aed": ((13.4, 1.1, 2.0), (13.4, 3.0, 1.98), 30.0),
    "archive": ((17.1, -6.4, 10.3), (17.05, 5.0, 9.95), 32.0),
    "crane": ((10.8, -36.0, 26.0), (10.8, -3.2, 2.2), 27.0),
    "lobby": ((3.2, -5.4, 2.6), (3.2, 4.0, 2.2), 32.0),
    "stairs": ((9.3, -15.0, 7.4), (9.2, 4.0, 6.4), 36.0),
    "bar": ((18.4, -5.6, 2.7), (18.4, 4.0, 2.2), 32.0),
    "rooms": ((17.0, -8.4, 6.9), (17.0, 4.0, 6.0), 30.0),
    "server": ((3.2, -5.2, 10.1), (3.2, 4.0, 9.5), 34.0),
    "roof": ((8.0, -22.0, 16.0), (8.0, 1.0, 12.4), 24.0),
}


def camera(name, aspect):
    at, to, fov = CAMERAS[name]
    data = bpy.data.cameras.new(name)
    data.sensor_fit = "VERTICAL"
    data.angle = math.radians(fov)
    data.clip_start, data.clip_end = 0.05, 300
    obj = bpy.data.objects.new(name, data)
    obj.location = at
    obj.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)
    return obj


def look(names, faces):
    scene = reset()
    place(faces)
    lamps(1.0)
    world((0.13, 0.2, 0.33), (0.42, 0.4, 0.44), 0.5)
    cyc = scene.cycles
    cyc.samples = int(os.environ.get("HOTEL_SAMPLES", "40"))
    cyc.use_denoising = True
    cyc.denoiser = "OPENIMAGEDENOISE"
    cyc.max_bounces, cyc.diffuse_bounces, cyc.glossy_bounces = 5, 4, 2
    cyc.sample_clamp_indirect = 4
    scene.render.use_persistent_data = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = float(os.environ.get("HOTEL_EV", "0.6"))
    scene.render.film_transparent = False
    for item in names:
        name, _, shape = item.partition("@")
        w, h = (int(v) for v in shape.split("x")) if shape else (960, 540)
        scene.render.resolution_x, scene.render.resolution_y = w, h
        scene.camera = camera(name, w / h)
        scene.render.filepath = os.path.join(OUT, f"look-{name}.png")
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"{name}: {time.time() - t:.0f}s")


def count():
    reset()
    hotel.build()
    total = 0
    for name, part in sorted(kit.GROUPS.items()):
        lm = sum(len(f) - 2 for f in part.lm["f"])
        vc = sum(len(f) - 2 for f in part.vc["f"])
        total += lm + vc
        if not name.startswith("mv:drawer") or name == "mv:drawer0":
            print(f"{name:18s} light map {lm:6d}   corners {vc:6d}   points {len(part.lm['v']) + len(part.vc['v']):6d}")
    by = {}
    for part in kit.GROUPS.values():
        for side in (part.lm, part.vc):
            for f, z in zip(side["f"], side["zone"]):
                by[z] = by.get(z, 0) + len(f) - 2
    print("by zone", dict(sorted(by.items())))
    print("triangles", total, "lamps", len(kit.LAMPS), "labels", len(hotel.DECALS))
    print("light map", kit.pack(0, 2048)[0], "px per metre")


if args[0] == "count":
    count()
elif args[0] == "look":
    look([a for a in args[1:] if not a.startswith("--")], "--faces" in args)
elif args[0] == "bake":
    import bake  # noqa: E402
    bake.run(sys.modules[__name__], args[1:])
elif args[0] == "pack":
    import export  # noqa: E402
    export.run()
