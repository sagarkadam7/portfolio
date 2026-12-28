"""Everything you could carry into the hotel: furniture, lamps, plants, machines."""
import math
from mathutils import Vector
from kit import ISLANDS, X, Y, Z, arc, ball, box, cyl, flat, globe, group, lamp, lathe, loft, rect, ring, rng, rod, state, tube, use, _emit_vc


def window(x0, x1, z0, z1, y=7.0, cols=2, rows=3, frame="ivory", drapes=None, wide=0.34):
    rect((x0, y - 0.02, z0), X, Z, x1 - x0, z1 - z0, "pane", False, 9)
    t = 0.07
    box(x0 - t, y - 0.09, z0 - t, x0, y, z1 + t, frame, 0.01, "b")
    box(x1, y - 0.09, z0 - t, x1 + t, y, z1 + t, frame, 0.01, "b")
    box(x0, y - 0.09, z1, x1, y, z1 + t, frame, 0.01, "blr")
    box(x0 - 0.14, y - 0.17, z0 - t, x1 + 0.14, y, z0, frame, 0.012, "b")
    for i in range(1, cols):
        x = x0 + (x1 - x0) * i / cols
        box(x - 0.018, y - 0.055, z0, x + 0.018, y - 0.02, z1, frame, 0, "bud")
    for j in range(1, rows):
        z = z0 + (z1 - z0) * j / rows
        box(x0, y - 0.05, z - 0.014, x1, y - 0.02, z + 0.014, frame, 0, "blr")
    if drapes:
        rod((x0 - wide - 0.1, y - 0.17, z1 + 0.2), (x1 + wide + 0.1, y - 0.17, z1 + 0.2), 0.018, "brass", 6)
        for x in (x0 - wide - 0.1, x1 + wide + 0.1):
            ball(x, y - 0.17, z1 + 0.2, 0.04, "brass", 8, 5)
        drape(x0 - wide - 0.04, x0 + 0.16, z0 - 0.5, z1 + 0.2, y - 0.17, drapes)
        drape(x1 - 0.16, x1 + wide + 0.04, z0 - 0.5, z1 + 0.2, y - 0.17, drapes)


def drape(x0, x1, z0, z1, y, mat, folds=5, rows=4):
    n = folds * 4
    points, faces = [], []
    for j in range(rows + 1):
        t = j / rows
        for i in range(n + 1):
            s = i / n
            deep = 0.055 * (1 - 0.45 * t)
            points.append(Vector((x0 + (x1 - x0) * s, y + math.sin(s * folds * math.tau) * deep, z0 + (z1 - z0) * t)))
    for j in range(rows):
        for i in range(n):
            k = j * (n + 1) + i
            faces.append([k, k + 1, k + n + 2, k + n + 1])
    _emit_vc(points, faces, mat)


def picture(x, z, w, h, mat, y=7.0, frame="brass", mount="ivory"):
    t = 0.045
    box(x - w / 2 - t, y - 0.05, z - h / 2 - t, x + w / 2 + t, y, z + h / 2 + t, frame, 0.012, "b", False)
    rect((x - w / 2, y - 0.053, z - h / 2), X, Z, w, h, mount, False)
    m = min(w, h) * 0.16
    rect((x - w / 2 + m, y - 0.056, z - h / 2 + m), X, Z, w - 2 * m, h - 2 * m, mat, False)


def skirting(x0, x1, z, mat, y=7.0, h=0.16):
    box(x0, y - 0.035, z, x1, y, z + h, mat, 0.01, "blrd", False)


def cornice(x0, x1, z, mat, y=7.0, y0=0.0):
    box(x0, y - 0.16, z - 0.09, x1, y, z, mat, 0.012, "blru", False)
    box(x0, y - 0.08, z - 0.2, x1, y, z - 0.09, mat, 0.012, "blru", False)


def cornice_side(x, side, z, mat, y0=0.0, y1=7.0):
    a, b = (x, x + 0.16) if side > 0 else (x - 0.16, x)
    c, d = (x, x + 0.08) if side > 0 else (x - 0.08, x)
    off = "l" if side > 0 else "r"
    box(a, y0, z - 0.09, b, y1, z, mat, 0.012, off + "bu", False)
    box(c, y0, z - 0.2, d, y1, z - 0.09, mat, 0.012, off + "bu", False)


def wainscot(x0, x1, z, h, mat, y=7.0, every=0.8):
    box(x0, y - 0.05, z, x1, y, z + h, mat, 0.01, "blrd", True)
    box(x0, y - 0.09, z + h, x1, y, z + h + 0.05, mat, 0.012, "blr", False)
    n = max(1, round((x1 - x0) / every))
    w = (x1 - x0) / n
    for i in range(n):
        box(x0 + w * i + 0.08, y - 0.075, z + 0.22, x0 + w * (i + 1) - 0.08, y - 0.05, z + h - 0.09, mat, 0.014, "b", False)


def rug(x0, y0, x1, y1, z, mats):
    """One woven piece, so the light runs across the borders."""
    edge = (0, 0.07, 0.13, 0.42)
    w, h = x1 - x0, y1 - y0
    across, down = [*edge, *[w - t for t in edge[::-1]]], [*edge, *[h - t for t in edge[::-1]]]
    out = group().lm
    base, m, isl, n = len(out["v"]), state["m"], len(ISLANDS), len(across)
    ISLANDS.append((w, h, state["density"], state["page"]))
    for b in down:
        for a in across:
            out["v"].append(m @ Vector((x0 + a, y0 + b, z + 0.012)))
            out["uv"].append((isl, a, b))
    for j in range(n - 1):
        for i in range(n - 1):
            k = base + j * n + i
            out["f"].append([k, k + 1, k + n + 1, k + n])
            out["mat"].append(mats[min(i, j, n - 2 - i, n - 2 - j)])
            out["zone"].append(state["zone"])


def sconce(x, z, watts=9, y=7.0, mat="brass"):
    ball(x, y - 0.02, z - 0.12, 0.05, mat, 8, 5, (1, 0.5, 1.5))
    tube([(x, y - 0.03, z - 0.12), (x, y - 0.13, z - 0.14), (x, y - 0.16, z - 0.06)], 0.012, mat, 5)
    globe(x, y - 0.16, z + 0.02, 0.085, watts)


def pendant(x, y, z, top, watts=30, r=0.26, shade="lampshade"):
    rod((x, y, z + 0.2), (x, y, top), 0.008, "brass", 5)
    lathe([(0.05, 0), (0.05, 0.03)], x, y, top - 0.03, "brass", 10)
    lathe([(r, 0), (r * 0.93, 0.07), (r * 0.55, 0.17), (0.05, 0.22), (0.03, 0.27)], x, y, z, shade, 16, "1")
    lathe([(0.03, 0.26), (0.055, 0.16), (r * 0.5, 0.155), (r * 0.9, 0.06), (r, 0)][::-1][::-1], x, y, z, "shade_in", 16, "")
    globe(x, y, z + 0.04, 0.075, watts)


def opal(x, y, z, top, watts=30, r=0.17):
    rod((x, y, z + r), (x, y, top), 0.009, "brass", 5)
    lathe([(0.06, 0), (0.06, 0.03)], x, y, top - 0.03, "brass", 10)
    lathe([(0.06, 0), (0.05, 0.05), (0.02, 0.07)], x, y, z + r - 0.03, "brass", 10)
    globe(x, y, z, r, watts, "glow", 16, 10)


def table_lamp(x, y, z, watts=10, h=0.46, r=0.15, shade="shade_lit"):
    lathe([(0.085, 0), (0.08, 0.02), (0.025, 0.05), (0.05, 0.12), (0.035, 0.2), (0.012, 0.24), (0.012, h * 0.62)], x, y, z, "brass", 12)
    lathe([(r, h * 0.58), (r * 0.62, h)], x, y, z, shade, 16, "")
    lathe([(r * 0.62, h), (r, h * 0.58)], x, y, z, shade, 16, "")
    lamp(x, y, z + h * 0.72, watts, 0.07)


def banker(x, y, z, watts=9, turn=0):
    with use(at=(x, y, z, turn)):
        lathe([(0.1, 0), (0.09, 0.025), (0.02, 0.04), (0.013, 0.08), (0.013, 0.3)], 0, 0, 0, "brass", 12)
        rows = []
        for i in range(9):
            s = -0.17 + 0.34 * i / 8
            rows.append([Vector((s, -0.075 * math.cos(a), 0.29 + 0.075 * math.sin(a))) for a in [math.pi * k / 6 for k in range(7)]])
        points = [p for row in rows for p in row]
        faces = [[r * 7 + k, r * 7 + k + 1, (r + 1) * 7 + k + 1, (r + 1) * 7 + k] for r in range(8) for k in range(6)]
        _emit_vc(points, [f[::-1] for f in faces], "jade")
        _emit_vc(points, faces, "glow")
        lamp(0, 0, 0.3, watts, 0.05)


def chandelier(x, y, z, top, watts=70, r=0.72, n=8):
    rod((x, y, z), (x, y, top), 0.014, "brass", 6)
    lathe([(0.09, 0), (0.09, 0.04)], x, y, top - 0.04, "brass", 12)
    lathe([(0.0, -0.22), (0.05, -0.16), (0.02, -0.1), (0.07, 0), (0.05, 0.1), (0.02, 0.2), (0.045, 0.28), (0.02, 0.36)], x, y, z, "brass", 12)
    tube([(x + r * math.cos(math.tau * i / 28), y + r * math.sin(math.tau * i / 28), z) for i in range(29)], 0.014, "brass", 5)
    for i in range(n):
        a = math.tau * (i + 0.5) / n
        c, s = math.cos(a), math.sin(a)
        tube([(x + c * 0.05, y + s * 0.05, z + 0.02), (x + c * r * 0.5, y + s * r * 0.5, z - 0.09), (x + c * r, y + s * r, z)], 0.011, "brass", 5)
        cyl(x + c * r, y + s * r, z, z + 0.08, 0.03, "brass", 8)
        globe(x + c * r, y + s * r, z + 0.15, 0.08, watts / n)


def armchair(x, y, z, turn=0, mat="leather"):
    with use(at=(x, y, z, turn)):
        box(-0.40, -0.36, 0.14, 0.40, 0.36, 0.40, mat, 0.04, "", False)
        box(-0.29, -0.41, 0.38, 0.29, 0.24, 0.53, mat, 0.05, "", False)
        with use(tilt=(-7, "X")):
            box(-0.38, 0.24, 0.34, 0.38, 0.43, 0.96, mat, 0.075, "", False)
        for s in (-1, 1):
            a, b = sorted((s * 0.29, s * 0.45))
            box(a, -0.38, 0.28, b, 0.34, 0.64, mat, 0.055, "", False)
            for yy in (-0.3, 0.3):
                cyl(s * 0.33, yy, 0, 0.15, 0.022, "walnut", 6, 0.03)


def sofa(x, y, z, turn=0, w=1.9, mat="velvet"):
    with use(at=(x, y, z, turn)):
        h = w / 2
        box(-h, -0.38, 0.14, h, 0.38, 0.38, mat, 0.04, "", False)
        for i in range(2):
            box(-h + 0.17 + i * (h - 0.17), -0.42, 0.37, i * (h - 0.17), 0.24, 0.53, mat, 0.05, "", False)
        box(-h, 0.22, 0.34, h, 0.43, 0.92, mat, 0.075, "", False)
        for s in (-1, 1):
            a, b = sorted((s * (h - 0.17), s * (h + 0.02)))
            box(a, -0.4, 0.28, b, 0.36, 0.64, mat, 0.06, "", False)
            for yy in (-0.3, 0.3):
                cyl(s * (h - 0.1), yy, 0, 0.15, 0.022, "walnut", 6, 0.03)


def chair(x, y, z, turn=0, wood="walnut", seat="leather"):
    with use(at=(x, y, z, turn)):
        box(-0.22, -0.22, 0.42, 0.22, 0.2, 0.49, seat, 0.025, "", False)
        for sx in (-0.19, 0.19):
            rod((sx, -0.19, 0), (sx, -0.18, 0.43), 0.018, wood, 5)
            rod((sx, 0.2, 0), (sx, 0.19, 0.43), 0.018, wood, 5)
            rod((sx, 0.19, 0.43), (sx * 0.94, 0.27, 0.93), 0.018, wood, 5)
        points = []
        for j, zz in enumerate((0.68, 0.94)):
            for i in range(7):
                t = i / 6 * 2 - 1
                points.append(Vector((t * 0.2, 0.26 + 0.035 * (1 - t * t) + (zz - 0.68) * 0.12, zz)))
        front = [[i, i + 1, i + 8, i + 7] for i in range(6)]
        _emit_vc(points, front, wood)
        _emit_vc([p + Vector((0, 0.025, 0)) for p in points], [f[::-1] for f in front], wood)


def stool(x, y, z, h=0.76, seat="leather"):
    lathe([(0.17, 0), (0.16, 0.02), (0.03, 0.05), (0.022, 0.1), (0.022, h - 0.06)], x, y, z, "brass", 12)
    lathe([(0.12, h - 0.07), (0.17, h - 0.05), (0.18, h), (0.15, h + 0.03), (0.0, h + 0.035)], x, y, z, seat, 14, "0")
    tube([(x + 0.12 * math.cos(math.tau * i / 12), y + 0.12 * math.sin(math.tau * i / 12), z + 0.28) for i in range(13)], 0.009, "brass", 4)


def round_table(x, y, z, r=0.42, h=0.72, top="walnut", foot="brass"):
    lathe([(r * 0.55, 0), (r * 0.52, 0.02), (0.04, 0.05), (0.028, 0.1), (0.028, h - 0.05), (0.09, h - 0.03)], x, y, z, foot, 12)
    lathe([(r - 0.02, h - 0.03), (r, h - 0.02), (r, h), (r - 0.012, h + 0.008)], x, y, z, top, 24, "01")


def cup(x, y, z, mat="ivory"):
    lathe([(0.055, 0), (0.06, 0.008)], x, y, z, mat, 10)
    lathe([(0.02, 0.008), (0.034, 0.03), (0.038, 0.06)], x, y, z, mat, 10, "")
    lathe([(0.0, 0.05), (0.035, 0.052)][::-1], x, y, z, "coffee", 10, "")


def glass(x, y, z, mat="amber"):
    lathe([(0.028, 0), (0.032, 0.07)], x, y, z, mat, 8, "1")


def bottle(x, y, z, mat, h=0.3, r=0.036):
    lathe([(r, 0), (r, h * 0.55), (r * 0.36, h * 0.74), (r * 0.34, h)], x, y, z, mat, 7, "1")


def plant(x, y, z, h=1.5, pot="terracotta", leaves=11, spread=0.5):
    lathe([(0.13, 0), (0.18, 0.3), (0.2, 0.31), (0.2, 0.35), (0.17, 0.35)], x, y, z, pot, 14, "0")
    lathe([(0.0, 0.32), (0.17, 0.325)][::-1], x, y, z, "soil", 10, "")
    for i in range(leaves):
        a = math.tau * i * 0.381966 + rng.random() * 0.3
        tall = h * (0.55 + 0.45 * rng.random())
        reach = spread * (0.5 + 0.6 * rng.random())
        leaf(x, y, z + 0.33, a, tall - 0.33, reach, 0.1 + 0.05 * rng.random(), "leaf" if i % 3 else "leaf_light")


def leaf(x, y, z, a, up, out, w, mat, n=5):
    c, s = math.cos(a), math.sin(a)
    points = []
    for i in range(n + 1):
        t = i / n
        d = out * t ** 1.6
        zz = up * (t - 0.34 * t ** 3)
        wide = w * math.sin(math.pi * min(1, 0.08 + t * 0.94)) ** 0.8 * (0.25 if t < 0.3 else 1) * (1 if i < n else 0)
        px, py = x + c * d, y + s * d
        points += [Vector((px - s * wide, py + c * wide, z + zz + 0.02)), Vector((px, py, z + zz)), Vector((px + s * wide, py - c * wide, z + zz + 0.02))]
    faces = []
    for i in range(n):
        k = i * 3
        faces += [[k, k + 1, k + 4, k + 3], [k + 1, k + 2, k + 5, k + 4]]
    _emit_vc(points, faces, mat, True)


def book_row(x0, x1, y, z, h, deep=0.2, mats=("book_a", "book_b", "book_c", "book_d", "book_e"), gap=0.12):
    """Books standing on a shelf, spines towards the front, with the odd gap or leaning one."""
    x = x0
    while x < x1 - 0.05:
        w = 0.045 + rng.random() * 0.055
        if rng.random() < gap:
            x += 0.05 + rng.random() * 0.16
            continue
        if x + w > x1:
            break
        tall = h * (0.7 + 0.28 * rng.random())
        box(x, y - deep * (0.86 + 0.14 * rng.random()), z, x + w - 0.004, y, z + tall, rng.choice(mats), 0, "bd", False, None, 9)
        x += w


def suitcase(x, y, z, turn=0, w=0.62, h=0.42, deep=0.2, mat="tan"):
    with use(at=(x, y, z, turn)):
        box(-w / 2, -deep / 2, 0.02, w / 2, deep / 2, h, mat, 0.03, "", False)
        for s in (-1, 1):
            box(s * w * 0.3 - 0.018, -deep / 2 - 0.006, 0.02, s * w * 0.3 + 0.018, deep / 2 + 0.006, h + 0.006, "walnut", 0, "", False)
        box(-0.05, -deep / 2 - 0.012, h * 0.62, 0.05, -deep / 2, h * 0.72, "brass", 0, "b", False)
        tube([(-0.08, 0, h), (-0.07, 0, h + 0.05), (0.07, 0, h + 0.05), (0.08, 0, h)], 0.012, "walnut", 5)


def bed(x, y, z, w=1.7, deep=2.05, throw="throw_rust", head="walnut", turn=0):
    """Headboard against +y."""
    with use(at=(x, y, z, turn)):
        h = w / 2
        box(-h - 0.08, deep / 2 - 0.02, 0, h + 0.08, deep / 2 + 0.07, 1.2, head, 0.03, "", False)
        for i in range(4):
            a = -h + 0.04 + i * (w - 0.08) / 4
            box(a + 0.02, deep / 2 - 0.06, 0.62, a + (w - 0.08) / 4 - 0.02, deep / 2 - 0.02, 1.1, "velvet", 0.02, "b", False)
        box(-h, -deep / 2, 0.12, h, deep / 2, 0.3, head, 0.02, "", False)
        box(-h + 0.02, -deep / 2 + 0.02, 0.3, h - 0.02, deep / 2 - 0.02, 0.56, "linen", 0.05, "", False)
        box(-h - 0.03, -deep / 2 - 0.02, 0.36, h + 0.03, deep / 2 - 0.6, 0.62, "linen", 0.06, "", False)
        box(-h - 0.045, -deep / 2 + 0.12, 0.34, h + 0.045, -deep / 2 + 0.68, 0.64, throw, 0.05, "", False)
        for s in (-1, 1):
            ball(s * h * 0.5, deep / 2 - 0.34, 0.66, 0.34, "linen", 14, 8, (1, 0.62, 0.32))
        for sx in (-1, 1):
            for sy in (-1, 1):
                cyl(sx * (h - 0.08), sy * (deep / 2 - 0.08), 0, 0.13, 0.03, "brass", 6)


def nightstand(x, y, z, mat="walnut"):
    box(x - 0.23, y - 0.2, z + 0.16, x + 0.23, y + 0.2, z + 0.56, mat, 0.015, "b", False)
    for k in (0.2, 0.38):
        box(x - 0.2, y - 0.213, z + k, x + 0.2, y - 0.2, z + k + 0.15, mat, 0.01, "b", False)
        ball(x, y - 0.225, z + k + 0.075, 0.015, "brass", 6, 4)
    for sx in (-0.19, 0.19):
        cyl(x + sx, y - 0.16, z, z + 0.17, 0.014, "brass", 5)


def cabinet(x0, x1, y0, y1, z0, z1, mat, doors=2, knob="brass", feet=0.1):
    box(x0, y0, z0 + feet, x1, y1, z1, mat, 0.016, "b", False)
    box(x0 - 0.03, y0 - 0.03, z1, x1 + 0.03, y1, z1 + 0.05, mat, 0.014, "b", False)
    w = (x1 - x0) / doors
    for i in range(doors):
        box(x0 + w * i + 0.035, y0 - 0.018, z0 + feet + 0.05, x0 + w * (i + 1) - 0.035, y0, z1 - 0.05, mat, 0.014, "b", False)
        s = x0 + w * (i + (0.86 if i % 2 == 0 else 0.14))
        ball(s, y0 - 0.035, (z0 + z1) / 2 + 0.05, 0.02, knob, 8, 5)
    for x in (x0 + 0.06, x1 - 0.06):
        box(x - 0.03, y0 + 0.03, z0, x + 0.03, y0 + 0.09, z0 + feet, mat, 0, "ub", False)


def piano(x, y, z, turn=0):
    """A grand piano. Keyboard faces -y."""
    with use(at=(x, y, z, turn)):
        side = [(-0.74, -0.6), (0.74, -0.6), (0.74, 0.1), (0.68, 0.34), (0.5, 0.52), (0.3, 0.72), (0.2, 1.0), (0.04, 1.2), (-0.24, 1.28), (-0.52, 1.22), (-0.68, 1.06), (-0.74, 0.8)]
        lo, hi = 0.62, 0.92
        n = len(side)
        points = [Vector((a, b, h)) for h in (lo, hi) for a, b in side]
        _emit_vc(points, [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], "ebony")
        flat([(a, b, hi) for a, b in side], "ebony", lm=False)
        rect((-0.68, -0.72, 0.7), X, Y, 1.36, 0.16, "ivory", False)
        for i in range(22):
            if i % 7 not in (2, 6):
                a = -0.68 + 1.36 * (i + 1) / 22
                box(a - 0.011, -0.66, 0.7, a + 0.011, -0.56, 0.715, "ebony", 0, "db", False)
        box(-0.74, -0.74, 0.62, 0.74, -0.6, 0.7, "ebony", 0.01, "b", False)
        for s in (-1, 1):
            box(min(s * 0.68, s * 0.74), -0.74, 0.7, max(s * 0.68, s * 0.74), -0.56, 0.8, "ebony", 0.01, "b", False)
        box(-0.5, -0.42, 0.92, 0.5, -0.4, 1.2, "ebony", 0.006, "", False)
        rect((-0.2, -0.425, 0.95), X, Z, 0.4, 0.22, "paper", False)
        lid = [(a, b, hi + 0.02 + (0.74 - a) * 0.62) for a, b in side[2:]] + [(-0.74, -0.3, hi + 0.02 + 1.48 * 0.62), (0.74, -0.3, hi + 0.02)]
        flat(lid, "ebony", lm=False)
        flat([(a, b, h - 0.03) for a, b, h in lid][::-1], "ebony", lm=False)
        rod((-0.6, 0.3, hi), (-0.66, 0.3, hi + 0.86), 0.012, "brass", 5)
        for a, b in ((-0.6, -0.42), (0.6, -0.42), (-0.2, 1.0)):
            lathe([(0.03, 0), (0.035, 0.05), (0.05, 0.4), (0.075, 0.62)], a, b, 0, "ebony", 8, "")
        box(-0.36, -1.24, 0.42, 0.36, -0.92, 0.5, "leather", 0.02, "", False)
        for a in (-0.3, 0.3):
            for b in (-1.2, -0.96):
                rod((a, b, 0), (a, b, 0.42), 0.016, "ebony", 5)


def bathtub(x, y, z, turn=0):
    with use(at=(x, y, z, turn)):
        def oval(rx, ry, h, dx=0.0):
            return [Vector((dx + rx * math.copysign(abs(math.cos(a)) ** 0.75, math.cos(a)), ry * math.copysign(abs(math.sin(a)) ** 0.75, math.sin(a)), h)) for a in [math.tau * i / 20 for i in range(20)]]
        loft([oval(0.52, 0.2, 0.14), oval(0.64, 0.29, 0.22), oval(0.72, 0.34, 0.42), oval(0.76, 0.36, 0.6), oval(0.82, 0.41, 0.62), oval(0.83, 0.42, 0.65), oval(0.78, 0.38, 0.66), oval(0.73, 0.34, 0.6), oval(0.7, 0.32, 0.53)], "porcelain", "0")
        _emit_vc(oval(0.71, 0.33, 0.55), [list(range(20))], "foam")
        for i in range(16):
            a = rng.random() * math.tau
            ball(0.52 * math.cos(a) * rng.random() ** 0.4, 0.2 * math.sin(a), 0.56, 0.07 + 0.05 * rng.random(), "foam", 7, 5, (1, 1, 0.6))
        for sx in (-1, 1):
            for sy in (-1, 1):
                tube([(sx * 0.46, sy * 0.2, 0.2), (sx * 0.52, sy * 0.25, 0.1), (sx * 0.54, sy * 0.27, 0.0)], 0.03, "brass", 6)
        tube([(0.88, 0, 0), (0.88, 0, 0.82), (0.84, 0, 0.88), (0.74, 0, 0.88), (0.7, 0, 0.82)], 0.016, "brass", 6)


def basin(x, y, z):
    lathe([(0.12, 0), (0.09, 0.08), (0.07, 0.4), (0.11, 0.7)], x, y, z, "porcelain", 14, "")
    lathe([(0.11, 0.68), (0.25, 0.76), (0.28, 0.86), (0.26, 0.87), (0.2, 0.8), (0.02, 0.77)], x, y, z, "porcelain", 18, "")
    tube([(x, y + 0.2, z + 0.86), (x, y + 0.2, z + 1.0), (x, y + 0.12, z + 1.04), (x, y + 0.06, z + 1.0)], 0.013, "brass", 6)


def round_mirror(x, z, r, y=7.0):
    rows = [Vector((x + r * math.cos(math.tau * i / 28), y - 0.03, z + r * math.sin(math.tau * i / 28))) for i in range(28)]
    _emit_vc(rows, [list(range(28))], "mirror")
    tube([(p.x, p.y, p.z) for p in rows + rows[:1]], 0.022, "brass", 6)


def luggage_cart(x, y, z, turn=0):
    with use(at=(x, y, z, turn)):
        box(-0.5, -0.28, 0.16, 0.5, 0.28, 0.22, "brass", 0.02, "", False, "velvet")
        for s in (-1, 1):
            tube([(s * 0.46, -0.24, 0.22), (s * 0.46, -0.24, 1.25), (s * 0.36, -0.2, 1.5), (0, 0, 1.62)], 0.017, "brass", 6)
            tube([(s * 0.46, 0.24, 0.22), (s * 0.46, 0.24, 1.25), (s * 0.36, 0.2, 1.5), (0, 0, 1.62)], 0.017, "brass", 6)
            for yy in (-0.2, 0.2):
                with use(at=(s * 0.4, yy, 0.08)):
                    with use(tilt=(90, "X")):
                        cyl(0, 0, -0.02, 0.02, 0.08, "ebony", 10, cap="01")
        ball(0, 0, 1.65, 0.045, "brass", 8, 6)
        rod((-0.45, 0, 1.3), (0.45, 0, 1.3), 0.012, "brass", 5)
        suitcase(-0.15, 0, 0.22, 0, 0.62, 0.4, 0.24, "tan")
        suitcase(0.05, 0.02, 0.63, 0, 0.5, 0.3, 0.2, "leather")
        suitcase(0.35, -0.02, 0.22, 90, 0.4, 0.3, 0.17, "ink")


def grandfather_clock(x, y, z):
    box(x - 0.24, y - 0.36, z, x + 0.24, y, z + 0.42, "walnut", 0.02, "b", False)
    box(x - 0.18, y - 0.32, z + 0.42, x + 0.18, y, z + 1.55, "walnut", 0.015, "b", False)
    rect((x - 0.11, y - 0.325, z + 0.56), X, Z, 0.22, 0.86, "ebony", False)
    rod((x, y - 0.335, z + 0.8), (x, y - 0.335, z + 1.4), 0.006, "brass", 4)
    ball(x, y - 0.34, z + 0.78, 0.055, "brass", 10, 6, (1, 0.35, 1))
    box(x - 0.25, y - 0.36, z + 1.55, x + 0.25, y, z + 2.08, "walnut", 0.02, "b", False)
    disc = [Vector((x + 0.17 * math.cos(math.tau * i / 24), y - 0.365, z + 1.81 + 0.17 * math.sin(math.tau * i / 24))) for i in range(24)]
    _emit_vc(disc, [list(range(24))], "ivory")
    tube([tuple(p) for p in disc + disc[:1]], 0.012, "brass", 5)
    rod((x, y - 0.372, z + 1.81), (x + 0.06, y - 0.372, z + 1.88), 0.007, "ebony", 4)
    rod((x, y - 0.372, z + 1.81), (x - 0.02, y - 0.372, z + 1.94), 0.005, "ebony", 4)
    flat([(x - 0.27, y - 0.36, z + 2.08), (x + 0.27, y - 0.36, z + 2.08), (x, y - 0.36, z + 2.28)], "walnut", lm=False)


def server_rack(x, y, z, w=0.7, h=2.0, deep=0.8, seed=0):
    box(x - w / 2, y - deep, z, x + w / 2, y, z + h, "graphite", 0.014, "b", False)
    rows = 11
    for k in range(rows):
        a = z + 0.1 + k * (h - 0.2) / rows
        hh = (h - 0.2) / rows - 0.02
        box(x - w / 2 + 0.05, y - deep - 0.02, a, x + w / 2 - 0.05, y - deep, a + hh, "steel" if (k + seed) % 4 else "graphite_light", 0.006, "b", False)
        for i in range(3):
            if (k * 7 + i * 3 + seed) % 5:
                rect((x - w / 2 + 0.09 + i * 0.045, y - deep - 0.022, a + hh * 0.4), X, Z, 0.022, 0.022, ("led_a", "led_b", "led_c")[(k + i + seed) % 3], False)
        for i in range(5):
            rect((x + 0.02 + i * 0.05, y - deep - 0.022, a + hh * 0.25), X, Z, 0.028, hh * 0.5, "graphite", False)


def cypress(x, y, z, h=4.0, r=0.5, mat="hedge"):
    cyl(x, y, z, z + 0.3, 0.07, "bark", 6)
    rows = [(0.15, 0.2), (0.72, 0.5), (1.0, 1.0), (0.94, 1.7), (0.72, 2.6), (0.42, 3.4), (0.14, 3.85), (0.0, 4.05)]
    rings = []
    for rr, hh in rows:
        turn = rng.random()
        rings.append([Vector((x + r * rr * (1 + (rng.random() - 0.5) * 0.22) * math.cos(turn + math.tau * i / 11), y + r * rr * (1 + (rng.random() - 0.5) * 0.22) * math.sin(turn + math.tau * i / 11), z + hh / 4.05 * h)) for i in range(11)])
    loft(rings, mat, "0")


def clipped_tree(x, y, z, h=4.4, w=1.7, deep=1.2, crown=1.9, mat="foliage"):
    """A tree trained into a box on a bare stem, the way formal gardens grow them."""
    tube([(x, y, z), (x + 0.02, y, z + h * 0.35), (x, y + 0.01, z + h - crown + 0.2)], lambda t: 0.1 - 0.035 * t, "bark", 8)
    for a in range(5):
        c, s = math.cos(a * 1.257 + 0.4), math.sin(a * 1.257 + 0.4)
        rod((x, y, z + h - crown - 0.35), (x + c * w * 0.36, y + s * deep * 0.36, z + h - crown + 0.25), 0.026, "bark", 5)
    half = Vector((w / 2, deep / 2, crown / 2))
    centre = Vector((x, y, z + h - crown / 2))
    n = 7
    for axis, side in ((1, -1), (0, 1), (0, -1), (2, 1), (2, -1), (1, 1)):
        points = []
        for j in range(n + 1):
            for i in range(n + 1):
                p = [0, 0, 0]
                p[axis] = side
                p[(axis + 1) % 3], p[(axis + 2) % 3] = (2 * i / n - 1) * side, 2 * j / n - 1
                soft = sum(abs(c) ** 7 for c in p) ** (1 / 7)
                puff = 1 + (rng.random() - 0.5) * 0.13 if 0 < i < n and 0 < j < n else 1
                points.append(centre + Vector([c / soft * puff * k for c, k in zip(p, half)]))
        _emit_vc(points, [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(n) for i in range(n)], mat)


def topiary(x, y, z, r=0.32, h=1.25, pot="stone"):
    lathe([(0.2, 0), (0.27, 0.36), (0.3, 0.38), (0.3, 0.44), (0.25, 0.44)], x, y, z, pot, 14, "0")
    lathe([(0.0, 0.42), (0.25, 0.42)][::-1], x, y, z, "soil", 10, "")
    cyl(x, y, z + 0.42, z + h - r * 0.7, 0.025, "bark", 6)
    ball(x, y, z + h, r, "hedge", 13, 9, (1, 1, 1), 0.1)


def hedge(x0, y0, x1, y1, z, h, mat="hedge"):
    """A clipped hedge: a box with a rough skin."""
    nx, ny, nz = max(2, round((x1 - x0) / 0.32)), max(1, round((y1 - y0) / 0.32)), max(2, round(h / 0.3))
    def skin(o, u, v, w, hh, a, b, n):
        points = []
        for j in range(b + 1):
            for i in range(a + 1):
                p = Vector(o) + Vector(u) * (w * i / a) + Vector(v) * (hh * j / b)
                edge = i in (0, a) or j in (0, b)
                points.append(p + Vector(n) * ((rng.random() - 0.5) * 0.07 if not edge else -0.03))
        _emit_vc(points, [[j * (a + 1) + i, j * (a + 1) + i + 1, (j + 1) * (a + 1) + i + 1, (j + 1) * (a + 1) + i] for j in range(b) for i in range(a)], mat)
    skin((x0, y0, z), X, Z, x1 - x0, h, nx, nz, -Y)
    skin((x0, y0, z + h), X, Y, x1 - x0, y1 - y0, nx, ny, Z)
    skin((x1, y0, z), Y, Z, y1 - y0, h, ny, nz, X)
    skin((x0, y1, z), -Y, Z, y1 - y0, h, ny, nz, -X)


def lamp_post(x, y, z, h=2.9, watts=55):
    lathe([(0.13, 0), (0.13, 0.08), (0.075, 0.16), (0.06, 0.45), (0.036, 0.55), (0.03, h - 0.3), (0.05, h - 0.24), (0.03, h - 0.16)], x, y, z, "iron", 10)
    globe(x, y, z + h, 0.17, watts, "glow", 14, 9)
    lathe([(0.1, 0.13), (0.06, 0.19), (0.015, 0.24)], x, y, z + h, "iron", 10, "1")
    lathe([(0.03, -0.16), (0.1, -0.14), (0.11, -0.11)], x, y, z + h, "iron", 10, "")


def picture_light(x, z, w=0.5, watts=7, y=7.0):
    tube([(x, y - 0.01, z), (x, y - 0.2, z + 0.05), (x, y - 0.26, z)], 0.009, "brass", 5)
    rod((x - w / 2, y - 0.26, z - 0.01), (x + w / 2, y - 0.26, z - 0.01), 0.026, "brass", 8, "01")
    rect((x - w / 2 + 0.02, y - 0.24, z - 0.037), X, -Y, w - 0.04, 0.034, "glow", False)
    lamp(x, y - 0.27, z - 0.05, watts, 0.05)


def fire_extinguisher(x, y, z):
    lathe([(0.075, 0), (0.08, 0.02), (0.08, 0.36), (0.06, 0.42), (0.025, 0.45), (0.025, 0.49)], x, y, z, "signal", 14)
    box(x - 0.02, y - 0.09, z + 0.49, x + 0.02, y + 0.02, z + 0.52, "ebony", 0, "", False)
    tube([(x + 0.03, y - 0.03, z + 0.49), (x + 0.1, y - 0.04, z + 0.42), (x + 0.1, y - 0.04, z + 0.2)], 0.012, "ebony", 5)
    rect((x - 0.05, y - 0.081, z + 0.14), X, Z, 0.1, 0.14, "ivory", False)


def bench(x0, x1, y, z, seat="walnut"):
    for i in range(4):
        box(x0, y - 0.2 + i * 0.1, z + 0.42, x1, y - 0.12 + i * 0.1, z + 0.46, seat, 0.008, "", False)
    for i in range(2):
        box(x0, y + 0.2, z + 0.56 + i * 0.14, x1, y + 0.23, z + 0.66 + i * 0.14, seat, 0.008, "", False)
    for x in (x0 + 0.15, x1 - 0.15):
        tube([(x, y - 0.18, z), (x, y - 0.18, z + 0.42), (x, y + 0.18, z + 0.42), (x, y + 0.24, z + 0.86)], 0.018, "iron", 5)
        rod((x, y + 0.17, z), (x, y + 0.18, z + 0.42), 0.018, "iron", 5)


def book_open(x, y, z, w=0.42):
    points = []
    for j in (0, 1):
        for i in range(9):
            t = i / 8 * 2 - 1
            points.append(Vector((x + t * w / 2, y - w * 0.33 + j * w * 0.66, z + 0.012 + 0.03 * math.sin(math.pi * abs(t)) * (1 - abs(t) * 0.4))))
    _emit_vc(points, [[i, i + 1, i + 10, i + 9] for i in range(8)], "paper")


def globe_stand(x, y, z):
    lathe([(0.18, 0), (0.16, 0.03), (0.03, 0.08), (0.025, 0.5), (0.05, 0.56)], x, y, z, "walnut", 12)
    ball(x, y, z + 0.84, 0.25, "ocean", 18, 12)
    tube([(x + 0.29 * math.cos(math.radians(a)), y, z + 0.84 + 0.29 * math.sin(math.radians(a))) for a in range(-110, 71, 15)], 0.014, "brass", 5)
