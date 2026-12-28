// The letters of the wordmark are not a font. Each one is a function: give it a height and
// it returns its outline, with every stroke the same thickness however far it stretches.
const STEM = 37;
const BAR = 30;

// A corner is [x, y, before, after]: how far the curve reaches along the edges it joins.
function outline(points) {
  const at = (a, b, reach) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [a[0] + ((b[0] - a[0]) * reach) / length, a[1] + ((b[1] - a[1]) * reach) / length];
  };
  const n = (value) => Math.round(value * 10) / 10;
  let d = "";
  points.forEach((corner, i) => {
    const previous = points[(i - 1 + points.length) % points.length];
    const next = points[(i + 1) % points.length];
    const [x, y, before = 0, after = before] = corner;
    const pen = i ? "L" : "M";
    if (!before) {
      d += `${pen}${n(x)} ${n(y)}`;
      return;
    }
    const start = at(corner, previous, before);
    const end = at(corner, next, after);
    const pull = 0.62; // 0.55 is a circle; a little more gives the shoulders some weight
    const c1 = [start[0] + (x - start[0]) * pull, start[1] + (y - start[1]) * pull];
    const c2 = [end[0] + (x - end[0]) * pull, end[1] + (y - end[1]) * pull];
    d += `${pen}${n(start[0])} ${n(start[1])}C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(end[0])} ${n(end[1])}`;
  });
  return `${d}Z`;
}

const LETTERS = {
  A: {
    width: 122,
    draw: (h) => {
      const lean = 39;
      const bar = h * 0.67;
      const inner = (y) => STEM + (lean * (h - y)) / h; // left leg, inside edge
      const peak = h * (1 - (122 - 2 * STEM) / (2 * lean));
      return [
        [[0, h], [lean, 0], [122 - lean, 0], [122, h], [122 - STEM, h], [122 - inner(bar + BAR * 0.86), bar + BAR * 0.86], [inner(bar + BAR * 0.86), bar + BAR * 0.86], [STEM, h]],
        [[61, peak], [inner(bar), bar], [122 - inner(bar), bar]],
      ];
    },
  },
  D: {
    width: 104,
    draw: (h) => [
      [[0, 0], [104, 0, 46, 50], [104, h, 50, 46], [0, h]],
      [[STEM, BAR], [STEM, h - BAR], [104 - STEM, h - BAR, 15, 20], [104 - STEM, BAR, 20, 15]],
    ],
  },
  E: {
    width: 86,
    draw: (h) => [
      [[0, 0], [86, 0], [86, BAR], [STEM, BAR], [STEM, h / 2 - BAR / 2], [80, h / 2 - BAR / 2], [80, h / 2 + BAR / 2], [STEM, h / 2 + BAR / 2], [STEM, h - BAR], [86, h - BAR], [86, h], [0, h]],
    ],
  },
  G: {
    width: 104,
    draw: (h) => [
      [
        [104, 0, 46, 50], [104, h * 0.36], [104 - STEM, h * 0.36], [104 - STEM, BAR, 20, 15], [STEM, BAR, 15, 20], [STEM, h - BAR, 20, 15], [104 - STEM, h - BAR, 15, 20],
        [104 - STEM, h * 0.5 + BAR * 0.9], [57, h * 0.5 + BAR * 0.9], [57, h * 0.5], [104, h * 0.5], [104, h, 50, 46], [0, h, 46, 50], [0, 0, 50, 46],
      ],
    ],
  },
  K: {
    width: 113,
    draw: (h) => [
      [[0, 0], [STEM, 0], [STEM, h * 0.4], [71, 0], [111, 0], [70, h * 0.47], [113, h], [72, h], [46, h * 0.655], [STEM, h * 0.76], [STEM, h], [0, h]],
    ],
  },
  M: {
    width: 146,
    draw: (h) => [
      [[0, 0], [45, 0], [73, h * 0.55], [101, 0], [146, 0], [146, h], [146 - 34, h], [146 - 34, h * 0.36], [86, h * 0.86], [60, h * 0.86], [34, h * 0.36], [34, h], [0, h]],
    ],
  },
  R: {
    width: 107,
    draw: (h) => {
      const waist = h * 0.56;
      return [
        [
          [0, 0], [105, 0, 46, 50], [105, waist - 3, 38, 10], [93, waist], [106, waist + 4, 11, 32], [107, h], [107 - STEM, h], [106 - STEM, waist + BAR / 2, 20, 14], [STEM, waist + BAR / 2], [STEM, h], [0, h],
        ],
        [[STEM, BAR], [STEM, waist - BAR / 2], [105 - STEM, waist - BAR / 2, 15, 18], [105 - STEM, BAR, 18, 15]],
      ];
    },
  },
  S: {
    width: 101,
    draw: (h) => {
      const mid = h / 2;
      const slope = Math.min(34, h * 0.13);
      return [
        [
          [101, 0, 46, 50], [101, h * 0.33], [101 - STEM, h * 0.33], [101 - STEM, BAR, 18, 14], [STEM, BAR, 14, 18],
          [STEM, mid - slope * 0.95, 16, 20], [101, mid + slope * 0.28, 34, 40], [101, h, 50, 46], [0, h, 46, 50], [0, h * 0.67], [STEM, h * 0.67], [STEM, h - BAR, 18, 14], [101 - STEM, h - BAR, 14, 18],
          [101 - STEM, mid + slope * 0.95, 16, 20], [0, mid - slope * 0.28, 34, 40], [0, 0, 50, 46],
        ],
      ];
    },
  },
  Y: {
    width: 116,
    draw: (h) => [
      [[0, 0], [40, 0], [58, h * 0.38], [76, 0], [116, 0], [58 + STEM / 2, h * 0.6], [58 + STEM / 2, h], [58 - STEM / 2, h], [58 - STEM / 2, h * 0.6]],
    ],
  },
};

const GAP = 8;
const SPACE = 44;

/** Where each letter of a line sits, in letter units, and how wide the line is. */
export function setLine(text) {
  let x = 0;
  const letters = [];
  for (const char of text) {
    if (char === " ") {
      x += SPACE - GAP;
      continue;
    }
    letters.push({ char, x, width: LETTERS[char].width });
    x += LETTERS[char].width + GAP;
  }
  return { letters, width: x - GAP };
}

// Below this height the strokes would run into each other, so the letter is squashed instead.
const SHORTEST = 112;

/** The outline of a letter standing on y = 0, reaching up to -height. */
export function drawLetter(char, height) {
  const drawn = Math.max(height, SHORTEST);
  const squash = height / drawn;
  return LETTERS[char]
    .draw(drawn)
    .map((points) => outline(points.map(([x, y, ...reach]) => [x, (y - drawn) * squash, ...(squash < 1 ? reach.map((r) => r * squash) : reach)])))
    .join("");
}
