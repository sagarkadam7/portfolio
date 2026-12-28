// Follows a number with a little weight, at the same speed on 60 and 120 Hz screens,
// and stops asking for frames as soon as it has caught up.
export function createGlide(paint, weight = 85) {
  let at = null;
  let goal = 0;
  let frame = 0;
  let before = 0;

  const tick = (now) => {
    const passed = Math.min(64, now - before);
    before = now;
    at = at === null ? goal : at + (goal - at) * (1 - Math.exp(-passed / weight));
    if (Math.abs(goal - at) < 0.0008) at = goal;
    paint(at);
    frame = at === goal ? 0 : requestAnimationFrame(tick);
  };

  return {
    to(value) {
      goal = value;
      if (frame || goal === at) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
