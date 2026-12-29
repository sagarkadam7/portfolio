import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { prefersReducedMotion } from "../lib/device.js";
import { scrollToTarget } from "../lib/scroll.js";
import ProductFilm from "./ProductFilm.jsx";
import "./work.css";

// A deck. Every card slides in from the side and lands on the ones before it, which stay visible as an edge.
// Time runs in steps: one step for a card to arrive, then a while to look at it.
const LEAD = -0.14; // the first card already looks round the corner when the title is read
const deck = projects.reduce((cards, project) => {
  const start = cards.length ? cards.at(-1).end : LEAD;
  const hold = project.result ? 1.25 : 0.7;
  return [...cards, { project, start, land: start + 1, end: start + 1 + hold }];
}, []);
const LENGTH = deck.at(-1).end;
const part = (step) => (step / LENGTH).toFixed(5);
const during = (from, to) => ({ "--from": part(from), "--to": part(to) });
const look = ({ land, end }) => land + (end - land) * 0.35; // where a card is best seen

function Links({ title, live, repo, cta, host }) {
  return (
    <div className="wk-links">
      {live && (
        <a href={live} target="_blank" rel="noreferrer">
          Open {host} <SwapIcon icon={ArrowUpRight} size={18} strokeWidth={2.2} />
        </a>
      )}
      {repo && (
        <a href={repo} target="_blank" rel="noreferrer" aria-label={`${title} code on GitHub`}>
          Code <SwapIcon icon={ArrowUpRight} size={18} strokeWidth={2.2} />
        </a>
      )}
      {cta?.href && (
        <a href={cta.href}>
          {cta.label} <SwapIcon icon={ArrowDown} size={18} strokeWidth={2.2} axis="vertical" />
        </a>
      )}
      {cta?.ask && (
        <button type="button" onClick={() => openAskAgent(cta.ask)}>
          {cta.label}
        </button>
      )}
    </div>
  );
}

// Footage of the product, cut out of its backdrop.
function Device({ crop, children }) {
  const [left, top, width, height, corner, wide, tall] = crop;
  const share = (value, of) => `${((value / of) * 100).toFixed(3)}%`;
  return (
    <div className="wk-device" style={{ "--ratio": width / height, "--corner": corner / width }}>
      <div style={{ top: share(-top, height), left: share(-left, width), width: share(wide, width), height: share(tall, height) }}>{children}</div>
    </div>
  );
}

// The live site, scrolled through while you look at the card.
function Page({ src, start, end }) {
  return <img className="wk-page scrub" style={during(start + 1.05, end + 0.45)} src={`/img/products/${src}.webp`} alt="" loading="lazy" decoding="async" />;
}

function Headliner({ project, start, end }) {
  const { title, image, result, unit, text, stack } = project;
  return (
    <div className="wk-in wk-big">
      <h3>
        <b>{result}</b> <span className="wk-unit">{unit}</span>
      </h3>
      <div className="wk-say">
        <h4>{title}</h4>
        <p>{text}</p>
        <p className="wk-stack">{stack}</p>
        <Links {...project} />
      </div>
      <div className="wk-set" aria-hidden="true">
        <div className="wk-computer scrub" style={during(start + 0.3, start + 1.1)}>
          <Page src={`${image}-long`} start={start} end={end} />
        </div>
        <div className="wk-phone scrub" style={during(start + 0.4, start + 1.2)}>
          <Page src={`${image}-tall`} start={start} end={end} />
        </div>
      </div>
    </div>
  );
}

function Other({ project, start, end, near, on }) {
  const { title, image, picture, film, long, status, text, stack } = project;
  return (
    <div className="wk-in wk-other">
      <div className="wk-name">
        <h3>{title}</h3>
        <p>{status}</p>
      </div>
      <div className="wk-say">
        <p>{text}</p>
        <p className="wk-stack">{stack}</p>
        <Links {...project} />
      </div>
      <div className="wk-shot scrub" data-kind={film ? "film" : image ? "page" : "drawing"} style={during(start + 0.3, start + 1.1)} aria-hidden="true">
        {film && (
          <Device crop={film}>
            <img src={`/img/products/${image}-phone.webp`} alt="" loading="lazy" decoding="async" />
            <ProductFilm name={`${image}-phone`} near={near} on={on} />
          </Device>
        )}
        {!film && long && <Page src={`${image}-long`} start={start} end={end} />}
        {!film && !long && image && <ProductShot name={image} sizes="(max-aspect-ratio: 1/1) 150vw, 60vw" loading="lazy" />}
        {picture && <img src={picture} alt="" loading="lazy" decoding="async" />}
      </div>
    </div>
  );
}

export default function Work() {
  const rootRef = useRef(null);
  const [top, setTop] = useState(null); // the card on top, once the deck is moving

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = rootRef.current;
    const track = root.querySelector(".wk-track");
    const abort = new AbortController();
    const { signal } = abort;
    const start = () => track.getBoundingClientRect().top + window.scrollY;
    const place = (k) => start() + (look(deck[k]) / LENGTH) * (track.offsetHeight - window.innerHeight);

    // Cards that are fully covered, or not here yet, are not drawn.
    let frame = 0;
    const read = () => {
      frame = 0;
      const step = (-track.getBoundingClientRect().top / (track.offsetHeight - window.innerHeight)) * LENGTH;
      setTop(deck.findLastIndex(({ land }) => step >= land - 0.14));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { signal, passive: true });
    window.addEventListener("resize", schedule, { signal });

    root.addEventListener("focusin", ({ target }) => {
      const card = target.closest("[data-card]");
      if (card && !target.closest(".wk-edge") && target.matches(":focus-visible")) scrollToTarget(place(+card.dataset.card));
    }, { signal });
    root.addEventListener("click", ({ target }) => {
      const edge = target.closest(".wk-edge");
      if (edge) scrollToTarget(place(+edge.closest("[data-card]").dataset.card));
    }, { signal });

    track.addEventListener("wheel", (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      window.scrollBy({ top: event.deltaX, behavior: "instant" });
    }, { signal, passive: false });

    let grab = null;
    let pushed = false;
    let settle = 0;
    // While a finger pushes the cards sideways, the resting points (see styles.css) must not pull back.
    const free = (on) => {
      clearTimeout(settle);
      const set = () => document.documentElement.classList.toggle("is-pushed", on);
      if (on) set();
      else settle = setTimeout(set, 900);
    };
    track.addEventListener("pointerdown", (event) => {
      pushed = false;
      if (event.pointerType !== "mouse") grab = { x: event.clientX, from: window.scrollY };
    }, { signal });
    track.addEventListener("pointermove", (event) => {
      if (!grab) return;
      const across = event.clientX - grab.x;
      if (!pushed && Math.abs(across) > 10) {
        pushed = true;
        free(true);
      }
      if (pushed) window.scrollTo({ top: grab.from - across, behavior: "instant" });
    }, { signal });
    track.addEventListener("pointerup", (event) => {
      if (!grab) return;
      const push = Math.sign(grab.x - event.clientX);
      grab = null;
      if (!pushed) return;
      free(false);
      const stops = [start(), ...deck.map((_, k) => place(k))];
      const next = push > 0 ? stops.find((stop) => stop > window.scrollY + 4) : stops.reverse().find((stop) => stop < window.scrollY - 4);
      if (next !== undefined) scrollToTarget(next);
    }, { signal });
    // The browser takes over when the finger goes up or down instead.
    track.addEventListener("pointercancel", () => {
      grab = null;
      if (pushed) free(false);
    }, { signal });
    // The end of a sideways push is not a tap on what lies underneath.
    track.addEventListener("click", (event) => pushed && (event.preventDefault(), event.stopPropagation()), { signal, capture: true });
    return () => {
      abort.abort();
      clearTimeout(settle);
      cancelAnimationFrame(frame);
    };
  }, []);

  const state = (k) => (top === null ? undefined : k < top ? "under" : k > top + 1 ? "away" : "here");

  return (
    <section ref={rootRef} id="work" className="wk">
      <div className="wk-track" data-scrub="pin" style={{ "--steps": LENGTH }}>
        <span className="wk-mark rest" style={{ "--at": 0 }} />
        {deck.map((card) => (
          <span key={card.project.id} id={`work-${card.project.id}`} className="wk-mark rest" style={{ "--at": part(look(card)) }} />
        ))}
        <div className="wk-stage">
          <h2 className="section-title wk-title">Real products. Go&nbsp;and open&nbsp;them.</h2>
          {deck.map(({ project, start, land, end }, k) => (
            <article key={project.id} className="wk-card scrub" data-card={k} data-state={state(k)} style={{ "--k": k, "--bg": project.tone[0], "--fg": project.tone[1], ...during(start, land) }}>
              {k < deck.length - 1 && (
                <button type="button" className="wk-edge" tabIndex={-1} aria-hidden="true">
                  <span>{project.title}</span>
                </button>
              )}
              {project.result ? <Headliner project={project} start={start} end={end} /> : <Other project={project} start={start} end={end} near={top !== null && k <= top + 1 && k >= top - 1} on={k === top} />}
            </article>
          ))}
        </div>
      </div>
      <p className="wk-small">
        And three small ones:{" "}
        {smallerBuilds.map(({ title, live }) => (
          <a key={title} href={live} target="_blank" rel="noreferrer">
            {title}
          </a>
        ))}
      </p>
    </section>
  );
}
