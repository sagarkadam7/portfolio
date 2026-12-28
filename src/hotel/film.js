// Turns light into picture the way film does: soft shoulders, colours that pale as they get bright (the AgX curve),
// then a quiet grade on top: shadows lean to slate, highlights to cream, greens and oranges held back.
const SIZE = 32;
const IN = [0.842479062, 0.0784336, 0.079223745, 0.042328242, 0.878468636, 0.079166127, 0.042375655, 0.0784336, 0.879142974];
const OUT = [1.196879, -0.098020881, -0.099029744, -0.052896851, 1.151903129, -0.098961174, -0.052971635, -0.09804345, 1.151073672];

const times = (m, [r, g, b]) => [m[0] * r + m[1] * g + m[2] * b, m[3] * r + m[4] * g + m[5] * b, m[6] * r + m[7] * g + m[8] * b];
const curve = (x) => {
  const [x2, x4] = [x * x, x * x * x * x];
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
};
const clamp = (v) => Math.min(1, Math.max(0, v));

export function develop(rgb) {
  let c = times(IN, rgb).map((v) => clamp((Math.log2(Math.max(v, 1e-6)) + 12.47393) / 16.5));
  c = c.map((v) => Math.max(0, curve(v)) ** 1.2);
  const grey = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  c = times(OUT, c.map((v) => Math.max(0, grey + (v - grey) * 1.06)));
  // the grade
  const [dark, light] = [(1 - clamp(grey * 2.6)) ** 2, clamp((grey - 0.45) * 1.8)];
  c = [c[0] - 0.004 * dark, c[1] + 0.002 * dark, c[2] + 0.011 * dark];
  c = [c[0] + 0.012 * light, c[1] + 0.006 * light, c[2] - 0.014 * light];
  const green = Math.max(0, c[1] - Math.max(c[0], c[2]));
  const orange = Math.max(0, c[0] - c[1] - 0.12) * clamp(1 - (c[2] / Math.max(c[0], 0.01)) * 1.4);
  return [c[0] + green * 0.42 - orange * 0.1, c[1] - green * 0.2 + orange * 0.08, c[2] + green * 0.12 + orange * 0.16].map(clamp);
}

export function filmTable() {
  const pixels = new Uint8Array(SIZE ** 3 * 4);
  const open = (i) => {
    const e = Math.min(0.985, i / (SIZE - 1));
    return (0.25 * e) / (1 - e);
  };
  for (let b = 0, at = 0; b < SIZE; b += 1)
    for (let g = 0; g < SIZE; g += 1)
      for (let r = 0; r < SIZE; r += 1, at += 4) {
        const c = develop([open(r), open(g), open(b)]);
        pixels.set([c[0] * 255 + 0.5, c[1] * 255 + 0.5, c[2] * 255 + 0.5, 255], at);
      }
  return { size: SIZE, pixels };
}
