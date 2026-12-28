import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw, X } from "lucide-react";
import { LINKS } from "../data/content.js";
import { scrollToTarget } from "../lib/scroll.js";
import Fit from "./demos/Fit.jsx";
import { useReel } from "./demos/useReel.js";
import "./demos/demos.css";

// The films download while the visitor is still on the title, not with the page.
const load = {
  gate: () => import("./demos/GateDemo.jsx"),
  agent: () => import("./demos/AgentDemo.jsx"),
  inspect: () => import("./demos/InspectDemo.jsx"),
  ask: () => import("./demos/AskDemo.jsx"),
  evacuate: () => import("./demos/EvacuateDemo.jsx"),
};
const [GateDemo, AgentDemo, InspectDemo, AskDemo, EvacuateDemo] = Object.values(load).map(lazy);

// Same words and same order as the scenes on the landing.
const scenes = [
  {
    id: "gate",
    word: "SaaS",
    sun: 1,
    line: "Approve a hotel visitor from WhatsApp.",
    link: { label: "gatesmartx.com", href: LINKS.gateSmartx },
    Demo: GateDemo,
    problem: "A paper register can’t tell you who is inside.",
    decision: "The host says yes on WhatsApp. No app to install, no password to remember.",
    safeguard: "Eight Aadhaar digits are blacked out before anything is saved, and every hotel runs its own private copy.",
  },
  {
    id: "agent",
    word: "AI agents",
    sun: 2,
    line: "An agent that listens, plans, then asks first.",
    link: { label: "See Call IQ", href: LINKS.callIq },
    Demo: AgentDemo,
    problem: "The call goes well. Then the follow-up gets forgotten.",
    decision: "The agent reads the call as it happens, plans the steps and drafts the follow-up itself.",
    safeguard: "Where it matters, a person approves before anything goes out.",
  },
  {
    id: "inspect",
    word: "AI vision",
    sun: 3,
    line: "Six photos in, one verdict out.",
    link: { label: "Try AED Inspect", href: LINKS.aedInspect },
    Demo: InspectDemo,
    problem: "Safety equipment tests itself, but it can’t see that a spare part has expired.",
    decision: "Six guided photos, matched to the exact model. The AI reads one label at a time.",
    safeguard: "If a model isn’t on the list, it goes to a person on the team instead of a guess.",
  },
  {
    id: "ask",
    word: "RAG",
    sun: 4,
    line: "Ask about my work. This one is real.",
    Demo: AskDemo,
    real: true,
    problem: "A chatbot that makes things up about me is worse than no chatbot.",
    decision: "It can only answer from notes I wrote. If nothing matches, it says so.",
    safeguard: "If the model is down, this same search runs in your browser, so it still answers.",
  },
  {
    id: "evacuate",
    word: "Live apps",
    sun: 5,
    line: "Get 52 people out of a hotel.",
    link: { label: "ActionReadyX", href: LINKS.actionReadyx },
    Demo: EvacuateDemo,
    problem: "When the alarm goes off, nobody knows who is still inside.",
    decision: "People reply SAFE on WhatsApp. Nobody has to learn a new app during a fire.",
    safeguard: "The count stays open until every single name is accounted for.",
  },
];

// On a phone the words are wider than the screen. They wait, then step along with the scene.
const units = scenes.length - 0.45;
const walk = `linear(0 0%, ${scenes
  .slice(1)
  .flatMap((_, k) => [
    `${(k / (scenes.length - 1)).toFixed(3)} ${(((k + 0.5) / units) * 100).toFixed(2)}%`,
    `${((k + 1) / (scenes.length - 1)).toFixed(3)} ${(((k + 0.86) / units) * 100).toFixed(2)}%`,
  ])
  .join(", ")}, 1 100%)`;

function Notes({ scene }) {
  return (
    <dl className="dm-notes">
      {[
        ["The problem", scene.problem],
        ["The decision", scene.decision],
        ["The safeguard", scene.safeguard],
      ].map(([term, text]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Scene({ scene, state, take, onReplay }) {
  const [why, setWhy] = useState(false);
  const { id, word, sun, line, link, real, Demo } = scene;
  const on = state === "on";

  useEffect(() => {
    if (!on) setWhy(false);
  }, [on]);

  return (
    <article
      className="dm-scene"
      id={`demo-panel-${id}`}
      role="tabpanel"
      aria-labelledby={`demo-tab-${id}`}
      data-state={state}
      data-why={why}
      inert={!on}
      style={{ "--bg": `var(--sun-${sun})` }}
    >
      <div className="dm-ground scrub" aria-hidden="true" />
      <div className="dm-body">
        <div className="dm-say">
          <h3>
            <span className="dm-word">{word}</span>
            {line}
          </h3>
          <Notes scene={scene} />
          <div className="dm-foot">
            <span>{real ? "Real search, running on your device" : "Working model with sample data"}</span>
            <div>
              <button type="button" onClick={onReplay}>
                <RotateCcw size={15} strokeWidth={2.4} aria-hidden="true" /> Again
              </button>
              <button type="button" className="dm-why" aria-expanded={why} onClick={() => setWhy(!why)}>
                Why this way
              </button>
              {link && (
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.label} <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="dm-set">
          <Suspense fallback={null}>
            <Fit key={take}>{(tall) => <Demo playing={on} tall={tall} />}</Fit>
          </Suspense>
          {why && (
            <div className="dm-sheet">
              <button type="button" aria-label="Close" onClick={() => setWhy(false)}>
                <X size={20} strokeWidth={2.4} />
              </button>
              <Notes scene={scene} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Demos() {
  const reelRef = useRef(null);
  const tabRefs = useRef([]);
  const { active, awake } = useReel(reelRef, scenes.length);
  const [takes, setTakes] = useState(() => scenes.map(() => 0)); // going up replays that film

  const replay = (index) => setTakes((all) => all.map((take, i) => (i === index ? take + 1 : take)));

  // A scene starts from the top each time it takes the stage.
  useEffect(() => {
    if (awake) replay(active);
  }, [awake, active]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        Object.values(load).forEach((film) => film());
      },
      { rootMargin: "120% 0px" },
    );
    observer.observe(reelRef.current);
    return () => observer.disconnect();
  }, []);

  const go = (index) => scrollToTarget(`#demo-${scenes[index].id}`);

  const onKeyDown = (event) => {
    const last = scenes.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
    tabRefs.current[next].focus({ preventScroll: true });
  };

  return (
    <section id="demos" className="demos">
      <div className="dm-head">
        <h2 className="section-title demos-title">Don’t take my word for it.</h2>
        <p>Five things I built, working on this page. Press anything.</p>
      </div>

      <div ref={reelRef} className="dm-reel" style={{ "--count": scenes.length }} data-scrub>
        {scenes.map(({ id }, k) => (
          <span key={id} id={`demo-${id}`} className="dm-anchor" style={{ "--k": k }} />
        ))}
        <div className="dm-stage" data-resting={!awake || undefined}>
          {scenes.map((scene, k) => (
            <div key={scene.id} className="dm-layer" style={{ "--k": k }}>
              <Scene
                scene={scene}
                state={k === active ? "on" : k === active - 1 ? "past" : "away"}
                take={takes[k]}
                onReplay={() => replay(k)}
              />
            </div>
          ))}
          <div className="dm-words" role="tablist" aria-label="Things to try" onKeyDown={onKeyDown}>
            <div className="dm-rail scrub" style={{ "--walk": walk }}>
              {scenes.map(({ id, word }, k) => (
                <button
                  key={id}
                  ref={(node) => {
                    tabRefs.current[k] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`demo-tab-${id}`}
                  aria-selected={k === active}
                  aria-controls={`demo-panel-${id}`}
                  tabIndex={k === active ? 0 : -1}
                  onClick={() => go(k)}
                >
                  {word}
                </button>
              ))}
            </div>
            <span className="dm-line scrub" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
