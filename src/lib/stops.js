import { hasFinePointer } from "./device.js";

const REST = 0.07; // around a stop it stands still for a moment

// Everything moves with the scroll the whole way, a little slower near a stop and a little faster in between.
function aim(at, last) {
  const from = Math.min(last, Math.floor(at));
  if (from === last) return last;
  const way = Math.min(1, Math.max(0, (at - from - REST) / (1 - 2 * REST)));
  return from + (way + way * way * (3 - 2 * way)) / 2;
}

/**
 * Tells `paint` which stop the section is at: 0 is the first, 1.5 is halfway from the second to the third.
 * It follows the scroll closely. A mouse wheel is already smoothed (useSmoothScroll.js); a finger gets a softer follow,
 * so a hard flick doesn't rush it.
 * `marks` are the elements in `track` that say where each stop is.
 */
export function followStops(track, marks, paint, soft = 7) {
  const pace = hasFinePointer() ? 16 : soft;
  const last = marks.length - 1;
  let at = 0;
  let goal = 0;
  let speed = 0;
  let frame = 0;
  let before = 0;
  let isNear = false;

  const aimNow = () => {
    const y = marks[0].offsetTop - track.getBoundingClientRect().top;
    let k = 0;
    while (k < last - 1 && y >= marks[k + 1].offsetTop) k += 1;
    const from = marks[k].offsetTop;
    goal = aim(Math.min(last, Math.max(0, k + (y - from) / (marks[k + 1].offsetTop - from))), last);
  };

  const tick = (now) => {
    const passed = Math.min(0.05, (now - before) / 1000);
    before = now;
    // A spring that never overshoots, worked out exactly, so 60 and 120 Hz screens move alike.
    const off = at - goal;
    const pull = (speed + pace * off) * passed;
    const left = Math.exp(-pace * passed);
    at = goal + (off + pull) * left;
    speed = (speed - pace * pull) * left;
    if (Math.abs(at - goal) < 0.0005 && Math.abs(speed) < 0.002) {
      at = goal;
      speed = 0;
    }
    paint(at);
    frame = at === goal ? 0 : requestAnimationFrame(tick);
  };

  const jump = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    aimNow();
    at = goal;
    speed = 0;
    paint(at);
  };

  const read = () => {
    aimNow();
    if (goal === at || frame) return;
    if (!isNear) return jump();
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const watch = new IntersectionObserver(([entry]) => {
    isNear = entry.isIntersecting;
    read();
  });
  watch.observe(track);
  window.addEventListener("scroll", read, { passive: true });
  jump();

  return {
    jump,
    stop() {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("scroll", read);
    },
  };
}
