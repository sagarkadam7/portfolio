// Who is where in the hotel, and how they get out. Distances in metres, z is up, the open side of the building is -y.
export const FLOORS = [0.45, 4.45, 7.85];

// 52 people, and the places waiting for them on the lawn spell SAFE.
const LETTERS = ["####/#.../####/...#/####", "####/#..#/####/#..#/#..#", "####/#.../###./#.../#...", "####/#.../####/#.../####"];
export const SPOTS = LETTERS.flatMap((letter, n) =>
  letter.split("/").flatMap((row, r) => [...row].flatMap((dot, c) => (dot === "#" ? [[1.75 + (n * 5 + c) * 0.97, -5.5 - r * 2.0]] : []))),
);
export const PEOPLE = SPOTS.length;

// x, y, floor, heading in degrees (0 looks at us), s = seated, d = dress, then an optional way round the furniture.
const HOMES = [
  // lobby
  [2.4, 5.65, 0, 0, "d", [[5.35, 5.75], [5.3, 4.1]]], [3.75, 5.65, 0, 0, "", [[5.35, 5.75], [5.3, 4.1]]], [2.15, 4.0, 0, 180, ""], [3.0, 3.95, 0, 165, "d"],
  [0.78, 5.12, 0, 62, "s"], [0.86, 1.82, 0, 60, "s"], [4.85, 3.45, 0, -70, ""], [3.5, 2.0, 0, 35, "d"], [4.85, 5.95, 0, 25, ""], [1.75, 2.75, 0, 110, "d"],
  // stairs and landings
  [8.0, 1.5, 0, 95, ""], [9.35, 2.05, 0, -75, "d"], [11.1, 2.35, 0, 180, ""], [7.7, 1.3, 1, 80, "d"], [11.0, 2.3, 1, 180, ""], [8.8, 1.2, 2, -90, ""], [10.75, 1.5, 2, 60, "d"],
  // bar
  [17.55, 5.95, 0, 5, "", [[15.55, 5.95], [15.4, 4.1]]], [19.5, 5.95, 0, -15, "d", [[15.55, 5.95], [15.4, 4.1]]], [16.55, 4.12, 0, 180, "S"], [18.31, 4.12, 0, 180, "S"], [19.19, 4.12, 0, 190, "S"],
  [15.52, 3.52, 0, 20, "s"], [15.98, 2.28, 0, 200, "s"], [18.18, 3.39, 0, -15, "s"], [17.82, 2.11, 0, 165, "s"], [20.31, 1.98, 0, 156, "p"], [21.0, 5.3, 0, -120, "d"], [20.45, 5.05, 0, 100, ""], [16.95, 1.5, 0, 70, ""],
  // the call room
  [4.86, 3.95, 1, -92, "s"], [1.36, 3.95, 1, 92, "s"], [5.05, 5.35, 1, -50, "d"],
  // the rooms upstairs
  [14.95, 3.5, 1, -25, "d"], [15.68, 4.06, 1, -58, "s"], [17.82, 4.7, 1, -90, "bath"], [19.64, 3.8, 1, -90, "s"],
  // the machine room
  [2.4, 4.24, 2, 0, "s"], [4.35, 5.3, 2, 165, "d"],
  // the archive
  [16.3, 2.16, 2, 180, "s"], [17.9, 2.16, 2, 180, "s"], [20.7, 5.75, 2, 170, "d"], [20.72, 4.56, 2, -48, "s"], [14.45, 5.35, 2, 160, "d"], [13.95, 4.35, 2, -80, ""],
  // already outside
  [6.0, -0.75, 0, 60, "d"], [6.75, -0.95, 0, -80, ""], [13.7, -0.8, 0, 95, ""], [14.45, -0.75, 0, -90, "d"], [9.0, -3.5, -1, 90, ""], [9.75, -3.45, -1, 90, "d"], [-2.45, 0.1, -1, 0, "s"],
];
export const LOST = [HOMES.findIndex((h) => h[4] === "bath"), HOMES.findIndex((h) => h[0] === 19.64)];

export const noise = (n) => {
  const v = Math.sin(n * 91.17) * 43758.5453;
  return v - Math.floor(v);
};
const rad = (deg) => (deg * Math.PI) / 180;

// Down one floor, from the upper landing to the lower one.
const flight = (floor) => {
  const [hi, lo] = [FLOORS[floor], FLOORS[floor - 1]];
  const mid = (hi + lo) / 2;
  return [[10.05, 5.05, hi], [9.75, 5.05, hi], [7.75, 5.05, mid], [7.15, 5.0, mid], [7.15, 3.65, mid], [7.75, 3.6, mid], [9.75, 3.6, lo], [10.15, 3.6, lo]];
};

function wayOut(home, i) {
  const [x, y, floor, , , via = []] = home;
  const lane = (noise(i + 31) - 0.5) * 0.5;
  if (floor < 0) return [[x, y, 0]];
  const ground = FLOORS[0];
  const path = [[x, y, FLOORS[floor]], ...via.map(([a, b]) => [a, b, FLOORS[floor]])];
  let at = x;
  if (floor > 0) {
    path.push([x > 10.4 ? Math.min(x, 21) : x, 1.2 + lane, FLOORS[floor]], [10.05 + lane * 0.4, 1.3 + lane, FLOORS[floor]]);
    for (let f = floor; f > 0; f -= 1) path.push(...flight(f).map(([a, b, c]) => [a, b + lane * 0.55, c]));
    path.push([9.4 + lane, 0.7, ground]);
    at = 9.4;
  }
  // Two flights of steps lead to the garden: people take the nearer one.
  const left = at < 10.4 ? noise(i + 5) > (floor > 0 ? 0.42 : 0) : false;
  const door = left ? 1.95 + noise(i + 9) * 2.5 : 16.8 + noise(i + 9) * 2.4;
  if (y > 0 && floor === 0 && Math.abs(at - door) > 3.4) path.push([at, 0.5, ground], [at + (door > at ? 0.6 : -0.6), -0.85 + lane, ground]);
  else if (floor > 0 || y < 0) path.push([at + (door > at ? 0.5 : -0.5), -0.85 + lane, ground]);
  path.push([door, -0.9, ground], [door, -1.8, ground], [door, -2.75, 0], [door, -3.4, 0]);
  return path;
}

const SKIN = ["skin_a", "skin_b", "skin_c", "skin_d"];
const HAIR = ["hair_a", "hair_b", "hair_a", "hair_c"];
const TOPS = ["wear_navy", "wear_sand", "wear_rust", "wear_moss", "wear_bone", "wear_plum", "wear_slate", "wear_mustard", "wear_teal"];
const LEGS = ["wear_coal", "wear_stone", "wear_navy", "wear_brown"];
export const WEAR = {
  skin_a: "#8a5a3c", skin_b: "#a8734f", skin_c: "#c08e69", skin_d: "#6d452f", hair_a: "#17120f", hair_b: "#2b1c14", hair_c: "#6f675f",
  wear_navy: "#2a3b50", wear_sand: "#b89c72", wear_rust: "#94502f", wear_moss: "#4b5344", wear_bone: "#d8ccb6", wear_plum: "#52323c", wear_slate: "#5f6d77", wear_mustard: "#b2862f", wear_teal: "#2f5f5e",
  wear_coal: "#26282b", wear_stone: "#877b69", wear_brown: "#4c3626", wear_vest: "#3c9a6a", wear_robe: "#e6dfd0",
};

function person(home, i) {
  const [x, y, floor, heading, pose] = home;
  const dress = pose === "d";
  const pick = (list, n) => list[Math.floor(noise(i + n) * list.length)];
  const seat = { s: 0, S: 0.32, p: 0.03, bath: -0.26 }[pose];
  const staff = i < 2 || i === 6 || i === 17 || i === 18 || i === 29;
  return {
    i,
    x,
    y,
    z: floor < 0 ? 0 : FLOORS[floor],
    heading: rad(heading),
    look: rad(heading),
    lift: seat ?? 0,
    sit: seat === undefined ? 0 : 1,
    seated: seat !== undefined,
    bath: pose === "bath",
    plays: pose === "p",
    dress,
    size: (dress ? 0.94 : 0.99) + (noise(i + 77) - 0.5) * 0.08,
    skin: pick(SKIN, 3),
    hair: pick(HAIR, 13),
    top: pose === "bath" ? "skin_b" : staff ? "wear_moss" : pick(TOPS, 23),
    legs: pose === "bath" ? "wear_robe" : staff ? "wear_coal" : dress ? pick(TOPS, 43) : pick(LEGS, 33),
    phase: noise(i + 53) * 6,
    stride: 0,
    arms: 0,
    lean: 0,
    phone: 0,
    room: roomOf(x, y, floor),
    left: null,
    safe: false,
  };
}

// The same numbers tools/hotel/hotel.py gives its rooms, so a figure dims with the room it stands in.
export function roomOf(x, y, floor) {
  if (y < 0 || x < -0.2 || floor < 0) return x < -1.5 && y < 2 ? 11 : 0;
  if (floor === 0) return x < 6.5 ? 1 : x < 12.1 ? 2 : x < 14.7 ? 3 : 4;
  if (floor === 1) return x < 6.5 ? 5 : x < 12.1 ? 2 : x < 16.5 ? 6 : x < 18.5 ? 7 : 8;
  return x < 6.5 ? 9 : x < 12.1 ? 2 : 10;
}

const measure = (path) => {
  const legs = path.slice(1).map((to, k) => Math.hypot(to[0] - path[k][0], to[1] - path[k][1], to[2] - path[k][2]));
  return { path, legs, length: legs.reduce((a, b) => a + b, 0) };
};

function along({ path, legs }, distance, out) {
  let left = Math.max(0, distance);
  for (let k = 0; k < legs.length; k += 1) {
    if (left <= legs[k] || k === legs.length - 1) {
      const t = legs[k] ? Math.min(1, left / legs[k]) : 1;
      const [a, b] = [path[k], path[k + 1]];
      out.x = a[0] + (b[0] - a[0]) * t;
      out.y = a[1] + (b[1] - a[1]) * t;
      out.z = a[2] + (b[2] - a[2]) * t;
      if (legs[k] > 0.05) out.look = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
      return out;
    }
    left -= legs[k];
  }
  [out.x, out.y, out.z] = path[0];
  return out;
}

const turnTo = (from, to, by) => {
  const d = ((((to - from + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return from + d * Math.min(1, by);
};
const RUN = 6.6;
const AID = 10;

export function createCrowd() {
  const people = HOMES.map(person);
  people.forEach((p) => {
    const [sx, sy] = SPOTS[p.i];
    p.way = measure([...wayOut(HOMES[p.i], p.i), [sx, sy, 0]]);
    p.wait = 0.15 + noise(p.i + 140) * 2.1;
    p.pace = LOST.includes(p.i) ? 1.3 : 0.88 + noise(p.i + 200) * 0.3;
  });
  const guard = { ...person([-3.8, -1.72, -1, -40, ""], 90), top: "wear_navy", legs: "wear_coal", z: 0.12, cap: true, room: 11, size: 1.0, hair: "hair_a", skin: "skin_b" };
  const ravi = { ...person([-7.35, -2.75, -1, 128, ""], 91), top: "wear_slate", legs: "wear_coal", bag: true, room: 11, size: 1.02, hair: "hair_a", skin: "skin_a", hidden: false };
  const imran = { ...person([12.6, -4.0, -1, 200, ""], 92), top: "wear_vest", legs: "wear_coal", room: 0, size: 1.03, hair: "hair_a", skin: "skin_b", hidden: true };
  const enter = measure([[-7.35, -2.75, 0], [-6.95, -0.4, 0], [-6.4, 2.6, 0], [-2.4, 3.35, 0], [-1.4, 3.35, 0], [-0.4, 3.35, 0.45], [1.2, 3.3, 0.45], [2.65, 3.35, 0.45]]);
  const leave = measure([[-7.35, -2.75, 0], [-7.7, -4.0, 0], [-8.6, -7.0, 0], [-9.0, -13.0, 0]]);
  const rescue = measure([[12.6, -3.9, 0], [9.6, -3.3, 0], [4.7, -3.0, 0], [4.4, -1.8, 0.45], [5.2, -0.8, 0.45], [9.4, 0.6, 0.45], ...flight(1).reverse(), [10.1, 1.2, FLOORS[1]], [17.3, 1.2, FLOORS[1]], [17.3, 3.0, FLOORS[1]]]);
  const state = { now: 0, gate: null, away: null, alarm: null, help: null, done: null, safe: 0, all: [...people, guard, ravi, imran] };
  const listeners = {};

  const walk = (p, way, distance, speed, dt) => {
    const before = p.look;
    along(way, distance, p);
    const target = p.look;
    p.look = before;
    p.look = turnTo(p.look, target, dt * 9);
    p.heading = p.look;
    p.phase += dt * Math.min(13, speed * 2.35 + 3.4);
    p.stride += (Math.min(1, 0.55 + speed * 0.09) - p.stride) * Math.min(1, dt * 8);
    p.lean += (Math.min(0.16, speed * 0.028) - p.lean) * Math.min(1, dt * 6);
    p.sit += (0 - p.sit) * Math.min(1, dt * 7);
    p.lift += (0 - p.lift) * Math.min(1, dt * 7);
    const floor = p.z > 7 ? 2 : p.z > 3.6 ? 1 : 0;
    p.room = roomOf(p.x, p.y, p.y < -1.9 ? -1 : floor);
  };
  const stand = (p, dt, look) => {
    p.stride += (0 - p.stride) * Math.min(1, dt * 8);
    p.lean += (0 - p.lean) * Math.min(1, dt * 6);
    if (look !== undefined) p.heading = p.look = turnTo(p.look, look, dt * 6);
  };

  const step = (dt) => {
    state.now += dt;
    const { now } = state;
    if (state.gate !== null) {
      const d = Math.max(0, now - state.gate - 0.9) * 2.5;
      if (d > 0 && d < enter.length) walk(ravi, enter, d, 2.4, dt);
      else if (d >= enter.length) stand(ravi, dt, Math.PI);
    }
    if (state.away !== null) {
      const d = Math.max(0, now - state.away - 0.7) * 1.5;
      if (d > 0 && d < leave.length) walk(ravi, leave, d, 1.5, dt);
      ravi.hidden = d >= leave.length;
    }
    people.forEach((p) => {
      if (state.alarm !== null && p.left === null) {
        const lost = LOST.indexOf(p.i);
        if (lost < 0 ? now - state.alarm > p.wait : state.help !== null && now - state.help > rescue.length / AID + 0.1 + lost * 0.4) p.left = now;
      }
      if (p.left === null) {
        if (p.plays) p.arms = 0;
        return;
      }
      const speed = RUN * p.pace;
      const d = (now - p.left) * speed;
      if (d < p.way.length) walk(p, p.way, d, speed, dt);
      else {
        stand(p, dt, 0);
        p.phone += (1 - p.phone) * Math.min(1, dt * 3.2);
        if (!p.safe) {
          p.safe = true;
          state.safe += 1;
          listeners.safe?.(state.safe);
        }
      }
    });
    if (state.help !== null) {
      imran.hidden = false;
      const d = (now - state.help) * AID;
      const back = d - rescue.length - 5;
      if (d < rescue.length) walk(imran, rescue, d, AID, dt);
      else if (back > 0 && back < rescue.length) {
        along(rescue, rescue.length - back, imran);
        imran.look += Math.PI;
        imran.heading = imran.look;
        imran.phase += dt * 13;
        imran.room = roomOf(imran.x, imran.y, imran.y < -1.9 ? -1 : imran.z > 3.6 ? 1 : 0);
      } else stand(imran, dt, back > 0 ? 0 : undefined);
    }
    if (state.safe === PEOPLE && state.done === null) {
      state.done = now;
      listeners.done?.();
    }
    if (state.done !== null) {
      // Everyone is out: a wave runs through the word.
      const t = now - state.done;
      people.forEach((p) => {
        const local = t - 0.5 - (p.x - 1.5) * 0.055;
        const up = local > 0 && local < 1.5 ? Math.sin((local / 1.5) * Math.PI) : 0;
        p.arms += (Math.min(1, up * 1.6) - p.arms) * Math.min(1, dt * 14);
      });
    }
  };

  return {
    state,
    people,
    step,
    on: (name, fn) => {
      listeners[name] = fn;
    },
    // Ravi waits at the gate, walks in, or is turned away.
    gate(answer) {
      if (answer === "open" && state.gate === null) state.gate = state.now;
      if (answer === "no" && state.away === null) state.away = state.now;
      if (answer === "shut" || answer === "ask") {
        state.gate = state.away = null;
        ravi.hidden = false;
        [ravi.x, ravi.y, ravi.z] = [-7.35, -2.75, 0];
        ravi.heading = ravi.look = rad(128);
        ravi.stride = ravi.lean = 0;
        ravi.room = 11;
      }
    },
    alert() {
      if (state.alarm === null) state.alarm = state.now;
    },
    help() {
      if (state.help === null) state.help = state.now;
    },
    calm() {
      state.alarm = state.help = state.done = null;
      state.safe = 0;
      people.forEach((p) => Object.assign(p, person(HOMES[p.i], p.i), { way: p.way, wait: p.wait, pace: p.pace }));
      Object.assign(imran, { x: 12.6, y: -4, z: 0, hidden: true, heading: rad(200), look: rad(200), stride: 0 });
    },
    // Straight to the end: for still pictures, and for anyone who comes back to a finished drill.
    finish() {
      state.alarm = state.now - 60;
      state.done = state.now - 60;
      people.forEach((p) => {
        [p.x, p.y] = SPOTS[p.i];
        Object.assign(p, { z: 0, left: -1e4, safe: true, sit: 0, lift: 0, heading: 0, look: 0, stride: 0, lean: 0, room: 0, phone: 1 });
      });
      state.safe = PEOPLE;
    },
  };
}
