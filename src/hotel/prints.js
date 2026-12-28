// Every printed thing in the hotel is drawn once on one sheet: boards, labels, signs, the names on the drawers.
const WIDTH = 2048;
const HEIGHT = 1024;
const FONT = '"Instrument Sans Variable", system-ui, sans-serif';
const INK = "#22201c";
const FADED = "#8d8372";
const RED = "#8e2b23";

const TALL = {
  prices: 500, guide: 500, calendar: 500, aed_pads: 372, aed_screen: 150, aed_serial: 84, aed_battery: 140, aed_sign: 220, assembly: 220, visitors: 200, stop: 200,
  aed_bolt: 90, reception: 96, note: 70,
};

function layout(prints) {
  const items = prints.map(([name, ratio]) => {
    const h = TALL[name.startsWith("note") ? "note" : name];
    return { name, w: Math.round(h * ratio), h };
  });
  const place = {};
  let [x, y, row] = [4, 4, 0];
  [...items].sort((a, b) => b.h - a.h || b.w - a.w).forEach(({ name, w, h }) => {
    if (x + w + 4 > WIDTH) [x, y, row] = [4, y + row + 6, 0];
    place[name] = { x, y, w, h };
    x += w + 6;
    row = Math.max(row, h);
  });
  return place;
}

const text = (ink, words, x, y, size, { weight = 500, align = "left", color = INK, spacing = 0, max } = {}) => {
  ink.font = `${weight} ${size}px ${FONT}`;
  ink.textAlign = align;
  ink.textBaseline = "alphabetic";
  ink.fillStyle = color;
  if ("letterSpacing" in ink) ink.letterSpacing = `${spacing}px`;
  ink.fillText(words, x, y, max);
};
const line = (ink, x0, y0, x1, y1, color = INK, width = 1.5) => {
  ink.strokeStyle = color;
  ink.lineWidth = width;
  ink.beginPath();
  ink.moveTo(x0, y0);
  ink.lineTo(x1, y1);
  ink.stroke();
};
const heart = (ink, x, y, s) => {
  ink.beginPath();
  ink.moveTo(x, y + s * 0.42);
  ink.bezierCurveTo(x - s * 0.62, y - s * 0.02, x - s * 0.44, y - s * 0.46, x - s * 0.18, y - s * 0.4);
  ink.quadraticCurveTo(x - s * 0.04, y - s * 0.38, x, y - s * 0.22);
  ink.quadraticCurveTo(x + s * 0.04, y - s * 0.38, x + s * 0.18, y - s * 0.4);
  ink.bezierCurveTo(x + s * 0.44, y - s * 0.46, x + s * 0.62, y - s * 0.02, x, y + s * 0.42);
  ink.fill();
};
const bolt = (ink, x, y, s) => {
  ink.beginPath();
  [[0.08, -0.5], [-0.24, 0.08], [-0.02, 0.08], [-0.1, 0.5], [0.26, -0.12], [0.02, -0.12]].forEach(([a, b], i) => ink[i ? "lineTo" : "moveTo"](x + a * s, y + b * s));
  ink.fill();
};

const sheetOf = (ink, w, h, colour = "#e8dfcc") => {
  ink.fillStyle = colour;
  ink.fillRect(0, 0, w, h);
};

const draw = {
  prices(ink, w, h) {
    sheetOf(ink, w, h);
    text(ink, "Price list", 30, 62, 40, { weight: 600 });
    line(ink, 30, 86, w - 30, 86, INK, 2.5);
    [["Seats", ""], ["10", 0.5], ["25", 0.62], ["40", 0.8], ["100", 0.92]].forEach(([seats, bar], i) => {
      const y = 134 + i * 68;
      text(ink, seats, 30, y, i ? 34 : 22, { weight: i ? 500 : 400, color: i ? INK : FADED });
      if (i) {
        ink.fillStyle = i === 3 ? RED : "#b9ab91";
        ink.fillRect(120, y - 22, (w - 150) * bar, 18);
        line(ink, 30, y + 20, w - 30, y + 20, "#cfc3ab");
      }
    });
    text(ink, "per person, each month", 30, h - 34, 21, { color: FADED });
  },
  guide(ink, w, h) {
    sheetOf(ink, w, h);
    text(ink, "Setup guide", 30, 62, 40, { weight: 600 });
    line(ink, 30, 86, w - 30, 86, INK, 2.5);
    ["Connect the phone", "Add your team", "Load the price list", "Take the first call"].forEach((step, i) => {
      const y = 146 + i * 78;
      ink.fillStyle = INK;
      ink.beginPath();
      ink.arc(50, y - 9, 19, 0, Math.PI * 2);
      ink.fill();
      text(ink, String(i + 1), 50, y, 24, { weight: 600, align: "center", color: "#ece4d2" });
      text(ink, step, 86, y, 26, { max: w - 116 });
      if (i < 3) line(ink, 50, y + 16, 50, y + 44, "#b9ab91", 2);
    });
    text(ink, "About one day", 30, h - 34, 21, { color: FADED });
  },
  calendar(ink, w, h) {
    sheetOf(ink, w, h);
    const now = new Date();
    text(ink, now.toLocaleDateString("en-GB", { month: "long" }), 30, 62, 40, { weight: 600 });
    line(ink, 30, 86, w - 30, 86, INK, 2.5);
    const cell = (w - 52) / 7;
    [..."MTWTFSS"].forEach((d, i) => text(ink, d, 26 + cell * (i + 0.5), 124, 21, { align: "center", color: FADED }));
    const first = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    // the first Thursday still to come, or the last one of the month
    let free = 0;
    for (let d = 1; d <= days; d += 1) if ((first + d - 1) % 7 === 3 && (!free || free <= now.getDate())) free = d;
    for (let d = 1; d <= days; d += 1) {
      const at = first + d - 1;
      const [x, y] = [26 + cell * ((at % 7) + 0.5), 172 + Math.floor(at / 7) * 54];
      if (d === free) {
        ink.strokeStyle = RED;
        ink.lineWidth = 4;
        ink.beginPath();
        ink.ellipse(x, y - 9, 24, 21, -0.2, 0, Math.PI * 2);
        ink.stroke();
      }
      text(ink, String(d), x, y, 25, { align: "center", weight: d === free ? 650 : 450, color: at % 7 > 4 ? FADED : INK });
    }
  },
  aed_screen(ink, w, h, { expired }) {
    ink.fillStyle = expired ? "#e3a08c" : "#a8e2c6";
    text(ink, expired ? "CHECK PADS" : "READY", w / 2, h * 0.5, expired ? 40 : 50, { weight: 650, align: "center", color: ink.fillStyle, spacing: 2 });
    ink.fillRect(26, h * 0.7, w - 52, 3);
    text(ink, "self test 06:00", w / 2, h * 0.9, 22, { align: "center", color: "#6d8f82" });
  },
  aed_serial(ink, w, h) {
    text(ink, "SN", 14, h * 0.62, 26, { color: FADED, weight: 600 });
    text(ink, "B21C-04417", 58, h * 0.66, 40, { weight: 650, spacing: 1 });
  },
  aed_battery(ink, w) {
    text(ink, "BATTERY", 14, 42, 28, { weight: 650, color: "#d9d4c9", spacing: 2 });
    line(ink, 14, 58, w - 14, 58, "#7c848b", 2);
    text(ink, "2030-11", 14, 112, 46, { weight: 650, color: "#f1ece1" });
    ink.strokeStyle = "#d9d4c9";
    ink.lineWidth = 5;
    ink.strokeRect(w - 74, 82, 46, 28);
    ink.fillStyle = "#d9d4c9";
    ink.fillRect(w - 28, 90, 7, 12);
    ink.fillRect(w - 68, 88, 26, 16);
  },
  aed_pads(ink, w, h, { expired }) {
    sheetOf(ink, w, h);
    text(ink, "PADS", w / 2, 50, 40, { weight: 700, align: "center", spacing: 4 });
    ink.strokeStyle = INK;
    ink.lineWidth = 4;
    [[w * 0.33, 112], [w * 0.67, 168]].forEach(([x, y]) => {
      ink.beginPath();
      ink.roundRect(x - 36, y - 27, 72, 54, 14);
      ink.stroke();
      line(ink, x, y + 27, x, y + 52, INK, 4);
    });
    line(ink, 16, 246, w - 16, 246, INK, 2.5);
    text(ink, "EXPIRES", w / 2, 280, 22, { align: "center", color: expired ? RED : FADED, weight: 600, spacing: 2 });
    text(ink, expired ? "2025-03" : "2029-08", w / 2, 334, 47, { align: "center", weight: 700, color: expired ? RED : INK });
  },
  aed_sign(ink, w, h) {
    ink.fillStyle = "#23684a";
    ink.beginPath();
    ink.roundRect(0, 0, w, h, 14);
    ink.fill();
    ink.fillStyle = "#f3efe6";
    heart(ink, w / 2, h * 0.47, h * 0.72);
    ink.fillStyle = "#23684a";
    bolt(ink, w / 2, h * 0.42, h * 0.42);
    text(ink, "AED", w / 2, h * 0.93, 38, { weight: 700, align: "center", color: "#f3efe6", spacing: 3 });
  },
  aed_bolt(ink, w, h) {
    ink.fillStyle = "#f3efe6";
    bolt(ink, w / 2, h / 2, h * 0.86);
  },
  assembly(ink, w, h) {
    ink.fillStyle = "#1f5c42";
    ink.fillRect(0, 0, w, h);
    ink.fillStyle = "#f3efe6";
    const c = w / 2;
    [0, 1, 2, 3].forEach((k) => {
      ink.save();
      ink.translate(c, c);
      ink.rotate((k * Math.PI) / 2 + Math.PI / 4);
      ink.fillRect(-7, -96, 14, 30);
      ink.beginPath();
      ink.moveTo(-19, -68);
      ink.lineTo(19, -68);
      ink.lineTo(0, -46);
      ink.fill();
      ink.restore();
    });
    [[0, 0, 1.15], [-26, 6, 0.95], [26, 6, 0.95]].forEach(([x, y, s]) => {
      ink.beginPath();
      ink.arc(c + x, c - 18 * s + y, 8.5 * s, 0, 7);
      ink.fill();
      ink.beginPath();
      ink.roundRect(c + x - 9 * s, c - 7 * s + y, 18 * s, 36 * s, 6);
      ink.fill();
    });
  },
  visitors(ink, w, h) {
    ink.fillStyle = "#1c1f20";
    ink.fillRect(0, 0, w, h);
    ink.strokeStyle = "#b98f50";
    ink.lineWidth = 4;
    ink.strokeRect(10, 10, w - 20, h - 20);
    text(ink, "Visitors", w / 2, 82, 40, { weight: 550, align: "center", color: "#e2d6bf" });
    text(ink, "please stop", w / 2, 120, 25, { align: "center", color: "#a99c84" });
    text(ink, "here", w / 2, 152, 25, { align: "center", color: "#a99c84" });
  },
  stop(ink, w, h) {
    ink.strokeStyle = "#efe6d3";
    ink.lineWidth = 7;
    ink.beginPath();
    ink.arc(w / 2, h / 2, w / 2 - 12, 0, 7);
    ink.stroke();
    text(ink, "STOP", w / 2, h / 2 + 18, 54, { weight: 700, align: "center", color: "#efe6d3", spacing: 1 });
  },
  reception(ink, w, h) {
    text(ink, "Reception", w / 2, h * 0.7, 62, { weight: 500, align: "center", color: "#d3a964", spacing: 6 });
  },
};

export async function createPrints(prints, notes) {
  await Promise.all([document.fonts.load(`500 40px ${FONT}`), document.fonts.load(`650 40px ${FONT}`)]).catch(() => {});
  const place = layout(prints);
  const sheet = document.createElement("canvas");
  [sheet.width, sheet.height] = [WIDTH, HEIGHT];
  const paint = (ink, name, state) => {
    const { w, h } = place[name];
    if (name.startsWith("note")) {
      ink.fillStyle = "#efe6d2";
      ink.fillRect(0, 0, w, h);
      const words = notes[+name.slice(4)] ?? "";
      let size = 38;
      do {
        size -= 1;
        ink.font = `550 ${size}px ${FONT}`;
      } while (ink.measureText(words).width > w - 22 && size > 20);
      text(ink, words, w / 2, h / 2 + size * 0.35, size, { weight: 550, align: "center", max: w - 18 });
    } else draw[name](ink, w, h, state);
  };
  const ink = sheet.getContext("2d");
  Object.entries(place).forEach(([name, { x, y }]) => {
    ink.save();
    ink.translate(x, y);
    paint(ink, name, {});
    ink.restore();
  });
  return {
    sheet,
    place: (name) => {
      const { x, y, w, h } = place[name];
      return [x / WIDTH, y / HEIGHT, (x + w) / WIDTH, (y + h) / HEIGHT];
    },
    // One label again, for when it changes while you watch.
    again(name, state) {
      const { x, y, w, h } = place[name];
      const small = document.createElement("canvas");
      [small.width, small.height] = [w, h];
      paint(small.getContext("2d"), name, state);
      return { canvas: small, x, y };
    },
  };
}
