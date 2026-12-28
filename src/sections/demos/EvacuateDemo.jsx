import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Siren } from "lucide-react";
import { prefersReducedMotion } from "../../lib/device.js";

const PEOPLE = 52;
const MISSING = 2;
const TOTAL_SECONDS = 192; // 3 min 12 s, the drill shown on the product page

// Fixed pseudo-random spread, so the server and the browser draw the same crowd.
const noise = (n) => {
  const v = Math.sin(n * 91.17) * 43758.5453;
  return v - Math.floor(v);
};

const FLOOR_HEIGHT = 78;
const crowd = Array.from({ length: PEOPLE }, (_, i) => {
  const floor = i % 4; // 0 is the top floor
  return {
    floor,
    x: 34 + noise(i + 1) * 196,
    y: 40 + floor * FLOOR_HEIGHT + 24 + noise(i + 70) * 34,
    slot: { x: 398 + (i % 8) * 23, y: 128 + Math.floor(i / 8) * 23 },
    wait: noise(i + 140) * 1.6 + (3 - floor) * 0.12,
  };
});

const clock = (seconds) => `${Math.floor(seconds / 60)} min ${String(Math.floor(seconds % 60)).padStart(2, "0")} s`;

export default function EvacuateDemo() {
  const map = useRef(null);
  const timer = useRef(null);
  const show = useRef(null);
  const [phase, setPhase] = useState("calm"); // calm, moving, missing, helping, safe
  const [safe, setSafe] = useState(0);

  useEffect(() => () => show.current?.kill(), []);

  const walk = (gsap, index) => {
    const person = crowd[index];
    const dot = map.current.querySelector(`[data-person="${index}"]`);
    const stairs = 262;
    const ground = 330;
    return gsap
      .timeline()
      .to(dot, { attr: { cx: stairs }, duration: 0.5, ease: "power1.in", onStart: () => dot.setAttribute("data-state", "moving") })
      .to(dot, { attr: { cy: ground }, duration: 0.2 + (3 - person.floor) * 0.18, ease: "none" })
      .to(dot, { attr: { cx: 350 }, duration: 0.35, ease: "none" })
      .to(dot, {
        attr: { cx: person.slot.x, cy: person.slot.y },
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
          dot.setAttribute("data-state", "safe");
          setSafe((count) => count + 1);
        },
      });
  };

  const run = async (indexes, seconds, onComplete) => {
    const { default: gsap } = await import("gsap");
    if (!map.current) return; // the visitor has already moved on
    const timeline = gsap.timeline({ onComplete });
    const [from, to] = seconds;
    const time = { value: from };
    let last = 0;
    indexes.forEach((index, order) => {
      const own = walk(gsap, index);
      const at = indexes.length > MISSING ? crowd[index].wait : order * 0.25;
      timeline.add(own, at);
      last = Math.max(last, at + own.duration());
    });
    timeline.to(
      time,
      {
        value: to,
        duration: last,
        ease: "none",
        onUpdate: () => {
          timer.current.textContent = clock(time.value);
        },
      },
      0,
    );
    if (prefersReducedMotion()) timeline.timeScale(50);
    show.current = timeline;
  };

  const everyone = crowd.map((_, index) => index);

  const evacuate = () => {
    setPhase("moving");
    run(everyone.slice(0, -MISSING), [0, 148], () => setPhase("missing"));
  };

  const sendHelp = () => {
    setPhase("helping");
    run(everyone.slice(-MISSING), [148, TOTAL_SECONDS], () => setPhase("safe"));
  };

  return (
    <div className="ev" data-phase={phase}>
      <div className="ev-map">
        <div className="ev-labels" aria-hidden="true">
          <span>Grand Residency Hotel</span>
          <span>Assembly point A</span>
        </div>
        <svg ref={map} viewBox="0 0 600 362" role="img" aria-label="Floor plan: 52 people move from the hotel to the assembly point">
          <g className="ev-building">
            <rect x="16" y="30" width="264" height="314" rx="10" />
            {[1, 2, 3].map((n) => (
              <path key={n} d={`M16 ${30 + n * FLOOR_HEIGHT}h232`} />
            ))}
            <path d="M248 30v284" className="ev-stairs" />
            {["Floor 3", "Floor 2", "Floor 1", "Lobby"].map((name, n) => (
              <text key={name} x="28" y={48 + n * FLOOR_HEIGHT}>
                {name}
              </text>
            ))}
          </g>
          <path className="ev-exit" d="M280 318v26" />
          <path className="ev-route" d="M284 330h58l34-24" />
          <rect className="ev-zone" x="380" y="108" width="202" height="184" rx="16" />
          {crowd.map((person, index) => (
            <circle
              key={index}
              data-person={index}
              data-state={phase === "missing" && index >= PEOPLE - MISSING ? "missing" : undefined}
              className="ev-person"
              cx={person.x.toFixed(1)}
              cy={person.y.toFixed(1)}
              r="6"
            />
          ))}
        </svg>
      </div>

      <div className="ev-panel">
        <p className="ev-count">
          <b>{phase === "calm" ? PEOPLE : safe}</b>
          {phase === "calm" ? "people on site" : `of ${PEOPLE} safe`}
        </p>
        <span className="ev-bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${safe / PEOPLE})` }} />
        </span>
        <p className="ev-time" data-on={phase !== "calm"}>
          Drill time <span ref={timer}>0 min 00 s</span>
        </p>

        {phase === "calm" && (
          <>
            <blockquote>Evacuate now. Go to Assembly point A. Reply SAFE when you reach.</blockquote>
            <button type="button" className="ev-alert" onClick={evacuate}>
              <Siren size={18} strokeWidth={2.2} aria-hidden="true" /> Send evacuation alert
            </button>
          </>
        )}
        {phase === "moving" && <p className="ev-note" role="status">Alert sent to all 52 people on WhatsApp. Replies are coming in.</p>}
        {phase === "missing" && (
          <div role="status">
            <p className="ev-note">
              <b>2 people have not replied.</b> Sana Khan, Floor 1. Arjun Patil, Lobby.
            </p>
            <button type="button" className="ev-help" onClick={sendHelp}>
              Send Imran, 40 m away
            </button>
          </div>
        )}
        {phase === "helping" && <p className="ev-note" role="status">Imran Shaikh, first aider, is on the way.</p>}
        {phase === "safe" && (
          <p className="ev-done" role="status">
            <ShieldCheck size={20} strokeWidth={2.2} aria-hidden="true" /> Everyone is safe
          </p>
        )}
      </div>
    </div>
  );
}
