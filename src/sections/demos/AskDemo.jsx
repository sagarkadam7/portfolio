import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { KNOWLEDGE, localAnswer, retrieve } from "../../data/knowledge.js";
import { openAskAgent } from "../../lib/askEvents.js";

const EXAMPLES = ["What has Sagar built with agents?", "How does the gate system work?", "Has Sagar worked with RAG?"];
const SHOWN = 3;

// Loose paper: the same tilt every time, so nothing jumps between renders.
const tilt = KNOWLEDGE.map((_, i) => ((i * 37) % 11) - 5);

function search(question) {
  const started = performance.now();
  const matches = retrieve(question, SHOWN);
  return { matches, elapsed: performance.now() - started };
}

// Not a simulation: every keystroke runs the same search the site's assistant uses, and the
// notes move to where it ranked them.
export default function AskDemo({ playing }) {
  const [question, setQuestion] = useState("");
  const [settled, setSettled] = useState("");
  const [example, setExample] = useState(0);
  const [mine, setMine] = useState(false); // the visitor has taken over
  const { matches, elapsed } = useMemo(() => search(question), [question]);
  const answer = useMemo(() => (settled ? localAnswer(settled) : null), [settled]);
  const best = matches[0]?.score || 1;
  const place = new Map(matches.map(({ chunk, score }, index) => [chunk.id, { index, share: score / best }]));

  // Until someone types, the questions type themselves.
  useEffect(() => {
    if (!playing || mine) return undefined;
    const goal = EXAMPLES[example];
    const next = () => {
      if (question === goal) {
        if (example === EXAMPLES.length - 1) return;
        setExample(example + 1);
        setQuestion("");
      } else setQuestion(goal.slice(0, question.length + 1));
    };
    const timer = setTimeout(next, question === goal ? 4600 : question ? 42 : 500);
    return () => clearTimeout(timer);
  }, [playing, mine, question, example]);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(question.trim()), question ? 260 : 0);
    return () => clearTimeout(timer);
  }, [question]);

  const ask = (text) => {
    setMine(true);
    setQuestion(text);
  };

  return (
    <div className="rg">
      <form
        className="rg-box"
        onSubmit={(event) => {
          event.preventDefault();
          if (question.trim()) openAskAgent(question);
        }}
      >
        <Search size={22} strokeWidth={2.4} aria-hidden="true" />
        <input
          value={question}
          onFocus={() => setMine(true)}
          onChange={(event) => ask(event.target.value)}
          maxLength={200}
          placeholder="Ask about my work"
          aria-label="Ask about my work"
          autoComplete="off"
          enterKeyHint="send"
        />
      </form>
      <div className="rg-chips">
        {EXAMPLES.map((text) => (
          <button key={text} type="button" aria-pressed={question === text} onClick={() => ask(text)}>
            {text}
          </button>
        ))}
      </div>

      <div className="rg-field" data-found={matches.length > 0}>
        <ul>
          {KNOWLEDGE.map(({ id, title }, i) => {
            const match = place.get(id);
            return (
              <li
                key={id}
                data-match={match ? "" : undefined}
                aria-hidden={!match}
                style={{ "--col": i % 4, "--line": Math.floor(i / 4), "--tilt": `${tilt[i]}deg`, "--rank": match?.index, "--share": match?.share ?? 0 }}
              >
                <span>{title}</span>
                <i />
              </li>
            );
          })}
        </ul>
        <p>
          {KNOWLEDGE.length} notes searched in {elapsed < 0.1 ? "under 0.1" : elapsed.toFixed(1)} ms
        </p>
      </div>

      <div className="rg-answer" aria-live="polite">
        {answer ? (
          <>
            <p key={settled}>
              {answer.text.split(" ").map((word, i) => (
                <span key={i} style={{ "--n": Math.min(i, 60) }}>
                  {word}{" "}
                </span>
              ))}
            </p>
            <div>
              <button type="button" onClick={() => openAskAgent(settled)}>
                Continue in chat <ArrowUpRight size={16} strokeWidth={2.6} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <p className="rg-idle">The answer is built from these notes, and nothing else.</p>
        )}
      </div>
    </div>
  );
}
