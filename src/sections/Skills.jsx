import { useCallback, useRef, useState } from "react";
import BrandIcon from "../components/BrandIcon.jsx";
import Proof from "../components/Proof.jsx";
import { skillSteps } from "../data/content.js";
import { brandFor } from "../data/brandMarks.js";
import { scrollToTarget } from "../lib/scroll.js";
import StackModel from "./skills/StackModel.jsx";
import { useStackScroll } from "./skills/useStackScroll.js";
import "./skills/skills.css";

// Every step but the last is a layer of the stack. The last one closes it.
const layers = skillSteps.slice(0, -1);

export default function Skills() {
  const rootRef = useRef(null);
  const [current, setCurrent] = useState(null);
  useStackScroll(rootRef, layers.length, setCurrent);

  const pick = useCallback((index) => {
    const step = rootRef.current.querySelectorAll(".sk-step")[index];
    const box = step.getBoundingClientRect();
    scrollToTarget(window.scrollY + box.top + box.height / 2 - window.innerHeight / 2, { duration: 1 });
  }, []);

  return (
    <section id="skills" className="skills-section relative overflow-clip bg-ink px-4 pt-24 text-bone md:px-10 md:pt-32">
      <h2 className="section-title skills-title">I build the whole stack.</h2>

      <div ref={rootRef} className="sk-root" data-live={current === null ? undefined : ""}>
        <StackModel layers={layers} current={current ?? layers.length - 1} onPick={pick} />
        <ol className="sk-steps">
          {skillSteps.map(({ id, label, title, body, tools, proof }, index) => (
            <li key={id} className={`sk-step ${index === current ? "is-on" : ""}`}>
              <h3>
                <span>{label}</span>
                {title}
              </h3>
              <p>{body}</p>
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
