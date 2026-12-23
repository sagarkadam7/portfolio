import { useState } from "react";
import { Check, X } from "lucide-react";
import { useSteps } from "./useSteps.js";

// A real code: it opens the contact section of this site.
const QR_PATH =
  "M0 0h7v1h-7zM10 0h1v1h-1zM12 0h4v1h-4zM17 0h3v1h-3zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM10 1h1v1h-1zM13 1h5v1h-5zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM12 2h2v1h-2zM15 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h1v1h-1zM14 3h2v1h-2zM17 3h1v1h-1zM19 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h1v1h-1zM15 4h6v1h-6zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h2v1h-2zM11 5h2v1h-2zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h3v1h-3zM14 7h1v1h-1zM16 7h1v1h-1zM0 8h5v1h-5zM6 8h4v1h-4zM11 8h1v1h-1zM17 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM27 8h1v1h-1zM0 9h1v1h-1zM2 9h1v1h-1zM5 9h1v1h-1zM8 9h1v1h-1zM10 9h1v1h-1zM12 9h4v1h-4zM17 9h4v1h-4zM22 9h3v1h-3zM28 9h1v1h-1zM1 10h3v1h-3zM5 10h3v1h-3zM10 10h1v1h-1zM13 10h3v1h-3zM17 10h1v1h-1zM21 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM12 11h2v1h-2zM15 11h2v1h-2zM18 11h1v1h-1zM20 11h1v1h-1zM22 11h2v1h-2zM25 11h1v1h-1zM27 11h1v1h-1zM1 12h3v1h-3zM5 12h2v1h-2zM9 12h2v1h-2zM12 12h1v1h-1zM14 12h5v1h-5zM25 12h2v1h-2zM0 13h3v1h-3zM4 13h2v1h-2zM8 13h2v1h-2zM16 13h7v1h-7zM24 13h1v1h-1zM28 13h1v1h-1zM3 14h2v1h-2zM6 14h3v1h-3zM11 14h2v1h-2zM15 14h3v1h-3zM20 14h2v1h-2zM23 14h1v1h-1zM25 14h2v1h-2zM0 15h1v1h-1zM3 15h1v1h-1zM5 15h1v1h-1zM8 15h1v1h-1zM11 15h1v1h-1zM14 15h1v1h-1zM23 15h2v1h-2zM27 15h1v1h-1zM0 16h2v1h-2zM5 16h3v1h-3zM10 16h2v1h-2zM15 16h1v1h-1zM17 16h2v1h-2zM23 16h1v1h-1zM25 16h2v1h-2zM0 17h1v1h-1zM5 17h1v1h-1zM8 17h1v1h-1zM12 17h3v1h-3zM16 17h1v1h-1zM18 17h7v1h-7zM26 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM4 18h3v1h-3zM8 18h3v1h-3zM13 18h6v1h-6zM20 18h1v1h-1zM23 18h1v1h-1zM26 18h1v1h-1zM0 19h1v1h-1zM2 19h1v1h-1zM4 19h1v1h-1zM7 19h1v1h-1zM12 19h2v1h-2zM15 19h1v1h-1zM19 19h1v1h-1zM22 19h3v1h-3zM27 19h1v1h-1zM0 20h1v1h-1zM3 20h1v1h-1zM5 20h3v1h-3zM12 20h1v1h-1zM14 20h2v1h-2zM17 20h1v1h-1zM19 20h6v1h-6zM26 20h3v1h-3zM8 21h2v1h-2zM16 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h5v1h-5zM0 22h7v1h-7zM8 22h1v1h-1zM10 22h3v1h-3zM15 22h1v1h-1zM17 22h4v1h-4zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h3v1h-3zM14 23h3v1h-3zM19 23h2v1h-2zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h2v1h-2zM11 24h1v1h-1zM15 24h3v1h-3zM20 24h5v1h-5zM26 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h2v1h-2zM12 25h3v1h-3zM16 25h3v1h-3zM20 25h1v1h-1zM23 25h1v1h-1zM25 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h3v1h-3zM13 26h3v1h-3zM17 26h1v1h-1zM21 26h7v1h-7zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h3v1h-3zM12 27h2v1h-2zM16 27h1v1h-1zM19 27h3v1h-3zM23 27h1v1h-1zM25 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h3v1h-3zM12 28h1v1h-1zM14 28h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM23 28h4v1h-4z";

const BEATS = [500, 650, 650, 900, 900];
const ASKED = BEATS.length;

const STATUS = {
  checking: "Checking the visitor in",
  asking: "Waiting for Priya Shah on WhatsApp",
  in: "Approved by Priya Shah. Pass printed.",
  no: "Declined by Priya Shah. No pass printed.",
};

function Row({ on, label, value, note }) {
  return (
    <div className="gd-row" data-on={on}>
      <dt>{label}</dt>
      <dd>{value}</dd>
      <dd className="gd-note">
        <Check size={14} strokeWidth={3} aria-hidden="true" /> {note}
      </dd>
    </div>
  );
}

function Pass() {
  return (
    <div className="gd-pass">
      <div>
        <p className="gd-pass-kind">Visitor pass P-14</p>
        <p className="gd-pass-name">Ravi Kumar</p>
        <p>To meet Priya Shah</p>
        <p>Valid till 3:30 pm</p>
      </div>
      <svg viewBox="0 0 29 29" role="img" aria-label="QR code" shapeRendering="crispEdges">
        <path d={QR_PATH} fill="currentColor" />
      </svg>
    </div>
  );
}

export default function GateDemo({ playing }) {
  const [step] = useSteps(playing, BEATS);
  const [answer, setAnswer] = useState(null);
  const asked = step >= ASKED;
  const status = answer ?? (step >= 4 ? "asking" : "checking");

  return (
    <div className="gd" data-status={status}>
      <div className="gd-tablet">
        <header>
          <p>
            <b>Main gate</b>
            <span className="gd-live">Live</span>
          </p>
          <p className="gd-inside">
            Inside now
            <span className="gd-count" role="img" aria-label={answer === "in" ? "4" : "3"}>
              <span data-up={answer === "in"} aria-hidden="true">
                <i>3</i>
                <i>4</i>
              </span>
            </span>
          </p>
        </header>

        <div className="gd-visitor">
          <span className="gd-avatar" aria-hidden="true">RK</span>
          <div>
            <p className="gd-name">Ravi Kumar</p>
            <p>Meridian Interiors, to meet Priya Shah</p>
          </div>
        </div>

        <dl>
          <Row on={step >= 1} label="Mobile" value="98••• ••210" note="Confirmed by OTP" />
          <Row on={step >= 2} label="Photo" value="Taken at the gate" note="Saved" />
          <Row
            on={step >= 3}
            label="Aadhaar"
            value={
              <span className="gd-id" role="img" aria-label="Ends in 4821">
                <s>XXXX</s> <s>XXXX</s> 4821
              </span>
            }
            note="Digits hidden"
          />
        </dl>

        <p className="gd-status" role="status">
          {answer === "in" && <Check size={17} strokeWidth={3} aria-hidden="true" />}
          {answer === "no" && <X size={17} strokeWidth={3} aria-hidden="true" />}
          {!answer && <span className="gd-dots" aria-hidden="true"><i /><i /><i /></span>}
          {STATUS[status]}
        </p>
        {answer === "in" && <Pass />}
      </div>

      <div className="gd-wire" data-dir={answer ? "back" : step >= 4 ? "out" : "idle"} aria-hidden="true">
        <span />
      </div>

      <div className="gd-host">
        <p className="dm-hint" data-on={asked && !answer}>
          You are the host. Let Ravi in?
        </p>
        <div className="gd-phone">
          <header>
            <span className="gd-avatar gd-avatar--gate" aria-hidden="true">MG</span>
            <p>
              <b>Main gate</b>
              WhatsApp
            </p>
          </header>
          <div className="gd-chat">
            {asked ? (
              <>
                <div className="gd-msg">
                  <p>
                    <b>Ravi Kumar</b> from Meridian Interiors is at the main gate to meet you.
                  </p>
                  <p className="gd-msg-meta">Pass asked for: 4 hours</p>
                </div>
                {answer ? (
                  <>
                    <p className="gd-reply">{answer === "in" ? "Let them in" : "Decline"}</p>
                    <p className="gd-msg gd-msg--after">
                      {answer === "in" ? "You let Ravi Kumar in." : "You declined Ravi Kumar."} Security has been told.
                    </p>
                  </>
                ) : (
                  <div className="gd-choices">
                    <button type="button" className="gd-yes" onClick={() => setAnswer("in")}>
                      Let them in
                    </button>
                    <button type="button" onClick={() => setAnswer("no")}>
                      Decline
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="gd-quiet">No new messages</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
