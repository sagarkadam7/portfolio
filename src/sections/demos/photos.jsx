// Close-ups of a defibrillator, drawn as the six photos the inspection asks for.
const Frame = ({ id, children, from = "#4a5059", to = "#23272d" }) => (
  <svg viewBox="0 0 176 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-case`} x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
    </defs>
    <rect width="176" height="132" fill={`url(#${id}-case)`} />
    {children}
  </svg>
);

const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontWeight: 600 };
const sans = { fontFamily: "inherit", fontWeight: 600 };

export function ReadyLight() {
  return (
    <Frame id="light">
      <defs>
        <radialGradient id="light-glow">
          <stop offset="0" stopColor="#c9ffd6" />
          <stop offset="0.45" stopColor="#34c759" />
          <stop offset="1" stopColor="#0f7a2d" />
        </radialGradient>
        <radialGradient id="light-halo">
          <stop offset="0" stopColor="#34c759" stopOpacity="0.5" />
          <stop offset="1" stopColor="#34c759" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 104h176" stroke="#15181c" strokeWidth="3" />
      <path d="M0 107h176" stroke="#5d646e" strokeWidth="1" />
      <circle cx="88" cy="56" r="56" fill="url(#light-halo)" />
      <circle cx="88" cy="56" r="29" fill="#14171b" />
      <circle cx="88" cy="56" r="28" fill="none" stroke="#6a727d" strokeWidth="1" />
      <circle cx="88" cy="56" r="19" fill="url(#light-glow)" />
      <ellipse cx="82" cy="48" rx="7" ry="4.5" fill="#fff" opacity="0.6" />
    </Frame>
  );
}

const BARS = [0, 4, 6, 11, 14, 16, 21, 25, 27, 32, 35, 40, 42, 46, 51, 54, 58, 60, 65, 68, 72, 77, 79, 84, 88, 91, 95, 99];

export function SerialLabel() {
  return (
    <Frame id="serial" from="#565c66" to="#30353c">
      <g transform="rotate(-2.5 88 66)">
        <rect x="21" y="27" width="134" height="78" rx="5" fill="#f3f4f2" />
        <text x="33" y="47" fontSize="8.5" fill="#5a5f66" style={sans}>SERIAL NUMBER</text>
        <text x="33" y="65" fontSize="15" fill="#15181c" style={mono}>B21C-04417</text>
        {BARS.map((x, i) => (
          <rect key={x} x={33 + x * 1.08} y="75" width={i % 3 === 0 ? 2.4 : 1.3} height="19" fill="#15181c" />
        ))}
      </g>
    </Frame>
  );
}

export function PadsPack({ expired }) {
  return (
    <Frame id="pads" from="#3b4048" to="#1e2126">
      <defs>
        <linearGradient id="pads-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6f7f8" />
          <stop offset="0.5" stopColor="#c9ced4" />
          <stop offset="1" stopColor="#e6e9ec" />
        </linearGradient>
      </defs>
      <g transform="rotate(2 88 66)">
        <rect x="26" y="18" width="124" height="97" rx="4" fill="url(#pads-foil)" />
        <path d="M26 24h124M26 109h124" stroke="#aab0b8" strokeWidth="1" strokeDasharray="2 2" />
        <rect x="26" y="33" width="124" height="21" fill="#c8202f" />
        <text x="36" y="48" fontSize="11" fill="#fff" style={sans}>ADULT PADS</text>
        <text x="36" y="72" fontSize="8.5" fill="#4b5058" style={sans}>USE BEFORE</text>
        <text x="36" y="92" fontSize="17" fill="#15181c" style={mono}>{expired ? "2025-03" : "2029-08"}</text>
        <rect x="117" y="64" width="22" height="30" rx="7" fill="none" stroke="#7d848d" strokeWidth="1.6" />
      </g>
    </Frame>
  );
}

export function BatteryLabel() {
  return (
    <Frame id="battery" from="#2c3036" to="#15171a">
      <rect x="22" y="22" width="132" height="90" rx="10" fill="#3a3f47" />
      <rect x="22" y="22" width="132" height="90" rx="10" fill="none" stroke="#59606a" strokeWidth="1" />
      <rect x="34" y="34" width="108" height="66" rx="4" fill="#f2c230" />
      <text x="44" y="51" fontSize="10.5" fill="#1b1a12" style={sans}>LITHIUM BATTERY</text>
      <text x="44" y="68" fontSize="8.5" fill="#4a4320" style={sans}>INSTALL BEFORE</text>
      <text x="44" y="88" fontSize="17" fill="#15140c" style={mono}>2030-11</text>
    </Frame>
  );
}

export function BatterySeat() {
  return (
    <Frame id="seat" from="#59606a" to="#353a41">
      <rect x="30" y="20" width="116" height="92" rx="12" fill="#17191d" />
      <rect x="37" y="27" width="102" height="78" rx="8" fill="#444a53" />
      <path d="M37 45h102" stroke="#2a2e34" strokeWidth="2" />
      <rect x="76" y="31" width="24" height="9" rx="3" fill="#2a2e34" />
      <path d="M58 62h44a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H58a4 4 0 0 1-4-4V66a4 4 0 0 1 4-4zM106 69h5v8h-5" fill="none" stroke="#aab1bb" strokeWidth="2.2" />
      <path d="M60 68h8v10h-8zM71 68h8v10h-8zM82 68h8v10h-8zM93 68h7v10h-7z" fill="#34c759" />
    </Frame>
  );
}

export function PadsPlug() {
  return (
    <Frame id="plug" from="#4a5059" to="#282c32">
      <path d="M-4 96c34 0 34-30 66-30" fill="none" stroke="#111316" strokeWidth="13" strokeLinecap="round" />
      <path d="M-4 93c34 0 34-30 66-30" fill="none" stroke="#4d545e" strokeWidth="2" strokeLinecap="round" />
      <rect x="60" y="47" width="42" height="38" rx="6" fill="#e9ebed" />
      <path d="M69 54v24M77 54v24M85 54v24" stroke="#b9bec5" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="102" y="38" width="46" height="56" rx="7" fill="#15181c" />
      <rect x="102" y="52" width="10" height="28" fill="#2f343b" />
      <circle cx="132" cy="66" r="5.5" fill="#34c759" />
    </Frame>
  );
}
