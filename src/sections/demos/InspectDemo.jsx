import { useState } from "react";
import { Check, FileText, X } from "lucide-react";
import { useSteps } from "./useSteps.js";
import { BatteryLabel, BatterySeat, PadsPack, PadsPlug, ReadyLight, SerialLabel } from "./photos.jsx";

const PARTS = [
  { name: "Readiness light", reads: "Green, ready", Photo: ReadyLight },
  { name: "Serial number", reads: "B21C-04417", Photo: SerialLabel },
  { name: "Pads expiry", reads: "Aug 2029", bad: "Mar 2025", Photo: PadsPack },
  { name: "Battery expiry", reads: "Nov 2030", Photo: BatteryLabel },
  { name: "Battery attached", reads: "Attached", Photo: BatterySeat },
  { name: "Pads connected", reads: "Connected", Photo: PadsPlug },
];

// One beat before the first photo, one per photo, one before the verdict.
const BEATS = [500, 720, 720, 720, 720, 720, 720, 450];

export default function InspectDemo({ playing }) {
  const [step, setStep] = useSteps(playing, BEATS);
  const [expired, setExpired] = useState(false);
  const done = step >= BEATS.length;

  const stateOf = (index) => {
    if (step === index + 1) return "reading";
    if (step <= index) return "idle";
    return expired && PARTS[index].bad ? "bad" : "good";
  };

  const swapPads = () => {
    setExpired(!expired);
    setStep(0);
  };

  return (
    <div className="sc">
      <div className="sc-photos">
        <ul>
          {PARTS.map(({ name, Photo }, index) => (
            <li key={name} data-state={stateOf(index)}>
              <Photo expired={expired} />
              <span className="sc-scan" aria-hidden="true" />
              <span className="sc-mark" aria-hidden="true">
                {stateOf(index) === "bad" ? <X size={13} strokeWidth={3.4} /> : <Check size={13} strokeWidth={3.4} />}
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="sc-swap" aria-pressed={expired} onClick={swapPads}>
          <span className="sc-toggle" aria-hidden="true" />
          Fit expired pads, then check again
        </button>
      </div>

      <div className="sc-report">
        <p className="sc-title">
          Inspection report
          <span>{Math.min(6, Math.max(0, step - 1))} of 6 read</span>
        </p>
        <dl>
          {PARTS.map(({ name, reads, bad }, index) => {
            const state = stateOf(index);
            return (
              <div key={name} data-state={state}>
                <dt>{name}</dt>
                <dd>{state === "bad" ? bad : state === "good" ? reads : state === "reading" ? "Reading" : ""}</dd>
              </div>
            );
          })}
        </dl>
        <div className="sc-verdict" data-on={done} data-bad={expired} role="status">
          {!done && <p className="sc-wait">Checking the photos</p>}
          {done && (
            <>
              <p>{expired ? "Not ready" : "Ready to use"}</p>
              <p>{expired ? "The pads expired in March 2025. Replace them before you rely on it." : "All 6 checks passed."}</p>
              <p className="sc-pdf">
                <FileText size={14} strokeWidth={2.2} aria-hidden="true" /> PDF report emailed
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
