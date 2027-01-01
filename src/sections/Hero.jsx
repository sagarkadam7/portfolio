import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { scenes } from "../hero/scenes.js";
import { useStage } from "../hero/useStage.js";
import { prefersReducedMotion } from "../lib/device.js";
import "../hero/hero.css";

const HOLD = 320; // a press longer than this pauses the film instead of turning the page
const label = ({ word, join = " " }) => word.join(join);

function Word({ word, join, wide, long }) {
  let n = 0;
  return (
    <span className="hero-word" style={{ "--wide": wide, "--long": long, "--lines": word.length, "--gap": join === "" ? "-0.17em" : "0.1em" }}>
      {word.map((part) => (
        <span className="hero-line" key={part}>
          {[...part].map((letter) => (
            <i key={n} style={{ "--n": n++ }}>
              {letter}
            </i>
          ))}
        </span>
      ))}
    </span>
  );
}

function Screen({ kind, src }) {
  return (
    <div className={`hero-side is-${kind} scrub`}>
      <div className="hero-screen">
        <img src={`/img/${src}.webp`} srcSet={src.startsWith("work/") ? `/img/${src}-860.webp 860w, /img/${src}.webp 1680w` : undefined} sizes="40vw" alt="" draggable="false" loading={kind === "computer" ? "lazy" : undefined} fetchPriority="low" />
      </div>
    </div>
  );
}

export default function Hero() {
  const stageRef = useRef(null);
  const press = useRef({ at: 0, x: 0 });
  const [{ now, was }, setScene] = useState({ now: 0, was: -1 });
  const [ready, setReady] = useState(false); // the other scenes load once the first one is up
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  useStage(stageRef);

  const go = (index) => {
    const next = (index + scenes.length) % scenes.length;
    setScene((scene) => (scene.now === next ? scene : { now: next, was: scene.now }));
  };

  useEffect(() => {
    if (prefersReducedMotion()) setPaused(true);
    const load = () => setTimeout(() => setReady(true), 300);
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    const observer = new IntersectionObserver(([{ isIntersecting }]) => setSeen(isIntersecting), { threshold: 0.45 });
    observer.observe(stageRef.current);
    return () => {
      window.removeEventListener("load", load);
      observer.disconnect();
    };
  }, []);

  // Unpack the next scene's pictures during this one, so the cut never waits for them.
  useEffect(() => {
    if (!ready) return;
    const next = scenes[(now + 1) % scenes.length].id;
    stageRef.current.querySelectorAll(`[data-scene="${next}"] img`).forEach((image) => image.decode?.().catch(() => {}));
  }, [ready, now]);

  const scene = scenes[now];
  const shown = ready ? scenes : scenes.slice(0, 1);
  const stateOf = (index) => (index === now ? "on" : index === was ? "out" : "off");
  const running = ready && seen && !paused && !held;

  const onPointerDown = (event) => {
    press.current = { at: event.timeStamp, x: event.clientX };
    setHeld(true);
  };
  const onPointerUp = (event) => {
    setHeld(false);
    const { at, x } = press.current;
    const moved = event.clientX - x;
    if (Math.abs(moved) > 40) go(now + (moved < 0 ? 1 : -1));
    else if (event.timeStamp - at < HOLD) go(now + (event.clientX < window.innerWidth * 0.32 ? -1 : 1));
  };

  return (
    <section id="top" className="hero" data-scrub="exit" data-tone={scene.fg === "#ffffff" ? "light" : "dark"}>
      <div ref={stageRef} className="hero-stage" data-running={running} style={{ "--fg": scene.fg }}>
        <h1 className="hero-lead">
          I’m Sagar Kadam, an AI full stack engineer. I build
          <span className="sr-only"> {scenes.slice(0, -1).map(label).join(", ")}.</span>
        </h1>

        <div className="hero-view" aria-hidden="true" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => setHeld(false)}>
          {shown.map((item, index) => (
            <span key={item.id} className="hero-ground" data-state={stateOf(index)} style={{ background: item.bg }} />
          ))}
          <div className="hero-words scrub" data-depth="-9">
            {shown.map((item, index) => (
              <div key={item.id} className="hero-slot" data-state={stateOf(index)} style={{ color: item.fg }}>
                <Word {...item} />
              </div>
            ))}
          </div>
          <div className="hero-sets" data-depth="10">
            {shown.map(({ id, computer }, index) => (
              <div key={id} className="hero-slot" data-scene={id} data-state={stateOf(index)}>
                {computer && (
                  <>
                    <Screen kind="computer" src={computer} />
                    <Screen kind="second" src={`stage/${id}-2`} />
                    <Screen kind="phone" src={`stage/${id}-1`} />
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="hero-me scrub" data-depth="20">
            <picture key={now % 2} className={was < 0 ? "is-first" : ""}>
              <source type="image/avif" srcSet="/img/sagar-kadam.avif" />
              <img src="/img/sagar-kadam.webp" alt="" width="885" height="1096" fetchPriority="high" draggable="false" />
            </picture>
          </div>
        </div>

        <div className="hero-bar">
          <a className="hero-now" href={scene.href}>
            <span>
              <b>{scene.name}</b>
              <span>{scene.fact}</span>
            </span>
            <ArrowUpRight strokeWidth={2.2} aria-hidden="true" />
          </a>
          <div className="hero-tabs" role="group" aria-label="What I build">
            {scenes.map((item, index) => (
              <button key={item.id} type="button" aria-pressed={index === now} onClick={() => go(index)}>
                <i data-state={index === now ? "on" : index < now ? "done" : "off"} onAnimationEnd={() => go(now + 1)} />
                <span>{label(item)}</span>
              </button>
            ))}
          </div>
          <button type="button" className="hero-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "Play" : "Pause"}>
            {paused ? <Play size={18} fill="currentColor" strokeWidth={0} /> : <Pause size={18} fill="currentColor" strokeWidth={0} />}
          </button>
        </div>
      </div>
    </section>
  );
}
