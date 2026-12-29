import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { LINKS } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { lazyPart } from "../lib/lazyPart.js";
import { LENGTH, anchorOf } from "./demos/story.js";
import { useHotel } from "./demos/useHotel.js";
import "./demos/hotel.css";

const Paper = lazyPart(() => import("./demos/papers.jsx"));

// Same words and same order as the scenes on the landing. `tag` is where the word hangs on the hotel, in metres.
const scenes = [
  {
    id: "gate", word: "SaaS", tag: [-4.86, -1.36, 2.6], side: "up",
    line: "Approve a hotel visitor from WhatsApp.",
    name: "GateSmartX", fact: "Live at 10 five-star hotels", href: LINKS.gateSmartx,
    problem: "A paper register can’t tell you who is inside.",
    decision: "The host says yes on WhatsApp. No app to install, no password to remember.",
    safeguard: "Eight Aadhaar digits are blacked out before anything is saved, and every hotel runs its own private copy.",
  },
  {
    id: "agent", word: "AI agents", tag: [0, 0, 6.6], side: "left",
    line: "An agent that listens, plans, then asks first.",
    name: "Call IQ", fact: "Reads calls, drafts follow-ups", href: LINKS.callIq,
    problem: "The call goes well. Then the follow-up gets forgotten.",
    decision: "The agent reads the call as it happens, plans the steps and drafts the follow-up itself.",
    safeguard: "Where it matters, a person approves before anything goes out.",
  },
  {
    id: "inspect", word: "AI vision", tag: [13.4, -1.8, 0.3], side: "down",
    line: "Six photos in, one verdict out.",
    name: "AED Inspect", fact: "Free, try it yourself", href: LINKS.aedInspect,
    problem: "Safety equipment tests itself, but it can’t see that a spare part has expired.",
    decision: "Six guided photos, matched to the exact model. The AI reads one label at a time.",
    safeguard: "If a model isn’t on the list, it goes to a person on the team instead of a guess.",
  },
  {
    id: "ask", word: "RAG", tag: [22.1, 0, 10], side: "right", real: true,
    line: "Ask about my work. This one is real.",
    name: "Ask my AI", fact: "Answers only from my notes",
    problem: "A chatbot that makes things up about me is worse than no chatbot.",
    decision: "It can only answer from notes I wrote. If nothing matches, it says so.",
    safeguard: "If the model is down, this same search runs in your browser, so it still answers.",
  },
  {
    id: "evacuate", word: "Live apps", tag: [21.9, -5.26, 2.3], side: "up",
    line: "Get 52 people out of a hotel.",
    name: "ActionReadyX", fact: "Live at a premium hotel", href: LINKS.actionReadyx,
    problem: "When the alarm goes off, nobody knows who is still inside.",
    decision: "People reply SAFE on WhatsApp. Nobody has to learn a new app during a fire.",
    safeguard: "The count stays open until every single name is accounted for.",
  },
];

function Scene({ scene, on, awake, ready, take, stage, onReplay }) {
  const [turned, setTurned] = useState(false);
  const honest = scene.real ? "Real search, running on your device" : "Working model with sample data";
  const { id, line, problem, decision, safeguard, name, href } = scene;
  useEffect(() => {
    if (!on) setTurned(false);
  }, [on]);

  return (
    <article className="ht-scene" id={`demo-panel-${id}`} role="tabpanel" aria-labelledby={`demo-tab-${id}`} data-on={on} data-id={id} inert={ready && !on}>
      <div className="ht-say">
        <h3>{line}</h3>
        <p>{problem}</p>
        <small>{honest}</small>
      </div>
      <div className="ht-view" data-view="" />
      <div className="ht-desk" data-turned={turned}>
        <div className="ht-front" inert={turned}>
          {ready && <Suspense fallback={null}>
            <Paper key={take} id={id} stage={stage} playing={on && awake} corner={<button type="button" className="pp-turn" onClick={() => setTurned(true)}>Why this way</button>} />
          </Suspense>}
        </div>
        <section className="pp ht-back" inert={ready && !turned} aria-label="Why I built it this way">
          <header>
            <h4>Why this way</h4>
            <button type="button" className="pp-turn" onClick={() => setTurned(false)}>Turn back</button>
          </header>
          <dl>
            {[["The problem", problem], ["The decision", decision], ["The safeguard", safeguard]].map(([term, text]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <div className="pp-do">
            {href && <a className="is-yes" href={href} target="_blank" rel="noreferrer">Open {name} <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" /></a>}
            <button type="button" onClick={onReplay}>Play again</button>
          </div>
        </section>
      </div>
    </article>
  );
}

function Now({ scene }) {
  if (!scene) return <p className="ht-now"><span><b>Five systems, one hotel</b><span>Scroll in, or pick one</span></span></p>;
  const inside = <><span><b>{scene.name}</b><span>{scene.fact}</span></span><ArrowUpRight strokeWidth={2.2} aria-hidden="true" /></>;
  return scene.href ? <a className="ht-now" href={scene.href} target="_blank" rel="noreferrer">{inside}</a> : <button type="button" className="ht-now" onClick={() => openAskAgent()}>{inside}</button>;
}

export default function Demos() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const finderRef = useRef(null);
  const tabRefs = useRef([]);
  const tagRefs = useRef([]);
  const last = useRef(null);
  const { stage, near, on, awake, mode } = useHotel(trackRef, stageRef, canvasRef);
  const [ready, setReady] = useState(false);
  const [mood, setMood] = useState("dusk");
  const [takes, setTakes] = useState(() => scenes.map(() => 0)); // going up plays that scene from the start
  const replay = (index) => setTakes((all) => all.map((take, i) => (i === index ? take + 1 : take)));

  useEffect(() => setReady(true), []);
  // A scene is put back in order once you have left it, not while you watch.
  useEffect(() => {
    const before = last.current;
    if (on === null) return undefined;
    last.current = on;
    if (!before || before === on) return undefined;
    const timer = setTimeout(() => replay(before - 1), 500);
    return () => clearTimeout(timer);
  }, [on]);

  // What is drawn over the hotel follows it: the names in the first shot, and the frame around the part being read.
  useEffect(() => {
    stage.onMood = setMood;
    const at = { x: 0, y: 0, w: 0, h: 0, shown: false };
    stage.onFrame = () => {
      const { hotel, target } = stage;
      const finder = finderRef.current;
      tagRefs.current.forEach((tag, k) => {
        const p = tag?.offsetParent && hotel.spot(scenes[k].tag);
        if (p) tag.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      });
      finder.dataset.on = Boolean(target);
      if (!target) return void (at.shown = false);
      const [a, b] = [hotel.spot(target.from), hotel.spot(target.to)];
      const goal = { x: Math.min(a.x, b.x) - 9, y: Math.min(a.y, b.y) - 9, w: Math.abs(b.x - a.x) + 18, h: Math.abs(b.y - a.y) + 18 };
      const pace = at.shown && !stage.calm ? 0.2 : 1;
      Object.keys(goal).forEach((key) => (at[key] += (goal[key] - at[key]) * pace));
      at.shown = true;
      finder.dataset.bad = target.bad;
      finder.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      finder.style.width = `${at.w.toFixed(1)}px`;
      finder.style.height = `${at.h.toFixed(1)}px`;
      if (finder.lastChild.textContent !== target.reads) finder.lastChild.textContent = target.reads;
    };
  }, [stage]);

  const spotOf = (event) => {
    const { left, top } = stageRef.current.getBoundingClientRect();
    return [event.clientX - left, event.clientY - top];
  };
  const onPointerMove = (event) => {
    if (event.pointerType === "touch" || !stage.hotel) return;
    const [x, y] = spotOf(event);
    stage.hotel.lean((x / window.innerWidth) * 2 - 1, (y / window.innerHeight) * 2 - 1);
    const hover = stage.hotel.pick(x, y);
    event.currentTarget.style.cursor = hover ? "pointer" : "";
    stage.hotel.set({ hover });
  };
  const onClick = (event) => {
    const what = stage.hotel?.pick(...spotOf(event));
    if (what?.startsWith("stop")) stage.fly(+what.slice(4));
    else if (what) stage.press(what);
  };
  const onKeyDown = (event) => {
    const now = Math.max(0, near - 1);
    const next = { ArrowRight: (now + 1) % 5, ArrowLeft: (now + 4) % 5, Home: 0, End: 4 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    stage.fly(next + 1);
    tabRefs.current[next].focus({ preventScroll: true });
  };

  return (
    <section id="demos" className="hotel" data-mode={mode}>
      <div ref={trackRef} className="ht-track" style={{ "--length": LENGTH }}>
        {scenes.map(({ id }, k) => (
          <span key={id} id={`demo-${id}`} data-stop={k + 1} className="ht-anchor" style={{ "--at": anchorOf(k + 1) }} />
        ))}
        <div ref={stageRef} className="ht-stage" data-near={near} data-awake={awake} data-mood={mood}>
          <div className="ht-picture" aria-hidden="true" onPointerMove={onPointerMove} onPointerLeave={() => stage.hotel?.lean(0, 0)} onClick={onClick}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <picture key={k} data-on={k === near}>
                <source media="(max-aspect-ratio: 9/10)" srcSet={`/hotel/still-${k}-tall.webp`} />
                <img src={`/hotel/still-${k}.webp`} alt="" loading="lazy" draggable="false" />
              </picture>
            ))}
            <canvas ref={canvasRef} />
            <div className="ht-shade" />
          </div>

          <div className="ht-open" data-on={on === 0} inert={ready && near > 0}>
            <div className="ht-title">
              <h2 className="demos-title">Don’t take my&nbsp;word for&nbsp;it.</h2>
              <p>Five things I built, running in one hotel. Go in and press anything.</p>
            </div>
            <div className="ht-view" data-view="" />
          </div>
          <div className="ht-tags" data-on={on === 0} aria-hidden="true">
            {scenes.map(({ id, word, side }, k) => (
              <button key={id} ref={(node) => { tagRefs.current[k] = node; }} type="button" tabIndex={-1} data-side={side} onClick={() => stage.fly(k + 1)}>
                <span>{word}</span>
              </button>
            ))}
          </div>
          <div ref={finderRef} className="ht-finder" aria-hidden="true"><i /><i /><i /><i /><span /></div>

          <div className="ht-bar">
            <Now scene={scenes[near - 1]} />
            <div className="ht-tabs" role="tablist" aria-label="Things to try" onKeyDown={onKeyDown}>
              {scenes.map(({ id, word }, k) => (
                <button key={id} ref={(node) => { tabRefs.current[k] = node; }} type="button" role="tab" id={`demo-tab-${id}`} aria-selected={near === k + 1} aria-controls={`demo-panel-${id}`} tabIndex={k === Math.max(0, near - 1) ? 0 : -1} data-done={near > k + 1} onClick={() => stage.fly(k + 1)}>
                  <span>{word}</span>
                </button>
              ))}
            </div>
          </div>

          {scenes.map((scene, k) => (
            <Scene key={scene.id} scene={scene} on={on === k + 1} awake={awake} ready={ready} take={takes[k]} stage={stage} onReplay={() => replay(k)} />
          ))}
        </div>
      </div>
    </section>
  );
}
