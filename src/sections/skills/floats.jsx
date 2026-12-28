// What rises above a layer while it is being read. Positions are in the plate's own 560 by 350
// drawing. Labels always face the reader, bars and pages are really standing in the model.
import { Check } from "lucide-react";
import { CLOSEST, LANDING, QUESTION } from "./notes.js";

const at = (x, y) => ({ left: `${x / 5.6}%`, top: `${y / 3.5}%` });

function Pin({ x, y, high = 7, on = true, n = 0, className = "", children }) {
  return (
    <div className={`sk-pin ${className}`} data-on={on} style={{ ...at(x, y), "--high": high, "--n": n }}>
      <span>{children}</span>
    </div>
  );
}

function Models() {
  return (
    <>
      <i className="sk-dot sk-dot--local" style={at(0, 0)} />
      <i className="sk-dot sk-dot--cloud" style={at(0, 0)} />
      <Pin x={166} y={60} high={6}>Runs on your own machine</Pin>
      <Pin x={504} y={150} high={12} n={2}>One app, any model</Pin>
    </>
  );
}

// What the plain search scored each note, and what it scored after a second, slower read.
const FOUND = [
  { cosine: 0.86, reread: 0.41 },
  { cosine: 0.84, reread: 0.96 },
  { cosine: 0.79, reread: 0.22 },
];

function Retrieval({ stage }) {
  const found = stage >= 2;
  const reranked = stage >= 3;
  const answered = stage >= 4;
  return (
    <>
      {LANDING.map((spot, i) => (
        <i
          key={spot.x}
          className="rag-chunk"
          data-gone={stage > 0}
          style={{ ...at(44, 30 + i * 50), "--n": i, "--dx": (spot.x - 124) / 10, "--dy": (spot.y - 50 - i * 50) / 10 }}
        />
      ))}
      <Pin x={204} y={104} high={7} on={stage === 0} n={2}>
        Overlap keeps sentences whole
      </Pin>
      <Pin x={LANDING[1].x} y={LANDING[1].y} high={9} on={stage === 1} n={3} className="sk-pin--code">
        [0.12, −0.48, 0.91, …]
      </Pin>
      {CLOSEST.map(({ x, y }, i) => {
        const score = reranked ? FOUND[i].reread : FOUND[i].cosine;
        const best = reranked && score > 0.9;
        return (
          <div key={x} className="rag-bar" data-best={best} style={{ ...at(x, y), "--tall": found ? score : 0.001, "--n": i }}>
            <i />
            <i />
            <i />
          </div>
        );
      })}
      {CLOSEST.map(({ x, y }, i) => {
        const score = reranked ? FOUND[i].reread : FOUND[i].cosine;
        return (
          <Pin key={x} x={x} y={y} high={score * 10.6 + 0.9} on={found && !answered} n={i + 1} className={`sk-pin--score ${reranked && score > 0.9 ? "is-best" : ""}`}>
            {score.toFixed(2)}
          </Pin>
        );
      })}
      <Pin x={QUESTION.x} y={QUESTION.y} high={17} on={found && !answered} className="sk-pin--ask">
        Who lets a visitor in?
      </Pin>
      <Pin x={QUESTION.x} y={QUESTION.y} high={15} on={answered} className="sk-pin--answer">
        <b>The host, with one tap.</b>
        <small>
          {stage === 5 && <Check size="1.1em" strokeWidth={3.4} />}
          {stage === 5 ? "Found in the notes, source shown" : "Source: GateSmartX"}
        </small>
      </Pin>
    </>
  );
}

function Agent() {
  return (
    <>
      <i className="sk-dot sk-dot--loop" style={at(0, 0)} />
      <Pin x={420} y={42} high={6}>Tool calls over MCP</Pin>
      <Pin x={52} y={226} high={3} n={3}>Stops for a yes</Pin>
    </>
  );
}

function Request() {
  return (
    <>
      <i className="sk-dot sk-dot--trip" style={at(0, 0)} />
      <Pin x={108} y={50} high={3}>A tap</Pin>
      <Pin x={280} y={50} high={3} n={2}>Rules checked</Pin>
      <Pin x={452} y={50} high={6} n={4}>Saved</Pin>
    </>
  );
}

function Speed() {
  return (
    <Pin x={280} y={196} high={13}>
      Mobile speed 55 to 99
    </Pin>
  );
}

const ABOVE = { llms: Models, rag: Retrieval, agents: Agent, app: Request, web: Speed };

export default function Floats({ id, stage }) {
  const Above = ABOVE[id];
  return (
    <div className="sk-floats">
      <Above stage={stage} />
    </div>
  );
}
