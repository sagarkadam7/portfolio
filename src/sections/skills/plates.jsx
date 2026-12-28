// The drawing on each layer of the stack. Every plate is 560 by 350; the bottom 50 is
// the edge that stays visible once another layer lands on top, so the name goes there.
import { brandFor } from "../../data/brandMarks.js";

function Mark({ name, x, y, size }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d={brandFor(name).path} />
    </svg>
  );
}

function Tip({ x, y, turn = 0 }) {
  return <path className="sk-tip" d="M-11 -7 L0 0 L-11 7" transform={`translate(${x} ${y}) rotate(${turn})`} />;
}

function Models() {
  const rows = [
    { label: "Local", y: 46, names: ["Ollama", "Llama", "Qwen", "Mistral"], wire: "M388 84 H430 Q450 84 450 104 V130 Q450 150 470 150 H492" },
    { label: "Cloud", y: 176, names: ["OpenAI", "Claude", "Gemini"], wire: "M296 214 H430 Q450 214 450 194 V170 Q450 150 470 150" },
  ];
  return (
    <>
      {rows.map(({ label, y, names, wire }) => (
        <g key={label}>
          <text x="36" y={y - 13} fontSize="17" opacity="0.7">{label}</text>
          {names.map((name, i) => (
            <g key={name}>
              <rect className="sk-box" x={36 + i * 92} y={y} width="76" height="76" rx="17" />
              {brandFor(name) ? (
                <Mark name={name} x={56 + i * 92} y={y + 20} size={36} />
              ) : (
                <text x={74 + i * 92} y={y + 44} fontSize="17" fontWeight="600" textAnchor="middle">{name}</text>
              )}
            </g>
          ))}
          <path className="sk-draw" pathLength="1" d={wire} />
        </g>
      ))}
      <circle className="sk-signal" cx="504" cy="150" r="11" />
    </>
  );
}

// A fixed scatter of notes, identical on the server and in the browser.
const QUESTION = { x: 300, y: 152 };
const NOTES = (() => {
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
const CLOSEST = NOTES.reduce((picked, note) => {
  const angle = Math.atan2(note.y - QUESTION.y, note.x - QUESTION.x);
  const apart = picked.every((other) => Math.cos(angle - other.angle) < 0.1);
  return note.far > 40 && picked.length < 3 && apart ? [...picked, { ...note, angle }] : picked;
}, []);

function Knowledge() {
  return (
    <>
      {NOTES.filter(({ far }) => far > 20).map(({ x, y, r }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="currentColor" opacity="0.42" />
      ))}
      <circle className="sk-ring" cx={QUESTION.x} cy={QUESTION.y} r="88" />
      {CLOSEST.map(({ x, y }) => (
        <g key={x}>
          <path className="sk-draw" pathLength="1" d={`M${QUESTION.x} ${QUESTION.y} L${x} ${y}`} />
          <circle cx={x} cy={y} r="8" fill="currentColor" />
        </g>
      ))}
      <circle className="sk-signal" cx={QUESTION.x} cy={QUESTION.y} r="11" />
    </>
  );
}

function Agents() {
  const steps = [
    ["Plan", 36, 42],
    ["Use a tool", 316, 42],
    ["Check", 316, 190],
    ["A person approves", 36, 190],
  ];
  return (
    <>
      {steps.map(([label, x, y], i) => (
        <g key={label}>
          <rect className={i === 3 ? "sk-box sk-box--solid" : "sk-box"} x={x} y={y} width="208" height="74" rx="18" />
          <text className={i === 3 ? "sk-text--solid" : ""} x={x + 104} y={y + 44} fontSize="21" fontWeight="600" textAnchor="middle">
            {label}
          </text>
        </g>
      ))}
      <path className="sk-draw" pathLength="1" d="M246 79 H304" />
      <Tip x={306} y={79} />
      <path className="sk-draw" pathLength="1" d="M420 118 V178" />
      <Tip x={420} y={180} turn={90} />
      <path className="sk-draw" pathLength="1" d="M314 227 H256" />
      <Tip x={254} y={227} turn={180} />
      <path className="sk-draw" pathLength="1" d="M314 206 C 276 200 252 164 244 122" />
      <Tip x={243} y={120} turn={-102} />
      <text x="284" y="146" fontSize="16" opacity="0.7">again</text>
    </>
  );
}

function App() {
  const parts = [
    { label: "Screens", names: ["React"], x: 36 },
    { label: "API", names: ["Express", "Node.js"], x: 208 },
    { label: "Data", names: ["MongoDB"], x: 380 },
  ];
  return (
    <>
      {parts.map(({ label, names, x }) => (
        <g key={label}>
          <rect className="sk-box" x={x} y="50" width="144" height="188" rx="20" />
          {names.map((name, i) => (
            <Mark key={name} name={name} x={x + 72 - names.length * 26 + i * 52 + (names.length > 1 ? 4 : 0)} y={96} size={names.length > 1 ? 44 : 52} />
          ))}
          <text x={x + 72} y="204" fontSize="20" fontWeight="600" textAnchor="middle">{label}</text>
        </g>
      ))}
      {[180, 352].map((x) => (
        <g key={x}>
          <path className="sk-draw" pathLength="1" d={`M${x} 122 H${x + 22}`} />
          <Tip x={x + 25} y={122} />
          <path className="sk-draw" pathLength="1" d={`M${x + 28} 166 H${x + 6}`} />
          <Tip x={x + 3} y={166} turn={180} />
        </g>
      ))}
    </>
  );
}

const SCREENS = ["gatesmartx", "aedsmartx", "aed-inspect", "actionreadyx", "thinkhealth", "calliq"];

function Screens() {
  return (
    <div className="sk-screens">
      {SCREENS.map((name) => (
        <img key={name} src={`/img/products/${name}-640.webp`} alt="" width="640" height="400" loading="lazy" decoding="async" />
      ))}
    </div>
  );
}

const DRAWINGS = { llms: Models, rag: Knowledge, agents: Agents, app: App };

export default function Plate({ id, name }) {
  const Drawing = DRAWINGS[id];
  return (
    <>
      {!Drawing && <Screens />}
      <svg className="sk-drawing" viewBox="0 0 560 350">
        {Drawing && <Drawing />}
        <text className="sk-plate-name" x="36" y="331">{name}</text>
        {!Drawing && (
          <g className="sk-live">
            <circle className="sk-signal" cx="46" cy="322" r="8" />
            <text className="sk-plate-name" x="66" y="331">Live</text>
          </g>
        )}
      </svg>
    </>
  );
}
