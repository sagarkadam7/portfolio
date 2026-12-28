import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Siren } from "lucide-react";
import { MISSING, PEOPLE, createCrowd } from "./crowd.js";
import { useNudge } from "./useSteps.js";

const FIRST = 148; // seconds into the drill when the replies stop coming
const TOTAL = 192; // 3 min 12 s, the drill shown on the product page

const clock = (seconds) => `${Math.floor(seconds / 60)} min ${String(Math.floor(seconds % 60)).padStart(2, "0")} s`;

export default function EvacuateDemo({ playing, tall }) {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const timeRef = useRef(null);
  const crowd = useRef(null);
  const [phase, setPhase] = useState("calm"); // calm, moving, missing, helping, safe
  const [safe, setSafe] = useState(0);

  useLayoutEffect(() => {
    const { offsetWidth, offsetHeight } = boxRef.current;
    let shown = 0;
    crowd.current = createCrowd(canvasRef.current, offsetWidth, offsetHeight, {
      onSafe(count) {
        setSafe(count);
        if (count === PEOPLE - MISSING) setPhase("missing");
        if (count === PEOPLE) setPhase("safe");
      },
      // The drill's own clock runs faster than the film.
      onTime(count, sinceAlert, sinceHelp) {
        const goal = count === PEOPLE ? TOTAL : sinceHelp !== null ? FIRST + sinceHelp * 13 : Math.min(FIRST, sinceAlert * 27);
        shown = Math.min(TOTAL, Math.max(shown, goal));
        timeRef.current.textContent = clock(shown);
      },
    });
    return () => crowd.current.rest();
  }, [tall]);

  useEffect(() => {
    crowd.current[playing ? "play" : "rest"]();
  }, [playing]);

  const alert = () => {
    setPhase("moving");
    crowd.current.alert();
  };
  const help = () => {
    setPhase("helping");
    crowd.current.help();
  };
  useNudge(playing && phase === "calm", alert, 4200);
  useNudge(playing && phase === "missing", help, 4200);

  return (
    <div className="ev" data-phase={phase}>
      <div ref={boxRef} className="ev-map">
        <canvas ref={canvasRef} role="img" aria-label={`${PEOPLE} people leave the hotel. At the assembly point they line up to spell SAFE.`} />
      </div>
      <div className="ev-panel">
        <p className="ev-count">
          <b>{phase === "calm" ? PEOPLE : safe}</b>
          <span>
            {phase === "calm" ? "people on site" : `of ${PEOPLE} safe`}
            <span ref={timeRef}>0 min 00 s</span>
          </span>
        </p>
        <div className="ev-do" role="status">
          {phase === "calm" && (
            <button type="button" className="ev-alert" onClick={alert}>
              <Siren size={20} strokeWidth={2.4} aria-hidden="true" /> Send the alert
            </button>
          )}
          {phase === "moving" && <p>Alert sent on WhatsApp. People reply SAFE when they reach the assembly point.</p>}
          {phase === "missing" && (
            <button type="button" onClick={help}>
              2 have not replied. Send Imran
            </button>
          )}
          {phase === "helping" && <p>Imran, first aider, is on the way to them.</p>}
          {phase === "safe" && <p>Everyone is out. Nobody had to install an app.</p>}
        </div>
      </div>
    </div>
  );
}
