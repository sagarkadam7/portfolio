import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { LINKS } from "../data/content.js";
import InspectDemo from "./demos/InspectDemo.jsx";
import "./demos/demos.css";

// The first demo ships with the page. The rest download when the section comes into view.
const later = [
  () => import("./demos/GateDemo.jsx"),
  () => import("./demos/EvacuateDemo.jsx"),
  () => import("./demos/AskDemo.jsx"),
];
const [GateDemo, EvacuateDemo, AskDemo] = later.map(lazy);

const demos = [
  {
    id: "inspect",
    name: "AED Inspect",
    line: "Let AI check a defibrillator.",
    link: { label: "Try it on a real AED", href: LINKS.aedInspect },
    Demo: InspectDemo,
    problem: "A defibrillator tests itself, but it can't see that its spare pads have expired.",
    decision: "Six guided photos, matched to the exact model. The AI reads one label at a time.",
    safeguard: "If a model isn't on the list, it goes to a person on the team instead of a guess.",
  },
  {
    id: "gate",
    name: "GateSmartX",
    line: "Approve a hotel visitor from WhatsApp.",
    link: { label: "gatesmartx.com", href: LINKS.gateSmartx },
    Demo: GateDemo,
    problem: "A paper register can't tell you who is inside.",
    decision: "The host says yes on WhatsApp. There is no app to install and no password to remember.",
    safeguard: "Eight Aadhaar digits are blacked out before anything is saved, and every hotel runs its own private copy.",
  },
  {
    id: "evacuate",
    name: "ActionReadyX",
    line: "Get 52 people out of a hotel.",
    link: { label: "See the product", href: LINKS.actionReadyx },
    Demo: EvacuateDemo,
    problem: "When the alarm goes off, nobody knows who is still inside.",
    decision: "People reply SAFE on WhatsApp. Nobody has to learn a new app during a fire.",
    safeguard: "The count stays open until every single name is accounted for.",
  },
  {
    id: "ask",
    name: "Ask my AI",
    line: "Search my work, live in your browser.",
    Demo: AskDemo,
    real: true,
    problem: "A chatbot that makes things up about me is worse than no chatbot.",
    decision: "It can only answer from notes I wrote. If nothing matches, it says so.",
    safeguard: "If the model is down, this same search runs in your browser, so it still answers.",
  },
];

export default function Demos() {
  const [active, setActive] = useState(0);
  const [take, setTake] = useState(0); // going up replays the current demo from the start
  const [seen, setSeen] = useState(false);
  const stageRef = useRef(null);
  const tabRefs = useRef([]);
  const demo = demos[active];

  // Nothing plays until there is someone looking at it, and it rests when they leave.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        entry.target.toggleAttribute("data-resting", !entry.isIntersecting);
        if (entry.intersectionRatio >= 0.35) setSeen(true);
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (seen) later.forEach((load) => load());
  }, [seen]);

  const onKeyDown = (event) => {
    const last = demos.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowRight: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next].focus();
  };

  return (
    <section id="demos" className="demos">
      <div className="dm-head">
        <h2 className="section-title demos-title">Don&apos;t take my word for it.</h2>
        <p>Four things I built, working on this page. Press anything.</p>
      </div>

      <div ref={stageRef} className="dm-stage">
        <div className="dm-tabs" role="tablist" aria-label="Products to try" onKeyDown={onKeyDown}>
          {demos.map(({ id, name, line }, index) => (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`demo-tab-${id}`}
              className="dm-tab"
              aria-selected={index === active}
              aria-controls="demo-panel"
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
            >
              <span className="dm-tab-name">{name}</span>
              <span className="dm-tab-line">{line}</span>
            </button>
          ))}
        </div>

        <div className="dm-panel" id="demo-panel" role="tabpanel" aria-labelledby={`demo-tab-${demo.id}`}>
          <p className="dm-line">{demo.line}</p>
          <div className="dm-view" key={`${demo.id}-${take}`}>
            <Suspense fallback={null}>
              <demo.Demo playing={seen} />
            </Suspense>
          </div>
          <div className="dm-foot">
            <span>{demo.real ? "Real search, running on your device" : "Working model with sample data"}</span>
            {!demo.real && (
              <button type="button" onClick={() => setTake(take + 1)}>
                <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" /> Start again
              </button>
            )}
            {demo.link && (
              <a href={demo.link.href} target="_blank" rel="noreferrer">
                {demo.link.label} <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <dl className="dm-notes" key={demo.id}>
        {[
          ["The problem", demo.problem],
          ["The decision", demo.decision],
          ["The safeguard", demo.safeguard],
        ].map(([term, text]) => (
          <div key={term} className="dm-note">
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
