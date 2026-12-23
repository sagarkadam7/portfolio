import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { KNOWLEDGE, localAnswer, retrieve } from "../../data/knowledge.js";
import { openAskAgent } from "../../lib/askEvents.js";

const EXAMPLES = ["Who uses AED SmartX?", "Has he worked with RAG?", "How does the gate system work?"];

// Not a simulation: this runs the same search the site's assistant uses, on every keystroke.
function search(question) {
  const started = performance.now();
  const matches = retrieve(question, 3);
  const elapsed = performance.now() - started;
  return { matches, elapsed, answer: question.trim() ? localAnswer(question).text : "" };
}

export default function AskDemo() {
  const [question, setQuestion] = useState(EXAMPLES[0]);
  const { matches, elapsed, answer } = useMemo(() => search(question), [question]);
  const best = matches[0]?.score || 1;

  return (
    <div className="ak">
      <form
        className="ak-box"
        onSubmit={(event) => {
          event.preventDefault();
          if (question.trim()) openAskAgent(question);
        }}
      >
        <Search size={20} strokeWidth={2.2} aria-hidden="true" />
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={200}
          placeholder="Type a question about my work"
          aria-label="Type a question about my work"
          autoComplete="off"
          enterKeyHint="send"
        />
      </form>
      <div className="ak-examples">
        {EXAMPLES.map((example) => (
          <button key={example} type="button" aria-pressed={question === example} onClick={() => setQuestion(example)}>
            {example}
          </button>
        ))}
      </div>

      <div className="ak-out">
        <div className="ak-matches">
          <p className="ak-label">
            Best matches
            <span suppressHydrationWarning>
              {KNOWLEDGE.length} notes searched in {elapsed < 0.1 ? "under 0.1" : elapsed.toFixed(1)} ms
            </span>
          </p>
          <ol>
            {matches.map(({ chunk, score }) => (
              <li key={chunk.id}>
                <span>
                  {chunk.title}
                  <em>{score.toFixed(1)}</em>
                </span>
                <i style={{ transform: `scaleX(${score / best})` }} />
              </li>
            ))}
          </ol>
          {!matches.length && <p className="ak-none">No match, so it will not guess.</p>}
        </div>
        <div className="ak-answer" aria-live="polite">
          <p className="ak-label">Answer</p>
          <p>{answer || "Type a question and the answer appears here."}</p>
          {question.trim() && (
            <button type="button" onClick={() => openAskAgent(question)}>
              Continue in chat <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
