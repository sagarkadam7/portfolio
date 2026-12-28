// Gives words a pulse. A green dot runs along the baseline; every A it meets shoots up,
// the dot climbs it, and the letters settle back like springs. Nothing runs between beats.
import { hasFinePointer } from "../lib/device.js";
import { drawLetter, setLine } from "./letters.js";

const STIFFNESS = 230;
const DAMPING = 13.5;
const FLAT_SPEED = 1500; // letter units a second along the baseline
const CLIMB = 0.27; // seconds to go up one side of an A and down the other
const SPIKES = [4300, 6900]; // two beats to a word, like a heart: lub, dub
const A_SHOULDER = 39 / 122; // where the slope of the A ends

export function createHeartbeat(stage, svgs, { dot, trace, flat = false } = {}) {
  const words = svgs.map((svg) => {
    const { letters, width } = setLine(svg.dataset.text);
    return { svg, width, letters: letters.map((letter, i) => ({ ...letter, path: svg.children[i], h: 0, v: 0, target: 0, drawn: -1 })) };
  });
  const all = words.flatMap((word) => word.letters);
  let frame = 0;
  let before = 0;
  let beat = null;
  let pointer = null;
  let up = !flat;

  const draw = (letter) => {
    if (Math.abs(letter.h - letter.drawn) < 0.25) return;
    letter.drawn = letter.h;
    letter.path.setAttribute("d", letter.h > 1 ? drawLetter(letter.char, letter.h) : "");
  };

  // The box comes from CSS. Work out how tall that makes a letter, then draw it at that height.
  const measure = () => {
    const frameBox = stage.getBoundingClientRect();
    words.forEach((word) => {
      const box = word.svg.getBoundingClientRect();
      if (!box.width) return;
      word.unit = box.width / word.width;
      word.left = box.left - frameBox.left;
      word.base = box.top - frameBox.top + word.svg.clientHeight;
      word.rest = word.svg.clientHeight / word.unit;
      word.svg.setAttribute("viewBox", `0 ${-word.rest} ${word.width} ${word.rest}`);
      word.letters.forEach((letter) => {
        letter.target = up ? word.rest : 0;
        letter.h = letter.target;
        letter.v = 0;
        draw(letter);
      });
    });
  };

  // The route of one beat: along the baseline, over each A, and to rest after the last letter.
  const plan = () => {
    const steps = [];
    words.forEach((word, row) => {
      let x = row && word.base !== words[row - 1].base ? -10 : row ? 0 : -word.left / word.unit;
      let spike = 0;
      word.letters.forEach((letter, i) => {
        if (letter.char !== "A") return;
        steps.push({ word, from: x, to: letter.x, time: (letter.x - x) / FLAT_SPEED });
        steps.push({ word, letter, i, spike: spike++, time: CLIMB });
        x = letter.x + letter.width;
      });
      const next = words[row + 1];
      const end = next && next.base === word.base ? (next.left - word.left) / word.unit : (word.end ?? word.width);
      steps.push({ word, from: x, to: end, time: (end - x) / FLAT_SPEED });
    });
    return steps;
  };

  const place = (word, x, y) => {
    const left = word.left + x * word.unit;
    const top = word.base - y * word.unit;
    dot.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    return [left, top];
  };

  const kick = ({ word, i, spike }) => {
    const power = SPIKES[spike % SPIKES.length] * (word.rest / 190) ** 0.5;
    word.letters[i].v += power;
    [i - 1, i + 1].forEach((n) => {
      if (word.letters[n]) word.letters[n].v -= power * 0.2;
    });
  };

  const run = (seconds) => {
    beat.clock += seconds;
    while (beat.clock >= beat.steps[0].time) {
      beat.clock -= beat.steps[0].time;
      const done = beat.steps.shift();
      if (!beat.steps.length) {
        place(done.word, done.to, 0);
        beat = null;
        return;
      }
      if (beat.steps[0].letter) kick(beat.steps[0]);
    }
    const step = beat.steps[0];
    const t = step.time ? beat.clock / step.time : 1;
    let point;
    if (step.letter) {
      // Up the left slope, across the flat top, down the right slope.
      const across = t < 0.44 ? (t / 0.44) * A_SHOULDER : t < 0.56 ? A_SHOULDER + ((t - 0.44) / 0.12) * (1 - 2 * A_SHOULDER) : 1 - ((1 - t) / 0.44) * A_SHOULDER;
      const height = Math.min(1, Math.min(across, 1 - across) / A_SHOULDER) * step.letter.h;
      point = place(step.word, step.letter.x + across * step.letter.width, height);
    } else {
      point = place(step.word, step.from + (step.to - step.from) * t, 0);
    }
    beat.trail.push([...point, step.word.base]);
  };

  // The tail behind the dot, three lengths of it so it fades.
  const drawTrail = () => {
    if (!trace) return;
    [18, 11, 5].forEach((length, i) => {
      const points = beat ? beat.trail.slice(-length).filter((p) => p[2] === beat.trail.at(-1)[2]) : [];
      trace.children[i].setAttribute("points", points.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "));
    });
  };

  const tick = (now) => {
    const seconds = Math.min(0.034, (now - before) / 1000);
    before = now;
    if (beat) run(seconds);
    let moving = Boolean(beat);
    words.forEach((word) => {
      word.letters.forEach((letter) => {
        let target = letter.target;
        if (pointer && up) {
          const distance = (word.left + (letter.x + letter.width / 2) * word.unit - pointer.x) / (word.unit * 150);
          const near = pointer.y > word.base - word.rest * word.unit * 1.6 && pointer.y < word.base + 40 ? 1 : 0;
          target += near * word.rest * 0.62 * Math.exp(-distance * distance);
        }
        for (let half = 0; half < 2; half += 1) {
          letter.v += ((target - letter.h) * STIFFNESS - letter.v * DAMPING) * (seconds / 2);
          letter.h += letter.v * (seconds / 2);
        }
        if (Math.abs(target - letter.h) < 0.3 && Math.abs(letter.v) < 4) {
          letter.h = target;
          letter.v = 0;
        } else {
          moving = true;
        }
        draw(letter);
      });
    });
    drawTrail();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame) return;
    before = performance.now();
    frame = requestAnimationFrame(tick);
  };

  // The full stop after the name.
  const rest = () => {
    if (!dot) return;
    const last = words.at(-1);
    last.end = last.width + (dot.offsetWidth / 2 + 3) / last.unit;
    place(last, last.end, 0);
    drawTrail();
  };

  return {
    measure() {
      beat = null;
      measure();
      rest();
    },
    beat() {
      if (beat || !dot) return;
      beat = { clock: 0, steps: plan(), trail: [] };
      wake();
    },
    point(x, y) {
      pointer = x === null ? null : { x, y };
      wake();
    },
    // Stands the letters up from the line, or lays them flat again.
    raise(next) {
      if (next === up) return;
      up = next;
      all.forEach((letter) => {
        letter.target = next ? words[0].rest : 0;
        if (next && letter.char === "A") letter.v += words[0].rest * 9;
      });
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}

/** Lets people play with it: the letters rise under the mouse, and a press sends a beat. */
export function handOver(heart, stage, name) {
  const onMove = (event) => {
    const box = stage.getBoundingClientRect();
    heart.point(event.clientX - box.left, event.clientY - box.top);
  };
  const onLeave = () => heart.point(null);
  if (hasFinePointer()) {
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
  }
  name.addEventListener("click", heart.beat);
  return () => {
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerleave", onLeave);
    name.removeEventListener("click", heart.beat);
    heart.stop();
  };
}
