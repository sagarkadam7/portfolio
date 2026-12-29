import { useCallback, useEffect, useRef, useState } from "react";
import BrandIcon from "../components/BrandIcon.jsx";
import Proof from "../components/Proof.jsx";
import { skillSteps } from "../data/content.js";
import { brandFor } from "../data/brandMarks.js";
import { prefersReducedMotion } from "../lib/device.js";
import { scrollToTarget } from "../lib/scroll.js";
import StackModel from "./skills/StackModel.jsx";
import { useStackScroll } from "./skills/useStackScroll.js";
import "./skills/skills.css";

// Every step but the last is a layer of the stack. The last one closes it.
const layers = skillSteps.slice(0, -1);
const RAG = layers.findIndex(({ pipeline }) => pipeline);
const HOLD = [2100, 2300, 2700, 2700, 2900, 3400]; // how long the RAG layer shows each of its six stages

export default function Skills() {
  const rootRef = useRef(null);
  const [current, setCurrent] = useState(null);
  // Known at the start, so the page has its final length before anyone jumps past this section.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useStackScroll(rootRef, layers.length, setCurrent);

  // While the RAG layer is being read it answers one question, stage by stage, over and over.
  const [stage, setStage] = useState(0);
  const [held, setHeld] = useState(false); // the visitor picked a stage to look at
  const reading = current === RAG;
  useEffect(() => {
    if (!reading) {
      setStage(0);
      setHeld(false);
    }
  }, [reading]);
  useEffect(() => {
    if (!reading || held || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setStage((stage + 1) % HOLD.length), HOLD[stage]);
    return () => clearTimeout(timer);
  }, [reading, held, stage]);

  const pick = useCallback((index) => {
    const step = rootRef.current.querySelectorAll(".sk-step")[index];
    const box = step.getBoundingClientRect();
    scrollToTarget(window.scrollY + box.top + box.height / 2 - window.innerHeight / 2, { duration: 1 });
  }, []);

  return (
    <section id="skills" className="skills-section relative overflow-clip bg-ink px-4 pt-24 text-bone md:px-10 md:pt-32">
      <h2 className="section-title skills-title">I build the whole stack.</h2>

      <div ref={rootRef} className="sk-root" data-ready={ready ? "" : undefined} data-live={current === null ? undefined : ""}>
        <StackModel layers={layers} current={current ?? layers.length - 1} stage={stage} onPick={pick} />
        <ol className="sk-steps">
          {skillSteps.map(({ id, label, title, body, pipeline, tools, proof }, index) => (
            <li key={id} className={`sk-step ${index === current ? "is-on" : ""}`}>
              <h3>
                <span>{label}</span>
                {title}
              </h3>
              <p>{body}</p>
              {pipeline && (
                <ol className="sk-line" data-held={held}>
                  {pipeline.map(([name, text], n) => (
                    <li key={name} data-now={reading && n === stage} style={{ "--hold": `${HOLD[n]}ms`, "--n": n }}>
                      <button
                        type="button"
                        onClick={() => {
                          setStage(n);
                          setHeld(true);
                        }}
                      >
                        <b>{name}</b>
                        <span>{text}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              <ul>
                {tools.map((tool) => (
                  <li key={tool}>
                    {brandFor(tool) && <BrandIcon icon={brandFor(tool)} size={18} />}
                    {tool}
                  </li>
                ))}
              </ul>
              <Proof {...proof} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
