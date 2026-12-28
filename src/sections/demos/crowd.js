// 52 people in a hotel, drawn on a canvas. They run to the assembly point, and the places
// waiting for them there spell SAFE. Four letters, exactly 52 dots, so one missing person shows.
const LETTERS = ["####/#.../####/...#/####", "####/#..#/####/#..#/#..#", "####/#.../###./#.../#...", "####/#.../####/#.../####"];
const SPOTS = LETTERS.flatMap((letter, n) =>
  letter.split("/").flatMap((row, y) => [...row].flatMap((dot, x) => (dot === "#" ? [{ x: n * 5 + x, y }] : []))),
);
export const PEOPLE = SPOTS.length;
export const MISSING = 2;

const INK = "#1c0709";
const PAPER = "#fff3df";
const LAMP = "#ffdf6e";

// Fixed pseudo-random numbers, so every visit sees the same crowd.
const noise = (n) => {
  const v = Math.sin(n * 91.17) * 43758.5453;
  return v - Math.floor(v);
};
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

function plan(width, height) {
  const tall = width < 500;
  const unit = tall ? 0.5 : 1;
  const house = tall ? { x: 2, y: 4, w: 138, h: height - 8 } : { x: 6, y: 16, w: 306, h: height - 32 };
  const floor = house.h / 4;
  const stairs = house.x + house.w - 16 * unit;
  const ground = house.y + house.h - 16 * unit;
  const gap = tall ? 10.4 : 21;
  const big = (width - 24 * unit) / 18.4;
  const waiting = { x: house.x + house.w + (tall ? 26 : 56), y: height * (tall ? 0.36 : 0.4) };
  const final = { x: (width - 18 * big) / 2, y: (height - 4 * big) / 2 };
  return { tall, unit, house, floor, stairs, ground, gap, big, waiting, final, r: 6.4 * (tall ? 0.6 : 1) };
}

export function createCrowd(canvas, width, height, { onSafe, onTime }) {
  const ink = canvas.getContext("2d");
  const map = plan(width, height);
  const scale = Math.min(3, (canvas.getBoundingClientRect().width / width) * Math.min(2, window.devicePixelRatio || 1));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const speed = (map.tall ? 150 : 330) * 1;
  const people = SPOTS.map((spot, i) => {
    const floor = i % 4;
    const x = map.house.x + 18 * map.unit + noise(i + 1) * (map.house.w - 62 * map.unit);
    const y = map.house.y + floor * map.floor + map.floor * (0.44 + noise(i + 70) * 0.42);
    const slot = { x: map.waiting.x + spot.x * map.gap, y: map.waiting.y + spot.y * map.gap };
    const path = [{ x, y }, { x: map.stairs, y }, { x: map.stairs, y: map.ground }, { x: map.house.x + map.house.w + 22 * map.unit, y: map.ground }, slot];
    const legs = path.slice(1).map((to, n) => Math.hypot(to.x - path[n].x, to.y - path[n].y));
    return { i, spot, path, legs, length: legs.reduce((a, b) => a + b, 0), wait: noise(i + 140) * 1.9 + (3 - floor) * 0.12, pace: 0.85 + noise(i + 200) * 0.35, left: null, safe: false };
  });
  // The last two to leave are the ones nobody has heard from.
  const lost = [18, 41];
  let now = 0;
  let before = 0;
  let frame = 0;
  let alarm = null;
  let help = null;
  let done = null;
  let safe = 0;
  let running = false;

  const along = (person, distance) => {
    let left = distance;
    for (let n = 0; n < person.legs.length; n += 1) {
      if (left <= person.legs[n]) {
        const t = person.legs[n] ? left / person.legs[n] : 1;
        const [a, b] = [person.path[n], person.path[n + 1]];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      left -= person.legs[n];
    }
    return person.path.at(-1);
  };

  const dot = (x, y, r, fill) => {
    ink.fillStyle = fill;
    ink.beginPath();
    ink.arc(x, y, r, 0, Math.PI * 2);
    ink.fill();
  };

  const draw = () => {
    const { house, floor, stairs, ground, unit, r } = map;
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    ink.clearRect(0, 0, width, height);
    const gone = done === null ? 0 : smooth((now - done) / 0.7);

    if (gone < 1) {
      ink.globalAlpha = 1 - gone;
      // The alarm goes out from the building in rings.
      if (alarm !== null && now - alarm < 2.6) {
        ink.strokeStyle = PAPER;
        [0, 0.45, 0.9].forEach((late) => {
          const t = (now - alarm - late) / 1.5;
          if (t <= 0 || t >= 1) return;
          ink.globalAlpha = (1 - t) * (1 - gone);
          ink.lineWidth = 5 * unit;
          ink.strokeRect(house.x - 90 * t * unit, house.y - 90 * t * unit, house.w + 180 * t * unit, house.h + 180 * t * unit);
        });
        ink.globalAlpha = 1 - gone;
      }
      ink.fillStyle = INK;
      ink.beginPath();
      ink.roundRect(house.x, house.y, house.w, house.h, 14 * unit);
      ink.fill();
      ink.strokeStyle = "rgba(255, 243, 223, 0.26)";
      ink.lineWidth = 1.5;
      ink.beginPath();
      for (let n = 1; n < 4; n += 1) {
        ink.moveTo(house.x, house.y + n * floor);
        ink.lineTo(stairs - 14 * unit, house.y + n * floor);
      }
      ink.moveTo(stairs - 14 * unit, house.y);
      ink.lineTo(stairs - 14 * unit, ground - 16 * unit);
      ink.stroke();
      ink.fillStyle = "rgba(255, 243, 223, 0.66)";
      ink.font = `600 ${map.tall ? 8.5 : 14}px "Instrument Sans Variable", sans-serif`;
      ["Floor 3", "Floor 2", "Floor 1", "Lobby"].forEach((name, n) => ink.fillText(name, house.x + 14 * unit, house.y + n * floor + (map.tall ? 13 : 24)));
      // The places waiting at the assembly point.
      people.forEach((person) => {
        if (person.safe) return;
        const { x, y } = person.path.at(-1);
        dot(x, y, r * 0.42, "rgba(28, 7, 9, 0.34)");
      });
    }
    ink.globalAlpha = 1;

    people.forEach((person) => {
      const missing = lost.includes(person.i);
      let at;
      let fill = LAMP;
      let size = r;
      if (person.left === null) {
        const sway = alarm === null || missing ? 1 : 0;
        at = { x: person.path[0].x + Math.sin(now * 1.1 + person.i) * 5 * unit * sway, y: person.path[0].y + Math.cos(now * 0.9 + person.i * 2) * 3 * unit * sway };
        if (missing && alarm !== null && safe === PEOPLE - MISSING) {
          fill = PAPER;
          const beat = (now * 1.1 + person.i) % 1;
          ink.globalAlpha = 1 - beat;
          ink.strokeStyle = PAPER;
          ink.lineWidth = 3 * unit;
          ink.beginPath();
          ink.arc(at.x, at.y, r + beat * 22 * unit, 0, Math.PI * 2);
          ink.stroke();
          ink.globalAlpha = 1;
        }
      } else {
        const distance = (now - person.left) * speed * person.pace;
        at = along(person, distance);
        if (at.x > house.x + house.w) fill = PAPER;
        if (distance >= person.length) {
          if (!person.safe) {
            person.safe = true;
            person.home = now;
            safe += 1;
            onSafe(safe);
          }
          size = r * (1 + 0.55 * Math.max(0, 1 - (now - person.home) / 0.35));
        }
      }
      if (done !== null) {
        // Everyone is out: the crowd steps up and fills the stage, letter by letter.
        const t = smooth((now - done - person.spot.x * 0.028) / 0.9);
        const goal = { x: map.final.x + person.spot.x * map.big, y: map.final.y + person.spot.y * map.big };
        const wave = Math.max(0, Math.sin((now - done - 1.3) * 5 - person.spot.x * 0.42)) * smooth((now - done - 1.2) / 0.3) * (1 - smooth((now - done - 2.6) / 0.8));
        at = { x: at.x + (goal.x - at.x) * t, y: at.y + (goal.y - at.y) * t - wave * map.big * 0.5 };
        size = r + (map.big * 0.44 - r) * t;
      }
      dot(at.x, at.y, size, fill);
    });

    // The first aider goes in against the stream.
    if (help !== null && done === null) {
      const guide = people[lost[0]];
      const total = guide.length;
      const t = (now - help) * speed * 1.5;
      if (t < total) {
        const at = along(guide, total - t);
        dot(at.x, at.y, map.r * 1.5, INK);
        dot(at.x, at.y, map.r * 1.05, "#7df0a0");
      }
    }
  };

  const tick = (time) => {
    const step = Math.min(0.05, (time - before) / 1000);
    before = time;
    now += step;
    if (alarm !== null) {
      people.forEach((person) => {
        if (person.left !== null) return;
        if (lost.includes(person.i)) {
          if (help !== null && now - help > 1.1 + lost.indexOf(person.i) * 0.3) person.left = now;
        } else if (now - alarm > 0.35 + person.wait) person.left = now;
      });
      onTime(safe, now - alarm, help === null ? null : now - help);
    }
    if (safe === PEOPLE && done === null) done = now + 0.35;
    draw();
    // Once the word has settled there is nothing left to draw.
    if (done !== null && now - done > 3.6) running = false;
    frame = running ? requestAnimationFrame(tick) : 0;
  };

  draw();
  return {
    play() {
      if (running || (done !== null && now - done > 3.6)) return;
      running = true;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    },
    rest() {
      running = false;
      cancelAnimationFrame(frame);
    },
    alert() {
      alarm = now;
    },
    help() {
      help = now;
    },
  };
}
