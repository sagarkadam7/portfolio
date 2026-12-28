"""The hotel, cut open. Five rooms belong to the five things Sagar built; the rest is where the guests live."""
import math
from mathutils import Vector
import kit
from kit import (GLOW, MATTE, METAL, SATIN, X, Y, Z, arc, ball, box, cyl, flat, globe, group, lamp, lathe, loft, material,
                 rect, rng, rod, state, tiles, tube, use, wall_x, ISLANDS, _emit_vc)
from props import *

WOOD, PANE, CUT, GRASS, CLOTH, STONE = 4, 5, 6, 7, 8, 9
SITE, LOBBY, STAIRS, PASSAGE, BAR, CALL, ROOM1, BATH, ROOM2, SERVER, ARCHIVE, GATE, SIGN, BOARD_A, BOARD_B, BOARD_C = range(16)
F0, C0, F1, C1, F2, C2 = 0.45, 4.15, 4.45, 7.55, 7.85, 10.85
DECALS = []  # printed things: name, the part it sits on, its first corner, width over height
PIVOTS = {}  # moving part -> pivot

for name, colour, kind in (
    # the building
    ("cut", "#e9dfcb", CUT), ("render", "#b9a98f", MATTE), ("stone", "#a59a88", STONE), ("stone_dark", "#7c7365", STONE),
    ("slate", "#343b41", SATIN), ("copper", "#51695e", SATIN), ("copper_dark", "#3d5148", SATIN), ("iron", "#1d2022", SATIN),
    ("ivory", "#e2d6bf", MATTE), ("cream", "#d6c8ad", MATTE), ("vault", "#ddd0b8", MATTE), ("plaster", "#c9bfae", MATTE),
    ("green_wall", "#3a4a3f", MATTE), ("clay_wall", "#8a6b57", MATTE), ("blue_wall", "#263a48", MATTE), ("sage_wall", "#7f8a72", MATTE),
    ("dune_wall", "#a88c74", MATTE), ("slate_wall", "#59646b", MATTE), ("hall_wall", "#cbb999", MATTE), ("tile_green", "#3f5c50", SATIN), ("tile_ivory", "#ddd5c4", SATIN),
    ("marble_a", "#d8cdb9", SATIN), ("marble_b", "#27332d", SATIN), ("terrazzo", "#a89d8b", SATIN), ("passage_wall", "#39443f", MATTE),
    # wood, metal, cloth
    ("walnut", "#5d3e29", WOOD), ("walnut_dark", "#3c281b", WOOD), ("oak", "#8a6442", WOOD), ("oak_dark", "#6b4a31", WOOD), ("ebony", "#141314", SATIN), ("brass", "#b3925f", METAL),
    ("graphite", "#22262a", SATIN), ("graphite_light", "#3b4147", SATIN), ("steel", "#5a6269", METAL),
    ("leather", "#6b2f22", SATIN), ("velvet", "#36453d", CLOTH), ("runner", "#6d2a23", CLOTH), ("carpet", "#4c5a4c", CLOTH), ("linen", "#e4dcca", CLOTH),
    ("throw_rust", "#9a5a38", CLOTH), ("throw_blue", "#3d5567", CLOTH), ("curtain_green", "#40584a", CLOTH), ("curtain_rust", "#8a4f35", CLOTH), ("curtain_blue", "#364b5a", CLOTH), ("curtain_sand", "#b59c78", CLOTH),
    ("rug_red", "#6a3027", CLOTH), ("rug_sand", "#c0a67d", CLOTH), ("rug_ink", "#28353c", CLOTH), ("rug_moss", "#4d5a41", CLOTH),
    ("tan", "#a06f42", SATIN), ("ink", "#2b3640", SATIN), ("paper", "#ece4d2", MATTE), ("porcelain", "#ece7dc", SATIN), ("foam", "#f2efe8", MATTE), ("mirror", "#7f8e92", METAL),
    ("signal", "#9c2f22", SATIN), ("coffee", "#3a2419", SATIN), ("amber", "#c47a2c", SATIN), ("jade", "#2f6a50", SATIN), ("ocean", "#3f6069", SATIN),
    ("bottle_a", "#8a4a1e", SATIN), ("bottle_b", "#2f5138", SATIN), ("bottle_c", "#c9a25a", SATIN), ("bottle_d", "#6e2a24", SATIN),
    ("book_a", "#592a23", MATTE), ("book_b", "#33473a", MATTE), ("book_c", "#8c7047", MATTE), ("book_d", "#2c3b48", MATTE), ("book_e", "#b6a88b", MATTE),
    # outside
    ("grass", "#4c5638", GRASS), ("grass_b", "#434d32", GRASS), ("hedge", "#394731", GRASS), ("foliage", "#465537", GRASS), ("foliage_light", "#5c6b38", GRASS), ("leaf", "#3f6340", SATIN), ("leaf_light", "#64804a", SATIN),
    ("gravel", "#8f8370", STONE), ("soil", "#33261d", MATTE), ("bark", "#4d3b2c", MATTE), ("terracotta", "#a35f3d", MATTE), ("plinth", "#1a1c1d", SATIN), ("plinth_edge", "#24201c", WOOD),
    # things that shine
    ("glow", "#ffd9a0", GLOW), ("shade_lit", "#e9b878", GLOW), ("lampshade", "#33463b", SATIN), ("shade_in", "#ffdca6", GLOW), ("pane", "#8fa3b5", PANE), ("warm_pane", "#f0b469", GLOW),
    ("neon", "#ffd49a", GLOW), ("led_a", "#7fe0a0", GLOW), ("led_b", "#f2b45c", GLOW), ("led_c", "#7fd0e0", GLOW), ("gate_lamp", "#c43c2a", GLOW), ("ready_lamp", "#57d08a", GLOW),
    ("clock_face", "#f3e3c0", GLOW), ("exit_sign", "#3fae78", GLOW), ("voice", "#ffcf87", GLOW), ("screen", "#9fd8c2", GLOW), ("emergency", "#ff4a30", GLOW),
    ("stripe", "#942f26", SATIN), ("decal", "#ffffff", MATTE),
):
    material(name, colour, kind)


# ---------- helpers ----------
def decal(name, o, u, v, w, h):
    o, u, v = Vector(o), Vector(u), Vector(v)
    nx, ny = max(1, round(w / 0.24)), max(1, round(h / 0.24))
    if w < 0.7:
        nx = ny = 1
    DECALS.append((name, state["group"], len(group().vc["v"]), w / h, nx, ny))
    _emit_vc([o + u * (w * i / nx) + v * (h * j / ny) for j in range(ny + 1) for i in range(nx + 1)],
             [[j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i] for j in range(ny) for i in range(nx)], "decal")


def mover(name, pivot=(0, 0, 0)):
    PIVOTS[name] = pivot
    return use(group="mv:" + name)


def sheet(path, y0, y1, mat, flip=False, rows=1):
    """A curved surface: a profile in x-z swept along y, on one island."""
    out = group().lm
    base, m, isl = len(out["v"]), state["m"], len(ISLANDS)
    run = [0.0]
    for a, b in zip(path, path[1:]):
        run.append(run[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    ISLANDS.append((run[-1], y1 - y0, state["density"], state["page"]))
    n = len(path)
    for j in range(rows + 1):
        y = y0 + (y1 - y0) * j / rows
        for (px, pz), s in zip(path, run):
            out["v"].append(m @ Vector((px, y, pz)))
            out["uv"].append((isl, s, y - y0))
    for j in range(rows):
        for i in range(n - 1):
            k = base + j * n + i
            face = [k, k + 1, k + n + 1, k + n]
            out["f"].append(face[::-1] if flip else face)
            out["mat"].append(mat)
            out["zone"].append(state["zone"])


def back(x0, x1, z0, z1, mat, y=7.0):
    rect((x0, y, z0), X, Z, x1 - x0, z1 - z0, mat, True)


def floor(x0, x1, z, mat, y0=0.0, y1=7.0):
    rect((x0, y0, z), X, Y, x1 - x0, y1 - y0, mat, True)


def ceiling(x0, x1, z, mat, y0=0.0, y1=7.0):
    rect((x0, y1, z), X, -Y, x1 - x0, y1 - y0, mat, True)


def door_trim(x, side, y0, y1, z0, z1, mat="walnut", t=0.09):
    a, b = (x, x + 0.035) if side > 0 else (x - 0.035, x)
    off = "l" if side > 0 else "r"
    box(a, y0 - t, z0, b, y0, z1 + t, mat, 0.008, off + "d", False)
    box(a, y1, z0, b, y1 + t, z1 + t, mat, 0.008, off + "d", False)
    box(a, y0, z1, b, y1, z1 + t, mat, 0.008, off + "fb", False)


def side_skirt(x, side, z, mat, y0, y1, h=0.16):
    a, b = (x, x + 0.03) if side > 0 else (x - 0.03, x)
    box(a, y0, z, b, y1, z + h, mat, 0.008, ("l" if side > 0 else "r") + "bd", False)


# ---------- the shell ----------
def shell():
    with use(zone=SITE):
        # outer walls, cut
        for x in (-0.3, 22.0):
            rect((x, 0, 0.0), X, Z, 0.3, C0, "cut", True)
            rect((x, 0, F1), X, Z, 0.3, C1 - F1, "cut", True)
        for z in (C0, C1):
            rect((-0.3, 0, z), X, Z, 22.6, 0.3, "cut", True)
        rect((22.0, 0, F2), X, Z, 0.3, 9.75 - F2, "cut", True)

        # the side that faces the gate
        rect((-0.3, 7.3, 0), -Y, Z, 7.3 - 4.0, 8.6, "render", True)
        rect((-0.3, 2.6, 0), -Y, Z, 2.6, 8.6, "render", True)
        rect((-0.3, 4.0, F0 + 2.55), -Y, Z, 1.4, 8.6 - F0 - 2.55, "render", True)
        for z in (F0 - 0.05, C0 + 0.02, C1 + 0.02):
            box(-0.38, 0, z, -0.3, 7.3, z + 0.2, "stone", 0.02, "rb", False)
        box(-0.52, 0, 8.4, -0.3, 7.34, 8.62, "stone", 0.03, "r", False)
        for k in range(16):
            z = F0 + 0.18 + k * 0.5
            if abs(z - C0) > 0.3 and abs(z - C1) > 0.3 and z < 8.0:
                box(-0.345, 0, z, -0.3, 0.42 if k % 2 else 0.62, z + 0.46, "stone", 0.012, "rf", False)
        for z0, z1, spots in ((1.5, 3.3, ((0.95, 1.95), (4.75, 6.05))), (5.15, 7.05, ((0.95, 1.95), (2.75, 3.85), (4.75, 6.05)))):
            for a, b in spots:
                rect((-0.31, b, z0), -Y, Z, b - a, z1 - z0, "warm_pane", False, 9)
                box(-0.36, a - 0.09, z1, -0.3, b + 0.09, z1 + 0.14, "stone", 0.015, "r", False)
                box(-0.42, a - 0.12, z0 - 0.1, -0.3, b + 0.12, z0, "stone", 0.015, "r", False)
                box(-0.345, (a + b) / 2 - 0.025, z0, -0.3, (a + b) / 2 + 0.025, z1, "ivory", 0, "rud", False)
                for t in (0.36, 0.7):
                    box(-0.345, a, z0 + (z1 - z0) * t - 0.02, -0.3, b, z0 + (z1 - z0) * t + 0.02, "ivory", 0, "rfb", False)
                for s in (a - 0.09, b):
                    box(-0.35, s, z0, -0.3, s + 0.09, z1, "stone", 0.012, "rud", False)

        # side door: canopy, steps, lantern
        for i in range(3):
            box(-0.3 - 0.36 * (3 - i), 2.45, 0, -0.3, 4.15, 0.15 * (i + 1), "stone", 0.02, "rd")
        box(-1.35, 2.35, F0 + 2.75, -0.3, 4.25, F0 + 2.86, "copper", 0.02, "r")
        for y in (2.42, 4.18):
            rod((-1.28, y, F0 + 2.8), (-0.32, y, F0 + 3.5), 0.014, "brass", 5)
        for y in (2.2, 4.4):
            box(-0.44, y - 0.05, 2.35, -0.3, y + 0.05, 2.45, "iron", 0.01, "r", False)
            globe(-0.5, y, 2.6, 0.1, 13)
        # frame of the side door, seen from both sides
        for y0, y1 in ((2.5, 2.6), (4.0, 4.1)):
            box(-0.36, y0, F0, 0.05, y1, F0 + 2.65, "walnut", 0.015, "d", False)
        box(-0.36, 2.6, F0 + 2.55, 0.05, 4.0, F0 + 2.65, "walnut", 0.015, "fb", False)
        with use(at=(-0.04, 2.62, F0, 28)):
            box(-0.03, 0, 0.01, 0.03, 0.66, 2.5, "walnut", 0.012, "d", False)
            for a, b in ((0.2, 1.0), (1.15, 2.3)):
                box(-0.045, 0.12, a, 0.045, 0.54, b, "walnut_dark", 0.01, "", False)
            ball(-0.07, 0.58, 1.1, 0.035, "brass", 8, 6)

    # inner walls: left paint, right paint, doors
    low, high = F0 + 2.25, F1 + 2.2
    with use(zone=LOBBY):
        wall_x(6.4, 6.55, 0, 7, F0, C0, "green_wall", "hall_wall", [(0.5, 6.3, F0, F0 + 2.95)])
        door_trim(6.4, -1, 0.5, 6.3, F0, F0 + 2.95, "walnut", 0.12)
        door_trim(6.55, 1, 0.5, 6.3, F0, F0 + 2.95, "ivory", 0.12)
    with use(zone=PASSAGE):
        wall_x(12.0, 12.15, 0, 7, F0, C0, "hall_wall", "passage_wall", [(0.7, 1.85, F0, low)])
        door_trim(12.0, -1, 0.7, 1.85, F0, low)
        door_trim(12.15, 1, 0.7, 1.85, F0, low, "ivory")
        wall_x(14.65, 14.8, 0, 7, F0, C0, "passage_wall", "blue_wall", [(0.7, 1.85, F0, low)])
        door_trim(14.65, -1, 0.7, 1.85, F0, low, "ivory")
        door_trim(14.8, 1, 0.7, 1.85, F0, low)
    with use(zone=CALL):
        wall_x(6.4, 6.55, 0, 7, F1, C1, "clay_wall", "hall_wall", [(0.7, 1.75, F1, high)])
        door_trim(6.4, -1, 0.7, 1.75, F1, high)
        door_trim(6.55, 1, 0.7, 1.75, F1, high)
    with use(zone=ROOM1):
        wall_x(12.0, 12.15, 0, 7, F1, C1, "hall_wall", "sage_wall", [(0.7, 1.75, F1, high)])
        door_trim(12.0, -1, 0.7, 1.75, F1, high)
        door_trim(12.15, 1, 0.7, 1.75, F1, high)
        wall_x(16.4, 16.55, 0, 7, F1, C1, "sage_wall", "tile_ivory", [(0.7, 1.6, F1, high)])
        door_trim(16.4, -1, 0.7, 1.6, F1, high)
    with use(zone=ROOM2):
        wall_x(18.4, 18.55, 0, 7, F1, C1, "tile_ivory", "dune_wall", [(0.7, 1.6, F1, high)])
        door_trim(18.55, 1, 0.7, 1.6, F1, high)
    with use(zone=SERVER):
        wall_x(6.4, 6.55, 0, 7, F2, C2, "slate_wall", "hall_wall", [(0.7, 1.75, F2, F2 + 2.2)])
        door_trim(6.4, -1, 0.7, 1.75, F2, F2 + 2.2)
        door_trim(6.55, 1, 0.7, 1.75, F2, F2 + 2.2)
    with use(zone=ARCHIVE):
        wall_x(11.85, 12.15, 0, 7, F2, 9.75, "hall_wall", "vault", [(0.7, 1.95, F2, F2 + 1.75)])
        door_trim(11.85, -1, 0.7, 1.95, F2, F2 + 1.75)
        door_trim(12.15, 1, 0.7, 1.95, F2, F2 + 1.75)


def roof():
    with use(zone=SITE):
        # left: a mansard in slate
        outer = [(-0.3, 8.6), (-0.2, 9.15), (0.02, 9.75), (0.36, 10.35), (0.84, 10.85), (1.3, 11.15)]
        inner = [(0.0, 8.6), (0.08, 9.05), (0.28, 9.62), (0.6, 10.14), (1.02, 10.6), (1.3, 10.85)]
        flat([(x, 0, z) for x, z in [(0.0, F2), (0.0, 8.6), *inner[1:], (12.0, 10.85), (12.0, 11.15), *outer[::-1], (-0.3, F2)]], "cut")
        sheet(outer[::-1], 0, 7.3, "slate")
        for (x0, z0), (x1, z1) in zip(outer, outer[1:]):
            for k in range(2):
                a, b = x0 + (x1 - x0) * k / 2, z0 + (z1 - z0) * k / 2
                rod((a - 0.012, 0, b), (a - 0.012, 7.3, b), 0.016, "slate", 4, step=3)
        rect((1.3, 0, 11.15), X, Y, 5.1, 7.3, "stone_dark", True)
        rect((6.4, 0, 11.15), X, Y, 5.45, 7.3, "stone_dark", True)
        box(1.24, 0.02, 11.15, 6.5, 0.16, 11.4, "copper_dark", 0.02, "d", False)
        box(1.24, 7.1, 11.15, 6.5, 7.3, 11.5, "copper_dark", 0.02, "d", False)
        for x, y in ((1.9, 5.6), (5.7, 6.2)):
            box(x - 0.36, y - 0.3, 11.15, x + 0.36, y + 0.3, 12.35, "render", 0.02, "d", False)
            box(x - 0.42, y - 0.36, 12.35, x + 0.42, y + 0.36, 12.47, "stone", 0.02, "", False)
            for s in (-0.17, 0.17):
                lathe([(0.1, 0), (0.08, 0.28), (0.1, 0.32), (0.07, 0.32)], x + s, y, 12.47, "terracotta", 10, "")

        # right: the vault over the archive
        cx, cz = 17.075, 9.75
        n = 34
        top = [(cx + 5.225 * math.cos(math.pi * i / n), cz + 3.2 * math.sin(math.pi * i / n)) for i in range(n + 1)]
        under = [(cx + 4.925 * math.cos(math.pi * i / n), cz + 2.9 * math.sin(math.pi * i / n)) for i in range(n + 1)]
        flat([(x, 0, z) for x, z in top] + [(x, 0, z) for x, z in under[::-1]], "cut")
        sheet(top[::-1], 0, 7.3, "copper")
        for i in range(1, n, 2):
            x, z = top[i]
            tube([(x, 0, z + 0.012), (x, 7.3, z + 0.012)], 0.028, "copper_dark", 4)
        flat([(x, 7.3, z) for x, z in top][::-1], "copper_dark")
        # a glass lantern along the ridge
        box(16.2, 1.0, 12.86, 17.95, 6.2, 13.12, "copper_dark", 0.02, "d", False)
        for s in (-1, 1):
            flat([(cx + s * 0.82, 1.05, 13.12), (cx + s * 0.82, 6.15, 13.12), (cx, 6.15, 13.72), (cx, 1.05, 13.72)][::(1 if s > 0 else -1)], "warm_pane", lm=False)
        for y in (1.05, 6.15):
            tri = [(cx - 0.82, y, 13.12), (cx + 0.82, y, 13.12), (cx, y, 13.72)]
            flat(tri if y < 2 else tri[::-1], "warm_pane", lm=False)
        for i in range(9):
            y = 1.05 + 5.1 * i / 8
            for s in (-1, 1):
                rod((cx + s * 0.84, y, 13.12), (cx, y, 13.75), 0.022, "copper_dark", 4)
        rod((cx, 0.98, 13.75), (cx, 6.22, 13.75), 0.035, "copper_dark", 6)

    # the middle: a clock tower
    with use(zone=SIGN):
        x0, x1, y0, y1, z0, z1 = 7.55, 10.85, 1.4, 4.7, 11.15, 14.3
        rect((x0, y0, z0), X, Z, x1 - x0, z1 - z0, "render", True)
        rect((x0, y1, z0), -Y, Z, y1 - y0, z1 - z0, "render", True)
        rect((x1, y0, z0), Y, Z, y1 - y0, z1 - z0, "render", True)
        rect((x1, y1, z0), -X, Z, x1 - x0, z1 - z0, "render", True)
        for x in (x0, x1 - 0.34):
            for k in range(6):
                w = 0.34 if k % 2 else 0.5
                a = x if x == x0 else x1 - w
                box(a, y0 - 0.04, z0 + 0.12 + k * 0.5, a + w, y0, z0 + 0.58 + k * 0.5, "stone", 0.012, "b", False)
        box(x0 - 0.12, y0 - 0.12, z1, x1 + 0.12, y1 + 0.12, z1 + 0.2, "stone", 0.03, "d", False)
        box(x0 - 0.05, y0 - 0.06, z0, x1 + 0.05, y0, z0 + 0.12, "stone", 0.02, "bd", False)
        c, r = ((x0 + x1) / 2, 12.85), 1.02
        disc = lambda rr, y: [Vector((c[0] + rr * math.cos(math.tau * i / 40), y, c[1] + rr * math.sin(math.tau * i / 40))) for i in range(40)]
        _emit_vc(disc(r, y0 - 0.06), [list(range(40))], "clock_face")
        loft([[p for p in disc(r + 0.14, y0)], [p for p in disc(r + 0.14, y0 - 0.1)], [p for p in disc(r + 0.05, y0 - 0.13)], [p for p in disc(r - 0.02, y0 - 0.06)]], "brass")
        for i in range(12):
            a = math.tau * i / 12
            p = Vector((c[0] + math.sin(a) * r * 0.84, y0 - 0.07, c[1] + math.cos(a) * r * 0.84))
            q = Vector((c[0] + math.sin(a) * r * (0.7 if i % 3 == 0 else 0.76), y0 - 0.07, c[1] + math.cos(a) * r * (0.7 if i % 3 == 0 else 0.76)))
            rod(p, q, 0.03 if i % 3 == 0 else 0.018, "ebony", 4)
        with mover("minute", (c[0], y0 - 0.1, c[1])):
            flat([(c[0] - 0.035, y0 - 0.1, c[1] - 0.18), (c[0] + 0.035, y0 - 0.1, c[1] - 0.18), (c[0] + 0.012, y0 - 0.1, c[1] + r * 0.8), (c[0] - 0.012, y0 - 0.1, c[1] + r * 0.8)], "ebony", lm=False)
        with mover("hour", (c[0], y0 - 0.09, c[1])):
            flat([(c[0] - 0.05, y0 - 0.09, c[1] - 0.14), (c[0] + 0.05, y0 - 0.09, c[1] - 0.14), (c[0] + 0.02, y0 - 0.09, c[1] + r * 0.54), (c[0] - 0.02, y0 - 0.09, c[1] + r * 0.54)], "ebony", lm=False)
        ball(c[0], y0 - 0.11, c[1], 0.055, "brass", 10, 6)
        lamp(c[0], y0 - 0.7, c[1], 16, 0.4)
        # roof of the tower and its flag
        rows = [(1.86, 0), (1.62, 0.28), (1.2, 0.95), (0.86, 1.5), (0.4, 1.95), (0.1, 2.12)]
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        square = lambda s, z: [Vector((mx + s * a, my + s * b, z)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for (s0, h0), (s1, h1) in zip(rows, rows[1:]):
            a, b = square(s0, z1 + 0.2 + h0), square(s1, z1 + 0.2 + h1)
            for i in range(4):
                _emit_vc([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], [[0, 1, 2, 3]], "slate")
        lathe([(0.12, 0), (0.05, 0.12), (0.09, 0.22), (0.02, 0.32), (0.018, 1.9), (0.045, 1.94), (0.0, 2.0)], mx, my, z1 + 2.28, "brass", 8, "")
        wave = [Vector((mx + 0.03 + i * 0.13, my + 0.07 * math.sin(i * 0.9), z1 + 3.55 - 0.02 * i + j * 0.62)) for j in (0, 1) for i in range(9)]
        front = [[i, i + 1, i + 10, i + 9] for i in range(8)]
        _emit_vc(wave, front, "stripe", True)

        # HOTEL, on its scaffold
        for i, ch in enumerate("HOTEL"):
            letter(ch, 1.75 + i * 0.98, 1.0, 11.95, 1.45, 0.78)
        for z in (11.8, 13.5):
            rod((1.5, 1.22, z), (6.6, 1.22, z), 0.028, "iron", 5)
        for i in range(6):
            x = 1.6 + i * 0.98
            rod((x, 1.22, 11.15), (x, 1.22, 13.6), 0.026, "iron", 5)
            rod((x, 1.22, 13.3), (x, 2.3, 11.15), 0.02, "iron", 5)
            if i < 5:
                rod((x, 1.24, 11.2), (x + 0.98, 1.24, 11.8), 0.014, "iron", 4)
        for i in range(5):
            lamp(2.14 + i * 0.98, 0.62, 12.6, 9, 0.3)


def letter(ch, x, y, z, h, w, t=0.2, deep=0.16):
    """A sign letter: a glowing face in a dark tray."""
    parts = {
        "H": [(0, 0, t, h), (w - t, 0, w, h), (t, h / 2 - t / 2, w - t, h / 2 + t / 2)],
        "T": [(w / 2 - t / 2, 0, w / 2 + t / 2, h - t), (0, h - t, w, h)],
        "E": [(0, 0, t, h), (t, 0, w, t), (t, h - t, w, h), (t, h / 2 - t / 2, w * 0.86, h / 2 + t / 2)],
        "L": [(0, 0, t, h), (t, 0, w, t)],
    }
    if ch == "O":
        def oval(rx, rz, yy):
            return [Vector((x + w / 2 + rx * math.cos(math.tau * i / 28), yy, z + h / 2 + rz * math.sin(math.tau * i / 28))) for i in range(28)]
        a, b = oval(w / 2 + 0.02, h / 2, y), oval(w / 2 + 0.02 - t, h / 2 - t, y)
        _emit_vc(a + b, [[i, (i + 1) % 28, 28 + (i + 1) % 28, 28 + i] for i in range(28)], "neon")
        loft([oval(w / 2 + 0.02, h / 2, y + deep), a], "iron")
        loft([b, oval(w / 2 + 0.02 - t, h / 2 - t, y + deep)], "iron")
        return
    for x0, z0, x1, z1 in parts[ch]:
        rect((x + x0, y, z + z0), X, Z, x1 - x0, z1 - z0, "neon", False)
        box(x + x0, y + 0.004, z + z0, x + x1, y + deep, z + z1, "iron", 0, "fb", False)


# ---------- rooms ----------
def lobby():
    with use(zone=LOBBY):
        tiles((0, 0, F0), X, Y, 6.4, 7, 13, 14, ("marble_a", "marble_b"))
        back(0, 6.4, F0, C0, "green_wall")
        ceiling(0, 6.4, C0, "cream")
        for a, b, lo, hi in ((0, 2.6, F0, C0), (4.0, 7, F0, C0), (2.6, 4.0, F0 + 2.55, C0)):
            rect((0, a, lo), Y, Z, b - a, hi - lo, "green_wall", True)
        wainscot(0, 6.4, F0, 1.15, "walnut")
        cornice(0, 6.4, C0, "ivory")
        cornice_side(0, 1, C0, "ivory")
        cornice_side(6.4, -1, C0, "ivory")
        # reception
        box(1.0, 4.55, F0, 5.0, 5.15, F0 + 1.02, "walnut", 0.02, "d")
        box(0.92, 4.46, F0 + 1.02, 5.08, 5.22, F0 + 1.09, "marble_b", 0.018, "", None)
        for i in range(6):
            a = 1.08 + i * 0.645
            box(a, 4.525, F0 + 0.18, a + 0.57, 4.55, F0 + 0.9, "walnut", 0.018, "b", False)
        rod((1.0, 4.42, F0 + 0.17), (5.0, 4.42, F0 + 0.17), 0.022, "brass", 8, "01")
        for x in (1.1, 2.35, 3.65, 4.9):
            rod((x, 4.42, F0 + 0.17), (x, 4.55, F0 + 0.17), 0.012, "brass", 5)
        # wall of keys
        box(1.3, 6.74, F0 + 1.25, 4.7, 6.98, F0 + 3.05, "walnut_dark", 0.015, "b")
        for r in range(4):
            for c in range(9):
                a, b = 1.36 + c * 0.365, F0 + 1.31 + r * 0.425
                rect((a, 6.735, b), X, Z, 0.33, 0.385, "walnut_dark", False)
                box(a - 0.014, 6.6, b - 0.02, a + 0.345, 6.74, b, "oak", 0, "bd", False)
                box(a - 0.02, 6.6, b, a - 0.002, 6.74, b + 0.39, "oak", 0, "bdu", False)
                if (r * 5 + c * 3) % 7:
                    rod((a + 0.165, 6.7, b + 0.27), (a + 0.165, 6.7, b + 0.13), 0.011, "brass", 4)
                    ball(a + 0.165, 6.7, b + 0.1, 0.03, "brass", 7, 5, (1, 0.5, 1))
                elif c % 2:
                    box(a + 0.08, 6.64, b + 0.01, a + 0.25, 6.7, b + 0.24, "paper", 0, "bd", False)
        box(4.7, 6.6, F0 + 1.25, 4.72, 6.98, F0 + 3.05, "oak", 0, "b", False)
        box(1.22, 6.56, F0 + 3.03, 4.78, 6.98, F0 + 3.13, "walnut", 0.02, "b", False)
        decal("reception", (2.35, 6.555, F0 + 3.17), X, Z, 1.3, 0.24)
        # on the desk
        lathe([(0.055, 0), (0.05, 0.012), (0.05, 0.02), (0.02, 0.045), (0.008, 0.06), (0.012, 0.07)], 2.5, 4.72, F0 + 1.09, "brass", 12)
        table_lamp(1.35, 4.82, F0 + 1.09, 9)
        table_lamp(4.65, 4.82, F0 + 1.09, 9)
        book_open(3.4, 4.8, F0 + 1.09, 0.4)
        box(3.85, 4.72, F0 + 1.09, 4.12, 4.95, F0 + 1.13, "book_a", 0.006, "d", False)
        # the rest of the room
        chandelier(3.2, 2.9, 3.2, C0, 80)
        rug(1.55, 1.7, 4.85, 3.9, F0, ("rug_red", "rug_sand", "rug_red", "rug_ink"))
        armchair(0.72, 5.2, F0, 62)
        armchair(0.8, 1.85, F0, 60)
        round_table(0.62, 0.98, F0, 0.3, 0.55)
        cup(0.6, 0.9, F0 + 0.56)
        plant(0.5, 6.42, F0, 2.0, "terracotta", 13, 0.62)
        grandfather_clock(5.72, 6.95, F0)
        luggage_cart(5.6, 3.9, F0, 72)
        sconce(0.72, F0 + 2.35, 8)
        sconce(5.72, F0 + 2.75, 8)


def flight(x0, x1, y0, y1, z0, n, rise, zone=STAIRS):
    """n risers climbing from x0 to x1."""
    run = (x1 - x0) / (n - 1)
    s = 1 if run > 0 else -1
    for i in range(n):
        x = x0 + run * i
        z = z0 + rise * i
        o = (x, y1, z) if s > 0 else (x, y0, z)
        rect(o, -Y * s, Z, y1 - y0, rise - 0.03, "ivory", False, 9)
        rect((x - 0.004 * s, o[1] - 0.14 * s, z), -Y * s, Z, y1 - y0 - 0.28, rise, "runner", False, 9)
        if i < n - 1:
            a, b = sorted((x - 0.025 * s, x + run))
            box(a, y0, z + rise - 0.035, b, y1, z + rise, "oak", 0.006, "bd", False)
            rect((a, y0 + 0.14, z + rise + 0.004), X, Y, b - a, y1 - y0 - 0.28, "runner", False, 9)
            rod((x + run / 2, y0 + 0.05, z + rise), (x + run / 2, y0 + 0.05, z + rise + 0.88), 0.011, "iron", 4)
    d = Vector((x1 - x0, 0, rise * (n - 1)))
    end = z0 + rise * (n - 1)
    low = 0.34
    side = [(x0, y0, z0 + rise - low), (x1, y0, end + rise - low), (x1, y0, end + rise - 0.03), (x0, y0, z0 + rise - 0.03)]
    flat(side if s > 0 else side[::-1], "ivory", lm=False)
    under = [(x0, y0, z0 + rise - low), (x0, y1, z0 + rise - low), (x1, y1, end + rise - low), (x1, y0, end + rise - low)]
    flat(under if s > 0 else under[::-1], "cream", lm=False)
    rod((x0, y0 + 0.05, z0 + rise + 0.86), (x1, y0 + 0.05, end + rise + 0.86), 0.03, "walnut", 7)


def stairs():
    with use(zone=STAIRS):
        void = [(6.55, 2.9), (9.75, 2.9), (9.75, 5.75), (6.55, 5.75)]
        with use(zone=STAIRS):
            tiles((6.55, 0, F0), X, Y, 5.45, 7, 11, 14, ("marble_b", "marble_a"))
        for z, top in ((F1, "oak"), (F2, "oak")):
            flat([(6.55, 0, z), (12.0, 0, z), (12.0, 7, z), (6.55, 7, z)], top, [[(x, y, z) for x, y in void]])
            flat([(6.55, 0, z - 0.3), (6.55, 7, z - 0.3), (12.0, 7, z - 0.3), (12.0, 0, z - 0.3)], "cream", [[(x, y, z - 0.3) for x, y in void]])
            rect((9.75, 2.9, z - 0.3), -X, Z, 3.2, 0.3, "ivory", True)
            rect((6.55, 5.75, z - 0.3), X, Z, 3.2, 0.3, "ivory", True)
            rect((9.75, 5.75, z - 0.3), -Y, Z, 2.85, 0.3, "ivory", True)
            # runner carpet and railing on the landing
            rect((6.55, 0.75, z + 0.012), X, Y, 5.45, 1.1, "runner", False)
            rod((6.55, 2.84, z + 0.92), (9.8, 2.84, z + 0.92), 0.03, "walnut", 7)
            for i in range(17):
                rod((6.65 + i * 0.194, 2.84, z), (6.65 + i * 0.194, 2.84, z + 0.92), 0.011, "iron", 4)
        for z0, z1, n in ((F0, F1, 12), (F1, F2, 10)):
            rise = (z1 - z0) / (2 * n)
            mid = z0 + rise * n
            flight(9.75, 7.75, 3.0, 4.2, z0, n, rise)
            flight(7.75, 9.75, 4.45, 5.65, mid, n, rise)
            box(6.55, 3.0, mid - 0.2, 7.75, 5.65, mid, "oak", 0.012, "lb")
            rod((6.6, 3.05, mid + 0.86), (7.75, 3.05, mid + 0.86), 0.03, "walnut", 7)
            for i in range(5):
                rod((6.7 + i * 0.22, 3.05, mid), (6.7 + i * 0.22, 3.05, mid + 0.86), 0.011, "iron", 4)
        # wall behind, all three floors
        for z0, z1 in ((F0, C0), (F1, C1), (F2, C2)):
            back(6.55, 12.0, z0, z1, "hall_wall")
            skirting(6.55, 12.0, z0, "walnut")
            cornice(6.55, 12.0, z1, "ivory")
        ceiling(6.55, 12.0, C2, "cream")
        window(7.75, 9.15, 5.0, 7.0, cols=2, rows=3)
        window(7.75, 9.15, 8.5, 10.3, cols=2, rows=3)
        picture(8.45, 2.75, 1.15, 0.85, "ocean")
        picture_light(8.45, 3.32, 0.6, 8)
        # lights on each landing
        for z in (C0, C1, C2):
            opal(8.7, 1.35, z - 0.62, z, 30, 0.15)
        for z in (F1, F2):
            sconce(7.2, z + 1.95, 8)
            sconce(9.9, z + 1.95, 8)
        plant(6.95, 6.4, F1, 1.4, "terracotta", 9, 0.4)
        plant(6.95, 6.4, F2, 1.5, "stone", 9, 0.4)
        lift()


def lift():
    x0, x1, y0, y1 = 10.5, 11.8, 3.3, 4.6
    lo, hi = F0, C2
    for x in (x0, x1):
        for y in (y0, y1):
            box(x - 0.03, y - 0.03, lo, x + 0.03, y + 0.03, hi, "brass", 0.006, "ud", False, None, 1.6)
    for z in (F0 + 0.02, C0 - 0.06, F1 + 0.02, C1 - 0.06, F2 + 0.02, C2 - 0.06, F0 + 2.3, F1 + 2.15, F2 + 2.15):
        rod((x0, y0, z), (x1, y0, z), 0.022, "brass", 5, step=9)
        rod((x0, y0, z), (x0, y1, z), 0.022, "brass", 5, step=9)
    for i in range(1, 9):
        x = x0 + (x1 - x0) * i / 9
        for a, b in ((F0, C0), (F1, C1), (F2, C2)):
            rod((x, y0, a), (x, y0, b), 0.007, "brass", 3, step=1.8)
    for i in range(1, 7):
        y = y0 + (y1 - y0) * i / 7
        for a, b in ((F0, C0), (F1, C1), (F2, C2)):
            rod((x0, y, a), (x0, y, b), 0.007, "brass", 3, step=1.8)
    with mover("lift", (11.15, 3.95, F1)):
        z = F1
        a, b, c, d = x0 + 0.08, x1 - 0.08, y0 + 0.08, y1 - 0.08
        box(a, c, z, b, d, z + 0.08, "walnut", 0.01, "", False)
        box(a, c, z + 2.14, b, d, z + 2.24, "brass", 0.02, "", False)
        rect((a, d, z + 0.08), X, Z, b - a, 2.06, "oak", False)
        rect((a, c, z + 0.08), Y, Z, d - c, 2.06, "walnut", False)
        rect((b, d, z + 0.08), -Y, Z, d - c, 2.06, "walnut", False)
        rect((a, d, z + 0.08), -Y, Z, d - c, 2.06, "walnut", False)
        rod((a, d - 0.05, z + 1.0), (b, d - 0.05, z + 1.0), 0.018, "brass", 6)
        ball((a + b) / 2, (c + d) / 2, z + 2.08, 0.1, "glow", 12, 6, (1, 1, 0.5))
        tube([(11.15, 3.95, z + 2.24), (11.15, 3.95, z + 2.5)], 0.03, "iron", 6)
    lamp(11.15, 3.2, F1 + 1.9, 8, 0.1)


def passage():
    """The defibrillator lives here."""
    with use(zone=PASSAGE):
        y = 3.0
        floor(12.15, 14.65, F0, "terrazzo", 0, y)
        ceiling(12.15, 14.65, C0, "ivory", 0, y)
        cx, z0 = 13.4, F0 + 1.17  # cabinet, middle and foot
        with use(density=2.6):
            back(12.15, 14.65, F0, C0, "passage_wall", y)
        box(12.15, y - 0.05, F0, 14.65, y, F0 + 0.95, "walnut", 0.01, "blrd", True)
        for i in range(4):
            a = 12.2 + i * 0.61
            box(a + 0.05, y - 0.07, F0 + 0.2, a + 0.56, y - 0.05, F0 + 0.84, "walnut", 0.012, "b", False)
        box(12.15, y - 0.09, F0 + 0.95, 14.65, y, F0 + 1.0, "brass", 0.012, "blr", False)
        cornice(12.15, 14.65, C0, "ivory", y)
        opal(13.4, 1.2, C0 - 0.6, C0, 26, 0.15)
        fire_extinguisher(14.3, y - 0.16, F0 + 0.02)
        aed(cx, y, z0)
        # way out, above the door
        box(14.5, 1.0, F0 + 2.42, 14.62, 1.55, F0 + 2.62, "exit_sign", 0.01, "", False)
        decal("aed_sign", (cx - 0.18, y - 0.012, z0 + 0.8), X, Z, 0.36, 0.36)


def rounded(w, h, r, y, n=5, cx=0.0, cz=0.0):
    points = []
    for a, b, start in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            t = math.radians(start + 90 * i / n)
            points.append(Vector((cx + a + r * math.cos(t), y, cz + b + r * math.sin(t))))
    return points


def slab_y(w, h, r, y0, y1, soft, mat, face=None, cx=0.0, cz=0.0, n=5):
    """A rounded tile standing on the wall, softened towards the viewer (y0 is nearer)."""
    rings = [rounded(w, h, r, y1, n, cx, cz), rounded(w, h, r, y0 + soft, n, cx, cz), rounded(w - soft * 0.6, h - soft * 0.6, max(r - soft * 0.3, 0.001), y0 + soft * 0.3, n, cx, cz), rounded(w - soft * 2, h - soft * 2, max(r - soft, 0.001), y0, n, cx, cz)]
    loft(rings, mat)
    _emit_vc(rings[-1], [list(range(len(rings[-1])))], face or mat)


def aed(cx, wall, z0):
    w, h, deep = 0.84, 0.66, 0.2
    front = wall - deep
    with use(at=(cx, 0, z0 + h / 2)):
        # cabinet: four sides, a lit back, a brass rim, the door swung open
        t = 0.025
        box(-w / 2, front, -h / 2, -w / 2 + t, wall, h / 2, "porcelain", 0.006, "b", False, None, 0.1)
        box(w / 2 - t, front, -h / 2, w / 2, wall, h / 2, "porcelain", 0.006, "b", False, None, 0.1)
        box(-w / 2 + t, front, h / 2 - t, w / 2 - t, wall, h / 2, "porcelain", 0.006, "blr", False, None, 0.1)
        box(-w / 2 + t, front, -h / 2, w / 2 - t, wall, -h / 2 + t, "porcelain", 0.006, "blr", False, None, 0.1)
        rect((-w / 2 + t, wall - 0.012, -h / 2 + t), X, Z, w - 2 * t, h - 2 * t, "runner", False, 0.06)
        rim = rounded(w + 0.02, h + 0.02, 0.012, front - 0.004, 2)
        tube([tuple(p) for p in rim + rim[:1]], 0.011, "brass", 6)
        rect((-w / 2 + 0.06, front + 0.03, h / 2 - t - 0.004), X, -Y, w - 0.12, 0.02, "glow", False)
        lamp(-0.2, front + 0.02, h / 2 - 0.05, 1.1, 0.03)
        lamp(0.2, front + 0.02, h / 2 - 0.05, 1.1, 0.03)
        with mover("cabinet", (cx - w / 2, front, z0 + h / 2)):
            x0, x1, y0, y1 = -w / 2, w / 2, front - 0.03, front - 0.008
            for a, b, c, d in ((x0, -h / 2, x0 + 0.045, h / 2), (x1 - 0.045, -h / 2, x1, h / 2), (x0 + 0.045, h / 2 - 0.045, x1 - 0.045, h / 2), (x0 + 0.045, -h / 2, x1 - 0.045, -h / 2 + 0.045)):
                box(a, y0, b, c, y1, d, "brass", 0.004, "", False)
            ball(x1 - 0.022, y0 - 0.015, 0, 0.016, "brass", 8, 6)

        # the unit
        ux, uz, uw, uh = -0.13, -0.005, 0.42, 0.4
        f = front + 0.055  # face of the unit
        slab_y(uw, uh, 0.05, f, wall - 0.02, 0.028, "porcelain", None, ux, uz, 6)
        slab_y(uw - 0.075, uh - 0.08, 0.03, f - 0.008, f + 0.01, 0.006, "graphite", None, ux, uz, 5)
        tube([(ux - 0.12, f + 0.05, uz + uh / 2 - 0.01), (ux - 0.115, f + 0.03, uz + uh / 2 + 0.035), (ux - 0.08, f + 0.02, uz + uh / 2 + 0.055), (ux + 0.08, f + 0.02, uz + uh / 2 + 0.055), (ux + 0.115, f + 0.03, uz + uh / 2 + 0.035), (ux + 0.12, f + 0.05, uz + uh / 2 - 0.01)], 0.015, "graphite", 10)
        # screen, status light, shock button
        slab_y(0.17, 0.1, 0.01, f - 0.013, f - 0.004, 0.003, "ebony", None, ux - 0.07, uz + 0.095, 3)
        decal("aed_screen", (ux - 0.148, f - 0.0135, uz + 0.053), X, Z, 0.156, 0.084)
        def puck(x, z, r, out, mat, face):
            loft([[Vector((x + rr * math.cos(math.tau * i / 26), yy, z + rr * math.sin(math.tau * i / 26))) for i in range(26)] for rr, yy in ((r, f - 0.006), (r, f - out + 0.004), (r - 0.004, f - out))], mat)
            _emit_vc([Vector((x + (r - 0.004) * math.cos(math.tau * i / 26), f - out, z + (r - 0.004) * math.sin(math.tau * i / 26))) for i in range(26)], [list(range(26))], face)
        puck(ux + 0.1, uz + 0.105, 0.026, 0.014, "brass", "ebony")
        ball(ux + 0.1, f - 0.016, uz + 0.105, 0.018, "ready_lamp", 14, 8, (1, 0.5, 1))
        puck(ux - 0.085, uz - 0.045, 0.046, 0.02, "graphite_light", "stripe")
        decal("aed_bolt", (ux - 0.108, f - 0.0208, uz - 0.068), X, Z, 0.046, 0.046)
        # serial number plate, battery and its door, pads socket
        slab_y(0.155, 0.045, 0.005, f - 0.011, f - 0.006, 0.002, "paper", None, ux + 0.065, uz + 0.0, 2)
        decal("aed_serial", (ux - 0.01, f - 0.0115, uz - 0.021), X, Z, 0.15, 0.042)
        slab_y(0.155, 0.085, 0.008, f - 0.015, f - 0.006, 0.004, "graphite_light", None, ux + 0.065, uz - 0.105, 3)
        decal("aed_battery", (ux - 0.005, f - 0.0155, uz - 0.14), X, Z, 0.14, 0.07)
        # pads, sealed, beside the unit; the plug goes in at the top right corner
        px, pz = 0.245, -0.03
        slab_y(0.2, 0.36, 0.014, front + 0.105, front + 0.135, 0.01, "paper", None, px, pz, 3)
        slab_y(0.2, 0.03, 0.006, front + 0.1, front + 0.115, 0.004, "graphite", None, px, pz + 0.17, 2)
        decal("aed_pads", (px - 0.09, front + 0.1035, pz - 0.165), X, Z, 0.18, 0.31)
        sx, sz = ux + 0.1, uz + 0.05
        cyl_y = f - 0.03
        slab_y(0.05, 0.028, 0.006, cyl_y, f - 0.004, 0.004, "stripe", None, sx + 0.02, sz, 3)
        tube([(sx + 0.045, cyl_y + 0.012, sz), (sx + 0.075, cyl_y - 0.002, sz - 0.004), (sx + 0.115, cyl_y - 0.006, sz + 0.03), (sx + 0.15, cyl_y + 0.004, sz + 0.105), (px - 0.03, front + 0.1, pz + 0.235), (px + 0.02, front + 0.115, pz + 0.21), (px + 0.03, front + 0.12, pz + 0.185)], 0.0075, "ebony", 8)


def bar():
    with use(zone=BAR):
        x0, x1 = 14.8, 22.0
        floor(x0, x1, F0, "oak_dark")
        back(x0, x1, F0, C0, "blue_wall")
        ceiling(x0, x1, C0, "cream")
        rect((x1, 7, F0), -Y, Z, 7, C0 - F0, "blue_wall", True)
        wainscot(x0, x1, F0, 1.0, "walnut_dark")
        cornice(x0, x1, C0, "brass")
        cornice_side(x0, 1, C0, "ivory")
        cornice_side(x1, -1, C0, "ivory")
        # back bar: mirror, shelves, bottles
        a, b = 16.0, 20.6
        box(a - 0.12, 6.62, F0 + 0.0, b + 0.12, 7, F0 + 1.0, "walnut", 0.02, "bd")
        box(a - 0.18, 6.55, F0 + 1.0, b + 0.18, 7, F0 + 1.06, "marble_b", 0.015, "b", False)
        for x in (a - 0.06, (a + b) / 2, b + 0.06):
            box(x - 0.07, 6.72, F0 + 1.06, x + 0.07, 7, F0 + 2.75, "walnut", 0.015, "bd", False)
        box(a - 0.2, 6.62, F0 + 2.75, b + 0.2, 7, F0 + 2.92, "walnut", 0.025, "b", False)
        rect((a, 6.97, F0 + 1.06), X, Z, b - a, 1.69, "shade_in", False, 9)
        mats = ("bottle_a", "bottle_b", "bottle_c", "bottle_d", "amber")
        for k, z in enumerate((F0 + 1.07, F0 + 1.62, F0 + 2.17)):
            if k:
                box(a, 6.74, z - 0.03, b, 6.96, z, "walnut_dark", 0.006, "blr", False)
            x = a + 0.12
            while x < b - 0.1:
                if abs(x - (a + b) / 2) > 0.13 and rng.random() > 0.1:
                    bottle(x, 6.84, z, rng.choice(mats), 0.27 + rng.random() * 0.12, 0.034 + rng.random() * 0.012)
                x += 0.115 + rng.random() * 0.03
        for x in (17.1, 18.3, 19.5):
            lamp(x, 6.6, F0 + 1.95, 7, 0.25)
        # the counter
        box(a, 4.75, F0, b, 5.35, F0 + 1.03, "velvet", 0.02, "d")
        box(a - 0.1, 4.64, F0 + 1.03, b + 0.1, 5.42, F0 + 1.1, "walnut", 0.022, "", None)
        for i in range(8):
            u = a + 0.05 + i * (b - a - 0.1) / 8
            box(u + 0.04, 4.725, F0 + 0.2, u + (b - a - 0.1) / 8 - 0.04, 4.75, F0 + 0.92, "velvet", 0.016, "b", False)
        rod((a - 0.05, 4.56, F0 + 0.2), (b + 0.05, 4.56, F0 + 0.2), 0.024, "brass", 8, "01")
        for i in range(5):
            stool(16.55 + i * 0.88, 4.2, F0)
        for x in (16.9, 18.3, 19.7):
            pendant(x, 4.95, F0 + 2.05, C0, 22, 0.22, "brass")
        for x, y in ((16.6, 4.9), (17.5, 5.0), (19.2, 4.86)):
            glass(x, y, F0 + 1.1)
        # tables, candles, a piano
        for x, y, turns in ((15.75, 2.9, (200, 20)), (18.0, 2.75, (165, -15))):
            round_table(x, y, F0, 0.4)
            table_lamp(x, y, F0 + 0.73, 6, 0.3, 0.1)
            for t in turns:
                r = math.radians(t)
                chair(x + 0.68 * math.sin(r), y - 0.68 * math.cos(r), F0, t + 180, "walnut", "leather")
            glass(x + 0.2, y - 0.12, F0 + 0.73)
            glass(x - 0.2, y + 0.1, F0 + 0.73, "bottle_d")
        rug(19.35, 1.65, 21.85, 4.35, F0, ("rug_ink", "rug_sand", "rug_ink", "rug_red"))
        piano(20.75, 2.95, F0, -24)
        window(21.0, 21.7, F0 + 1.25, F0 + 2.75, cols=1, rows=3, drapes=None)
        sconce(15.35, F0 + 2.2, 8)
        plant(15.2, 6.4, F0, 1.7, "stone", 10, 0.45)


def call_room():
    with use(zone=CALL):
        floor(0, 6.4, F1, "oak")
        back(0, 6.4, F1, C1, "clay_wall")
        ceiling(0, 6.4, C1, "cream")
        rect((0, 0, F1), Y, Z, 7, C1 - F1, "clay_wall", True)
        wainscot(0, 6.4, F1, 0.95, "walnut")
        cornice(0, 6.4, C1, "ivory")
        cornice_side(0, 1, C1, "ivory")
        cornice_side(6.4, -1, C1, "ivory")
        # what the agent can reach for: prices, the setup guide, the calendar
        for zone, name, x in ((BOARD_A, "prices", 1.35), (BOARD_B, "guide", 3.0), (BOARD_C, "calendar", 4.65)):
            with use(zone=zone):
                w, h, z = 1.14, 1.42, F1 + 1.86
                box(x - w / 2 - 0.05, 6.93, z - h / 2 - 0.05, x + w / 2 + 0.05, 7, z + h / 2 + 0.05, "brass", 0.012, "b", False)
                rect((x - w / 2, 6.925, z - h / 2), X, Z, w, h, "paper", False, 0.4)
                decal(name, (x - w / 2 + 0.02, 6.915, z - h / 2 + 0.02), X, Z, w - 0.04, h - 0.04)
            picture_light(x, z + h / 2 + 0.16, 0.66, 9)
        # the table, and the voice on it
        rug(0.85, 2.2, 5.35, 5.3, F1, ("rug_moss", "rug_sand", "rug_moss", "rug_moss"))
        tz = F1 + 0.74
        top = lambda k, z: [Vector((3.1 + 1.5 * k * math.copysign(abs(math.cos(a)) ** 0.8, math.cos(a)), 3.75 + 0.68 * k * math.copysign(abs(math.sin(a)) ** 0.8, math.sin(a)), z)) for a in [math.tau * i / 36 for i in range(36)]]
        loft([top(0.97, tz - 0.05), top(1.0, tz - 0.035), top(1.0, tz - 0.01), top(0.985, tz)], "walnut", "0")
        _emit_vc(top(0.985, tz), [list(range(36))], "walnut")
        for s in (-0.8, 0.8):
            lathe([(0.3, 0), (0.28, 0.03), (0.07, 0.07), (0.055, 0.5), (0.2, 0.69)], 3.1 + s, 3.75, F1, "brass", 14)
        lathe([(0.24, 0), (0.25, 0.012), (0.235, 0.04), (0.15, 0.06)], 3.1, 3.75, tz, "ebony", 28, "")
        lathe([(0.15, 0.058), (0.15, 0.072), (0.128, 0.077), (0.123, 0.07), (0.1, 0.079), (0.095, 0.072), (0.07, 0.081), (0.065, 0.074), (0.0, 0.079)], 3.1, 3.75, tz, "graphite", 28, "")
        tube([(3.1 + 0.196 * math.cos(math.tau * i / 32), 3.75 + 0.196 * math.sin(math.tau * i / 32), tz + 0.054) for i in range(33)], 0.011, "voice", 6)
        for x, y, t in ((1.75, 2.72, 170), (4.45, 2.72, 190), (1.3, 3.95, 92), (4.92, 3.95, -92)):
            chair(x, y, F1, t, "walnut", "leather")
        for x, y, t in ((2.1, 3.42, 14), (4.2, 3.5, -9)):
            with use(at=(x, y, tz + 0.003, t)):
                rect((-0.15, -0.1, 0), X, Y, 0.3, 0.21, "paper", False)
                rect((-0.13, -0.075, 0.002), X, Y, 0.18, 0.012, "ink", False)
                rect((-0.13, -0.04, 0.002), X, Y, 0.24, 0.007, "stone", False)
                rect((-0.13, -0.01, 0.002), X, Y, 0.24, 0.007, "stone", False)
                rect((-0.13, 0.02, 0.002), X, Y, 0.2, 0.007, "stone", False)
        cup(1.75, 3.55, tz)
        cup(4.5, 3.8, tz)
        pendant(2.36, 3.75, F1 + 1.52, C1, 26, 0.23)
        pendant(3.84, 3.75, F1 + 1.52, C1, 26, 0.23)
        # tube post: the letter leaves from here
        post(5.92, 5.75)
        plant(0.55, 6.3, F1, 1.8, "stone", 12, 0.5)


def post(x, y):
    """A brass tube that carries the approved letter up through the roof."""
    z = F1
    box(x - 0.26, y - 0.24, z, x + 0.26, y + 0.24, z + 0.88, "walnut", 0.02, "d", False)
    box(x - 0.21, y - 0.262, z + 0.12, x + 0.21, y - 0.24, z + 0.76, "walnut", 0.014, "b", False)
    box(x - 0.3, y - 0.28, z + 0.88, x + 0.3, y + 0.28, z + 0.94, "marble_b", 0.012, "", False)
    lathe([(0.19, 0), (0.19, 0.05), (0.14, 0.09), (0.13, 0.12)], x, y, z + 0.94, "brass", 18, "")
    for a in (0.5, 1.9, 3.3, 4.7):
        rod((x + 0.115 * math.cos(a), y + 0.115 * math.sin(a), z + 1.05), (x + 0.115 * math.cos(a), y + 0.115 * math.sin(a), z + 2.1), 0.009, "brass", 5)
    for h in (1.06, 1.4, 1.75, 2.1):
        tube([(x + 0.118 * math.cos(math.tau * i / 18), y + 0.118 * math.sin(math.tau * i / 18), z + h) for i in range(19)], 0.013, "brass", 5)
    cyl(x, y, z + 2.1, C1, 0.13, "brass", 16, cap="")
    with use(zone=SERVER):
        cyl(x, y, F2, C2, 0.13, "brass", 16, cap="")
        lathe([(0.2, 0), (0.2, 0.03), (0.14, 0.05)], x, y, F2, "brass", 16, "")
    with use(zone=SIGN):
        cyl(x, y, 11.15, 12.6, 0.13, "brass", 16, cap="")
        lathe([(0.13, 0), (0.16, 0.05), (0.26, 0.3), (0.28, 0.34), (0.2, 0.3), (0.05, 0.1)], x, y, 12.6, "brass", 18, "")
    with mover("capsule", (x, y, z + 1.1)):
        lathe([(0.03, 0), (0.075, 0.015), (0.08, 0.05), (0.08, 0.3), (0.075, 0.335), (0.03, 0.35)], x, y, z + 1.08, "voice", 14, "01")
        lathe([(0.084, 0.05), (0.086, 0.08)], x, y, z + 1.08, "brass", 14, "")
        lathe([(0.084, 0.27), (0.086, 0.3)], x, y, z + 1.08, "brass", 14, "")


def rooms():
    with use(zone=ROOM1):
        x0, x1 = 12.15, 16.4
        floor(x0, x1, F1, "oak")
        back(x0, x1, F1, C1, "sage_wall")
        ceiling(x0, x1, C1, "cream")
        skirting(x0, x1, F1, "ivory")
        cornice(x0, x1, C1, "ivory")
        cornice_side(x0, 1, C1, "ivory")
        cornice_side(x1, -1, C1, "ivory")
        bed(13.75, 5.75, F1, 1.7, 2.1, "throw_rust")
        for x in (12.62, 14.9):
            nightstand(x, 6.7, F1)
            table_lamp(x, 6.7, F1 + 0.56, 11)
        rug(12.6, 2.55, 15.2, 5.1, F1, ("rug_sand", "rug_ink", "rug_sand", "rug_moss"))
        window(15.35, 16.0, F1 + 0.95, F1 + 2.45, cols=1, rows=3, drapes="curtain_rust", wide=0.24)
        picture(13.75, F1 + 2.0, 1.1, 0.7, "throw_blue")
        armchair(15.75, 4.1, F1, -58, "velvet")
        round_table(15.95, 5.1, F1, 0.24, 0.55)
        cup(15.95, 5.05, F1 + 0.56)
        suitcase(12.75, 3.0, F1, 80, 0.66, 0.46, 0.22, "tan")
    with use(zone=BATH):
        x0, x1 = 16.55, 18.4
        tiles((x0, 0, F1), X, Y, x1 - x0, 7, 7, 26, ("tile_ivory", "tile_green"))
        back(x0, x1, F1 + 1.3, C1, "tile_ivory")
        tiles((x0, 6.98, F1), X, Z, x1 - x0, 1.3, 10, 7, lambda i, j: "tile_green")
        box(x0, 6.92, F1 + 1.3, x1, 7, F1 + 1.36, "ivory", 0.012, "blr", False)
        ceiling(x0, x1, C1, "ivory")
        bathtub(17.5, 4.7, F1, 180)
        basin(17.0, 6.6, F1)
        round_mirror(17.0, F1 + 1.95, 0.32)
        sconce(17.62, F1 + 2.1, 10)
        opal(17.45, 3.2, C1 - 0.55, C1, 22, 0.14)
        rect((17.0, 3.35, F1 + 0.012), X, Y, 0.95, 0.6, "linen", False)
        rod((18.36, 5.6, F1 + 1.35), (18.36, 6.4, F1 + 1.35), 0.014, "brass", 6)
        box(18.33, 5.7, F1 + 0.75, 18.38, 6.25, F1 + 1.38, "throw_blue", 0.012, "", False)
    with use(zone=ROOM2):
        x0, x1 = 18.55, 22.0
        floor(x0, x1, F1, "oak")
        back(x0, x1, F1, C1, "dune_wall")
        rect((x1, 7, F1), -Y, Z, 7, C1 - F1, "dune_wall", True)
        ceiling(x0, x1, C1, "cream")
        skirting(x0, x1, F1, "ivory")
        cornice(x0, x1, C1, "ivory")
        cornice_side(x0, 1, C1, "ivory")
        cornice_side(x1, -1, C1, "ivory")
        bed(20.85, 5.75, F1, 1.6, 2.1, "throw_blue")
        nightstand(19.75, 6.7, F1)
        table_lamp(19.75, 6.7, F1 + 0.56, 11)
        window(18.95, 19.4, F1 + 0.95, F1 + 2.45, cols=1, rows=3, drapes="curtain_blue", wide=0.2)
        picture(20.85, F1 + 2.0, 0.9, 0.7, "curtain_green")
        # a desk by the wall, somebody works late
        box(18.75, 3.1, F1 + 0.7, 19.35, 4.5, F1 + 0.75, "walnut", 0.012, "", False)
        for y in (3.16, 4.44):
            for x in (18.82, 19.28):
                rod((x, y, F1), (x, y, F1 + 0.7), 0.02, "walnut", 5)
        banker(18.95, 4.15, F1 + 0.75, 8, -90)
        rect((18.92, 3.45, F1 + 0.755), X, Y, 0.3, 0.42, "paper", False)
        chair(19.7, 3.8, F1, -90, "walnut", "velvet")
        opal(20.4, 2.4, C1 - 0.6, C1, 24, 0.15)
        rug(19.8, 2.3, 21.8, 4.5, F1, ("rug_ink", "rug_sand", "rug_ink", "rug_ink"))


def server_room():
    with use(zone=SERVER):
        floor(0, 6.4, F2, "oak_dark")
        back(0.0, 6.4, F2, C2, "slate_wall")
        ceiling(1.3, 6.4, C2, "cream")
        sheet([(0.0, F2), (0.0, 8.6), (0.08, 9.05), (0.28, 9.62), (0.6, 10.14), (1.02, 10.6), (1.3, 10.85)], 0, 7, "slate_wall", True)
        skirting(0, 6.4, F2, "walnut_dark")
        for i in range(4):
            server_rack(1.55 + i * 0.86, 6.9, F2, 0.76, 2.1, 0.8, i * 3)
        # cable tray above, cables falling into each rack
        box(1.1, 6.2, F2 + 2.4, 5.6, 6.5, F2 + 2.45, "brass", 0.008, "", False)
        for i in range(12):
            x = 1.3 + i * 0.32
            tube([(x, 6.34, F2 + 2.46), (x + 0.02, 6.28, F2 + 2.36), (x + 0.05, 6.32, F2 + 2.1)], 0.014, ("signal", "brass", "ink")[i % 3], 5)
        for x in (1.4, 3.3, 5.2):
            rod((x, 6.35, F2 + 2.45), (x, 6.35, C2), 0.01, "brass", 5)
        # the desk of whoever is on call
        box(1.5, 2.9, F2 + 0.71, 3.3, 3.7, F2 + 0.76, "walnut", 0.014, "", None)
        for x in (1.58, 3.22):
            for y in (2.98, 3.62):
                rod((x, y, F2), (x, y, F2 + 0.71), 0.022, "iron", 6)
        for x, t in ((2.05, 14), (2.72, -12)):
            with use(at=(x, 3.45, F2 + 0.76, t)):
                lathe([(0.11, 0), (0.1, 0.012), (0.018, 0.02), (0.018, 0.14)], 0, 0, 0, "graphite", 12)
                box(-0.29, -0.02, 0.12, 0.29, 0.02, 0.5, "graphite", 0.01, "", False)
                rect((0.27, 0.022, 0.14), -X, Z, 0.54, 0.34, "screen", False)
        banker(1.72, 3.2, F2 + 0.76, 8, 20)
        chair(2.4, 4.3, F2, 0, "graphite", "graphite_light")
        opal(3.3, 2.3, C2 - 0.62, C2, 30, 0.16)
        cup(3.05, 3.15, F2 + 0.76, "signal")
        lamp(2.4, 3.8, F2 + 1.05, 4, 0.2, "screen")
        rug(1.1, 2.2, 3.9, 4.9, F2, ("rug_ink", "rug_sand", "rug_ink", "rug_ink"))


DRAWERS = dict(x=14.6, z=F2 + 0.42, w=0.99, h=0.43, cols=5, rows=5, y=6.42)


def archive():
    with use(zone=ARCHIVE):
        x0, x1, cx, cz = 12.15, 22.0, 17.075, 9.75
        floor(x0, x1, F2, "oak")
        n = 34
        under = [(cx + 4.925 * math.cos(math.pi * i / n), cz + 2.9 * math.sin(math.pi * i / n)) for i in range(n + 1)]
        sheet([(x1, F2)] + under + [(x0, 9.75)], 0, 7, "vault", False)
        flat([(x0, 7, F2), (x1, 7, F2), (x1, 7, cz)] + [(x, 7, z) for x, z in under[1:-1]] + [(x0, 7, cz)], "vault")
        # ribs
        for y in (1.75, 3.5, 5.25):
            rows = []
            for i in range(n + 1):
                a = math.pi * i / n
                c, s = math.cos(a), math.sin(a)
                rows.append([Vector((cx + (4.93 - d) * c, yy, cz + (2.905 - d) * s)) for d, yy in ((0, y - 0.09), (0.09, y - 0.07), (0.09, y + 0.07), (0, y + 0.09))])
            points = [p for row in rows for p in row]
            for k in range(3):
                _emit_vc(points, [[r * 4 + k, r * 4 + k + 1, (r + 1) * 4 + k + 1, (r + 1) * 4 + k][::-1] for r in range(n)], "cream")
        box(x0, 6.86, cz - 0.1, x1, 7, cz + 0.04, "ivory", 0.02, "blr", False)
        # the big half-round window
        r = 1.95
        half = [(cx + r * math.cos(math.pi * i / 28), cz + 0.35 + r * math.sin(math.pi * i / 28)) for i in range(29)]
        _emit_vc([Vector((x, 6.97, z)) for x, z in half], [list(range(29))], "pane")
        tube([(x, 6.95, z) for x, z in half], 0.06, "ivory", 7)
        rod((cx - r - 0.06, 6.95, cz + 0.35), (cx + r + 0.06, 6.95, cz + 0.35), 0.06, "ivory", 7)
        for i in range(1, 6):
            a = math.pi * i / 6
            rod((cx + 0.62 * math.cos(a), 6.95, cz + 0.35 + 0.62 * math.sin(a)), (cx + r * math.cos(a), 6.95, cz + 0.35 + r * math.sin(a)), 0.022, "ivory", 5)
        tube([(cx + 0.62 * math.cos(math.pi * i / 16), 6.95, cz + 0.35 + 0.62 * math.sin(math.pi * i / 16)) for i in range(17)], 0.022, "ivory", 5)
        tube([(cx + 1.3 * math.cos(math.pi * i / 20), 6.95, cz + 0.35 + 1.3 * math.sin(math.pi * i / 20)) for i in range(21)], 0.018, "ivory", 5)

        # the drawers: one for each note
        d = DRAWERS
        wide, tall = d["w"] * d["cols"], d["h"] * d["rows"]
        a, b, top = d["x"], d["x"] + wide, d["z"] + tall
        box(a - 0.14, d["y"] - 0.02, F2, b + 0.14, 7, d["z"] - 0.06, "walnut", 0.02, "bd")
        box(a - 0.2, d["y"] - 0.07, top + 0.03, b + 0.2, 7, top + 0.13, "walnut", 0.022, "b", False)
        box(a - 0.14, d["y"] + 0.0, d["z"] - 0.06, a - 0.02, 7, top + 0.03, "walnut", 0.012, "bud", False)
        box(b + 0.02, d["y"] + 0.0, d["z"] - 0.06, b + 0.14, 7, top + 0.03, "walnut", 0.012, "bud", False)
        rect((a - 0.02, d["y"] + 0.12, d["z"] - 0.06), X, Z, wide + 0.04, tall + 0.09, "walnut_dark", False)
        for k in range(d["rows"] + 1):
            z = d["z"] + k * d["h"]
            box(a - 0.02, d["y"] + 0.002, z - 0.018, b + 0.02, d["y"] + 0.12, z + 0.002, "walnut_dark", 0.003, "blr", False)
        for k in range(d["cols"] + 1):
            x = a + k * d["w"]
            box(x - 0.01, d["y"] + 0.004, d["z"], x + 0.01, d["y"] + 0.12, top, "walnut_dark", 0.003, "bud", False)
        for i in range(25):
            c, r = i % d["cols"], d["rows"] - 1 - i // d["cols"]
            x, z = a + c * d["w"] + 0.016, d["z"] + r * d["h"] + 0.008
            w, h = d["w"] - 0.032, d["h"] - 0.034
            with mover(f"drawer{i}", (x + w / 2, d["y"], z + h / 2)):
                y = d["y"]
                box(x, y - 0.03, z, x + w, y, z + h, "oak", 0.01, "b", False)
                box(x + 0.035, y - 0.037, z + 0.035, x + w - 0.035, y - 0.03, z + h - 0.035, "oak", 0.006, "b", False)
                # label holder and pull
                box(x + w / 2 - 0.3, y - 0.045, z + 0.185, x + w / 2 + 0.3, y - 0.035, z + 0.335, "brass", 0.005, "b", False)
                decal(f"note{i}", (x + w / 2 - 0.28, y - 0.0462, z + 0.2), X, Z, 0.56, 0.12)
                tube([(x + w / 2 - 0.075, y - 0.035, z + 0.105), (x + w / 2 - 0.065, y - 0.075, z + 0.095), (x + w / 2 + 0.065, y - 0.075, z + 0.095), (x + w / 2 + 0.075, y - 0.035, z + 0.105)], 0.011, "brass", 6)
                # the box behind the front, and the cards inside it
                rect((x + 0.02, y, z + 0.03), Y, Z, 0.56, h - 0.09, "oak_dark", False)
                rect((x + 0.02, y + 0.56, z + 0.03), -Y, Z, 0.56, h - 0.09, "oak_dark", False)
                rect((x + w - 0.02, y, z + 0.03), Y, Z, 0.56, h - 0.09, "oak_dark", False)
                rect((x + w - 0.02, y + 0.56, z + 0.03), -Y, Z, 0.56, h - 0.09, "oak_dark", False)
                rect((x + 0.02, y + 0.56, z + 0.04), X, -Y, w - 0.04, 0.56, "oak_dark", False)
                for k in range(9):
                    yy = y + 0.05 + k * 0.054
                    tip = h - 0.06 - 0.02 * ((k * 5 + i) % 3)
                    flat([(x + 0.05, yy, z + 0.05), (x + w - 0.05, yy, z + 0.05), (x + w - 0.05, yy + 0.03, z + tip), (x + 0.05, yy + 0.03, z + tip)], "paper", lm=False)
        # a library on both sides
        for s0, s1 in ((12.75, 14.3), (19.85, 21.4)):
            box(s0 - 0.06, 6.55, F2, s0, 7, F2 + 2.62, "walnut", 0.012, "bd", False)
            box(s1, 6.55, F2, s1 + 0.06, 7, F2 + 2.62, "walnut", 0.012, "bd", False)
            box(s0 - 0.12, 6.48, F2 + 2.62, s1 + 0.12, 7, F2 + 2.72, "walnut", 0.02, "b", False)
            rect((s0, 6.96, F2), X, Z, s1 - s0, 2.62, "walnut_dark", False)
            for k in range(6):
                z = F2 + 0.1 + k * 0.42
                box(s0, 6.58, z - 0.03, s1, 6.96, z, "walnut", 0.006, "blr", False)
                book_row(s0 + 0.03, s1 - 0.03, 6.92, z, 0.34, 0.26)
        # rolling ladder
        for x in (13.45, 13.95):
            rod((x, 5.75, F2), (x, 6.3, F2 + 2.72), 0.024, "walnut", 6)
        for k in range(8):
            t = (k + 0.7) / 8.6
            rod((13.45, 5.75 + 0.55 * t, F2 + 2.72 * t), (13.95, 5.75 + 0.55 * t, F2 + 2.72 * t), 0.015, "walnut", 5)
        rod((12.7, 6.3, F2 + 2.75), (21.45, 6.3, F2 + 2.75), 0.018, "brass", 7)
        # reading table
        rug(14.6, 1.9, 19.6, 4.3, F2, ("rug_red", "rug_sand", "rug_red", "rug_ink"))
        box(15.4, 2.5, F2 + 0.7, 18.8, 3.6, F2 + 0.76, "walnut", 0.018, "")
        box(15.6, 2.66, F2 + 0.6, 18.6, 3.44, F2 + 0.7, "walnut_dark", 0.01, "u", False)
        for x in (15.62, 18.58):
            for y in (2.7, 3.4):
                lathe([(0.03, 0), (0.05, 0.08), (0.035, 0.16), (0.055, 0.34), (0.035, 0.52), (0.05, 0.62)], x, y, F2, "walnut", 9, "")
        banker(16.3, 3.05, F2 + 0.76, 11)
        banker(17.9, 3.05, F2 + 0.76, 11)
        book_open(17.1, 2.95, F2 + 0.76, 0.46)
        for k, m in enumerate(("book_a", "book_d", "book_b")):
            box(18.32 - k * 0.012, 2.72, F2 + 0.76 + k * 0.05, 18.6 - k * 0.02, 3.08, F2 + 0.805 + k * 0.05, m, 0.006, "", False)
        for x in (16.3, 17.9):
            chair(x, 2.1, F2, 180, "walnut", "leather")
        globe_stand(13.35, 4.7, F2)
        armchair(20.75, 4.6, F2, -48, "leather")
        round_table(21.3, 3.75, F2, 0.24, 0.55)
        table_lamp(21.3, 3.75, F2 + 0.56, 10)
        plant(12.75, 3.2, F2, 1.5, "terracotta", 10, 0.42)
        for x in (15.1, 19.05):
            opal(x, 3.4, F2 + 2.75, cz + 2.9 * math.sqrt(1 - ((x - cx) / 4.925) ** 2), 38, 0.2)
        for x in (15.6, 17.075, 18.55):
            lamp(x, 5.75, F2 + 2.55, 12, 0.12)


# ---------- outside ----------
def site():
    with use(zone=SITE, density=0.5):
        x0, x1, y0, y1 = -12.5, 24.5, -14.0, 9.5
        def lawn(a, b, c, d):
            n = max(1, round((b - a) / 1.15))
            tiles((a, c, 0), X, Y, b - a, d - c, n, 1, ("grass", "grass_b"))
        lawn(x0, -9.0, y0, y1)
        lawn(-5.0, x1, y0, -4.3)
        lawn(-5.0, -0.3, -2.7, 1.9)
        lawn(22.3, x1, -2.7, y1)
        lawn(-9.0, -0.3, 5.2, y1)
        lawn(-0.3, 22.3, 7.3, y1)
        lawn(23.3, x1, -4.3, -2.7)
        flat([(-9, y0, 0), (-5, y0, 0), (-5, -4.3, 0), (23.3, -4.3, 0), (23.3, -2.7, 0), (-5, -2.7, 0), (-5, 1.9, 0), (-0.3, 1.9, 0), (-0.3, 5.2, 0), (-9, 5.2, 0)], "gravel")
        # beds along the terrace
        for a, b in ((-0.3, 1.5), (4.9, 16.4), (19.6, 22.3)):
            rect((a, -2.7, 0.0), X, Y, b - a, 0.9, "soil", True)
        # plinth of the model
        for a, b, m in ((-0.12, 0, "stone_dark"), (-0.9, -0.12, "plinth")):
            rect((x0, y0, a), X, Z, x1 - x0, b - a, m, True)
            rect((x0, y1, a), -Y, Z, y1 - y0, b - a, m, True)
            rect((x1, y0, a), Y, Z, y1 - y0, b - a, m, True)
        box(x0 - 0.05, y0 - 0.05, -0.16, x1 + 0.05, y0, -0.12, "brass", 0.008, "b", False, None, 2)
        box(x0 - 0.05, y0, -0.16, x0, y1, -0.12, "brass", 0.008, "rfb", False, None, 2)
    with use(zone=SITE):
        # terrace and its steps
        rect((-0.3, -1.8, F0), X, Y, 22.6, 1.8, "stone", True)
        for a, b in ((-0.3, 1.5), (4.9, 16.4), (19.6, 22.3)):
            rect((a, -1.8, 0), X, Z, b - a, F0, "stone_dark", True)
        rect((-0.3, 0, 0), -Y, Z, 1.8, F0, "stone_dark", False)
        for a, b in ((1.5, 4.9), (16.4, 19.6)):
            for i in range(3):
                box(a, -1.8 - 0.3 * (2 - i) - 0.3, 0, b, -1.8 + (0.02 if i == 2 else 0) - 0.3 * (1 - i) if i < 2 else -1.8, 0.15 * (i + 1) - (0.003 if i == 2 else 0), "stone", 0.018, "bd")
            for s in (a - 0.17, b + 0.17):
                box(s - 0.17, -2.75, 0, s + 0.17, -1.7, F0 + 0.2, "stone", 0.02, "d", False)
                topiary(s, -2.2, F0 + 0.2, 0.27, 1.0)
        for a, b in ((-0.25, 1.05), (5.35, 15.95), (20.05, 22.2)):
            hedge(a, -2.55, b, -1.95, 0, 0.62)
        for x in (6.6, 15.2):
            topiary(x, -0.75, F0, 0.24, 0.95, "terracotta")
        # low lights along the walk
        for x in (-3.6, 0.6, 5.8, 10.6, 15.4, 20.4):
            lathe([(0.07, 0), (0.07, 0.5), (0.085, 0.52), (0.085, 0.54)], x, -4.55, 0, "iron", 10, "")
            globe(x, -4.55, 0.6, 0.075, 5)
            lathe([(0.1, 0.665), (0.085, 0.7), (0.0, 0.715)], x, -4.55, 0, "iron", 10, "0")
        # planting
        for x, y, h, r in ((-11.6, 1.2, 4.6, 0.56), (-10.4, 2.4, 5.4, 0.6), (-11.7, 4.0, 5.0, 0.58), (-10.3, 5.6, 5.8, 0.62), (-11.5, 7.6, 5.2, 0.6), (23.5, 0.2, 4.4, 0.52), (23.5, 2.6, 5.2, 0.56), (23.5, 5.2, 4.8, 0.54), (23.5, 7.6, 5.4, 0.56)):
            cypress(x, y, 0, h, r)
        for i in range(4):
            clipped_tree(-8.0 + i * 2.1, 7.4, 0, 4.7, 1.72, 1.3, 2.05)
        for x, y in ((-11.2, -11.6), (-11.2, -6.6), (23.4, -12.2), (23.4, -8.4)):
            clipped_tree(x, y, 0, 3.1, 1.15, 1.15, 1.25)
        hedge(-12.3, -8.9, -9.35, -8.3, 0, 0.7)
        hedge(-12.3, -4.6, -9.35, -4.0, 0, 0.7)
        hedge(-4.75, 0.9, -1.6, 1.5, 0, 0.8)
        bench(-3.2, -1.7, 0.15, 0)
        # the assembly point
        rod((21.9, -5.3, 0), (21.9, -5.3, 2.0), 0.035, "iron", 8)
        box(21.48, -5.36, 1.5, 22.32, -5.3, 2.34, "exit_sign", 0.012, "", False)
        decal("assembly", (21.5, -5.366, 1.52), X, Z, 0.8, 0.8)
    gate()


def gate():
    with use(zone=GATE):
        # garden wall and pillars
        for a, b in ((-12.5, -9.55), (-1.95, -0.3)):
            box(a, -1.24, 0, b, -0.96, 1.35, "render", 0.02, "d")
            box(a - 0.02, -1.3, 1.35, b + 0.02, -0.9, 1.45, "stone", 0.02, "", False)
        for x in (-9.3,):
            box(x - 0.27, -1.37, 0, x + 0.27, -0.83, 2.05, "render", 0.025, "d")
            box(x - 0.33, -1.43, 2.05, x + 0.33, -0.77, 2.17, "stone", 0.025, "", False)
            globe(x, -1.1, 2.42, 0.2, 95, "glow", 16, 10)
            lathe([(0.12, 0), (0.1, 0.06)], x, -1.1, 2.17, "brass", 12, "")
            decal("visitors", (x - 0.21, -1.376, 1.28), X, Z, 0.42, 0.42)
        # the barrier: post, lamp and arm
        px = -4.86
        box(px - 0.17, -1.3, 0, px + 0.17, -0.9, 1.14, "graphite", 0.03, "d", False)
        box(px - 0.12, -1.315, 0.3, px + 0.12, -1.3, 0.95, "graphite_light", 0.012, "b", False)
        lathe([(0.07, 0), (0.07, 0.05)], px, -1.1, 1.14, "iron", 12)
        ball(px, -1.1, 1.24, 0.075, "gate_lamp", 14, 9, (1, 1, 1.1))
        with mover("barrier", (px, -1.36, 0.92)):
            y0, y1 = -1.4, -1.33
            box(px - 0.02, y0, 0.86, px + 0.5, y1, 0.98, "graphite", 0.012, "", False)
            for i in range(10):
                a = px - 0.02 - i * 0.41
                box(a - 0.41, y0 + 0.008, 0.875, a, y1 - 0.008, 0.965, "stripe" if i % 2 else "ivory", 0.006, "", False)
            cyl_axis = [Vector((px + 0.09 * math.cos(math.tau * i / 16), y0 - 0.012, 0.92 + 0.09 * math.sin(math.tau * i / 16))) for i in range(16)]
            _emit_vc(cyl_axis, [list(range(16))], "brass")
            loft([[p + Vector((0, 0.03, 0)) for p in cyl_axis], cyl_axis], "brass")
            # stop sign in the middle of the arm
            disc = [Vector((px - 2.1 + 0.2 * math.cos(math.tau * i / 24), y0 - 0.006, 0.92 + 0.2 * math.sin(math.tau * i / 24))) for i in range(24)]
            _emit_vc(disc, [list(range(24))], "stripe")
            decal("stop", (px - 2.3, y0 - 0.008, 0.72), X, Z, 0.4, 0.4)
        # a rest for the arm
        rod((-8.82, -1.36, 0), (-8.82, -1.36, 0.84), 0.035, "iron", 8)
        for a in (-0.05, 0.05):
            rod((-8.82, -1.36 + a, 0.82), (-8.82, -1.36 + a * 1.6, 0.92), 0.012, "iron", 5)

        # the guard house
        a, b, c, d = -4.35, -2.15, -2.5, -0.75
        box(a - 0.1, c - 0.1, 0, b + 0.1, d + 0.1, 0.12, "stone", 0.02, "d", False)
        for (p0, p1, q0, q1) in ((a, b, c, c + 0.08), (a, a + 0.08, c + 0.08, d), (b - 0.08, b, c + 0.08, d), (a, b, d - 0.08, d)):
            box(p0, q0, 0.12, p1, q1, 1.02, "velvet", 0.012, "d", False)
        for i in range(4):
            u = a + 0.06 + i * 0.525
            box(u + 0.04, c - 0.022, 0.24, u + 0.485, c, 0.92, "velvet", 0.014, "b", False)
        box(a - 0.06, c - 0.16, 1.02, b + 0.06, c + 0.1, 1.08, "walnut", 0.012, "", False)
        box(a - 0.04, c, 1.02, a + 0.12, d + 0.04, 1.08, "walnut", 0.01, "f", False)
        box(b - 0.12, c, 1.02, b + 0.04, d + 0.04, 1.08, "walnut", 0.01, "f", False)
        for x in (a + 0.05, b - 0.05):
            for y in (c + 0.05, d - 0.05):
                box(x - 0.05, y - 0.05, 1.08, x + 0.05, y + 0.05, 2.3, "ivory", 0.01, "ud", False)
        for x in (a + 0.74, b - 0.74):
            box(x - 0.02, c + 0.02, 1.08, x + 0.02, c + 0.06, 2.3, "ivory", 0.004, "ud", False)
        rect((a, d - 0.09, 1.08), X, Z, b - a, 1.22, "oak", False)
        for k in range(3):
            box(a + 0.2, d - 0.3, 1.3 + k * 0.32, b - 0.9, d - 0.09, 1.325 + k * 0.32, "walnut", 0.004, "b", False)
            book_row(a + 0.24, b - 0.95, d - 0.11, 1.325 + k * 0.32, 0.25, 0.16, gap=0.3)
        rect((b - 0.66, d - 0.1, 1.45), X, Z, 0.42, 0.52, "paper", False)
        box(a - 0.02, c - 0.02, 2.3, b + 0.02, d + 0.02, 2.42, "ivory", 0.012, "", False)
        # its roof
        e = 0.34
        base = [Vector(p) for p in ((a - e, c - e, 2.42), (b + e, c - e, 2.42), (b + e, d + e, 2.42), (a - e, d + e, 2.42))]
        cxx, cyy = (a + b) / 2, (c + d) / 2
        ridge = [Vector((cxx - 0.35, cyy, 3.15)), Vector((cxx + 0.35, cyy, 3.15))]
        for f in ([base[0], base[1], ridge[1], ridge[0]], [base[2], base[3], ridge[0], ridge[1]], [base[1], base[2], ridge[1]], [base[3], base[0], ridge[0]]):
            _emit_vc(f, [list(range(len(f)))], "copper")
        _emit_vc(base, [[3, 2, 1, 0]], "ivory")
        for i in range(4):
            p, q = base[i], base[(i + 1) % 4]
            rod(p, q, 0.035, "copper_dark", 6)
        rod(ridge[0], ridge[1], 0.04, "copper_dark", 6)
        for i, j in ((0, 0), (1, 1), (2, 1), (3, 0)):
            rod(base[i], ridge[j], 0.03, "copper_dark", 5)
        ball(cxx, cyy, 3.3, 0.075, "brass", 10, 7)
        opal(cxx + 0.1, cyy, 1.98, 2.42, 26, 0.1)
        # on the counter outside: a camera on its stalk, and a register nobody writes in any more
        rod((a + 0.3, c - 0.06, 1.08), (a + 0.3, c - 0.06, 1.36), 0.013, "brass", 6)
        box(a + 0.23, c - 0.13, 1.36, a + 0.37, c - 0.03, 1.45, "graphite", 0.015, "", False)
        with use(at=(a + 0.3, c - 0.13, 1.405)):
            with use(tilt=(90, "X")):
                cyl(0, 0, 0, 0.025, 0.03, "ebony", 12)
        box(b - 0.75, c - 0.12, 1.08, b - 0.35, c + 0.06, 1.13, "book_a", 0.006, "d", False)
        lamp_post(-9.9, -3.0, 0, 3.0, 95)
        # a lantern on the corner of the guard house, over the visitor's shoulder
        box(a - 0.02, c - 0.06, 2.02, a + 0.06, c, 2.1, "iron", 0.008, "b", False)
        rod((a + 0.02, c - 0.04, 2.08), (a + 0.02, c - 0.26, 2.12), 0.014, "iron", 6)
        globe(a + 0.02, c - 0.26, 1.98, 0.085, 34)
        lathe([(0.1, 0.07), (0.06, 0.12), (0.012, 0.15)], a + 0.02, c - 0.26, 1.98, "iron", 10, "1")


# Red lamps that only wake up in an emergency: x, y, z, power.
EMERGENCY = [(0.4, 1.4, C0 - 0.4, 26, LOBBY), (6.0, 6.7, C0 - 0.4, 20, LOBBY), (11.6, 1.0, C0 - 0.35, 24, STAIRS), (7.0, 6.7, C1 - 0.4, 22, STAIRS), (11.6, 1.0, C1 - 0.35, 22, STAIRS),
             (7.0, 6.7, C2 - 0.4, 20, STAIRS), (11.6, 1.0, C2 - 0.35, 22, STAIRS), (12.5, 0.8, C0 - 0.4, 16, PASSAGE), (15.1, 1.4, C0 - 0.4, 26, BAR), (21.6, 6.6, C0 - 0.4, 24, BAR),
             (0.4, 1.4, C1 - 0.4, 24, CALL), (6.0, 6.6, C1 - 0.4, 14, CALL), (15.9, 0.9, C1 - 0.4, 22, ROOM1), (16.9, 0.9, C1 - 0.4, 14, BATH), (21.6, 0.9, C1 - 0.4, 22, ROOM2),
             (5.9, 0.9, C2 - 0.35, 24, SERVER), (12.6, 0.7, F2 + 2.4, 22, ARCHIVE), (21.5, 0.7, F2 + 2.4, 30, ARCHIVE), (17.075, 6.6, 12.3, 18, ARCHIVE)]


def beacons():
    for x, y, z, _, zone in EMERGENCY:
        with use(zone=zone):
            ball(x, y, z + 0.1, 0.07, "emergency", 10, 6, (1, 1, 0.8))
            lathe([(0.085, 0), (0.085, 0.05)], x, y, z + 0.14, "iron", 10)


def build():
    shell()
    roof()
    lobby()
    stairs()
    passage()
    bar()
    call_room()
    rooms()
    server_room()
    archive()
    site()
    beacons()
