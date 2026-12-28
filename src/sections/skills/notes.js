// A fixed scatter of notes around one question, identical on the server and in the browser.
export const QUESTION = { x: 300, y: 152 };

export const NOTES = (() => {
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 98 }, (_, i) => {
    const x = Math.round(38 + (i % 14) * 37 + (next() - 0.5) * 26);
    const y = Math.round(36 + Math.floor(i / 14) * 38 + (next() - 0.5) * 26);
    return { x, y, r: 2.5 + Math.round(next() * 3) / 2, far: Math.hypot(x - QUESTION.x, y - QUESTION.y) };
  }).sort((a, b) => a.far - b.far);
})();

// The three closest notes that sit in clearly different directions.
export const CLOSEST = NOTES.reduce((picked, note) => {
  const angle = Math.atan2(note.y - QUESTION.y, note.x - QUESTION.x);
  const apart = picked.every((other) => Math.cos(angle - other.angle) < 0.1);
  return note.far > 40 && picked.length < 3 && apart ? [...picked, { ...note, angle }] : picked;
}, []);

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (note, count) => NOTES.filter((other) => other !== note).sort((a, b) => gap(note, a) - gap(note, b)).slice(0, count);

// Every note knows its neighbours. That is the graph a vector index (HNSW) walks.
const drawn = new Set();
export const LINKS = NOTES.flatMap((note) =>
  nearest(note, 3).flatMap((other) => {
    const key = [note, other].map(({ x, y }) => `${x} ${y}`).sort().join(" L");
    if (drawn.has(key)) return [];
    drawn.add(key);
    return `M${key}`;
  }),
).join("");

// The walk itself: from far away, always step to the neighbour closest to the question.
export const WALK = (() => {
  const path = [NOTES.reduce((far, note) => (note.x > 470 && note.far > far.far ? note : far), { far: 0 })];
  for (let i = 0; i < 9; i += 1) {
    const here = path.at(-1);
    const next = nearest(here, 9).sort((a, b) => a.far - b.far)[0];
    if (next.far >= here.far || here.far < 46) break;
    path.push(next);
  }
  return path;
})();

// Where the pieces of the sample page end up.
export const LANDING = [
  [232, 60],
  [386, 74],
  [208, 224],
  [330, 250],
  [446, 200],
].map(([x, y]) => NOTES.reduce((best, note) => (gap(note, { x, y }) < gap(best, { x, y }) ? note : best)));
