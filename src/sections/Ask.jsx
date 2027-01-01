import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { questions } from "../data/content.js";
import { NOTES, passage, search } from "../data/knowledge.js";
import { askClaude } from "../lib/askClaude.js";
import { ASK_EVENT, openAsk } from "../lib/askEvents.js";
import { prefersReducedMotion } from "../lib/device.js";
import "./ask.css";

const LINK = /^(https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.]+|(?:[\w-]+\.)+(?:com|in|ai|app|net|dev)(?:\/\S*)?)$/;
const EDGES = /^([("“]*)(.*?)([)”",.;:!?]*)$/;
const hrefFor = (text) => (text.startsWith("http") ? text : text.includes("@") ? `mailto:${text}` : `https://${text}`);

// Turns the addresses in an answer into links.
function Linked({ text }) {
  return text
    .replace(/\*\*/g, "")
    .replace(/'/g, "’")
    .split(/(\s+)/)
    .map((word, n) => {
      const [, open, core, close] = word.match(EDGES) ?? [null, "", word, ""];
      if (!LINK.test(core)) return word;
      const href = hrefFor(core);
      return (
        <span key={n}>
          {open}
          <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
            {core}
          </a>
          {close}
        </span>
      );
    });
}

// The note, with the sentence that answers the question marked.
function Note({ text, terms, lead }) {
  const [before, found, after] = passage(text, terms, lead);
  return (
    <>
      <Linked text={before} /> {found && <mark style={{ "--long": found.length }}><Linked text={found} /></mark>} <Linked text={after} />
    </>
  );
}

const turnFor = (question, before) => {
  const { answer, notes, count, terms } = search(question, before);
  const miss = Boolean(answer.miss);
  if (answer.hello) return { text: answer.text, hello: true, source: null, others: [], notes: [], count: 0, terms: [] };
  return { text: answer.text, miss, source: miss ? null : (notes[0] ?? null), others: miss ? notes.slice(0, 2) : notes.slice(1, 3), notes, count, terms: miss ? [] : terms };
};
const FIRST = turnFor(questions[0]);

/**
 * My notes as a file of sheets. Typing searches them on every key: the sheets that have your words come up.
 * Asking takes the best one out and lays it in front, with your words marked. Nothing in it is acted out.
 */
export default function Ask() {
  const [draft, setDraft] = useState("");
  const [asked, setAsked] = useState(questions[0]);
  const [turn, setTurn] = useState(FIRST);
  const [written, setWritten] = useState(null); // what Claude writes, when it is switched on
  const [count, setCount] = useState(0);
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const sheetRef = useRef(null);
  const typing = useRef(0);
  const talk = useRef({ said: [], stop: null });
  const turnRef = useRef(turn);
  turnRef.current = turn;

  // What is up in the file: what you are typing, or what the answer on top came from.
  const searching = draft.trim().length > 1 && draft !== asked;
  const live = useMemo(() => (searching ? search(draft, turn.source) : turn), [draft, searching, turn]);

  const ask = useCallback((raw) => {
    const question = raw.trim().slice(0, 200);
    if (!question) return;
    clearInterval(typing.current);
    talk.current.stop?.abort();
    const next = turnFor(question, turnRef.current.source);
    setDraft(question);
    setAsked(question);
    setTurn(next);
    setWritten(null);
    setCount((n) => n + 1);
    if (!__CLAUDE__) return;
    const stop = new AbortController();
    const said = [...talk.current.said, { role: "user", content: question }].slice(-7);
    talk.current = { said, stop };
    setWritten("");
    let whole = "";
    const write = (text) => {
      whole = text;
      if (!stop.signal.aborted) setWritten(text);
    };
    askClaude(said, write, stop.signal).then((done) => {
      if (stop.signal.aborted) return;
      if (!done) setWritten(null);
      talk.current.said = [...said, { role: "assistant", content: done ? whole : next.text }];
    });
  }, []);

  // A ready question is typed in, so you see the file being searched on the way.
  const type = useCallback(
    (question) => {
      clearInterval(typing.current);
      if (prefersReducedMotion()) return ask(question);
      let at = 0;
      setDraft("");
      typing.current = setInterval(() => {
        at += 2;
        if (at >= question.length) return ask(question);
        setDraft(question.slice(0, at));
      }, 28);
    },
    [ask],
  );

  useEffect(() => {
    let arriving = 0;
    const onAsk = ({ detail }) => {
      if (!detail.question) return inputRef.current.focus({ preventScroll: true });
      // Coming from further up the page: wait until the file is there to be seen.
      const far = Math.abs(fileRef.current.getBoundingClientRect().top) > window.innerHeight;
      clearInterval(typing.current);
      arriving = setTimeout(type, far ? 800 : 0, detail.question);
    };
    const onKey = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      openAsk();
    };
    window.addEventListener(ASK_EVENT, onAsk);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(arriving);
      clearInterval(typing.current);
      window.removeEventListener(ASK_EVENT, onAsk);
      window.removeEventListener("keydown", onKey);
    };
  }, [type]);

  // The sheet comes out of its own place in the file and is laid in front.
  useLayoutEffect(() => {
    if (!count) return;
    const sheet = sheetRef.current;
    const calm = prefersReducedMotion();
    sheet.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" }); // on a short phone
    if (calm) return;
    const place = fileRef.current.querySelector("[data-rank='0']");
    const from = place ? place.getBoundingClientRect().top - sheet.getBoundingClientRect().top : 60;
    const moves = place
      ? [
          { transform: `translate3d(0, ${from}px, 0) scale(0.94)`, opacity: 0 },
          { transform: `translate3d(0, ${from - 26}px, 0) scale(0.95)`, opacity: 1, offset: 0.34, easing: "cubic-bezier(0.5, 0, 0.1, 1)" },
          { transform: "none", opacity: 1 },
        ]
      : [{ transform: "translate3d(0, 60px, 0)", opacity: 0 }, { transform: "none", opacity: 1 }];
    sheet.animate(moves, { duration: place ? 760 : 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [count]);

  // A sheet can also be taken out by hand.
  const open = (note) => {
    clearInterval(typing.current);
    talk.current.stop?.abort();
    setDraft("");
    setAsked("");
    setWritten(null);
    setTurn({ text: note.text, miss: false, source: note, others: [], notes: [note], count: 1, terms: [] });
    setCount((n) => n + 1);
  };
  const { source } = turn;

  return (
    <section id="ask" className="qa">
      <div className="qa-say">
        {/* The headline is the field: "anything." makes room for your question. */}
        <h2 className="qa-name">Ask me anything.</h2>
        <form
          ref={formRef}
          className="section-title qa-title"
          data-size={draft.length > 52 ? "small" : draft ? "typed" : "empty"}
          onSubmit={(event) => {
            event.preventDefault();
            ask(draft);
            // On a phone the keyboard goes away, so the answer is there to read.
            if (window.matchMedia("(pointer: coarse)").matches) inputRef.current.blur();
          }}
        >
          <label htmlFor="qa-own" className="qa-me" aria-hidden="true">
            Ask me
          </label>
          <div className="qa-own">
            <span className="qa-any" aria-hidden="true">
              anything.
            </span>
            <i className="qa-caret" aria-hidden="true" />
            <textarea
              ref={inputRef}
              id="qa-own"
              rows={1}
              value={draft}
              onChange={(event) => {
                clearInterval(typing.current);
                setDraft(event.target.value.replace(/\n/g, " "));
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                formRef.current.requestSubmit();
              }}
              onFocus={(event) => event.target.select()}
              maxLength={160}
              aria-label="Your question"
              aria-describedby="qa-found"
              autoComplete="off"
              enterKeyHint="search"
            />
            <button type="submit" aria-label="Ask">
              <ArrowRight strokeWidth={2} />
            </button>
          </div>
        </form>
        <p id="qa-found" className="qa-found">
          {(searching || count) && !live.hello ? (live.count ? `Found in ${live.count} of my ${NOTES.length} notes.` : searching ? `Looking in ${NOTES.length} notes.` : `Not in any of my ${NOTES.length} notes.`) : `It looks in ${NOTES.length} notes I wrote, nowhere else.`}
        </p>
        <ul className="qa-list">
          {questions.map((question) => (
            <li key={question}>
              <button type="button" aria-pressed={question === asked} onClick={() => type(question)}>
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="qa-file">
        <div ref={fileRef} className="qa-tabs" aria-hidden="true">
          {NOTES.map((note, k) => {
            const rank = live.notes.indexOf(note);
            return (
              <div key={note.id} className="qa-tab" data-rank={rank < 0 ? undefined : rank} style={{ "--k": k, "--c4": k % 4, "--c3": k % 3, "--shade": `${Math.round((k / NOTES.length) * 100)}%` }}>
                <span onClick={() => open(note)}>{note.tab}</span>
              </div>
            );
          })}
        </div>
        <article ref={sheetRef} className="qa-sheet" aria-live="polite" aria-busy={written === ""}>
          <h3>{turn.miss ? "No note about that" : (source?.title ?? "Hello")}</h3>
          <p key={count}>{written === "" ? "Reading this note…" : written ? <Linked text={written} /> : <Note text={turn.text} terms={turn.terms} lead={source?.id === "about"} />}</p>
          <footer>
            {source && (
              <a href={source.link?.href ?? source.section} {...(source.link?.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>
                {source.link?.label ?? "Show me on this page"} <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}
            {turn.others.length > 0 && (
              <p>
                {turn.miss ? "Closest:" : "Also found:"}
                {turn.others.map((note) => (
                  <button key={note.id} type="button" onClick={() => open(note)}>
                    {note.tab}
                  </button>
                ))}
              </p>
            )}
          </footer>
        </article>
      </div>
    </section>
  );
}
