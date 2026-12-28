"""Small modelling kit. Everything in the hotel is made from these few shapes.

Big flat faces get a place in a lightmap ("lm"), everything small carries its light in its corners ("vc").
Units are metres. x runs right, y runs into the building, z runs up.
"""
import math
import random
from contextlib import contextmanager
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

MATS = {}  # name -> (hex colour, kind)
MATTE, SATIN, METAL, GLOW = 0, 1, 2, 3


def material(name, colour, kind=MATTE):
    MATS[name] = (colour, kind)


class Group:
    def __init__(self):
        self.lm = {"v": [], "uv": [], "f": [], "mat": [], "zone": []}
        self.vc = {"v": [], "f": [], "mat": [], "zone": [], "two": [], "fine": []}


GROUPS = {}
ISLANDS = []  # width, height (metres), density, page
LAMPS = []  # x, y, z, watts, radius, zone, kind
state = {"zone": 0, "group": "static", "m": Matrix.Identity(4), "density": 1.0, "page": 0}
rng = random.Random(11)


def group():
    return GROUPS.setdefault(state["group"], Group())


@contextmanager
def use(**changes):
    old = dict(state)
    if "at" in changes:
        x, y, z, *turn = changes.pop("at")
        changes["m"] = state["m"] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn[0] if turn else 0), 4, "Z")
    if "tilt" in changes:
        angle, axis = changes.pop("tilt")
        changes["m"] = changes.get("m", state["m"]) @ Matrix.Rotation(math.radians(angle), 4, axis)
    state.update(changes)
    try:
        yield
    finally:
        state.update(old)


def lamp(x, y, z, watts, radius=0.05, kind="lamp"):
    p = state["m"] @ Vector((x, y, z))
    LAMPS.append((p.x, p.y, p.z, watts, radius, state["zone"], kind))


# ---------- flat faces ----------
def _emit_vc(points, faces, mat, two=False):
    out = group().vc
    base = len(out["v"])
    m = state["m"]
    out["v"].extend(m @ Vector(p) for p in points)
    spans = sorted((max(p[k] for p in points) - min(p[k] for p in points) for k in range(3)), reverse=True)
    fine = spans[0] < 0.09 or spans[1] < 0.035  # too small to matter from across the lawn
    for face in faces:
        out["f"].append([base + i for i in face])
        out["mat"].append(mat)
        out["zone"].append(state["zone"])
        out["fine"].append(fine)
        out["two"].append(two)  # seen from behind as well


def rect(o, u, v, w, h, mat, lm=None, step=0.7):
    """A rectangle from corner o along the unit vectors u and v. It faces u x v."""
    if w <= 1e-5 or h <= 1e-5:
        return
    o, u, v = Vector(o), Vector(u), Vector(v)
    if lm is None:
        lm = w * h > 0.3
    if lm:
        out = group().lm
        base = len(out["v"])
        m = state["m"]
        isl = len(ISLANDS)
        ISLANDS.append((w, h, state["density"], state["page"]))
        for a, b in ((0, 0), (w, 0), (w, h), (0, h)):
            out["v"].append(m @ (o + u * a + v * b))
            out["uv"].append((isl, a, b))
        out["f"].append([base, base + 1, base + 2, base + 3])
        out["mat"].append(mat)
        out["zone"].append(state["zone"])
        return
    nx, ny = max(1, math.ceil(w / step - 0.01)), max(1, math.ceil(h / step - 0.01))
    points = [o + u * (w * i / nx) + v * (h * j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    faces = [[j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i] for j in range(ny) for i in range(nx)]
    _emit_vc(points, faces, mat)


def tiles(o, u, v, w, h, nx, ny, mats, joint=None):
    """A chequered floor: many colours, one island."""
    o, u, v = Vector(o), Vector(u), Vector(v)
    out = group().lm
    base = len(out["v"])
    m = state["m"]
    isl = len(ISLANDS)
    ISLANDS.append((w, h, state["density"], state["page"]))
    for j in range(ny + 1):
        for i in range(nx + 1):
            a, b = w * i / nx, h * j / ny
            out["v"].append(m @ (o + u * a + v * b))
            out["uv"].append((isl, a, b))
    for j in range(ny):
        for i in range(nx):
            k = base + j * (nx + 1) + i
            out["f"].append([k, k + 1, k + nx + 2, k + nx + 1])
            out["mat"].append(mats(i, j) if callable(mats) else mats[(i + j) % len(mats)])
            out["zone"].append(state["zone"])


def flat(points, mat, holes=(), lm=True):
    """Any flat outline, with holes. Points run anticlockwise seen from the front."""
    loops = [[Vector(p) for p in points]] + [[Vector(p) for p in hole] for hole in holes]
    outer = loops[0]
    normal = Vector()
    for a, b in zip(outer, outer[1:] + outer[:1]):
        normal += a.cross(b)
    normal.normalize()
    u = (outer[1] - outer[0]).normalized()
    v = normal.cross(u)
    every = [p for loop in loops for p in loop]
    tris = tessellate_polygon(loops)
    fixed = []
    for a, b, c in tris:
        n = (every[b] - every[a]).cross(every[c] - every[a])
        if n.length < 1e-9:
            continue
        fixed.append((a, b, c) if n.dot(normal) > 0 else (a, c, b))
    if not lm:
        _emit_vc(every, fixed, mat)
        return
    us, vs = [p.dot(u) for p in every], [p.dot(v) for p in every]
    u0, v0 = min(us), min(vs)
    out = group().lm
    base = len(out["v"])
    m = state["m"]
    isl = len(ISLANDS)
    ISLANDS.append((max(us) - u0, max(vs) - v0, state["density"], state["page"]))
    for p, a, b in zip(every, us, vs):
        out["v"].append(m @ p)
        out["uv"].append((isl, a - u0, b - v0))
    for t in fixed:
        out["f"].append([base + i for i in t])
        out["mat"].append(mat)
        out["zone"].append(state["zone"])


X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def box(x0, y0, z0, x1, y1, z1, mat, c=0.012, skip="", lm=None, top=None, step=0.7):
    """A box with softened edges. `skip` names faces nobody will see: l r f b d u."""
    c = min(c, (x1 - x0) * 0.3, (y1 - y0) * 0.3, (z1 - z0) * 0.3)
    inset = {side: 0 if side in skip else c for side in "lrfbdu"}
    l, r, f, b, d, u = (inset[s] for s in "lrfbdu")
    w, dep, h = x1 - x0, y1 - y0, z1 - z0
    if "r" not in skip:
        rect((x1, y0 + f, z0 + d), Y, Z, dep - f - b, h - d - u, mat, lm, step)
    if "l" not in skip:
        rect((x0, y1 - b, z0 + d), -Y, Z, dep - f - b, h - d - u, mat, lm, step)
    if "b" not in skip:
        rect((x1 - r, y1, z0 + d), -X, Z, w - l - r, h - d - u, mat, lm, step)
    if "f" not in skip:
        rect((x0 + l, y0, z0 + d), X, Z, w - l - r, h - d - u, mat, lm, step)
    if "u" not in skip:
        rect((x0 + l, y0 + f, z1), X, Y, w - l - r, dep - f - b, top or mat, lm, step)
    if "d" not in skip:
        rect((x0 + l, y1 - b, z0), X, -Y, w - l - r, dep - f - b, mat, lm, step)
    if c <= 0:
        return
    centre = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    xs, ys, zs = ((x0, l, 1), (x1, r, -1)), ((y0, f, 1), (y1, b, -1)), ((z0, d, 1), (z1, u, -1))

    def strip(a, b2, c2, d2):
        n = max(1, math.ceil((b2 - a).length / 0.8))
        points = [p for i in range(n + 1) for p in (a.lerp(b2, i / n), d2.lerp(c2, i / n))]
        faces = [[2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(n)]
        normal = (points[2] - points[0]).cross(points[1] - points[0])
        if normal.dot((a + c2) / 2 - centre) < 0:
            faces = [face[::-1] for face in faces]
        mid = (points[faces[0][1]] - points[faces[0][0]]).cross(points[faces[0][2]] - points[faces[0][0]])
        if mid.dot((a + c2) / 2 - centre) < 0:
            faces = [face[::-1] for face in faces]
        _emit_vc(points, faces, top if top and u and abs((a.z + c2.z) / 2 - z1) < c else mat)

    for px, ix, sx in xs:
        for py, iy, sy in ys:
            if ix and iy:
                strip(Vector((px, py + sy * iy, z0 + d)), Vector((px, py + sy * iy, z1 - u)), Vector((px + sx * ix, py, z1 - u)), Vector((px + sx * ix, py, z0 + d)))
    for px, ix, sx in xs:
        for pz, iz, sz in zs:
            if ix and iz:
                strip(Vector((px, y0 + f, pz + sz * iz)), Vector((px, y1 - b, pz + sz * iz)), Vector((px + sx * ix, y1 - b, pz)), Vector((px + sx * ix, y0 + f, pz)))
    for py, iy, sy in ys:
        for pz, iz, sz in zs:
            if iy and iz:
                strip(Vector((x0 + l, py, pz + sz * iz)), Vector((x1 - r, py, pz + sz * iz)), Vector((x1 - r, py + sy * iy, pz)), Vector((x0 + l, py + sy * iy, pz)))
    for px, ix, sx in xs:
        for py, iy, sy in ys:
            for pz, iz, sz in zs:
                if ix and iy and iz:
                    t = [Vector((px, py + sy * iy, pz + sz * iz)), Vector((px + sx * ix, py, pz + sz * iz)), Vector((px + sx * ix, py + sy * iy, pz))]
                    if (t[1] - t[0]).cross(t[2] - t[0]).dot(t[0] - centre) < 0:
                        t.reverse()
                    _emit_vc(t, [[0, 1, 2]], mat)


# ---------- round things ----------
def loft(rings, mat, cap=""):
    """Skin over a list of rings, each a list of the same number of points."""
    n = len(rings[0])
    points = [p for ring in rings for p in ring]
    faces = [[r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i] for r in range(len(rings) - 1) for i in range(n)]
    _emit_vc(points, faces, mat)
    if "0" in cap:
        _emit_vc(rings[0], [list(range(n))[::-1]], mat)
    if "1" in cap:
        _emit_vc(rings[-1], [list(range(n))], mat)


def ring(x, y, z, rx, ry=None, n=12, turn=0.0):
    ry = rx if ry is None else ry
    return [Vector((x + rx * math.cos(turn + math.tau * i / n), y + ry * math.sin(turn + math.tau * i / n), z)) for i in range(n)]


def lathe(profile, x, y, z, mat, n=14, cap="01"):
    loft([ring(x, y, z + h, max(r, 0.0005), n=n) for r, h in profile], mat, cap)


def cyl(x, y, z0, z1, r, mat, n=14, r1=None, cap="1", step=0.9):
    r1 = r if r1 is None else r1
    k = max(1, math.ceil((z1 - z0) / step))
    loft([ring(x, y, z0 + (z1 - z0) * i / k, r + (r1 - r) * i / k, n=n) for i in range(k + 1)], mat, cap)


def rod(a, b, r, mat, n=6, cap="", step=0.9):
    a, b = Vector(a), Vector(b)
    d = b - a
    k = max(1, math.ceil(d.length / step))
    w = d.normalized()
    u = w.orthogonal().normalized()
    v = w.cross(u)
    rings = [[a + d * (j / k) + (u * math.cos(math.tau * i / n) + v * math.sin(math.tau * i / n)) * r for i in range(n)] for j in range(k + 1)]
    loft(rings, mat, cap)


def tube(path, r, mat, n=6, cap=""):
    path = [Vector(p) for p in path]
    rings = []
    u = None
    for i, p in enumerate(path):
        w = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        u = w.orthogonal().normalized() if u is None else (u - w * u.dot(w)).normalized()
        v = w.cross(u)
        rad = r(i / (len(path) - 1)) if callable(r) else r
        rings.append([p + (u * math.cos(math.tau * k / n) + v * math.sin(math.tau * k / n)) * rad for k in range(n)])
    loft(rings, mat, cap)


def ball(x, y, z, r, mat, n=12, m=8, squash=(1, 1, 1), rough=0.0):
    rings = []
    for j in range(m + 1):
        t = math.pi * j / m
        row = []
        for i in range(n):
            a = math.tau * i / n
            k = r * (1 + (rng.random() - 0.5) * rough if 0 < j < m else 1)
            row.append(Vector((x + math.sin(t) * math.cos(a) * k * squash[0], y + math.sin(t) * math.sin(a) * k * squash[1], z - math.cos(t) * k * squash[2])))
        rings.append(row)
    loft(rings, mat)


def globe(x, y, z, r, watts, mat="glow", n=12, m=8):
    ball(x, y, z, r, mat, n, m)
    lamp(x, y, z, watts, r * 0.9)


def arc(cx, cz, r, a0, a1, n):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def wall_x(x0, x1, y0, y1, z0, z1, mat_l, mat_r, openings=(), front="cut", skip=""):
    """A wall across x between two rooms, with door openings (y0, y1, z0, z1). Each side has its own paint."""
    spots = sorted(openings)
    edges = [y0] + [e for o in spots for e in o[:2]] + [y1]
    pieces = [(edges[i], edges[i + 1], z0, z1) for i in range(0, len(edges), 2)]
    for o in spots:
        if o[2] > z0:
            pieces.append((o[0], o[1], z0, o[2]))
        if o[3] < z1:
            pieces.append((o[0], o[1], o[3], z1))
    for a, b, lo, hi in pieces:
        if b - a < 1e-4 or hi - lo < 1e-4:
            continue
        if "l" not in skip:
            rect((x0, b, lo), -Y, Z, b - a, hi - lo, mat_l, True)
        if "r" not in skip:
            rect((x1, a, lo), Y, Z, b - a, hi - lo, mat_r, True)
        if a <= y0 + 1e-6:
            rect((x0, a, lo), X, Z, x1 - x0, hi - lo, front, True)
    for a, b, lo, hi in spots:
        t = x1 - x0
        if lo <= z0:
            rect((x0, a, lo), X, Y, t, b - a, "walnut", False)
        rect((x1, a, lo), -X, Z, t, hi - lo, mat_l, False)
        rect((x0, b, lo), X, Z, t, hi - lo, mat_l, False)
        if hi < z1:
            rect((x0, b, hi), X, -Y, t, b - a, mat_l, False)
        if lo > z0:
            rect((x0, a, lo), X, Y, t, b - a, mat_l, False)


# ---------- packing the lightmap ----------
def pack(page, size, pad=2):
    """Find the most pixels per metre that still fits, and where every island goes."""
    items = [(i, *isl[:3]) for i, isl in enumerate(ISLANDS) if isl[3] == page]

    def attempt(ppm):
        rects = []
        for i, w, h, d in items:
            pw, ph = max(2, math.ceil(w * d * ppm)) + pad * 2, max(2, math.ceil(h * d * ppm)) + pad * 2
            turned = ph > pw
            rects.append((i, ph, pw, True) if turned else (i, pw, ph, False))
        rects.sort(key=lambda r: (-r[2], -r[1]))
        sky = [(0, 0, size)]  # x, y, width
        placed = {}
        for i, pw, ph, turned in rects:
            best = None
            for k in range(len(sky)):
                x = sky[k][0]
                if x + pw > size:
                    continue
                y, left, j = 0, pw, k
                while left > 0:
                    y = max(y, sky[j][1])
                    left -= sky[j][2]
                    j += 1
                if y + ph <= size and (best is None or (y, x) < best[:2]):
                    best = (y, x, k)
            if best is None:
                return None
            y, x, k = best
            placed[i] = (x + pad, y + pad, pw - pad * 2, ph - pad * 2, turned)
            new = [(x, y + ph, pw)]
            j, end = k, x + pw
            while j < len(sky) and sky[j][0] + sky[j][2] <= end:
                j += 1
            if j < len(sky) and sky[j][0] < end:
                sx, sy, sw = sky[j]
                sky[j] = (end, sy, sx + sw - end)
            sky[k:j] = new
            merged = [sky[0]]
            for s in sky[1:]:
                p = merged[-1]
                if p[1] == s[1]:
                    merged[-1] = (p[0], p[1], p[2] + s[2])
                else:
                    merged.append(s)
            sky = merged
        return placed

    lo, hi, best = 1.0, 400.0, None
    for _ in range(13):
        mid = (lo + hi) / 2
        got = attempt(mid)
        if got:
            lo, best = mid, got
        else:
            hi = mid
    return lo, best


def island_uv(spot, isl, a, b, size):
    x, y, pw, ph, turned = spot
    w, h = ISLANDS[isl][0], ISLANDS[isl][1]
    s, t = (b / h, a / w) if turned else (a / w, b / h)
    return (x + 0.5 + s * (pw - 1)) / size, (y + 0.5 + t * (ph - 1)) / size
