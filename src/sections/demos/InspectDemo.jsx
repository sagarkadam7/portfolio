import { useState } from "react";
import { Check, X } from "lucide-react";
import { useNudge, useSteps } from "./useSteps.js";
import { BatteryLabel, BatterySeat, PadsPack, PadsPlug, ReadyLight, SerialLabel } from "./photos.jsx";

// `look` is where the label sits in the photo: left, top, width and height in percent.
const PARTS = [
  { name: "Status light", reads: "Green", look: [31, 18, 38, 49], Photo: ReadyLight },
  { name: "Serial number", reads: "B21C-04417", look: [13, 24, 74, 52], Photo: SerialLabel },
  { name: "Pads expire", reads: "Aug 2029", bad: "Mar 2025", look: [17, 46, 48, 30], Photo: PadsPack },
  { name: "Battery until", reads: "Nov 2030", look: [22, 42, 56, 29], Photo: BatteryLabel },
  { name: "Battery", reads: "Fitted", look: [28, 42, 40, 26], Photo: BatterySeat },
  { name: "Pads plug", reads: "Connected", look: [55, 25, 33, 50], Photo: PadsPlug },
];

const BEATS = [450, ...PARTS.map(() => 940), 500];

export default function InspectDemo({ playing }) {
  const [step, setStep] = useSteps(playing, BEATS);
  const [expired, setExpired] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const done = step >= BEATS.length;
  const now = Math.min(PARTS.length - 1, Math.max(0, step - 1));
  const reading = step >= 1 && step <= PARTS.length;

  const swap = () => {
    setSwapped(true);
    setExpired(!expired);
    setStep(0);
  };
  // Left alone, it shows the other ending too.
  useNudge(playing && done && !swapped, swap, 4200);

  const stateOf = (index) => {
    if (step === index + 1) return "reading";
    if (step <= index) return "idle";
    return expired && PARTS[index].bad ? "bad" : "good";
  };
  const [left, top, width, height] = PARTS[now].look;
  const readout = (part) => (expired && part.bad) || part.reads;

  return (
    <div className="vi" data-done={done} data-bad={expired}>
      <div className="vi-camera">
        {PARTS.map(({ name, look, Photo }, index) => (
          <div
            key={name}
            className="vi-photo"
            data-at={index === now ? "now" : index < now ? "past" : "next"}
            style={{ "--at": `${look[0] + look[2] / 2}% ${look[1] + look[3] / 2}%` }}
            aria-hidden="true"
          >
            <Photo expired={expired} />
          </div>
        ))}
        <div
          className="vi-look"
          data-on={reading}
          style={{ transform: `translate(${left}cqw, ${(top * 1).toFixed(1)}cqh)`, "--w": `${width}cqw`, "--h": `${height}cqh` }}
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
          <i />
          <span key={`${now}-${expired}`} className="vi-beam" />
        </div>
        <p key={`${now}-${expired}`} className="vi-tag" data-on={reading} data-bad={expired && Boolean(PARTS[now].bad)}>
          {readout(PARTS[now])}
        </p>
      </div>

      <ol className="vi-thumbs" aria-hidden="true">
        {PARTS.map(({ name, Photo }, index) => (
          <li key={name} data-state={stateOf(index)}>
            <Photo expired={expired} />
            <span>{stateOf(index) === "bad" ? <X size={12} strokeWidth={4} /> : <Check size={12} strokeWidth={4} />}</span>
          </li>
        ))}
      </ol>

      <button type="button" className="vi-swap" aria-pressed={expired} onClick={swap}>
        <span aria-hidden="true" />
        Slip in expired pads
      </button>

      <div className="vi-report">
        <p className="vi-title">
          Report <span>{Math.min(6, Math.max(0, step - 1))} of 6</span>
        </p>
        <dl>
          {PARTS.map((part, index) => (
            <div key={part.name} data-state={stateOf(index)}>
              <dt>{part.name}</dt>
              <dd>{readout(part)}</dd>
            </div>
          ))}
        </dl>
        <div className="vi-verdict" role="status">
          {done && (
            <p key={String(expired)}>
              <b>{expired ? "Not ready" : "Ready to use"}</b>
              {expired ? "Pads expired in March 2025. Replace them." : "All six checks passed."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
