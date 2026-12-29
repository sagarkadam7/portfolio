// The hotel arrives as one packed file plus four small light maps. tools/hotel/export.py writes them.
export const canUnpack = typeof DecompressionStream !== "undefined" && typeof createImageBitmap !== "undefined";

// The model and its light belong together: a new number whenever they are baked again.
const VERSION = 1;

async function unpack(url, signal) {
  const reply = await fetch(url, { signal });
  if (!reply.ok) throw new Error(`${url} ${reply.status}`);
  return new Response(reply.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

async function picture(url, signal) {
  const reply = await fetch(url, { signal });
  if (!reply.ok) throw new Error(`${url} ${reply.status}`);
  return createImageBitmap(await reply.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
}

// Each column is stored as differences, one byte plane after another.
function column(bytes, [at, count, width, bits]) {
  const out = new (bits === 8 ? Uint8Array : bits === 16 ? Uint16Array : Uint32Array)(count * width);
  const planes = bits / 8;
  for (let c = 0; c < width; c += 1) {
    const from = at + c * planes * count;
    let sum = 0;
    for (let i = 0, to = c; i < count; i += 1, to += width) {
      let step = bytes[from + i];
      if (bits > 8) step |= bytes[from + count + i] << 8;
      if (bits > 16) {
        step = (step | (bytes[from + 2 * count + i] << 16) | (bytes[from + 3 * count + i] << 24)) >>> 0;
        sum += step & 1 ? -(step + 1) / 2 : step / 2;
      } else sum += step;
      out[to] = sum;
    }
  }
  return out;
}

// One vertex is 20 bytes: position, normal, light (or its place in the light map), material and room.
function mesh(read, name) {
  const pos = read(`${name}.pos`);
  const normal = read(`${name}.normal`);
  const mat = read(`${name}.mat`);
  const mapped = name === "lm";
  const light = read(mapped ? "lm.uv" : `${name}.light`);
  const count = pos.length / 3;
  const width = mat.length / count;
  const buffer = new ArrayBuffer(count * 20);
  const short = new Uint16Array(buffer);
  const byte = new Uint8Array(buffer);
  for (let i = 0; i < count; i += 1) {
    const s = i * 10;
    const b = i * 20;
    for (let k = 0; k < 3; k += 1) {
      short[s + k] = pos[i * 3 + k];
      byte[b + 8 + k] = normal[i * 3 + k];
    }
    if (mapped) {
      short[s + 6] = light[i * 2];
      short[s + 7] = light[i * 2 + 1];
    } else for (let k = 0; k < 4; k += 1) byte[b + 12 + k] = light[i * 4 + k];
    for (let k = 0; k < width; k += 1) byte[b + 16 + k] = mat[i * width + k];
  }
  return { buffer, index: read(`${name}.index`), count };
}

export async function loadHotel(base, signal) {
  const [file, ...maps] = await Promise.all([
    unpack(`${base}hotel.bin?v=${VERSION}`, signal),
    ...["sky", "lamps", "alarm", "sun"].map((name) => picture(`${base}${name}.webp?v=${VERSION}`, signal)),
  ]);
  const head = new DataView(file).getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, head)));
  const bytes = new Uint8Array(file, 4 + head);
  const read = (name) => column(bytes, meta.streams[name]);
  return {
    meta,
    maps,
    walls: mesh(read, "lm"),
    things: mesh(read, "vc"),
    movers: mesh(read, "mv"),
    prints: { pos: read("print.pos"), light: read("print.light") },
    probes: read("probe"),
  };
}
