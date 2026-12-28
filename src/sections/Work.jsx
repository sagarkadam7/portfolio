import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { prefersReducedMotion } from "../lib/device.js";
import { scrollToTarget } from "../lib/scroll.js";
import ProductFilm from "./ProductFilm.jsx";
import "./work.css";

const COUNT = projects.length + 1;

// On a phone each product slows down as it settles in the middle of the screen, then hands
// over to the next. The browser follows this curve while the page scrolls.
// Widths are in hundredths of the screen and match --title and --panel in work.css.
const settle = (() => {
  const stops = [0, ...Array.from({ length: COUNT }, (_, i) => 80 + i * 84)];
  const end = stops.at(-1);
  const points = stops.slice(1).flatMap((stop, i) =>
    Array.from({ length: 8 }, (_, step) => {
      const t = step / 8;
      const from = stops[i];
      const at = t - (0.62 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
      return `${((from + (stop - from) * at) / end).toFixed(4)} ${(((from + (stop - from) * t) / end) * 100).toFixed(2)}%`;
    }),
  );
  return `linear(${points.join(", ")}, 1)`;
})();

function Links({ title, live, repo, cta, label = "Open" }) {
  return (
    <div className="wk-links">
      {live && (
        <a href={live} target="_blank" rel="noreferrer" aria-label={`Open ${title}`}>
          {label} <SwapIcon icon={ArrowUpRight} size={17} strokeWidth={2.2} />
        </a>
      )}
      {repo && (
        <a href={repo} target="_blank" rel="noreferrer" aria-label={`${title} code on GitHub`}>
          Code <SwapIcon icon={ArrowUpRight} size={17} strokeWidth={2.2} />
        </a>
      )}
      {cta?.href && (
        <a href={cta.href}>
          {cta.label} <SwapIcon icon={ArrowDown} size={17} strokeWidth={2.2} axis="vertical" />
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

// Each product fills its panel in its own colours, so there is no frame around it.
function Panel({ project, index }) {
  const { title, image, film, picture, phone, whole, tone, at, status, text, stack, live, host } = project;
  const screen = image ? (
    <>
      <picture className="scrub">
        {phone && <source media="(max-width: 767px)" srcSet={`/img/products/${image}-phone.webp`} />}
        <ProductShot name={image} sizes="(max-width: 767px) 150vw, 72vw" loading="lazy" />
      </picture>
      {film && <ProductFilm name={image} />}
    </>
  ) : (
    <img className="scrub" src={picture} alt="" width="1280" height="800" loading="lazy" decoding="async" />
  );

  return (
    <article className="wk-panel" data-whole={whole} style={{ "--i": index, "--bg": tone[0], "--fg": tone[1], "--at": at }}>
      {/* The link below is the labelled one; this just makes the picture clickable. */}
      {live ? (
        <a className="wk-screen" href={live} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
          {screen}
        </a>
      ) : (
        <div className="wk-screen">{screen}</div>
      )}
      <div className="wk-copy">
        <div>
          <p className="wk-status">
            {live && <span aria-hidden="true" />}
            {status}
          </p>
          <h3>{title}</h3>
        </div>
        <div>
          <p className="wk-text">{text}</p>
          <p className="wk-stack">{stack}</p>
          <Links {...project} label={host} />
        </div>
      </div>
    </article>
  );
}

function SmallerBuilds() {
  return (
    <article className="wk-panel wk-panel--list">
      <h3>And three small ones.</h3>
      <ul>
        {smallerBuilds.map((build) => (
          <li key={build.title}>
            <div>
              <p>{build.title}</p>
              <p>{build.text}</p>
            </div>
            <Links {...build} />
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function Work() {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);

  // Without motion the row is swiped by hand; this keeps the counter and arrows in step with it.
  const sync = () => {
    const panels = [...trackRef.current.children];
    const position = trackRef.current.scrollLeft + panels[0].offsetLeft;
    const distance = (panel) => Math.abs(panel.offsetLeft - position);
    setCurrent(panels.reduce((best, panel, index) => (distance(panel) < distance(panels[best]) ? index : best), 0));
  };

  const move = (direction) => {
    const track = trackRef.current;
    const next = track.children[current + direction];
    if (next) track.scrollTo({ left: next.offsetLeft - track.children[0].offsetLeft });
  };

  // Everywhere else the row follows the scroll. Tabbing to a product, or pushing the row
  // sideways with a finger, moves the page to match.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = rootRef.current;
    const track = trackRef.current;
    const place = (panel) => {
      const start = root.getBoundingClientRect().top + window.scrollY;
      const travel = root.offsetHeight - window.innerHeight;
      const middle = (window.innerWidth - panel.offsetWidth) / 2;
      const rail = track.parentElement;
      const along = (track.offsetLeft + panel.offsetLeft - middle) / (rail.offsetWidth - window.innerWidth);
      return start + travel * Math.min(1, Math.max(0, along));
    };

    const onFocus = (event) => {
      const panel = event.target.closest(".wk-panel");
      if (panel && event.target.matches(":focus-visible")) scrollToTarget(place(panel));
    };

    let grab = null;
    let pushed = false;
    const onDown = (event) => {
      pushed = false;
      if (event.pointerType !== "mouse") grab = { x: event.clientX, y: event.clientY, from: window.scrollY, sideways: false };
    };
    const onMove = (event) => {
      if (!grab) return;
      const across = event.clientX - grab.x;
      if (Math.abs(across) > 10) {
        grab.sideways = true;
        pushed = true;
      }
      if (grab.sideways) window.scrollTo({ top: grab.from - across, behavior: "instant" });
    };
    const onEnd = (event) => {
      if (!grab) return;
      const { sideways, x } = grab;
      grab = null;
      if (!sideways || event.type === "pointercancel") return;
      const stops = [...track.children].map(place);
      const push = Math.sign(x - event.clientX);
      const next = push > 0 ? stops.find((stop) => stop > window.scrollY + 4) : stops.findLast((stop) => stop < window.scrollY - 4);
      if (next !== undefined) scrollToTarget(next);
    };
    // The end of a sideways push is not a tap on the product underneath.
    const onClick = (event) => {
      if (pushed) event.preventDefault();
    };

    track.addEventListener("focusin", onFocus);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onEnd);
    root.addEventListener("pointercancel", onEnd);
    root.addEventListener("click", onClick, true);
    return () => {
      track.removeEventListener("focusin", onFocus);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onEnd);
      root.removeEventListener("pointercancel", onEnd);
      root.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <section id="work" ref={rootRef} className="wk" style={{ "--count": projects.length, "--settle": settle }} data-scrub>
      {projects.map(({ id, title }, index) => (
        <span key={title} id={`work-${id}`} className="wk-anchor" style={{ "--i": index }} />
      ))}
      <div className="wk-pin">
        <div className="wk-rail scrub">
          <div className="wk-title">
            <h2 className="section-title">Real products. Go and open them.</h2>
            <div className="wk-controls" role="group" aria-label="Project controls">
              <span aria-live="polite">
                {current + 1} of {COUNT}
              </span>
              <button type="button" onClick={() => move(-1)} disabled={current === 0} aria-label="Previous project">
                <ArrowLeft size={18} strokeWidth={2} />
              </button>
              <button type="button" onClick={() => move(1)} disabled={current === COUNT - 1} aria-label="Next project">
                <ArrowRight size={18} strokeWidth={2} />
              </button>
            </div>
          </div>
          <div ref={trackRef} onScroll={sync} className="wk-track" role="region" aria-label="Projects">
            {projects.map((project, index) => (
              <Panel key={project.title} project={project} index={index} />
            ))}
            <SmallerBuilds />
          </div>
        </div>
        <span className="wk-line" aria-hidden="true" />
        <span className="wk-dot scrub" aria-hidden="true">
          <i />
        </span>
      </div>
    </section>
  );
}
