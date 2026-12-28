"""Packs the hotel and its light into one file for the browser. See src/hotel/load.js for the other half."""
import gzip
import json
import os

import numpy as np

import bake
import hotel
import kit

SCALE = {"sky": 1.0, "lamps": 2.2, "alarm": 1.2, "sun": 1.0}  # the brightest value each pass can hold


def encode(values, layer):
    return np.clip(np.sqrt(np.maximum(np.nan_to_num(values.astype(np.float32)), 0) / SCALE[layer]) * 255 + 0.5, 0, 255).astype(np.uint8)


def triangles(faces):
    out, src = [], []
    for k, f in enumerate(faces):
        for i in range(1, len(f) - 1):
            out.append((f[0], f[i], f[i + 1]))
            src.append(k)
    return np.array(out, dtype=np.int64).reshape(-1, 3), np.array(src, dtype=np.int64)


def fans(v, faces):
    """Long polygons as fans can fold over themselves; ours are flat and convex, so this is only a safeguard."""
    return triangles(faces)


def normals(v, tri):
    n = np.zeros_like(v)
    face = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]])
    for k in range(3):
        np.add.at(n, tri[:, k], face)
    length = np.linalg.norm(n, axis=1, keepdims=True)
    return n / np.maximum(length, 1e-12)


def level(v, lit, faces):
    """A lone flat face shows a crease along its diagonal when its corners differ. Tilt the light into one plane."""
    used = np.zeros(len(v), dtype=np.int64)
    for f in faces:
        used[f] += 1
    out = lit.astype(np.float64)
    for f in faces:
        if len(f) < 4 or used[f].max() > 1:
            continue
        p = v[f] - v[f].mean(axis=0)
        fit, *_ = np.linalg.lstsq(p, out[f] - out[f].mean(axis=0), rcond=1e-6)
        out[f] = p @ fit + out[f].mean(axis=0)
    return np.clip(np.round(out), 0, 255).astype(np.int64)


def relax(lit, tri):
    """A corner that touches another object is pitch dark, and the dark smears across the whole face. Lift it towards its neighbours."""
    out = lit.astype(np.float64)
    edges = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
    for _ in range(3):
        total, count = np.zeros_like(out), np.zeros(len(out))
        for a, b in ((0, 1), (1, 0)):
            np.add.at(total, edges[:, a], out[edges[:, b]])
            np.add.at(count, edges[:, a], 1)
        near = total / np.maximum(count, 1)[:, None]
        out = np.maximum(out, near * 0.62)
    return np.clip(np.round(out), 0, 255).astype(np.int64)


class Blob:
    """Streams stored column by column as differences, which is what makes them squeeze well."""

    def __init__(self):
        self.parts, self.table = [], {}
        self.at = 0

    def add(self, name, array, bits):
        a = np.asarray(array)
        a = a.reshape(len(a), -1).astype(np.int64)
        n, c = a.shape
        d = np.diff(a, axis=0, prepend=np.zeros((1, c), dtype=np.int64))
        if bits == 32:
            d = np.where(d >= 0, d * 2, -d * 2 - 1)
        d = d.astype(np.uint64) & ((1 << bits) - 1 if bits < 64 else 0)
        raw = b"".join(((d[:, k] >> np.uint64(8 * b)) & np.uint64(255)).astype(np.uint8).tobytes() for k in range(c) for b in range(bits // 8))
        self.table[name] = [self.at, n, c, bits]
        self.parts.append(raw)
        self.at += len(raw)


def run():
    out = os.environ["HOTEL_OUT"]
    size = int(os.environ.get("HOTEL_MAP", "2048"))
    light = {l: np.load(os.path.join(out, f"light-{l}-{size}.npz")) for l in bake.LAYERS}
    hotel.build()
    _, spots = kit.pack(0, size)
    names = list(kit.MATS)
    index = {m: i for i, m in enumerate(names)}
    blob, meta = Blob(), {}

    every = np.concatenate([np.array([tuple(v) for v in part[k]["v"]], dtype=np.float64).reshape(-1, 3) for part in map(vars, kit.GROUPS.values()) for k in ("lm", "vc")])
    lo, hi = every.min(axis=0) - 0.01, every.max(axis=0) + 0.01
    span = float((hi - lo).max())
    squash = lambda v: np.clip(np.round((v - lo) / span * 65535), 0, 65535).astype(np.int64)
    meta["lo"], meta["span"] = [round(float(x), 5) for x in lo], round(span, 5)

    def ranges(tri, zone, fine):
        order = np.lexsort((fine, zone))
        tri, zone, fine = tri[order], zone[order], fine[order]
        found = []
        for z in range(16):
            row = []
            for f in (0, 1):
                hit = np.nonzero((zone == z) & (fine == f))[0]
                row += [int(hit[0]) * 3, len(hit) * 3] if len(hit) else [0, 0]
            found.append(row)
        return tri, found

    # big faces, lit by the map
    part = kit.GROUPS["static"].lm
    v = np.array([tuple(p) for p in part["v"]], dtype=np.float64)
    tri, src = triangles(part["f"])
    n = normals(v, tri)
    uv = np.array([kit.island_uv(spots[i], i, a, b, size) for i, a, b in part["uv"]])
    mat, zone = np.array([index[m] for m in part["mat"]]), np.array(part["zone"])
    owner = np.zeros(len(v), dtype=np.int64)
    owner[tri.ravel()] = np.repeat(src, 3)
    # a corner shared by two colours needs two copies
    pair = {}
    fresh = []
    tri2 = tri.copy()
    for t in range(len(tri)):
        for k in range(3):
            key = (tri[t, k], mat[src[t]])
            if key not in pair:
                pair[key] = len(fresh)
                fresh.append(key)
            tri2[t, k] = pair[key]
    take = np.array([a for a, _ in fresh])
    blob.add("lm.pos", squash(v[take]), 16)
    blob.add("lm.normal", np.round(n[take] * 127).astype(np.int64) & 255, 8)
    blob.add("lm.uv", np.round(uv[take] * 65535), 16)
    zone_of = np.zeros(len(fresh), dtype=np.int64)
    zone_of[tri2.ravel()] = np.repeat(zone[src], 3)
    blob.add("lm.mat", np.stack([[m for _, m in fresh], zone_of], axis=1), 8)
    tri2, meta["lm"] = ranges(tri2, zone[src], np.zeros(len(tri2), dtype=np.int64))
    blob.add("lm.index", tri2.reshape(-1, 1), 32)
    boxes = {z: [v[owner_z].min(axis=0), v[owner_z].max(axis=0)] for z in np.unique(zone) for owner_z in [np.unique(tri[zone[src] == z])]}

    # everything else carries its light in its corners
    streams = {"vc": [], "mv": []}
    movers, prints = [], []
    for name, group in kit.GROUPS.items():
        part = group.vc
        v = np.array([tuple(p) for p in part["v"]], dtype=np.float64)
        faces = part["f"]
        lit = np.stack([encode(light[l][f"p:{name}"], l) for l in bake.LAYERS], axis=1).astype(np.int64)
        mat, zone = np.array([index[m] for m in part["mat"]]), np.array(part["zone"])
        fine, two = np.array(part["fine"]), np.array(part["two"])
        tri, src = triangles(faces)
        n = normals(v, tri)
        if name.startswith("mv:"):
            movers.append(name[3:])
            here = len(movers) - 1
            if name.startswith("mv:drawer"):
                # inside a shut drawer it is dark; borrow the light that falls on its front
                front = lit[np.abs(n[:, 1] + 1) < 0.02].mean(axis=0)
                deep = v[:, 1] > hotel.DRAWERS["y"] + 0.004
                share = np.where(n[:, 2] > 0.5, 1.0, np.where(np.abs(n[:, 0]) > 0.5, 0.62, 0.8))
                lit[deep] = (front * share[deep, None]).astype(np.int64)
        else:
            here = 0
        lit = level(v, relax(lit, tri), faces)
        for dname, dgroup, base, ratio, nx, ny in hotel.DECALS:
            if dgroup == name:
                end = base + (nx + 1) * (ny + 1)
                prints.append((dname, ratio, squash(v[base:end]), lit[base:end], int(zone[[k for k, f in enumerate(faces) if f[0] == base][0]]), here if name.startswith("mv:") else -1, nx, ny))
        keep = mat[src] != index["decal"]
        tri, src = tri[keep], src[keep]
        if two.any():
            back = two[src]
            used, inv = np.unique(tri[back], return_inverse=True)
            extra = inv.reshape(-1, 3)[:, ::-1] + len(v)
            v, n, lit = np.concatenate([v, v[used]]), np.concatenate([n, -n[used]]), np.concatenate([lit, lit[used]])
            tri, src = np.concatenate([tri, extra]), np.concatenate([src, src[back]])
        used, inv = np.unique(tri, return_inverse=True)
        tri = inv.reshape(-1, 3)
        m, z = np.zeros(len(used), dtype=np.int64), np.zeros(len(used), dtype=np.int64)
        m[tri.ravel()], z[tri.ravel()] = np.repeat(mat[src], 3), np.repeat(zone[src], 3)
        streams["mv" if name.startswith("mv:") else "vc"].append((squash(v[used]), np.round(n[used] * 127).astype(np.int64) & 255, lit[used], np.stack([m, z, np.full(len(used), here), np.zeros(len(used), dtype=np.int64)], axis=1), tri, zone[src], fine[src].astype(np.int64)))
        for k in np.unique(zone[src]):
            pts = v[used][np.unique(tri[zone[src] == k])]
            old = boxes.get(k, [pts.min(axis=0), pts.max(axis=0)])
            boxes[k] = [np.minimum(old[0], pts.min(axis=0)), np.maximum(old[1], pts.max(axis=0))]
    for key, rows in streams.items():
        base, tris = 0, []
        for row in rows:
            tris.append(row[4] + base)
            base += len(row[0])
        tri, meta[key] = ranges(np.concatenate(tris), np.concatenate([r[5] for r in rows]), np.concatenate([r[6] for r in rows]))
        for i, (stream, bits) in enumerate((("pos", 16), ("normal", 8), ("light", 8), ("mat", 8))):
            blob.add(f"{key}.{stream}", np.concatenate([r[i] for r in rows]), bits)
        blob.add(f"{key}.index", tri.reshape(-1, 1), 32)
        print(key, "points", base, "triangles", len(tri), "fine", sum(r[3] for r in meta[key]) // 3)

    blob.add("print.pos", np.concatenate([p[2] for p in prints]), 16)
    blob.add("print.light", np.concatenate([p[3] for p in prints]), 8)
    meta["prints"] = [[p[0], round(p[1], 4), p[4], p[5], p[6], p[7]] for p in prints]
    probe = np.stack([encode(light[l]["p:probes"], l) for l in bake.LAYERS], axis=1).reshape(-1, 3, 4).astype(np.int64).mean(axis=1).round()
    blob.add("probe", probe, 8)
    meta["fields"] = [[f[1], f[2], f[3], f[4], f[5], *bake.grid(f)] for f in bake.FIELDS]
    meta["movers"] = [[m, *[round(float(c), 4) for c in hotel.PIVOTS[m]]] for m in movers]
    meta["palette"] = [[m, c, k] for m, (c, k) in kit.MATS.items()]
    meta["boxes"] = [[round(float(c), 2) for c in np.concatenate(boxes[z])] if z in boxes else None for z in range(16)]
    meta["lamps"] = [[round(c, 3) for c in l[:5]] + [l[5]] for l in kit.LAMPS]
    meta["beacons"] = [[x, y, round(z, 3), zone] for x, y, z, _, zone in hotel.EMERGENCY]
    meta["scale"] = [SCALE[l] for l in bake.LAYERS]
    meta["streams"] = blob.table

    head = json.dumps(meta, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    data = len(head).to_bytes(4, "little") + head + b"".join(blob.parts)
    packed = gzip.compress(data, 9, mtime=0)
    open(os.path.join(out, "hotel.bin"), "wb").write(packed)
    for l in bake.LAYERS:
        encode(light[l]["map"], l).tofile(os.path.join(out, f"map-{l}.raw"))
    json.dump({"size": size}, open(os.path.join(out, "map.json"), "w"))
    print(f"hotel.bin {len(packed) / 1024:.0f} kB, opened {len(data) / 1024:.0f} kB, header {len(head) / 1024:.0f} kB")
    for name, (at, n, c, bits) in blob.table.items():
        raw = data[4 + len(head) + at: 4 + len(head) + at + n * c * bits // 8]
        print(f"  {name:12s} {len(raw) / 1024:7.0f} kB -> {len(gzip.compress(raw, 9)) / 1024:5.0f} kB")
