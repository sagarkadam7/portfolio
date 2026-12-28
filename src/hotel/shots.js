// Where the camera stands. `at` is what it looks at, `fit` how many metres (wide, high) must be visible around that
// point, inside whatever part of the screen the layout leaves free. Angles in degrees.
export const SHOTS = [
  { at: [6.4, 0, 6.5], fit: [37.5, 17.4], yaw: -4, pitch: 8, fov: 24, tall: { at: [7.2, 0, 6.9], fit: [18, 17.5], yaw: -3 } },
  { at: [-5.75, -1.3, 1.85], fit: [7.6, 4.5], yaw: 9, pitch: 5, fov: 30, tall: { at: [-5.7, -1.4, 1.75], fit: [6.9, 4.6], yaw: 6 } },
  { at: [3.1, 4.2, 5.95], fit: [6.5, 3.3], yaw: 0, pitch: 5, fov: 30, tall: { at: [3.15, 4.4, 5.95], fit: [5.5, 3.6] } },
  { at: [13.4, 2.86, 1.98], fit: [1.5, 1.24], yaw: 9, pitch: 4, fov: 30, tall: { at: [13.4, 2.86, 1.95], fit: [1.12, 0.98] } },
  { at: [17.07, 5.4, 9.55], fit: [8.6, 4.4], yaw: 4, pitch: 10, fov: 32, tall: { at: [17.07, 5.6, 9.5], fit: [6.1, 4.6], yaw: 0 } },
  { at: [10.9, -6.2, 2.6], fit: [24, 16.5], yaw: 3, pitch: 36, fov: 27, tall: { at: [10.9, -6.6, 2.4], fit: [21, 19], yaw: 0, pitch: 40 } },
];
const LAST = SHOTS.length - 1;

const mix = (a, b, t) => a + (b - a) * t;

// From one place to another. Between two rooms the camera steps back out of the building before it goes in again.
export function between(a, b, t) {
  const span = Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1], b.at[2] - a.at[2]);
  const back = Math.sin(Math.PI * t) ** 2 * Math.min(16, span * 0.75);
  return {
    at: a.at.map((v, k) => mix(v, b.at[k], t)),
    yaw: mix(a.yaw, b.yaw, t),
    pitch: mix(a.pitch, b.pitch, t),
    fov: mix(a.fov, b.fov, t),
    far: Math.exp(mix(Math.log(a.far), Math.log(b.far), t)) + back,
    shiftX: mix(a.shiftX, b.shiftX, t),
    shiftY: mix(a.shiftY, b.shiftY, t),
  };
}
export const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// The camera's pose at a point in the story: 0 is the whole hotel, 1 the gate, and so on.
export function poseAt(u, screen, regions) {
  const from = Math.min(LAST, Math.max(0, Math.floor(u)));
  const to = Math.min(LAST, from + 1);
  const t = ease(Math.min(1, Math.max(0, u - from)));
  const tall = screen.width < screen.height * 0.9;
  const read = (k) => {
    const shot = tall ? { ...SHOTS[k], ...SHOTS[k].tall } : SHOTS[k];
    const free = regions[k] ?? { x: 0, y: 0, width: screen.width, height: screen.height };
    const half = Math.tan((shot.fov * Math.PI) / 360);
    const scale = Math.min(free.width / shot.fit[0], free.height / shot.fit[1]); // pixels per metre at the subject
    return {
      ...shot,
      far: screen.height / (scale * 2 * half),
      shiftX: ((free.x + free.width / 2) / screen.width) * 2 - 1,
      shiftY: 1 - ((free.y + free.height / 2) / screen.height) * 2,
    };
  };
  const [a, b] = [read(from), read(to)];
  return from === to || t === 0 ? a : between(a, b, t);
}

// Column-major view and projection in one matrix, with the picture shifted so the subject sits in the free area.
export function matrixOf(pose, aspect) {
  const [yaw, pitch] = [(pose.yaw * Math.PI) / 180, (pose.pitch * Math.PI) / 180];
  const away = [Math.sin(yaw) * Math.cos(pitch), -Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch)];
  const eye = pose.at.map((v, k) => v + away[k] * pose.far);
  const side = [Math.cos(yaw), Math.sin(yaw), 0];
  const up = [away[1] * side[2] - away[2] * side[1], away[2] * side[0] - away[0] * side[2], away[0] * side[1] - away[1] * side[0]];
  const f = 1 / Math.tan((pose.fov * Math.PI) / 360);
  const near = Math.max(0.05, Math.min(1, pose.far * 0.03));
  const far = pose.far + 90;
  const depth = (far + near) / (near - far);
  const row = (v) => [v[0], v[1], v[2], -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2])];
  const [x, y, z] = [row(side), row(up), row(away)];
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    m[c * 4] = (f / aspect) * x[c] - pose.shiftX * z[c];
    m[c * 4 + 1] = f * y[c] - pose.shiftY * z[c];
    m[c * 4 + 2] = depth * z[c] + (c === 3 ? (2 * far * near) / (near - far) : 0);
    m[c * 4 + 3] = -z[c];
  }
  return { matrix: m, eye, side, up, away, f };
}

// The brass wire that joins the five systems, along the edge where the building was cut.
const arch = Array.from({ length: 33 }, (_, i) => {
  const a = Math.PI * (1 - i / 32);
  return [17.075 + 5.075 * Math.cos(a), -0.03, 9.75 + 3.05 * Math.sin(a)];
});
export const WIRE = [
  [-2.05, -2.56, 1.0], [-2.05, -2.56, 0.05], [-0.46, -2.56, 0.05], [-0.46, -0.03, 0.05], [-0.46, -0.03, 0.62], [-0.15, -0.03, 0.62], [-0.15, -0.03, 4.3], // from the gate, up the wall
  [12.045, -0.03, 4.3], [12.045, -0.03, 1.9], [12.105, -0.03, 1.9], [12.105, -0.03, 4.3], [12.105, -0.03, 7.7], [11.99, -0.03, 7.8], [11.99, -0.03, 9.72], // past the calls, down to the cabinet, up again
  ...arch, [22.15, -0.03, 9.72], [22.15, -0.03, 0.5], [22.4, -0.03, 0.5], [22.4, -1.9, 0.5], [22.4, -1.9, 0.05], [21.9, -5.2, 0.05], [21.9, -5.26, 1.4], // over the archive, out to the lawn
];
export const REACH = [-1, 0.6, 15.5, 27.8, 52, 72]; // how far the light has run at each stop, in metres
