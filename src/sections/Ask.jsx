import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { answers } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import "./ask.css";

// Four questions people really ask, answered here. Anything else goes to the assistant, which only knows my notes.
export default function Ask() {
  const [at, setAt] = useState(0);
  const [own, setOwn] = useState("");
  const send = (event) => {
    event.preventDefault();
    if (!own.trim()) return;
    openAskAgent(own.trim());
    setOwn("");
  };

  return (
    <section id="ask" className="qa">
      <h2 className="section-title qa-title">Ask me anything.</h2>
      <div className="qa-list">
        {answers.map(({ q }, k) => (
          <button key={q} type="button" aria-pressed={k === at} onClick={() => setAt(k)}>
            {q}
          </button>
        ))}
      </div>
      {/* All four take the same space, so nothing moves when the answer changes. */}
      <div className="qa-answers" aria-live="polite">
        {answers.map(({ q, a }, k) => (
          <p key={q} data-on={k === at}>
            {a.split(" ").map((word, n) => (
              <span key={n} style={{ "--n": n }}>
                {word}{" "}
              </span>
            ))}
          </p>
        ))}
      </div>
      <form className="qa-own" onSubmit={send}>
        <label htmlFor="qa-own">Or ask your own. My AI answers from my notes.</label>
        <input id="qa-own" value={own} onChange={(event) => setOwn(event.target.value)} maxLength={200} placeholder="How did you build GateSmartX?" autoComplete="off" enterKeyHint="send" />
        <button type="submit" aria-label="Ask">
          <ArrowRight size={26} strokeWidth={1.8} />
        </button>
      </form>
    </section>
  );
}
