import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import PulseName from "../pulse/PulseName.jsx";
import Word from "../pulse/Word.jsx";
import { useOpening } from "../pulse/useOpening.js";
import "../pulse/pulse.css";

// Each line rises out of its own mask, so the lines are set by hand.
function Lines({ children }) {
  return (
    <p className="pl-big">
      {children.map((line, i) => (
        <span key={line} className="pl-row" style={{ "--i": i }}>
          <span>{line} </span>
        </span>
      ))}
    </p>
  );
}

export default function Hero() {
  const rootRef = useRef(null);
  useOpening(rootRef);

  return (
    <section id="top" ref={rootRef} className="pulse">
      <div className="pulse-stage" data-step="0">
        <div className="pl-cover">
          <img
            className="pl-me"
            src="/img/sagar-studio.webp"
            srcSet="/img/sagar-studio-560.webp 560w, /img/sagar-studio.webp 885w"
            sizes="(max-width: 767px) 92vw, 62svh"
            alt="Sagar Kadam"
            width="885"
            height="1096"
            fetchPriority="high"
          />
          <p className="pl-copy">
            My software keeps defibrillators ready at Marriott, Hyatt and Oberoi hotels.
          </p>
          <PulseName />
          <div className="pl-base">
            <h1>
              <span className="sr-only">Sagar Kadam, </span>AI Full Stack Engineer
            </h1>
            <p>I lead six products at Think Health. One runs the gate at ten five-star hotels.</p>
            <div className="pl-go">
              <a data-magnetic href="#demos">
                Try what I built <SwapIcon icon={ArrowDown} axis="vertical" />
              </a>
              <a href="#contact">Talk to me</a>
            </div>
          </div>
        </div>

        <div className="pl-story">
          <span className="pl-line" aria-hidden="true" />
          <p className="pl-clock" aria-hidden="true">
            0:00
          </p>
          <div className="pl-beat">
            <Lines>{["When a heart stops,", "the clock starts."]}</Lines>
            <p className="pl-small">
              Every minute without CPR or a shock, the chance of survival falls by 7 to 10%.{" "}
              <cite>American Heart Association</cite>
            </p>
          </div>
          <div className="pl-beat">
            <Lines>{["There's a defibrillator", "on the wall.", "Will it work?"]}</Lines>
            <p className="pl-small">Batteries run down. Pads expire. Usually nobody finds out until someone needs it.</p>
          </div>
          <div className="pl-beat">
            <Lines>{["I built the AI", "that answers that."]}</Lines>
            <p className="pl-small">AED Inspect reads six photos and tells you in three minutes.</p>
          </div>
          <div className="pl-ready">
            <span className="sr-only">Ready.</span>
            <Word text="READY" />
          </div>
        </div>
      </div>
    </section>
  );
}
