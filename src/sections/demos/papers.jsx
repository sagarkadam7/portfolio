import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { KNOWLEDGE, localAnswer, retrieve } from "../../data/knowledge.js";
import { openAskAgent } from "../../lib/askEvents.js";
import { useNudge, usePress, useSteps } from "./useSteps.js";
import { QR_PATH } from "./qr.js";

const Tick = ({ on = true }) => (
  <svg className="pp-tick" data-on={on} viewBox="0 0 20 16" aria-hidden="true">
    <path pathLength="1" d="M2 9.2C4.2 10.6 6 12.6 7.4 14.6 9.6 9.4 13 4.8 18.4 1.6" />
  </svg>
);
const Head = ({ title, corner }) => (
  <header>
    <h4>{title}</h4>
    {corner}
  </header>
);

/* ---------- 1. the gate: a visitor slip, and the message on the host's phone ---------- */
const GATE = [500, 600, 600, 700];
const time = (date) => date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

function GatePaper({ stage, playing, corner }) {
  const [step] = useSteps(playing, GATE);
  const [answer, setAnswer] = useState(null); // "open" or "no"
  const [inside, setInside] = useState(3);
  const [till] = useState(() => time(new Date(Math.ceil(Date.now() / 18e5) * 18e5 + 36e5)));
  const asked = step >= GATE.length;
  const reply = (word) => asked && !answer && setAnswer(word);
  useNudge(playing && asked && !answer, () => reply("open"));
  usePress(stage, playing, (what) => what === "gate" && reply("open"));
  useEffect(() => stage.set({ gate: answer ?? (asked ? "ask" : "shut") }), [stage, asked, answer]);
  useEffect(() => {
    if (answer !== "open") return undefined;
    const timer = setTimeout(() => setInside(4), 4300); // Ravi walks in first
    return () => clearTimeout(timer);
  }, [answer]);

  return (
    <>
      <section className="pp gt-slip">
        <Head title="Visitor slip" corner={corner} />
        <p className="pp-big">Ravi Kumar</p>
        <p>Meridian Interiors, to meet Priya Shah</p>
        <dl className="gt-checks">
          {[["Mobile", "98••• ••210"], ["Photo", "Taken at the gate"], ["Aadhaar", "•••• •••• 4821"]].map(([name, value], i) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
              <Tick on={step > i} />
            </div>
          ))}
        </dl>
        <p className="gt-inside">
          Inside now <b>{inside}</b>
        </p>
        {answer && <span className="pp-stamp" data-bad={answer === "no"}>{answer === "open" ? "Let in" : "Declined"}</span>}
      </section>
      {answer === "open" ? (
        <section className="pp gt-pass" role="status">
          <div>
            <h4>Visitor pass P-14</h4>
            <p>The gate is open.</p>
            <p>Valid till {till}</p>
          </div>
          <svg viewBox="0 0 29 29" role="img" aria-label="QR code" shapeRendering="crispEdges">
            <path d={QR_PATH} fill="currentColor" />
          </svg>
        </section>
      ) : (
        <section className="gt-phone" role="status">
          <p className="gt-app">WhatsApp, on Priya’s phone</p>
          <p className="gt-text">{asked ? "Ravi Kumar from Meridian Interiors is at the gate to meet you." : "Checking Ravi in at the gate…"}</p>
          {answer === "no" ? (
            <p className="gt-text gt-mine">Decline. The gate stays shut.</p>
          ) : (
            <div className="pp-do">
              <button type="button" className="is-yes" disabled={!asked} onClick={() => reply("open")}>Let Ravi in</button>
              <button type="button" disabled={!asked} onClick={() => reply("no")}>Decline</button>
            </div>
          )}
        </section>
      )}
    </>
  );
}

/* ---------- 2. the agent: a telephone message, and the letter it drafts ---------- */
const SAID = [["We’re"], ["forty people,", 0], ["so if"], ["setup is quick,", 1], ["send me the price"], ["before Friday.", 2]];
const TOOLS = [["Price list", "40 seats found"], ["Setup guide", "Attached"], ["Calendar", "Thursday is free"]];
const CALL = [400, 1700, 450, 450, 700, 800, 800, 800, 900];

function CallPaper({ stage, playing, corner }) {
  const [step] = useSteps(playing, CALL);
  const [answer, setAnswer] = useState(null); // "sent" or "held"
  const asked = step >= CALL.length;
  const reply = (word) => asked && !answer && setAnswer(word);
  useNudge(playing && asked && !answer, () => reply("sent"));
  usePress(stage, playing, (what) => what === "letter" && reply("sent"));
  useEffect(() => {
    stage.set({
      voice: step >= 1 && step < 5 ? 1 : 0,
      tools: TOOLS.map((_, i) => (step === 5 + i ? 1 : step > 5 + i ? 0.72 : 0)),
      letter: step < 8 ? null : answer === "sent" ? "sent" : "ready",
    });
  }, [stage, step, answer]);

  return (
    <>
      <section className="pp ag-note">
        <Head title="Telephone message" corner={corner} />
        <p>From Asha, Lotus Retail</p>
        <blockquote data-on={step >= 1}>
          {SAID.map(([words, fact], i) => (
            <span key={words} style={{ "--n": i }} data-fact={fact !== undefined && step > fact + 1}>{words} </span>
          ))}
        </blockquote>
        <ul className="ag-tools">
          {TOOLS.map(([name, did], i) => (
            <li key={name} data-on={step >= 5 + i}>
              <span><Tick on={step > 5 + i} /></span>
              <b>{name}</b>
              <span>{step > 5 + i ? did : ""}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="pp ag-letter" data-on={step >= 8} inert={step < 8}>
        <header>
          <h4>To Asha</h4>
          <span role="status">{answer === "sent" ? "Sent, because you said yes" : answer ? "Held. Nothing was sent" : "Draft, not sent"}</span>
        </header>
        <p>Here is the price for 40 people, with the setup guide. Can we talk on Thursday, before you decide?</p>
        {!answer && (
          <div className="pp-do">
            <button type="button" className="is-yes" disabled={!asked} onClick={() => reply("sent")}>Approve and send</button>
            <button type="button" disabled={!asked} onClick={() => reply("held")}>Hold</button>
          </div>
        )}
        {answer === "sent" && <span className="pp-stamp">Sent</span>}
      </section>
    </>
  );
}

/* ---------- 3. AI vision: an inspection tag ---------- */
// `from` and `to` are the corners of each part in the hotel, in metres.
const PARTS = [
  { name: "Status light", reads: "Green", from: [13.33, 2.84, 2.09], to: [13.41, 2.84, 2.01] },
  { name: "Serial number", reads: "B21C-04417", from: [13.25, 2.84, 1.972], to: [13.42, 2.84, 1.918] },
  { name: "Pads expire", reads: "Aug 2029", bad: "Mar 2025", from: [13.55, 2.9, 1.875], to: [13.74, 2.9, 1.76] },
  { name: "Battery until", reads: "Nov 2030", from: [13.26, 2.84, 1.852], to: [13.41, 2.84, 1.8] },
  { name: "Battery", reads: "Fitted", from: [13.25, 2.84, 1.892], to: [13.42, 2.84, 1.79] },
  { name: "Pads plug", reads: "Connected", from: [13.35, 2.82, 2.02], to: [13.43, 2.82, 1.97] },
];
const TAG = [1100, ...PARTS.map(() => 950), 400];

function TagPaper({ stage, playing, corner }) {
  const [step, setStep] = useSteps(playing, TAG);
  const [expired, setExpired] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const done = step >= TAG.length;
  const swap = () => {
    if (!done) return;
    setSwapped(true);
    setExpired(!expired);
    setStep(1);
  };
  useNudge(playing && done && !swapped, swap, 5200); // left alone, it shows the other ending too
  usePress(stage, playing, (what) => what === "cabinet" && swap());
  useEffect(() => stage.set({ expired }), [stage, expired]);
  useEffect(() => {
    if (!playing) return undefined;
    stage.set({ scan: 0 });
    return () => {
      stage.set({ scan: null });
      stage.look(null);
    };
  }, [stage, playing]);
  useEffect(() => {
    if (!playing) return;
    const part = done ? expired && PARTS[2] : PARTS[step - 1];
    const bad = expired && part?.bad;
    stage.look(part ? { ...part, reads: bad || part.reads, bad: Boolean(bad) } : null);
  }, [stage, playing, step, done, expired]);

  return (
    <section className="pp vi">
      <Head title="Inspection tag" corner={corner} />
      <dl>
        {PARTS.map(({ name, reads, bad }, i) => {
          const wrong = expired && bad;
          return (
            <div key={name} data-on={step > i + 1} data-bad={Boolean(wrong)}>
              <dt>{name}</dt>
              <dd>{step > i ? wrong || reads : ""}</dd>
            </div>
          );
        })}
      </dl>
      <div className="vi-verdict" role="status" data-bad={expired}>
        <b>{done ? (expired ? "Not ready" : "Ready to use") : `Photo ${Math.max(1, Math.min(6, step))} of 6`}</b>
        <span>{done ? (expired ? "The light is green, but the pads expired in March 2025." : "All six checks passed.") : "Reading the label"}</span>
      </div>
      <div className="pp-do">
        <button type="button" disabled={!done} onClick={swap}>{expired ? "Put good pads back" : "Slip in expired pads"}</button>
      </div>
    </section>
  );
}

/* ---------- 4. RAG: the real search, on a card ---------- */
const EXAMPLES = ["What has Sagar built with agents?", "How does the gate system work?", "Has Sagar worked with RAG?"];

function EnquiryPaper({ stage, playing, corner }) {
  const [question, setQuestion] = useState("");
  const [example, setExample] = useState(0);
  const [mine, setMine] = useState(false); // the visitor has taken over
  const [drawer, setDrawer] = useState(null); // opened by hand
  const { matches, elapsed } = useMemo(() => {
    const from = performance.now();
    return { matches: retrieve(question, 3), elapsed: performance.now() - from };
  }, [question]);
  const note = drawer === null ? null : KNOWLEDGE[drawer];
  const answer = useMemo(() => (question.trim().length > 5 ? localAnswer(question).text : ""), [question]);

  // Until someone types, the questions type themselves.
  useEffect(() => {
    if (!playing || mine) return undefined;
    const goal = EXAMPLES[example];
    const whole = question === goal;
    if (whole && example === EXAMPLES.length - 1) return undefined;
    const timer = setTimeout(() => {
      if (whole) setExample(example + 1);
      setQuestion(whole ? "" : goal.slice(0, question.length + 1));
    }, whole ? 5200 : question ? 42 : 500);
    return () => clearTimeout(timer);
  }, [playing, mine, question, example]);

  useEffect(() => {
    const best = matches[0]?.score || 1;
    stage.set({
      drawers: drawer === null ? Object.fromEntries(matches.map(({ chunk, score }) => [KNOWLEDGE.findIndex(({ id }) => id === chunk.id), score / best])) : { [drawer]: 1 },
    });
  }, [stage, matches, drawer]);
  usePress(stage, playing, (what) => {
    if (!what.startsWith("drawer") || !KNOWLEDGE[+what.slice(6)]) return false;
    setMine(true);
    setDrawer(+what.slice(6));
    return true;
  });
  const ask = (text) => {
    setMine(true);
    setDrawer(null);
    setQuestion(text);
  };

  return (
    <section className="pp rg">
      <Head title="Enquiry card" corner={corner} />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (question.trim()) openAskAgent(question);
        }}
      >
        <Search size={18} strokeWidth={2.2} aria-hidden="true" />
        <input className="rg-in" value={question} onFocus={() => setMine(true)} onChange={(event) => ask(event.target.value)} maxLength={200} placeholder="Ask about my work" aria-label="Ask about my work" autoComplete="off" enterKeyHint="send" />
      </form>
      <p className="rg-found">
        {note ? `Drawer: ${note.title}` : matches.length ? `${matches.length} of ${KNOWLEDGE.length} drawers opened in ${elapsed < 0.1 ? "under 0.1" : elapsed.toFixed(1)} ms` : `${KNOWLEDGE.length} drawers, each one a note I wrote`}
      </p>
      <p className="rg-answer" aria-live="polite" tabIndex={0} data-lenis-prevent="">
        {note?.text || answer || "Type a question, or press a drawer. The answer comes from these notes and nothing else."}
      </p>
      <div className="rg-more">
        {EXAMPLES.filter((text) => text !== question).slice(0, 2).map((text) => (
          <button key={text} type="button" onClick={() => ask(text)}>{text}</button>
        ))}
      </div>
      <div className="pp-do">
        <button type="button" className="is-yes" onClick={() => openAskAgent(note ? `Tell me about ${note.title}` : question)}>
          Continue in chat <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/* ---------- 5. live apps: the roll call ---------- */
const PEOPLE = 52;
const [FIRST, TOTAL] = [148, 192]; // seconds: when the replies stop, and 3 min 12 s, the drill on the product page
const clock = (seconds) => `${Math.floor(seconds / 60)} min ${String(Math.floor(seconds % 60)).padStart(2, "0")} s`;

function RollPaper({ stage, playing, corner }) {
  const [phase, setPhase] = useState("calm"); // calm, moving, missing, helping, safe
  const [safe, setSafe] = useState(0);
  const timeRef = useRef(null);
  const shown = useRef(0);

  // This paper owns the drill: when it goes, everybody is back inside.
  useEffect(() => () => {
    stage.set({ mood: "dusk" });
    stage.crowd?.calm();
  }, [stage]);

  useEffect(() => {
    if (!playing || phase === "calm" || phase === "safe") return undefined;
    const timer = setInterval(() => {
      const { crowd } = stage;
      if (!crowd) return;
      // Where the hotel isn't running, the people still are.
      if (stage.calm) for (let n = 0; n < 1500 && crowd.state.safe < (phase === "helping" ? PEOPLE : PEOPLE - 2); n += 1) crowd.step(1 / 30);
      else if (!stage.hotel) for (let n = 0; n < 3; n += 1) crowd.step(1 / 30);
      const { state } = crowd;
      setSafe(state.safe);
      // The drill's own clock runs faster than what you see.
      const goal = state.safe === PEOPLE ? TOTAL : state.help !== null ? Math.min(TOTAL - 1, FIRST + (state.now - state.help) * 4) : state.safe >= PEOPLE - 2 ? FIRST : Math.min(FIRST, (state.now - state.alarm) * 10);
      shown.current = Math.max(shown.current, goal);
      if (timeRef.current) timeRef.current.textContent = clock(shown.current);
      if (state.safe === PEOPLE) setPhase("safe");
      else if (phase === "moving" && state.safe === PEOPLE - 2) setPhase("missing");
      stage.redraw?.();
    }, 100);
    return () => clearInterval(timer);
  }, [stage, playing, phase]);
  useEffect(() => {
    if (phase !== "safe") return undefined;
    const timer = setTimeout(() => stage.set({ mood: "dawn" }), stage.calm ? 0 : 3200); // the word first, then the morning
    return () => clearTimeout(timer);
  }, [stage, phase]);

  const alert = () => {
    if (phase !== "calm" || !stage.crowd) return;
    stage.crowd.alert();
    stage.set({ mood: "alarm" });
    setPhase("moving");
  };
  const help = () => {
    if (phase !== "missing") return;
    stage.crowd.help();
    setPhase("helping");
  };
  useNudge(playing && phase === "calm", alert);
  useNudge(playing && phase === "missing", help, 5000);
  usePress(stage, playing, (what) => what === "hotel" && (phase === "calm" ? alert() : help()));

  return (
    <section className="pp ev">
      <Head title="Roll call" corner={corner} />
      <p className="ev-count">
        <b>{phase === "calm" ? PEOPLE : safe}</b>
        <span>
          {phase === "calm" ? "people inside" : `of ${PEOPLE} safe`}
          <span ref={timeRef}>0 min 00 s</span>
        </span>
      </p>
      <div className="ev-boxes" aria-hidden="true">
        {Array.from({ length: PEOPLE }, (_, i) => (
          <i key={i} data-on={i < safe} />
        ))}
      </div>
      <div className="ev-say" role="status">
        {phase === "moving" && "Alert sent on WhatsApp. Each light is a phone that replied SAFE."}
        {phase === "helping" && "Imran, first aider, is on the way to them."}
        {phase === "safe" && "Everyone is out. Nobody had to install an app."}
        {phase === "calm" && "One tap reaches every phone in the building."}
        {phase === "missing" && "Two people have not replied."}
      </div>
      {(phase === "calm" || phase === "missing") && (
        <div className="pp-do">
          <button type="button" className={phase === "calm" ? "is-alarm" : "is-yes"} onClick={phase === "calm" ? alert : help}>{phase === "calm" ? "Send the alert" : "Send Imran to find them"}</button>
        </div>
      )}
    </section>
  );
}

const papers = { gate: GatePaper, agent: CallPaper, inspect: TagPaper, ask: EnquiryPaper, evacuate: RollPaper };

export default function Paper({ id, ...rest }) {
  const Front = papers[id];
  return <Front {...rest} />;
}
