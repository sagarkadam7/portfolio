import { useEffect, useRef } from "react";
import { places } from "../data/content.js";
import { prefersReducedMotion } from "../lib/device.js";
import { followStops } from "../lib/stops.js";
import "./experience.css";

// One pile of pictures in the middle of the screen. For every place a new colour rises, a new picture
// lands on the pile, and the name of the place opens around it.
// Time runs in steps: one to arrive, then a while to read.
const HOLD = 0.45;
const FIRST = 0.35;
const start = (k) => FIRST + (k - 1) * (1 + HOLD);
const LENGTH = start(places.length - 1) + 1 + HOLD;
const during = (from, to) => ({ "--from": (from / LENGTH).toFixed(4), "--to": (to / LENGTH).toFixed(4) });
const TILT = ["0deg", "1.1deg", "-0.8deg"];

function Print({ picture, alt, caption }) {
  return (
    <>
      <img src={picture} alt={alt} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </>
  );
}

export default function Experience() {
  const trackRef = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const track = trackRef.current;
    const stops = followStops(track, [...track.querySelectorAll(".xp-mark")], (at) => {
      const k = Math.floor(at);
      track.style.setProperty("--t", k === places.length - 1 ? 1 : ((start(k + 1) + (at - k) * 1.1) / LENGTH).toFixed(5));
    });
    return stops.stop;
  }, []);

  return (
    <section id="experience" className="xp">
      <h2 className="section-title xp-title">Where I’ve been so&nbsp;far.</h2>
      <div ref={trackRef} className="xp-track" style={{ "--steps": LENGTH }}>
        {places.map(({ role }, k) => (
          <span key={role} id={k === places.length - 1 ? "about" : undefined} className="xp-mark rest" style={{ "--at": ((k && start(k) + 1.2) / LENGTH).toFixed(4) }} />
        ))}
        <div className="xp-stage">
          {places.map(({ name, joined, tone, role, when, now, body, earlier, ...print }, k) => {
            const arrive = k ? "scrub" : "";
            return (
              <article key={role} className="xp-place" style={{ "--k": k, "--bg": tone[0], "--fg": tone[1], "--tilt": TILT[k] }}>
                <div className={`xp-sheet ${arrive}`} style={during(start(k), start(k) + 0.85)}>
                  <h3 aria-label={name.join(joined ? "" : " ")}>
                    {name.map((half, n) => (
                      <span key={half} className={arrive} data-side={n ? "right" : "left"} style={during(start(k) + 0.45, start(k) + 1.1)} aria-hidden="true">
                        {half}
                      </span>
                    ))}
                  </h3>
                  <p className="xp-role">
                    <b>{role}</b>
                    <span>
                      {now && <i className="exp-live" aria-hidden="true" />}
                      {when}
                    </span>
                  </p>
                  <div className="xp-body">
                    <p>{body}</p>
                    {earlier && (
                      <ul className="xp-earlier" aria-label="Before that">
                        {earlier.map(([what, where]) => (
                          <li key={what}>
                            <b>{what}</b> {where}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                <figure className={`xp-print ${arrive}`} data-kind={print.kind} style={during(start(k) + 0.1, start(k) + 1)}>
                  <Print {...print} />
                </figure>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
