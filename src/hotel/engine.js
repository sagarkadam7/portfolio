import { loadHotel } from "./load.js";
import { MATERIALS, MOVERS, backdrop, cards, people as peopleShader, prints as printShader, wire as wireShader, world } from "./shaders.js";
import { buildFigure } from "./figure.js";
import { LOST, WEAR, createCrowd } from "./crowd.js";
import { createPrints } from "./prints.js";
import { REACH, WIRE, between, ease, matrixOf, poseAt } from "./shots.js";
import { filmTable } from "./film.js";

const linear = (hex) => [1, 3, 5].map((i) => {
  const v = parseInt(hex.slice(i, i + 2), 16) / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
});
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
// Setting up is cut into small pieces, so the page never stops moving while the hotel arrives.
const breathe = () => globalThis.scheduler?.yield?.() ?? new Promise((done) => setTimeout(done));

// Places in the shared block of numbers every shader reads.
const AT = { view: 0, eye: 16, box: 20, scale: 24, sky: 28, lamp: 32, alarm: 36, sun: 40, paneTop: 44, paneLow: 48, zone: 52, point: 116, tint: 180 };
AT.move = AT.tint + MATERIALS * 4;
const FRAME = AT.move + MOVERS * 8;

// The light outside and in. Everything fades from one mood to the next.
const MOODS = {
  dusk: {
    sky: [0.13, 0.175, 0.27], lamp: [1.24, 0.92, 0.6], alarm: [0, 0, 0], sun: [0, 0, 0], paneTop: [0.045, 0.072, 0.115], paneLow: [0.15, 0.13, 0.14], cut: 0.115, exposure: 2.1,
    top: [0.055, 0.06, 0.066], mid: [0.085, 0.1, 0.118], low: [0.3, 0.2, 0.15], floor: [0.04, 0.042, 0.045],
  },
  alarm: {
    sky: [0.115, 0.15, 0.23], lamp: [0.2, 0.13, 0.075], alarm: [2.3, 0.27, 0.13], sun: [0, 0, 0], paneTop: [0.04, 0.08, 0.15], paneLow: [0.2, 0.16, 0.17], cut: 0.07, exposure: 2.1,
    top: [0.052, 0.052, 0.056], mid: [0.088, 0.08, 0.086], low: [0.3, 0.12, 0.09], floor: [0.045, 0.036, 0.036],
  },
  dawn: {
    sky: [0.3, 0.34, 0.42], lamp: [0.8, 0.59, 0.39], alarm: [0, 0, 0], sun: [2.7, 1.62, 0.86], paneTop: [0.35, 0.42, 0.5], paneLow: [0.95, 0.72, 0.5], cut: 0.1, exposure: 1.62,
    top: [0.5, 0.52, 0.53], mid: [0.76, 0.71, 0.64], low: [0.95, 0.8, 0.63], floor: [0.7, 0.65, 0.58],
  },
};

const SHADOW = [0, 0, 0];

export async function createHotel(canvas, { base = "/hotel/", notes = [], signal, still = false, crowd = createCrowd() } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance", preserveDrawingBuffer: still, failIfMajorPerformanceCaveat: !still });
  if (!gl) throw new Error("no webgl2");
  const data = await loadHotel(base, signal);
  const { meta } = data;
  const sheet = await createPrints(meta.prints, notes);
  if (signal?.aborted) throw new DOMException("stopped", "AbortError");

  // ---------- setting up the card ----------
  await breathe();
  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      p[type] = shader;
    });
    gl.linkProgram(p);
    return p;
  };
  const sources = {
    walls: [world.vertex(false, true), world.fragment(true)],
    things: [world.vertex(false, false), world.fragment(false)],
    movers: [world.vertex(true, false), world.fragment(false)],
    people: [peopleShader.vertex, peopleShader.fragment],
    cards: [cards.vertex, cards.fragment],
    prints: [printShader.vertex, printShader.fragment],
    wire: [wireShader.vertex, wireShader.fragment],
    backdrop: [backdrop.vertex, backdrop.fragment],
  };
  const programs = Object.fromEntries(Object.entries(sources).map(([name, pair]) => [name, program(...pair)]));
  const background = gl.getExtension("KHR_parallel_shader_compile");
  if (background) {
    const busy = () => Object.values(programs).some((p) => !gl.getProgramParameter(p, background.COMPLETION_STATUS_KHR));
    for (let n = 0; n < 400 && busy(); n += 1) await new Promise((done) => setTimeout(done, 12));
  }
  Object.entries(programs).forEach(([name, p]) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(`${name}: ${gl.getShaderInfoLog(p[gl.VERTEX_SHADER])} ${gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER])} ${gl.getProgramInfoLog(p)}`);
    }
    const block = gl.getUniformBlockIndex(p, "Frame");
    if (block !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, block, 0);
    gl.useProgram(p);
    ["uMap", "uGrain", "uSheet", "uFilm"].forEach((sampler, unit) => gl.uniform1i(gl.getUniformLocation(p, sampler), unit));
  });
  const place = (p, name) => gl.getUniformLocation(programs[p], name);
  const where = { pulse: place("wire", "uPulse"), hue: place("wire", "uHue"), top: place("backdrop", "uTop"), mid: place("backdrop", "uMid"), low: place("backdrop", "uLow"), floor: place("backdrop", "uFloor"), glow: place("backdrop", "uGlow") };

  const buffer = (target, content, use = gl.STATIC_DRAW) => {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, content, use);
    return b;
  };
  const attribute = (at, size, type, normal, stride, offset, every = 0) => {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, normal, stride, offset);
    if (every) gl.vertexAttribDivisor(at, every);
  };
  const whole = (at, size, stride, offset, every = 0) => {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribIPointer(at, size, gl.UNSIGNED_BYTE, stride, offset);
    if (every) gl.vertexAttribDivisor(at, every);
  };
  const body = (part, mapped) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    buffer(gl.ARRAY_BUFFER, part.buffer);
    attribute(0, 3, gl.UNSIGNED_SHORT, true, 20, 0);
    attribute(1, 3, gl.BYTE, true, 20, 8);
    attribute(2, mapped ? 2 : 4, mapped ? gl.UNSIGNED_SHORT : gl.UNSIGNED_BYTE, true, 20, 12);
    whole(3, 4, 20, 16);
    buffer(gl.ELEMENT_ARRAY_BUFFER, part.index);
    return vao;
  };
  const solids = [
    { program: programs.walls, vao: body(data.walls, true), rows: meta.lm },
    { program: programs.things, vao: body(data.things, false), rows: meta.vc },
    { program: programs.movers, vao: body(data.movers, false), rows: meta.mv },
  ];

  await breathe();
  // figures: near and far versions of three builds
  const crowdData = new Float32Array(64 * 17);
  const crowdBytes = new Uint8Array(crowdData.buffer);
  const crowdBuffer = buffer(gl.ARRAY_BUFFER, crowdData.byteLength, gl.DYNAMIC_DRAW);
  const STRIDE = 17 * 4;
  const builds = [{}, { dress: true }, { bag: true }, { cap: true }].flatMap((shape) => [false, true].map((far) => {
    const figure = buildFigure({ ...shape, far });
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    buffer(gl.ARRAY_BUFFER, figure.points);
    attribute(0, 3, gl.FLOAT, false, 32, 0);
    attribute(1, 3, gl.FLOAT, false, 32, 12);
    attribute(2, 2, gl.FLOAT, false, 32, 24);
    buffer(gl.ELEMENT_ARRAY_BUFFER, figure.index);
    return { vao, count: figure.index.length };
  }));
  const buildOf = (p) => (p.cap ? 3 : p.bag ? 2 : p.dress ? 1 : 0);

  // flat cards
  const cardData = new Float32Array(320 * 12);
  const cardVao = gl.createVertexArray();
  gl.bindVertexArray(cardVao);
  buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  attribute(0, 2, gl.FLOAT, false, 8, 0);
  const cardBuffer = buffer(gl.ARRAY_BUFFER, cardData.byteLength, gl.DYNAMIC_DRAW);
  [1, 2, 3].forEach((at) => attribute(at, 4, gl.FLOAT, false, 48, (at - 1) * 16, 1));

  // printed things
  const printVao = gl.createVertexArray();
  let printCount = 0;
  {
    const raw = new ArrayBuffer((data.prints.pos.length / 3) * 20);
    const [short, byte] = [new Uint16Array(raw), new Uint8Array(raw)];
    const index = [];
    let n = 0;
    meta.prints.forEach(([name, , zone, mover, across, down]) => {
      const [u0, v0, u1, v1] = sheet.place(name);
      const first = n;
      // Paper reads best evenly lit: keep a third of the room's own light and shade on it.
      const cells = (across + 1) * (down + 1);
      const light = (cell, k) => data.prints.light[(first + cell) * 4 + k];
      const even = [0, 1, 2, 3].map((k) => Array.from({ length: cells }, (_, cell) => light(cell, k)).reduce((a, b) => a + b, 0) / cells);
      for (let r = 0; r <= down; r += 1)
        for (let c = 0; c <= across; c += 1, n += 1) {
          for (let k = 0; k < 3; k += 1) short[n * 10 + k] = data.prints.pos[n * 3 + k];
          short[n * 10 + 4] = mix(u0, u1, c / across) * 65535;
          short[n * 10 + 5] = mix(v1, v0, r / down) * 65535;
          for (let k = 0; k < 4; k += 1) byte[n * 20 + 12 + k] = mix(even[k], light(n - first, k), 0.34);
          byte.set([zone, mover + 1, name === "aed_screen" ? 1 : 0], n * 20 + 16);
          if (r < down && c < across) {
            const k = first + r * (across + 1) + c;
            index.push(k, k + 1, k + across + 2, k, k + across + 2, k + across + 1);
          }
        }
    });
    printCount = index.length;
    gl.bindVertexArray(printVao);
    buffer(gl.ARRAY_BUFFER, raw);
    attribute(0, 3, gl.UNSIGNED_SHORT, true, 20, 0);
    attribute(1, 2, gl.UNSIGNED_SHORT, true, 20, 8);
    attribute(2, 4, gl.UNSIGNED_BYTE, true, 20, 12);
    whole(3, 4, 20, 16);
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index));
  }

  // the wire
  const wireVao = gl.createVertexArray();
  let wireCount = 0;
  {
    const points = [];
    const index = [];
    const SIDES = 5;
    let run = 0;
    WIRE.forEach((p, i) => {
      if (i) run += Math.hypot(...p.map((v, k) => v - WIRE[i - 1][k]));
      const ahead = WIRE[Math.min(WIRE.length - 1, i + 1)];
      const behind = WIRE[Math.max(0, i - 1)];
      const d = ahead.map((v, k) => v - behind[k]);
      const l = Math.hypot(...d);
      const w = d.map((v) => v / l);
      const ref = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const u = cross(w, ref);
      const ul = Math.hypot(...u);
      const v = cross(w, u.map((c) => c / ul));
      for (let s = 0; s < SIDES; s += 1) {
        const a = (s / SIDES) * Math.PI * 2;
        points.push(...p.map((c, k) => c + 0.028 * ((u[k] / ul) * Math.cos(a) + v[k] * Math.sin(a))), run);
        if (i) {
          const [a0, a1] = [(i - 1) * SIDES + s, (i - 1) * SIDES + ((s + 1) % SIDES)];
          index.push(a0, a1, a0 + SIDES, a1, a1 + SIDES, a0 + SIDES);
        }
      }
    });
    gl.bindVertexArray(wireVao);
    buffer(gl.ARRAY_BUFFER, new Float32Array(points));
    attribute(0, 3, gl.FLOAT, false, 16, 0);
    attribute(1, 1, gl.FLOAT, false, 16, 12);
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index));
    wireCount = index.length;
  }
  const wireAt = (run) => {
    let left = Math.max(0, run);
    for (let i = 1; i < WIRE.length; i += 1) {
      const l = Math.hypot(...WIRE[i].map((v, k) => v - WIRE[i - 1][k]));
      if (left <= l) return WIRE[i - 1].map((v, k) => mix(v, WIRE[i][k], left / l));
      left -= l;
    }
    return WIRE.at(-1);
  };

  // ---------- pictures ----------
  await breathe();
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  const texture = (unit, repeat = false) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, unit === 2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  };
  {
    // four grey pictures become the four channels of one
    const size = data.maps[0].width;
    const pack = program(backdrop.vertex, `#version 300 es
precision mediump float;
uniform sampler2D a, b, c, d;
in highp vec2 vAt;
out vec4 colour;
void main() { vec2 p = vAt * 0.5 + 0.5; colour = vec4(texture(a, p).r, texture(b, p).r, texture(c, p).r, texture(d, p).r); }`);
    const parts = data.maps.map((map, i) => {
      const t = texture(4 + i);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, map);
      map.close();
      return t;
    });
    texture(0);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
    gl.viewport(0, 0, size, size);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(pack);
    ["a", "b", "c", "d"].forEach((name, i) => gl.uniform1i(gl.getUniformLocation(pack, name), 4 + i));
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(frame);
    gl.deleteProgram(pack);
    parts.forEach((t) => gl.deleteTexture(t));
    gl.activeTexture(gl.TEXTURE0);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  {
    texture(1, true);
    const S = 256;
    const pixels = new Uint8Array(S * S * 4);
    const hash = (x, y, s) => {
      const v = Math.sin((x & (S - 1)) * 127.1 + (y & (S - 1)) * 311.7 + s * 74.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const field = (x, y, cx, cy, s) => {
      const [fx, fy] = [(x / S) * cx, (y / S) * cy];
      const [ix, iy] = [Math.floor(fx), Math.floor(fy)];
      const [tx, ty] = [fx - ix, fy - iy].map((t) => t * t * (3 - 2 * t));
      const at = (a, b) => hash((ix + a) % cx, (iy + b) % cy, s);
      return mix(mix(at(0, 0), at(1, 0), tx), mix(at(0, 1), at(1, 1), tx), ty);
    };
    for (let y = 0; y < S; y += 1) {
      if (y % 24 === 0) await breathe();
      for (let x = 0; x < S; x += 1) {
        const k = (y * S + x) * 4;
        pixels[k] = 255 * (0.55 * field(x, y, 128, 128, 1) + 0.45 * field(x, y, 48, 48, 2));
        pixels[k + 1] = 255 * clamp(0.5 * field(x, y, 5, 96, 3) + 0.3 * field(x, y, 9, 200, 4) + 0.32 * field(x, y, 3, 24, 5) - 0.06);
        pixels[k + 2] = 255 * (0.6 * field(x, y, 7, 7, 6) + 0.4 * field(x, y, 19, 19, 7));
        pixels[k + 3] = 255 * hash(x, y, 9);
      }
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  {
    await breathe();
    const { size, pixels } = filmTable();
    await breathe();
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    ["S", "T", "R"].forEach((side) => gl.texParameteri(gl.TEXTURE_3D, gl[`TEXTURE_WRAP_${side}`], gl.CLAMP_TO_EDGE));
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, size, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const sheetTexture = texture(2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet.sheet);
  gl.generateMipmap(gl.TEXTURE_2D);
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);

  // ---------- the block every shader reads ----------
  const frame = new Float32Array(FRAME);
  const frameBuffer = buffer(gl.UNIFORM_BUFFER, frame.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, frameBuffer);
  const names = {};
  meta.palette.forEach(([name, colour, kind], i) => {
    names[name] = i;
    frame.set([...linear(colour), kind], AT.tint + i * 4);
  });
  Object.entries(WEAR).forEach(([name, colour], k) => {
    names[name] = meta.palette.length + k;
    frame.set([...linear(colour), 0], AT.tint + names[name] * 4);
  });
  if (meta.palette.length + Object.keys(WEAR).length > MATERIALS) throw new Error("too many colours");
  const paint = (name, rgb) => frame.set(rgb, AT.tint + names[name] * 4);
  frame.set([...meta.lo, meta.span], AT.box);
  frame.set(meta.scale, AT.scale);
  const main = Array.from({ length: 16 }, (_, z) => meta.lamps.filter((l) => l[5] === z).sort((a, b) => b[3] - a[3])[0] ?? [6, -8, 12]);
  main.forEach((l, z) => frame.set([l[0], l[1], l[2], 1], AT.point + z * 4));

  // ---------- moving parts ----------
  const part = Object.fromEntries(meta.movers.map(([name, ...pivot], i) => [name, { i, pivot, x: 0, y: 0, z: 0, glow: 0, turn: 0, speed: 0, to: {} }]));
  const drawers = Array.from({ length: 25 }, (_, i) => part[`drawer${i}`]);
  const want = { gate: "shut", tools: [0, 0, 0], voice: 0, letter: null, scan: null, drawers: {}, hover: null, mood: "dusk", focus: 0 };
  const have = { gate: 0, gateSpeed: 0, tools: [0, 0, 0], letter: -1, cabinet: 0, voice: 0, scan: 0, zone: new Float32Array(16).fill(1), mood: structuredClone(MOODS.dusk), warm: 0 };
  const LETTER_RISE = 11.8;

  // ---------- camera ----------
  const screen = { width: 1, height: 1, ratio: 1 };
  let regions = [];
  const cam = { want: 0, now: 0, leanX: 0, leanY: 0, toX: 0, toY: 0, pose: null, last: null, leap: null };
  let quality = 1; // share of the screen's pixels in use now
  const gear = { quick: 1, sharp: 1, rested: 0, skip: false };
  const film = { frame: gl.createFramebuffer(), colour: gl.createRenderbuffer(), depth: gl.createRenderbuffer(), samples: Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), width: 0, height: 0 };
  gl.bindFramebuffer(gl.FRAMEBUFFER, film.frame);
  gl.bindRenderbuffer(gl.RENDERBUFFER, film.colour);
  gl.bindRenderbuffer(gl.RENDERBUFFER, film.depth);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, film.colour);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, film.depth);
  const resize = () => {
    const [w, h] = [Math.max(2, Math.round(screen.width * screen.ratio * quality)), Math.max(2, Math.round(screen.height * screen.ratio * quality))];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    if (film.width === w && film.height === h) return;
    Object.assign(film, { width: w, height: h });
    // Our own film: more than one sample per pixel for clean edges, as many as the card can afford.
    gl.bindRenderbuffer(gl.RENDERBUFFER, film.colour);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, film.samples, gl.RGB8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, film.depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, film.samples, gl.DEPTH_COMPONENT24, w, h);
  };

  // ---------- one frame ----------
  let time = 0;
  const lightAt = (x, y, z, out, at) => {
    // the four nearest points where light was measured
    const f = z < 0.3 || y < 0 ? 3 : z > 7.2 ? 2 : z > 3.8 ? 1 : 0;
    const [x0, x1, y0, y1, , nx, ny] = meta.fields[f];
    let start = 0;
    for (let k = 0; k < f; k += 1) start += meta.fields[k][5] * meta.fields[k][6];
    const fx = clamp((x - x0) / (x1 - x0)) * (nx - 1);
    const fy = clamp((y - y0) / (y1 - y0)) * (ny - 1);
    const [ix, iy] = [Math.min(nx - 2, Math.floor(fx)), Math.min(ny - 2, Math.floor(fy))];
    const [tx, ty] = [fx - ix, fy - iy];
    const weights = [(1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty];
    const cells = [iy * nx + ix, iy * nx + ix + 1, (iy + 1) * nx + ix, (iy + 1) * nx + ix + 1];
    for (let k = 0; k < 16; k += 1) {
      let sum = 0;
      for (let c = 0; c < 4; c += 1) sum += weights[c] * data.probes[(start + cells[c]) * 16 + k];
      out[at + k] = sum;
    }
  };

  const card = { count: 0 };
  const addCard = (x, y, z, size, tint, strength, flat = 0, stretch = 1, turn = 0, soft = 0.5) => {
    if (card.count >= 320) return;
    cardData.set([x, y, z, size, ...tint, strength, flat, stretch, turn, soft], card.count * 12);
    card.count += 1;
  };
  const flushCards = () => {
    if (!card.count) return;
    gl.useProgram(programs.cards);
    gl.bindVertexArray(cardVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, cardBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, cardData, 0, card.count * 12);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, card.count);
    card.count = 0;
  };

  function settle(dt) {
    const soft = (k) => 1 - Math.exp(-k * dt);
    // the barrier swings up with a little weight to it
    const open = want.gate === "open" ? 1 : 0;
    have.gateSpeed += ((open - have.gate) * 26 - have.gateSpeed * 7.4) * dt;
    have.gate += have.gateSpeed * dt;
    part.barrier.turn = -have.gate * 1.36;
    const lamp = want.gate === "open" ? [0.2, 1.5, 0.62] : want.gate === "ask" ? [1.9, 1.0, 0.2].map((v) => v * (0.55 + 0.45 * Math.sin(time * 6))) : [1.5, 0.16, 0.08];
    paint("gate_lamp", lamp);

    want.tools.forEach((v, i) => {
      have.tools[i] += (v - have.tools[i]) * soft(7);
    });
    have.voice += (want.voice - have.voice) * soft(8);
    const hum = have.voice * (0.55 + 0.45 * Math.abs(Math.sin(time * 9) * Math.cos(time * 5.3)));
    paint("voice", [1.0, 0.62, 0.28].map((v) => v * (0.25 + 1.6 * hum)));

    if (want.letter === "sent") have.letter = have.letter < 0 ? 0 : have.letter + dt;
    else have.letter = -1;
    const rise = have.letter < 0.35 ? 0 : (have.letter - 0.35) ** 2 * 9;
    part.capsule.z = want.letter === null ? -400 : Math.min(LETTER_RISE + 30, rise);
    part.capsule.glow = 0.4;

    const door = want.scan === null ? 0 : 1;
    have.cabinet += (door - have.cabinet) * soft(3.2);
    part.cabinet.turn = have.cabinet > 0.002 ? 20 + have.cabinet * -1.95 : 0;
    paint("ready_lamp", [0.22, 1.5, 0.6]);

    const searching = Object.keys(want.drawers).length > 0;
    drawers.forEach((d, i) => {
      const out = (want.drawers[i] ?? 0) * 0.52 + (want.hover === `drawer${i}` ? 0.06 : 0);
      d.speed += ((out - -d.y) * 60 - d.speed * 13) * dt;
      d.y -= d.speed * dt;
      d.glow += ((want.drawers[i] ? 0.55 * want.drawers[i] : searching ? -0.42 : 0) - d.glow) * soft(6);
    });

    // the lift is in no hurry
    const stops = [-4, 0, 3.4, 0];
    const beat = time / 7;
    const leg = Math.floor(beat) % 4;
    const t = clamp((beat - Math.floor(beat)) * 1.9);
    part.lift.z = mix(stops[leg], stops[(leg + 1) % 4], t * t * (3 - 2 * t));
    const now = new Date();
    part.minute.turn = -((now.getMinutes() + now.getSeconds() / 60) / 60) * Math.PI * 2;
    part.hour.turn = -(((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2;
    ["minute", "hour"].forEach((hand) => {
      if (part[hand].turn < -Math.PI) part[hand].turn += Math.PI * 2;
    });

    // light: the room we visit stays bright, the others step back
    const mood = MOODS[want.mood];
    const pace = soft(want.mood === "dawn" ? 0.9 : 2.6);
    Object.entries(have.mood).forEach(([key, value]) => {
      if (Array.isArray(value)) value.forEach((v, k) => (value[k] = v + (mood[key][k] - v) * pace));
      else have.mood[key] += (mood[key] - value) * pace;
    });
    const rooms = [null, [11, 0], [5, 13, 14, 15], [3], [10], null][Math.round(cam.now)] ?? null;
    for (let z = 0; z < 16; z += 1) {
      let to = rooms ? (rooms.includes(z) ? 1.12 : 0.62) : 1;
      if (z === 11 && rooms?.[0] === 11) to = 1.45;
      if (z >= 13) to = want.focus === 2 ? 0.42 + have.tools[z - 13] * 1.25 : 1;
      have.zone[z] += (to - have.zone[z]) * soft(4);
    }
  }

  function draw(dt) {
    resize();
    const [W, H] = [canvas.width, canvas.height];
    const aspect = screen.width / screen.height;
    const { leap } = cam;
    if (leap) {
      // straight to another stop, instead of past all the ones in between
      leap.t = Math.min(1, leap.t + dt / leap.time);
      cam.now = mix(leap.was, leap.to, ease(leap.t));
      if (leap.t === 1) cam.leap = null;
    } else {
      cam.now += (cam.want - cam.now) * (1 - Math.exp(-7.5 * dt));
      if (Math.abs(cam.want - cam.now) < 0.0004) cam.now = cam.want;
    }
    cam.leanX += (cam.toX - cam.leanX) * (1 - Math.exp(-3.2 * dt));
    cam.leanY += (cam.toY - cam.leanY) * (1 - Math.exp(-3.2 * dt));
    const pose = cam.fixed ?? (leap ? between(leap.from, poseAt(leap.to, screen, regions), ease(leap.t)) : poseAt(cam.now, screen, regions));
    cam.pose = pose;
    const lean = cam.fixed ? 0 : 1;
    const view = matrixOf({ ...pose, yaw: pose.yaw + (cam.leanX * 5 + Math.sin(time * 0.21) * 0.5) * lean, pitch: pose.pitch + (cam.leanY * 2.4 + Math.sin(time * 0.17 + 1) * 0.25) * lean }, aspect);
    cam.last = { ...view, pose, aspect };
    const mood = have.mood;
    frame.set(view.matrix, AT.view);
    frame.set([...view.eye, time], AT.eye);
    frame.set([...mood.sky, mood.exposure], AT.sky);
    frame.set(mood.lamp, AT.lamp);
    const beat = 0.62 + 0.38 * Math.sin(time * 5.2);
    frame.set(mood.alarm.map((v) => v * beat), AT.alarm);
    frame.set(mood.sun, AT.sun);
    frame.set(mood.paneTop, AT.paneTop);
    frame.set([...mood.paneLow, mood.cut], AT.paneLow);
    const power = clamp(mood.lamp[0] / MOODS.dusk.lamp[0]);
    for (let z = 0; z < 16; z += 1) {
      const level = have.zone[z];
      frame.set([level, level * power, (0.25 + 1.55 * Math.min(1.2, level)) * (0.2 + 0.8 * power), 0], AT.zone + z * 4);
    }
    paint("emergency", [mix(0.16, 3, clamp(mood.alarm[0] / 2.3) * beat), 0.03, 0.02]);
    paint("exit_sign", [0.06, 0.62, 0.32]);
    Object.values(part).forEach(({ i, pivot, x, y, z, glow, turn }) => frame.set([x, y, z, glow, ...pivot, turn], AT.move + i * 8));
    gl.bindBuffer(gl.UNIFORM_BUFFER, frameBuffer);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, frame);

    gl.bindFramebuffer(gl.FRAMEBUFFER, film.frame);
    gl.viewport(0, 0, W, H);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // which rooms can be seen, and is the camera close enough for the small things in them?
    const m = view.matrix;
    const seen = meta.boxes.map((b, z) => {
      if (!b) return 0;
      let out = 63;
      for (let c = 0; c < 8; c += 1) {
        const [x, y, z] = [b[c & 1 ? 3 : 0], b[c & 2 ? 4 : 1], b[c & 4 ? 5 : 2]];
        const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
        const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
        const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
        out &= (cx < -cw ? 1 : 0) | (cx > cw ? 2 : 0) | (cy < -cw ? 4 : 0) | (cy > cw ? 8 : 0) | (cw < 0 ? 16 : 0);
      }
      if (out) return 0;
      const near = Math.hypot(...view.eye.map((v, k) => v - clamp(v, b[k], b[k + 3])));
      return (view.f * H) / 2 / Math.max(0.5, near) > (z === 2 ? 0 : 58) ? 2 : 1;
    });
    // Movers and furniture first: what they hide does not need painting.
    const solid = ({ program: p, vao, rows }) => {
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      rows.forEach(([a, an, b, bn], z) => {
        if (!seen[z]) return;
        if (seen[z] === 2 && bn && b === a + an) gl.drawElements(gl.TRIANGLES, an + bn, gl.UNSIGNED_INT, a * 4);
        else {
          if (an) gl.drawElements(gl.TRIANGLES, an, gl.UNSIGNED_INT, a * 4);
          if (bn && seen[z] === 2) gl.drawElements(gl.TRIANGLES, bn, gl.UNSIGNED_INT, b * 4);
        }
      });
    };
    [solids[2], solids[1], solids[0]].forEach(solid);

    // people, nearest builds first
    const groups = builds.map(() => []);
    crowd.state.all.forEach((p) => {
      if (p.hidden) return;
      const cx = m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12];
      const cw = m[3] * p.x + m[7] * p.y + m[11] * p.z + m[15];
      if (cw < 0.4 || Math.abs(cx) > cw * 1.25) return;
      const near = Math.hypot(view.eye[0] - p.x, view.eye[1] - p.y, view.eye[2] - p.z);
      groups[buildOf(p) * 2 + ((view.f * H) / near < 330 ? 1 : 0)].push(p);
    });
    gl.useProgram(programs.people);
    gl.bindBuffer(gl.ARRAY_BUFFER, crowdBuffer);
    let row = 0;
    const starts = groups.map((list) => {
      const start = row;
      list.forEach((p) => {
        const f = row * 17;
        const b = row * STRIDE;
        const breath = Math.sin(time * 1.4 + p.i * 1.7) * 0.012 * (1 - p.stride);
        crowdData.set([p.x, p.y, p.z + p.lift, p.heading, p.phase, p.stride, p.sit, p.size, p.arms, p.lean + breath, p.room, 1], f);
        crowdBytes.set([names[p.skin], names[p.hair], names[p.top], names[p.legs]], b + 48);
        lightAt(p.x, p.y, p.z, crowdBytes, b + 52);
        if (p.phone > 0) crowdBytes[b + 56] = Math.min(255, crowdBytes[b + 56] + 120 * p.phone); // the screen lights the face
        row += 1;
      });
      return start;
    });
    if (row) gl.bufferSubData(gl.ARRAY_BUFFER, 0, crowdData, 0, row * 17);
    groups.forEach((list, k) => {
      if (!list.length) return;
      gl.bindVertexArray(builds[k].vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, crowdBuffer);
      const from = starts[k] * STRIDE;
      attribute(3, 4, gl.FLOAT, false, STRIDE, from, 1);
      attribute(4, 4, gl.FLOAT, false, STRIDE, from + 16, 1);
      attribute(5, 4, gl.FLOAT, false, STRIDE, from + 32, 1);
      whole(6, 4, STRIDE, from + 48, 1);
      [7, 8, 9, 10].forEach((at, n) => attribute(at, 4, gl.UNSIGNED_BYTE, true, STRIDE, from + 52 + n * 4, 1));
      gl.drawElementsInstanced(gl.TRIANGLES, builds[k].count, gl.UNSIGNED_SHORT, 0, list.length);
    });

    // the wire, with light running along it
    gl.useProgram(programs.wire);
    gl.bindVertexArray(wireVao);
    const k = Math.min(REACH.length - 2, Math.floor(cam.now));
    let head = mix(REACH[k], REACH[k + 1], cam.now - k);
    const red = clamp(mood.alarm[0] / 2.3);
    if (want.mood === "alarm") head = (time * 34) % 90;
    gl.uniform4f(where.pulse, head, want.mood === "alarm" ? 9 : 2.4, red * 0.1, 0.55 + have.mood.sky[0] * 1.4);
    gl.uniform3f(where.hue, 1.25, mix(0.78, 0.16, red), mix(0.36, 0.08, red));
    gl.drawElements(gl.TRIANGLES, wireCount, gl.UNSIGNED_SHORT, 0);

    // the evening behind it all
    gl.useProgram(programs.backdrop);
    gl.bindVertexArray(null);
    gl.uniform3fv(where.top, mood.top);
    gl.uniform3fv(where.mid, mood.mid);
    gl.uniform3fv(where.low, mood.low);
    gl.uniform3fv(where.floor, mood.floor);
    const foot = m[1] * 6 + m[5] * 9 + m[13];
    const footW = m[3] * 6 + m[7] * 9 + m[15];
    const middle = (m[0] * 9 + m[4] * 9 + m[12]) / Math.max(1, footW);
    const horizon = footW > 1 ? clamp(foot / footW, -1.6, 1.2) : -0.4;
    gl.uniform4f(where.glow, clamp(middle, -0.6, 0.9), horizon, 1.15, 1.5);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // printed things, contact shadows, halos
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(-1.5, -4);
    gl.useProgram(programs.prints);
    gl.bindVertexArray(printVao);
    gl.drawElements(gl.TRIANGLES, printCount, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.CULL_FACE);
    const dark = 1 - clamp(mood.sun[0] / 2.7) * 0.45;
    crowd.state.all.forEach((p) => {
      if (p.hidden || p.bath || p.lift > 0.2) return;
      addCard(p.x, p.y - (p.sit > 0.5 ? 0.12 : 0), p.z + 0.03, p.sit > 0.5 ? 0.42 : 0.33, SHADOW, 0.62 * dark, 1, 1, 0, 0.35);
      if (mood.sun[0] > 0.05 && p.y < -2.6) {
        const [sx, sy] = [0.72 / 0.36, 0.6 / 0.36];
        const long = 1.6 * Math.hypot(sx, sy) * 0.42;
        addCard(p.x + sx * 0.72, p.y + sy * 0.72, 0.03, 0.2, SHADOW, 0.6 * clamp(mood.sun[0] / 2.7), 1, long / 0.2, Math.atan2(sy, sx), 0.3);
      }
    });
    flushCards();
    gl.disable(gl.POLYGON_OFFSET_FILL);
    const glow = 0.2 + 0.8 * power;
    meta.lamps.forEach(([x, y, z, watts, radius, zone]) => {
      if (radius < 0.045) return;
      const level = Math.min(1.15, have.zone[zone]) * glow;
      addCard(x, y, z, 0.32 + radius * 2.9 + Math.sqrt(watts) * 0.035, [1, 0.66, 0.36], 0.34 * level, 0, 1, 0, 1);
    });
    if (red > 0.01) meta.beacons.forEach(([x, y, z]) => addCard(x, y - 0.1, z + 0.08, 1.25, [1, 0.14, 0.07], 0.75 * red * beat, 0, 1, 0, 1));
    if (cam.now > 0.02 && cam.now < 5) addCard(...wireAt(head), 0.3 + pose.far * 0.012, [1, 0.72, 0.38], 0.55, 0, 1, 0, 1);
    const gateLamp = want.gate === "open" ? [0.2, 1, 0.5] : want.gate === "ask" ? [1, 0.62, 0.15] : [1, 0.16, 0.08];
    addCard(-4.86, -1.18, 1.24, 0.55, gateLamp, 0.6, 0, 1, 0, 1);
    if (have.letter > 0.05 && part.capsule.z < 26) addCard(5.92, 5.6, 5.8 + part.capsule.z, 0.7, [1, 0.7, 0.35], 0.6, 0, 1, 0, 1);
    if (red > 0.3 && crowd.state.safe >= 50 && crowd.state.safe < 52 && crowd.state.help === null)
      LOST.forEach((i) => {
        const p = crowd.people[i];
        const ring = (time * 0.8 + i * 0.4) % 1;
        addCard(p.x, p.y - 0.4, p.z + 1.1, 0.4 + ring * 1.7, [1, 0.86, 0.6], 0.9 * (1 - ring), 0, 1, 0, 2);
      });
    // Each reply is a phone held up in the dark. From the terrace they spell a word.
    if (mood.sun[0] < 1.6) {
      const dim = 1 - clamp(mood.sun[0] / 1.6);
      crowd.people.forEach((p) => {
        if (p.phone < 0.01) return;
        const hand = [p.x + Math.sin(p.heading) * 0.34, p.y - Math.cos(p.heading) * 0.34, 1.32 + p.arms * 0.85];
        addCard(...hand, 0.2, [1, 0.97, 0.9], 1.5 * p.phone * dim, 0, 1, 0, 0.2);
        addCard(...hand, 1.05, [0.86, 0.9, 1], 0.42 * p.phone * dim, 0, 1, 0, 1);
      });
    }
    flushCards();
    gl.depthMask(true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, film.frame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    api.onFrame?.();
  }

  // ---------- running ----------
  let playing = false;
  let request = 0;
  let last = 0;
  let slow = 0;
  // Two gears. While the camera moves, a slow machine draws fewer pixels and keeps every frame.
  // Once it rests, every pixel is drawn, and only every second frame.
  const loop = (at) => {
    request = requestAnimationFrame(loop);
    const moving = cam.leap || Math.abs(cam.want - cam.now) > 0.002;
    const resting = !moving && gear.quick < 1 && gear.rested > 0.3;
    gear.skip = resting && !gear.skip;
    if (gear.skip) return;
    const gap = (at - last) / 1000;
    last = at;
    const dt = Math.min(0.05, gap);
    gear.rested = moving ? 0 : gear.rested + dt;
    quality = resting ? gear.sharp : gear.quick;
    time += dt;
    crowd.step(dt);
    settle(dt);
    draw(dt);
    if (gap > (resting ? 0.043 : 0.0215) && gap < 0.2) slow += 1;
    else slow = Math.max(0, slow - 0.34);
    if (slow < 9) return;
    slow = 0;
    if (resting) gear.sharp = Math.max(gear.quick, gear.sharp * 0.86);
    else gear.quick = Math.max(0.55, gear.quick * 0.86);
  };

  const ray = (px, py) => {
    const { side, up, away, eye, f, aspect, pose } = cam.last;
    const x = ((px / screen.width) * 2 - 1 - pose.shiftX) * (aspect / f);
    const y = (1 - (py / screen.height) * 2 - pose.shiftY) / f;
    return { eye, way: side.map((v, k) => v * x + up[k] * y - away[k]) };
  };
  const hits = ({ eye, way }, box) => {
    let [near, far] = [0, Infinity];
    for (let k = 0; k < 3; k += 1) {
      const [a, b] = [(box[k] - eye[k]) / way[k], (box[k + 3] - eye[k]) / way[k]];
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    }
    return near <= far ? near : null;
  };
  const targets = {
    0: { stop1: [-9, -3.4, 0, -2, 0.6, 3], stop2: [0, 0, 4.3, 6.5, 7, 7.7], stop3: [12.1, 0, 0.4, 14.7, 7, 4.1], stop4: [12.1, 0, 7.7, 22.1, 7, 13], stop5: [0, -14, -0.2, 22.2, -3, 0.1] },
    1: { gate: [-9, -3.4, 0, -4.4, -1, 2.1] },
    2: { prices: [0.78, 6.7, 5.6, 1.92, 7, 7.05], guide: [2.43, 6.7, 5.6, 3.57, 7, 7.05], calendar: [4.08, 6.7, 5.6, 5.22, 7, 7.05], letter: [5.6, 5.4, 4.45, 6.25, 6.1, 7.5] },
    3: { cabinet: [12.95, 2.6, 1.6, 13.86, 3, 2.32] },
    4: Object.fromEntries(drawers.map(({ pivot }, i) => [`drawer${i}`, [pivot[0] - 0.48, pivot[1] - 0.1, pivot[2] - 0.2, pivot[0] + 0.48, pivot[1] + 0.1, pivot[2] + 0.2]])),
    5: { hotel: [-0.3, 0, 0, 22.3, 7, 14] },
  };

  const api = {
    crowd,
    get quality() {
      return quality;
    },
    size(width, height, ratio, free) {
      Object.assign(screen, { width, height, ratio });
      regions = free;
    },
    // Where in the story we are: 0 the whole hotel, then one step per system.
    go(u, now = false) {
      cam.want = u;
      if (now) [cam.now, cam.leap] = [u, null];
      if (!cam.leap) want.focus = Math.round(u);
    },
    fly(to) {
      const from = cam.pose ?? poseAt(cam.now, screen, regions);
      const goal = poseAt(to, screen, regions);
      const span = Math.hypot(...goal.at.map((v, k) => v - from.at[k])) + Math.abs(goal.far - from.far) * 0.6;
      cam.leap = { from, to, was: cam.now, t: 0, time: clamp(0.95 + span * 0.028, 1.05, 1.9) };
      cam.want = want.focus = to;
    },
    // How many pixels can this card draw in time? Two sizes, timed, give the answer before anyone sees it.
    async tune(budget = 12.5) {
      const dot = new Uint8Array(4);
      const time = async (q) => {
        quality = q;
        let best = Infinity;
        for (let n = 0; n < 5; n += 1) {
          await breathe();
          const from = performance.now();
          draw(0);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
          if (n) best = Math.min(best, performance.now() - from);
        }
        return best;
      };
      const [low, high] = [await time(0.5), await time(1)];
      const each = Math.max(0.01, (high - low) / 0.75);
      quality = clamp(Math.sqrt(Math.max(0, budget - (low - each * 0.25)) / each), 0.55, 1);
      if (quality > 0.94) quality = 1;
      gear.quick = quality;
      return { low, high, quality };
    },
    lean(x, y) {
      [cam.toX, cam.toY] = [x, y];
    },
    set(changes) {
      if (changes.expired !== undefined) {
        const { canvas: small, x, y } = sheet.again("aed_pads", { expired: changes.expired });
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, sheetTexture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, small);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      if (changes.gate) crowd.gate(changes.gate);
      Object.assign(want, changes);
    },
    // A point in the hotel, in screen pixels.
    spot([x, y, z]) {
      if (!cam.last) return null;
      const m = cam.last.matrix;
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      return { x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * screen.width, y: (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * screen.height };
    },
    drawer: (i) => {
      const { pivot, y } = drawers[i];
      return [pivot[0], pivot[1] + y - 0.05, pivot[2]];
    },
    pick(x, y) {
      if (!cam.last) return null;
      const line = ray(x, y);
      let best = null;
      Object.entries(targets[Math.round(cam.now)] ?? {}).forEach(([name, box]) => {
        const d = hits(line, box);
        if (d !== null && (!best || d < best.d)) best = { name, d };
      });
      return best?.name ?? null;
    },
    play(on) {
      if (on === playing) return;
      playing = on;
      if (on) {
        last = performance.now();
        request = requestAnimationFrame(loop);
      } else cancelAnimationFrame(request);
    },
    // One frame at a chosen moment, for still pictures.
    still(seconds = 0, fixed = null) {
      cam.fixed = fixed;
      for (let t = 0; t < seconds; t += 1 / 30) {
        time += 1 / 30;
        crowd.step(1 / 30);
        settle(1 / 30);
      }
      cam.now = cam.want;
      draw(1 / 30);
      gl.finish();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    },
    destroy() {
      cancelAnimationFrame(request);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
  return api;
}
