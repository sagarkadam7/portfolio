import { useState } from "react";
import { Calendar, Check, FileText, Send, Tag } from "lucide-react";
import { useNudge, useSteps } from "./useSteps.js";

const SAID = [
  ["We’re"],
  ["forty people,", 0],
  ["so if"],
  ["setup is quick,", 1],
  ["send me the price"],
  ["before Friday.", 2],
];
const FACTS = ["Team of 40", "Wants a quick setup", "Decides on Friday"];
const TOOLS = [
  { name: "Price list", did: "40 seats found", Icon: Tag },
  { name: "Setup guide", did: "Attached", Icon: FileText },
  { name: "Calendar", did: "Thursday is free", Icon: Calendar },
];
const BARS = Array.from({ length: 34 }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61)));

// The call, three facts, three tools, the draft, then it waits.
const BEATS = [300, 1500, 480, 480, 700, 850, 850, 850, 1500];
const ASKED = BEATS.length;

export default function AgentDemo({ playing }) {
  const [step] = useSteps(playing, BEATS);
  const [answer, setAnswer] = useState(null); // "sent" or "held"
  const asked = step >= ASKED;
  useNudge(playing && asked && !answer, () => setAnswer("sent"));
  const facts = Math.max(0, step - 1);
  const tool = step - 5; // the tool being used right now
  const doing = answer === "sent" ? "Sent" : answer ? "Holding" : asked ? "Waiting for you" : step >= 8 ? "Writing" : step >= 5 ? "Using tools" : step >= 2 ? "Understanding" : "Listening";

  return (
    <div className="ag" data-step={step} data-answer={answer}>
      <section className="ag-call">
        <header>
          <i aria-hidden="true" /> Live call, Asha at Lotus Retail
        </header>
        <div className="ag-wave" data-live={step < 5} aria-hidden="true">
          {BARS.map((height, i) => (
            <i key={i} style={{ "--h": height, "--n": i }} />
          ))}
        </div>
        <p data-on={step >= 1}>
          {SAID.map(([words, fact], i) => (
            <span key={words} className="ag-said" style={{ "--n": i }} data-fact={fact !== undefined && facts > fact}>
              {words}{" "}
            </span>
          ))}
        </p>
      </section>

      <ul className="ag-facts">
        {FACTS.map((fact, i) => (
          <li key={fact} data-on={facts > i}>
            {fact}
          </li>
        ))}
      </ul>

      <div className="ag-core" data-busy={playing && !asked && step > 0} role="status">
        <span aria-hidden="true" />
        <b>{doing}</b>
      </div>

      <ul className="ag-tools">
        {TOOLS.map(({ name, did, Icon }, i) => (
          <li key={name} data-state={tool > i ? "done" : tool === i ? "busy" : "idle"} style={{ "--n": i }}>
            <span className="ag-wire" aria-hidden="true">
              <i />
            </span>
            <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
            <p>
              <b>{name}</b>
              <span>{tool > i ? did : tool === i ? "Calling" : "Tool"}</span>
            </p>
          </li>
        ))}
      </ul>

      <section className="ag-mail" data-on={step >= 8}>
        <header>
          <span>To Asha, Lotus Retail</span>
          <b>Price for your team of 40</b>
        </header>
        <p>
          {["Hi Asha, here is the price for", "40 people, with the setup guide.", "Can we talk on Thursday,", "before you decide on Friday?"].map((line, i) => (
            <span key={line} style={{ "--n": i }}>
              {line}{" "}
            </span>
          ))}
        </p>
        <div className="ag-ask">
          {!answer && (
            <>
              <button type="button" className="ag-yes" disabled={!asked} onClick={() => setAnswer("sent")}>
                <Send size={16} strokeWidth={2.4} aria-hidden="true" /> Approve and send
              </button>
              <button type="button" disabled={!asked} onClick={() => setAnswer("held")}>
                Hold
              </button>
            </>
          )}
          {answer === "held" && <p>Held. Nothing was sent.</p>}
        </div>
      </section>
      {answer === "sent" && (
        <p className="ag-done" role="status">
          <Check size={22} strokeWidth={3} aria-hidden="true" /> Sent, because you said yes.
        </p>
      )}
    </div>
  );
}
