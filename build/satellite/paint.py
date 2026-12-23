# Run by scripts/satellite.mjs inside Blender. Everything arrives in units of the distance
# from the camera to its target, looking down -z, so one set of lights suits every scene.
import json
import math
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

jobs, samples, pixels = sys.argv[sys.argv.index("--") + 1 :]
samples, pixels = int(samples), int(pixels)
WIDE, OVER = 2.0, 1.12  # the picture is this much wider than tall, and larger than the frame


def device():
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "METAL", "CUDA"):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == kind
            print("DEVICE", kind, [d.name for d in prefs.devices if d.use], flush=True)
            return "GPU"
    print("DEVICE", "CPU", flush=True)
    return "CPU"


def material(p, per_copy, crowd=False):
    look = p["look"]
    m = bpy.data.materials.new(p["name"])
    m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n["Principled BSDF"]
    a = n.new("ShaderNodeAttribute")
    a.attribute_name = "Col"
    color = a.outputs["Color"]
    if per_copy:
        o, x = n.new("ShaderNodeObjectInfo"), n.new("ShaderNodeMix")
        x.data_type, x.blend_type = "RGBA", "MULTIPLY"
        x.inputs["Factor"].default_value = 1
        link(color, x.inputs[6])
        link(o.outputs["Color"], x.inputs[7])
        color = x.outputs[2]
    link(color, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.48
    b.inputs["Specular IOR Level"].default_value = 0.32
    if crowd:
        pass  # light that wanders inside thousands of tiny things costs minutes and shows nowhere
    elif look.get("alpha") is None and not look.get("side"):
        b.inputs["Subsurface Weight"].default_value = 0.22
        b.inputs["Subsurface Scale"].default_value = 0.006
        b.inputs["Subsurface Radius"].default_value = (1, 0.7, 0.6)
    elif look.get("alpha") is not None:
        w, r = n.new("ShaderNodeLayerWeight"), n.new("ShaderNodeMapRange")
        w.inputs["Blend"].default_value = 0.35
        r.inputs["To Min"].default_value = look["alpha"] * 0.4
        r.inputs["To Max"].default_value = min(1, look.get("alphaRim", 1) * 0.8)
        link(w.outputs["Facing"], r.inputs["Value"])
        link(r.outputs["Result"], b.inputs["Alpha"])
    if look.get("side", "front") != "double" and (look.get("alpha") is not None or look.get("side")):
        # only the near or only the far wall is drawn, as in the live map
        g, k = n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeMath")
        k.operation = "MULTIPLY"
        side = g.outputs["Backfacing"]
        if look.get("side") != "back":
            i = n.new("ShaderNodeMath")
            i.operation, i.inputs[0].default_value = "SUBTRACT", 1
            link(side, i.inputs[1])
            side = i.outputs[0]
        link(side, k.inputs[0])
        k.inputs[1].default_value = 1
        if b.inputs["Alpha"].is_linked:
            link(b.inputs["Alpha"].links[0].from_socket, k.inputs[1])
        link(k.outputs[0], b.inputs["Alpha"])
    return m


# ---- the patterns of src/atlas/engine/skins.ts, worked out point by point -------------------
def fract(x):
    return x - np.floor(x)


def h31(p):
    p = fract(p * 0.1031)
    p = p + (p * (p[..., ::-1] + 31.32)).sum(-1, keepdims=True)
    return fract((p[..., 0] + p[..., 1]) * p[..., 2])


def h33(p):
    p = fract(p * np.array([0.1031, 0.1030, 0.0973]))
    p = p + (p * (p[..., [1, 0, 2]] + 33.33)).sum(-1, keepdims=True)
    return fract((p[..., [0, 0, 1]] + p[..., [1, 0, 0]]) * p[..., ::-1])


def vnoise(p):
    i, f = np.floor(p), fract(p)
    f = f * f * (3 - 2 * f)
    out = 0
    for c in np.ndindex(2, 2, 2):
        out = out + h31(i + np.array(c)) * np.prod(np.where(np.array(c) == 1, f, 1 - f), -1)
    return out


def speck(p):
    a, d = np.floor(p - 0.35), np.full(len(p), 9.0)
    for c in np.ndindex(2, 2, 2):
        g = a + np.array(c)
        d = np.minimum(d, ((g + h33(g) - p) ** 2).sum(-1))
    return np.sqrt(d)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blend(base, other, k):
    return base + (np.array(other) - base) * np.asarray(k)[:, None]


def skinned(name, v, f, col, seed):
    """Cuts the triangles finer, then colors or removes them as the live map would."""
    for _ in range({"er": 3, "pores": 3, "mitochondrion": 2}.get(name, 1)):
        edge = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
        pairs, where = np.unique(edge, axis=0, return_inverse=True)
        a, b, c = (where.reshape(3, -1) + len(v))[:3]
        v = np.concatenate([v, v[pairs].mean(1)])
        col = np.concatenate([col, col[pairs].mean(1)])
        f = np.concatenate([np.stack(t, 1) for t in ((f[:, 0], a, c), (a, f[:, 1], b), (c, b, f[:, 2]), (a, b, c))])
    p, base = v.astype(np.float64), col[:, :3]
    if name == "er":
        k, d = seed * 5, p / np.linalg.norm(p, axis=1, keepdims=True)
        q = vnoise(p * 0.85 + k * 3.7) * 0.65 + vnoise(p * 2.3 + k * 1.3) * 0.35
        lim = 0.49 + k * 0.018 + 0.22 * step(-0.2, 0.9, d[:, 2]) + 0.35 * step(0.35, 0.9, d[:, 1])
        base = blend(base, (0.70, 0.84, 0.92), step(lim + 0.05, lim, q) * 0.7)
        base = blend(base, (0.80, 0.47, 0.30), step(0.2, 0.12, speck(p * 9)) * 0.7)
        gone = (q < lim) | (d[:, 2] > 0.42)
        f = f[~gone[f].any(1)]
    elif name == "mitochondrion":
        s = np.sin(p[:, 1] * 8.5 + np.sin(p[:, 0] * 3 + seed * 20) * 1.1)
        base = blend(base, (0.92, 0.68, 0.50), step(0.15, 0.75, s) * step(0.98, 0.75, np.abs(p[:, 0])) * 0.42)
    elif name == "pores":
        base = blend(base, (0.87, 0.70, 0.52), step(0.17, 0.10, speck(p * 2.6)) * 0.8)
    elif name == "lumpy":
        base = base * (0.9 + 0.2 * vnoise(p * 9))[:, None]
    return v, f, np.concatenate([base, col[:, 3:]], 1)


PATTERNS = ("er", "mitochondrion", "pores", "lumpy")


class Numbers:
    def __init__(self, path):
        self.all = np.fromfile(path, dtype=np.uint8)

    def __call__(self, s, wide):
        kind = np.uint32 if s["whole"] else np.float32
        return self.all[s["at"] : s["at"] + s["n"] * 4].view(kind).reshape(-1, wide)


def mesh(p, get, seed=0.0, tint=None):
    v, f, col = get(p["position"], 3), get(p["index"], 3), get(p["color"], 4)
    if tint is not None:
        col = col * [*tint[:3], 1]
    if p["look"].get("skin") in PATTERNS:
        v, f, col = skinned(p["look"]["skin"], v, f, col, seed)
    me = bpy.data.meshes.new(p["name"])
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.astype(np.float32).ravel())
    me.loops.add(f.size)
    me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, 3, dtype=np.int32))
    me.update(calc_edges=True)
    me.color_attributes.new("Col", "FLOAT_COLOR", "POINT").data.foreach_set("color", col.astype(np.float32).ravel())
    if p["look"].get("side") == "back" and len(v):
        # the near and the far side of a clear wall are two copies in one spot, and light that
        # goes through the first misses the second: move the far one in by a hair
        n = np.empty(len(v) * 3, np.float32)
        me.vertex_normals.foreach_get("vector", n)
        inward = v - n.reshape(-1, 3) * float(np.ptp(v, axis=0).max()) * 0.0015
        me.vertices.foreach_set("co", inward.astype(np.float32).ravel())
        me.update()
    if p["look"].get("alpha") is None and not p["look"].get("side") and p["look"].get("skin") not in PATTERNS:
        # the ends of tubes are open; close every small ring, never a large cut,
        # and never a ring that already has a lid of its own lying on it
        b = bmesh.new()
        b.from_mesh(me)
        rims = {}
        for e in b.edges:
            if e.is_boundary:
                rims.setdefault(frozenset(tuple(round(x, 4) for x in w.co) for w in e.verts), []).append(e)
        bmesh.ops.holes_fill(b, edges=[e[0] for e in rims.values() if len(e) == 1], sides=32)
        b.to_mesh(me)
        b.free()
    me.shade_smooth()
    return me


def put(name, data, matrix):
    o = bpy.data.objects.new(name, data)
    o.matrix_world = matrix
    bpy.context.scene.collection.objects.link(o)
    return o


def balls(p, spot, size, tint, matrix):
    if not len(spot):
        return
    cloud = bpy.data.pointclouds.new(p["name"])
    cloud.resize(len(spot))
    cloud.attributes["position"].data.foreach_set("vector", spot.ravel())
    r = cloud.attributes.get("radius") or cloud.attributes.new("radius", "FLOAT", "POINT")
    r.data.foreach_set("value", size.ravel())
    cloud.attributes.new("Col", "FLOAT_COLOR", "POINT").data.foreach_set("color", tint.ravel())
    cloud.materials.append(material(p, False, len(spot) > 400))
    put(p["name"], cloud, matrix)


def sticks(p, a, b, c1, c2, matrix, sides=20):
    if not len(a):
        return
    if p["look"].get("dash"):
        # a row of short rods
        rows = []
        for s, e, x, y in zip(a, b, c1, c2):
            n = max(1, int(np.linalg.norm(e - s) / p["look"]["dash"]))
            for i in range(n):
                rows.append((s + (e - s) * (i + 0.2) / n, s + (e - s) * (i + 0.75) / n, x if i < n / 2 else y))
        a, b, c1 = (np.array([r[i] for r in rows]) for i in range(3))
        c2 = c1
    t = b - a
    t = t / np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9)
    side = np.where(np.abs(t[:, 1:2]) < 0.9, [[0.0, 1.0, 0.0]], [[1.0, 0.0, 0.0]])
    u = np.cross(t, side)
    u /= np.linalg.norm(u, axis=1, keepdims=True)
    w = np.cross(u, t)
    turn = np.linspace(0, 2 * math.pi, sides, endpoint=False)
    ring = (u[:, None] * np.cos(turn)[None, :, None] + w[:, None] * np.sin(turn)[None, :, None]) * p["big"]
    mid = (a + b) / 2
    v = np.concatenate([(x[:, None] + ring).reshape(-1, 3) for x in (a, mid, mid, b)])
    col = np.concatenate([np.repeat(c, sides, 0) for c in (c1, c1, c2, c2)])
    n, k = len(a) * sides, np.arange(len(a) * sides)
    nxt = np.where(k % sides == sides - 1, k - sides + 1, k + 1)
    quads = np.concatenate([np.stack([k + o, nxt + o, nxt + o + n, k + o + n], 1) for o in (0, 2 * n)])
    # flat lids with corners of their own, so their edge stays crisp
    lids = np.arange(n).reshape(-1, sides)
    faces = quads.tolist() + (lids + 4 * n)[:, ::-1].tolist() + (lids + 5 * n).tolist()
    v = np.concatenate([v, v[:n], v[3 * n :]])
    col = np.concatenate([col, col[:n], col[3 * n :]])
    me = bpy.data.meshes.new(p["name"])
    me.from_pydata(v.tolist(), [], faces)
    me.color_attributes.new("Col", "FLOAT_COLOR", "POINT").data.foreach_set("color", col.ravel())
    me.shade_smooth()
    me.materials.append(material(p, False))
    put(p["name"], me, matrix)


def light(at, size, power, color=(1, 1, 1)):
    lamp = bpy.data.lights.new("light", "AREA")
    lamp.shape, lamp.size, lamp.energy, lamp.color = "DISK", size, power, color
    o = put("light", lamp, Matrix())
    o.location = Vector(at)
    o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()


def paint(job):
    t = time.time()
    scene = json.load(open(job["scene"]))
    get, tall = Numbers(scene["data"]), scene["tall"]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    on = device()  # an empty scene also forgets which graphics card to use
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = on, samples, True, 0.02
    c.use_denoising, c.max_bounces, c.transparent_max_bounces = True, 6, 24
    for p in scene["parts"]:
        m = Matrix([p["matrix"][i : i + 4] for i in range(0, 16, 4)])
        if p["kind"] == "mesh":
            me = mesh(p, get)
            me.materials.append(material(p, False))
            o = put(p["name"], me, m)
            if p["look"].get("alpha") is not None or p["look"].get("side"):
                # walls you look through keep no light from what is inside
                o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        elif p["kind"] == "balls":
            balls(p, get(p["spot"], 3), get(p["scale"], 1), get(p["tint"], 4), m)
        elif p["kind"] == "sticks":
            sticks(p, get(p["spot"], 3), get(p["end"], 3), get(p["tint"], 4), get(p["tint2"], 4), m)
        else:
            paint_with = material(p, True, p["look"].get("alpha") is None)
            # copies with a pattern each get their own; the others share one shape
            own = p["look"].get("skin") in PATTERNS
            me = None
            for at, q, s, tint in zip(get(p["spot"], 3), get(p["turn"], 4), get(p["scale"], 1), get(p["tint"], 4)):
                if s[0] <= 0:
                    continue
                if own or me is None:
                    me = mesh(p, get, float(tint[3]), tint if own else None)
                    me.materials.append(paint_with)
                turn = Quaternion((q[3], q[0], q[1], q[2])).normalized()
                put(p["name"], me, m @ Matrix.LocRotScale(Vector(at), turn, Vector((s[0],) * 3))).color = (
                    (1, 1, 1, 1) if own else (*tint[:3], 1)
                )

    lens = bpy.data.cameras.new("camera")
    lens.sensor_fit, lens.angle = "VERTICAL", 2 * math.atan(OVER * tall / 2)
    lens.clip_start, lens.clip_end = 0.05, 9
    lens.dof.use_dof, lens.dof.focus_distance = True, 1 - tall * 0.12
    lens.dof.aperture_fstop = lens.lens / 1000 / 0.0045
    eye = put("camera", lens, Matrix.Translation((0, 0, 1)))
    sc.camera = eye
    k = tall * tall
    light((-0.9 * tall, 1.5 * tall, 1.3 * tall), 1.3 * tall, 30 * k, (1, 0.98, 0.95))
    light((1.7 * tall, -0.2 * tall, 0.9 * tall), 1.8 * tall, 9 * k, (0.94, 0.96, 1))
    light((0.4 * tall, 0.9 * tall, -1.7 * tall), 1.2 * tall, 12 * k)
    world = bpy.data.worlds.new("world")
    sc.world = world
    world.use_nodes = True
    sky = world.node_tree.nodes["Background"].inputs
    sky[0].default_value, sky[1].default_value = (1, 1, 1, 1), 0.62

    r = sc.render
    r.resolution_y, r.resolution_x = round(pixels * OVER), round(pixels * OVER * WIDE)
    r.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    raw = job["scene"].replace(".json", ".png")
    r.image_settings.file_format, r.image_settings.color_mode, r.filepath = "PNG", "RGBA", raw
    bpy.ops.render.render(write_still=True)

    # keep only the part with something in it
    image = bpy.data.images.load(raw)
    w, h = image.size
    px = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)
    rows, cols = np.where(px[..., 3].max(1) > 0.01)[0], np.where(px[..., 3].max(0) > 0.01)[0]
    y0, y1, x0, x1 = rows[0], rows[-1] + 1, cols[0], cols[-1] + 1
    small = bpy.data.images.new("crop", int(x1 - x0), int(y1 - y0), alpha=True)
    small.pixels.foreach_set(px[y0:y1, x0:x1].ravel())
    small.file_format = "WEBP"
    small.save(filepath=bpy.path.abspath(job["out"]) if job["out"].startswith("/") else job["out"], quality=82)
    f = lambda x: round(float(x), 4)
    # left, top, width, height in frame heights, from the middle of the frame
    json.dump([f((x0 - w / 2) / pixels), f((h / 2 - y1) / pixels), f((x1 - x0) / pixels), f((y1 - y0) / pixels)], open(job["crop"], "w"))
    print("PAINTED", job["id"], round(time.time() - t, 1), "s", flush=True)


for job in json.load(open(jobs)):
    try:
        paint(job)
    except Exception as e:  # one bad scene must not cost the others
        print("FAILED", job["id"], repr(e), flush=True)
