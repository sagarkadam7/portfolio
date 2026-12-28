// How scrolling turns into the story. Lengths are in screens: a look at the whole hotel, then a move and a rest for
// each of the five systems.
export const STOPS = 5;
const [FIRST, MOVE, REST, LAST] = [0.2, 0.75, 0.5, 0.8];
const EACH = MOVE + REST;

export const LENGTH = FIRST + STOPS * EACH - REST + LAST;
// Where a stop's rest begins, for links and tabs.
export const anchorOf = (stop) => FIRST + stop * EACH - REST + 0.1;

// 0 is the whole hotel, 1 the first system, and the camera is on its way in between.
export function storyAt(screens) {
  const at = Math.max(0, screens - FIRST) / EACH;
  const done = Math.floor(at);
  return Math.min(STOPS, done + Math.min(1, ((at - done) * EACH) / MOVE));
}
