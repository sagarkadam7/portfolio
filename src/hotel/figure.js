// A person, about 1.75 m tall, built from a few rounded shapes. Each point knows its limb and its piece of clothing;
// the shader does the walking.
const SKIN = 0;
const HAIR = 1;
const TOP = 2;
const BOTTOM = 3;
const SHOE = 4;

export function buildFigure({ dress = false, bag = false, cap = false, far = false }) {
  const around = far ? 5 : 10;
  const points = [];
  const index = [];

  // Rings: [height, half width, half depth, forward]; stacked and skinned.
  const skin = (all, part, slot, x = 0, closed = true) => {
    const rings = far && all.length > 2 ? all.filter((_, i) => i === 0 || i === all.length - 1 || (part < 2 && i % 2 === 1)) : all;
    const base = points.length / 8;
    rings.forEach(([z, rx, ry, y = 0], r) => {
      const [az, ax] = rings[Math.max(0, r - 1)];
      const [bz, bx] = rings[Math.min(rings.length - 1, r + 1)];
      const slope = Math.atan2(ax - bx, Math.abs(bz - az) || 1e-4) * Math.sign(bz - az || 1);
      for (let i = 0; i < around; i += 1) {
        const a = (i / around) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const n = [c / rx, s / ry];
        const l = Math.hypot(...n);
        points.push(x + c * rx, y + s * ry, z, (n[0] / l) * Math.cos(slope), (n[1] / l) * Math.cos(slope), Math.sin(slope), part, slot);
      }
    });
    const up = rings.at(-1)[0] > rings[0][0];
    for (let r = 0; r < rings.length - 1; r += 1)
      for (let i = 0; i < around; i += 1) {
        const [a, b] = [base + r * around + i, base + r * around + ((i + 1) % around)];
        if (up) index.push(a, b, b + around, a, b + around, a + around);
        else index.push(a, b + around, b, a, a + around, b + around);
      }
    if (!closed) return;
    [0, rings.length - 1].forEach((r) => {
      const top = (r > 0) === up;
      for (let i = 1; i < around - 1; i += 1) {
        const k = base + r * around;
        if (top) index.push(k, k + i, k + i + 1);
        else index.push(k, k + i + 1, k + i);
      }
    });
  };
  const ball = (x, y, z, rx, ry, rz, part, slot) => {
    const steps = far ? 4 : 7;
    const rings = Array.from({ length: steps + 1 }, (_, i) => {
      const t = (Math.PI * i) / steps;
      const w = Math.max(0.02, Math.sin(t));
      return [z - Math.cos(t) * rz, rx * w, ry * w, y];
    });
    skin(rings, part, slot, x, false);
  };

  if (dress) {
    skin([[0.36, 0.2, 0.17], [0.38, 0.215, 0.18], [0.62, 0.185, 0.155], [0.86, 0.165, 0.128], [0.98, 0.155, 0.112], [1.09, 0.122, 0.092]], 0, BOTTOM);
    skin([[1.07, 0.123, 0.093], [1.2, 0.138, 0.1, -0.006], [1.32, 0.15, 0.1], [1.4, 0.158, 0.088], [1.455, 0.1, 0.068], [1.49, 0.05, 0.05]], 0, TOP);
  } else {
    skin([[0.8, 0.172, 0.122], [0.82, 0.178, 0.127], [0.96, 0.166, 0.118], [1.1, 0.15, 0.106], [1.26, 0.17, 0.115, -0.004], [1.37, 0.184, 0.106], [1.43, 0.152, 0.088], [1.465, 0.1, 0.07], [1.49, 0.058, 0.058]], 0, TOP);
  }
  skin([[1.46, 0.052, 0.052], [1.56, 0.046, 0.05, -0.004]], 1, SKIN, 0, false);
  ball(0, -0.012, 1.64, 0.077, 0.092, 0.112, 1, SKIN);
  ball(0, 0.012, 1.668, 0.086, 0.095, 0.1, 1, HAIR);
  if (dress) ball(0, 0.105, 1.66, 0.045, 0.045, 0.045, 1, HAIR);
  if (cap) skin([[1.7, 0.094, 0.104, 0.004], [1.735, 0.098, 0.108, 0.004], [1.78, 0.1, 0.108, 0.006], [1.79, 0.05, 0.05, 0.006]], 1, BOTTOM);

  [1, -1].forEach((side) => {
    const [thigh, shin, arm, hand] = side > 0 ? [2, 3, 6, 7] : [4, 5, 8, 9];
    const x = side * 0.088;
    if (dress) {
      skin([[0.52, 0.045, 0.048], [0.3, 0.046, 0.05, 0.008], [0.09, 0.03, 0.034, 0.004]], shin, SKIN, side * 0.07, false);
      ball(side * 0.07, -0.05, 0.04, 0.036, 0.1, 0.036, shin, SHOE);
    } else {
      skin([[0.87, 0.074, 0.084], [0.74, 0.078, 0.087], [0.5, 0.062, 0.068]], thigh, BOTTOM, x, false);
      skin([[0.52, 0.063, 0.069], [0.3, 0.058, 0.066, 0.006], [0.075, 0.05, 0.062]], shin, BOTTOM, x, false);
      ball(x, -0.055, 0.042, 0.045, 0.122, 0.042, shin, SHOE);
    }
    const w = dress ? 0.86 : 1;
    skin([[1.435, 0.02, 0.026], [1.42, 0.038 * w, 0.046 * w], [1.375, 0.05 * w, 0.055 * w], [1.27, 0.047 * w, 0.051 * w], [1.13, 0.042 * w, 0.045 * w]], arm, TOP, side * (dress ? 0.172 : 0.198), false);
    skin([[1.145, 0.043 * w, 0.046 * w], [1.0, 0.038 * w, 0.041 * w], [0.89, 0.034 * w, 0.037 * w]], hand, dress ? SKIN : TOP, side * (dress ? 0.176 : 0.202), false);
    ball(side * (dress ? 0.176 : 0.202), -0.006, 0.835, 0.028, 0.036, 0.058, hand, SKIN);
    if (bag && side < 0) {
      const bx = side * 0.212;
      skin([[0.79, 0.012, 0.09], [0.74, 0.012, 0.09]], hand, SHOE, bx, false);
      skin([[0.735, 0.075, 0.22], [0.73, 0.085, 0.235], [0.43, 0.085, 0.235], [0.42, 0.075, 0.22]], hand, SHOE, bx);
    }
  });
  return { points: new Float32Array(points), index: new Uint16Array(index) };
}
