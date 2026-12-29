import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { prefersReducedMotion } from "../lib/device.js";
import { scrollToTarget } from "../lib/scroll.js";
import ProductFilm from "./ProductFilm.jsx";
import "./work.css";

const headliners = projects.filter(({ result }) => result);
const others = projects.filter(({ result }) => !result);

// One long wall that passes sideways while the page scrolls. All widths are in hundredths of the screen.
// `slow` is how much the wall slows down when a product is in front of you.
function plan({ title, column, end, slow, stopAtColumns }) {
  const starts = [...headliners.map((_, k) => title + k * 100), ...others.map((_, k) => title + headliners.length * 100 + k * column)];
  const wall = starts.at(-1) + column + end;
  const travel = wall - 100;
  const stops = starts.map((start, k) => Math.min(travel, k < headliners.length ? start : stopAtColumns ? start - (100 - column) / 2 : start - 4));
  const rests = [0, ...(stopAtColumns ? stops : stops.slice(0, headliners.length)), travel].filter((stop, k, all) => !k || stop > all[k - 1]);
  // How far to scroll (0 to 1) for the wall to stand at a given place.
  const scrollFor = (place) => {
    const k = Math.max(1, rests.findIndex((rest) => rest >= place));
    const [from, to] = [rests[k - 1], rests[k]];
    let [low, high] = [0, 1];
    for (let n = 0; n < 24; n += 1) {
      const t = (low + high) / 2;
      if (from + (to - from) * (t - (slow * Math.sin(2 * Math.PI * t)) / (2 * Math.PI)) < place) low = t;
      else high = t;
    }
    return (from + (to - from) * high) / travel;
  };
  const points = rests.slice(1).flatMap((stop, k) =>
    Array.from({ length: 10 }, (_, step) => {
      const [t, from] = [step / 10, rests[k]];
      const at = t - (slow * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
      return `${((from + (stop - from) * at) / travel).toFixed(4)} ${(((from + (stop - from) * t) / travel) * 100).toFixed(2)}%`;
    }),
  );
  return { title, column, end, travel, stops, marks: stops.map(scrollFor), curve: `linear(${points.join(", ")}, 1)` };
}
const wide = plan({ title: 62, column: 34, end: 32, slow: 0.62, stopAtColumns: false });
const tall = plan({ title: 80, column: 84, end: 84, slow: 0.62, stopAtColumns: true });

const both = (name, pick) => ({ [`--${name}-w`]: pick(wide), [`--${name}-t`]: pick(tall) });
const wallStyle = { ...both("title", (p) => p.title), ...both("column", (p) => p.column), ...both("end", (p) => p.end), ...both("travel", (p) => p.travel), ...both("curve", (p) => p.curve) };
// While a headliner crosses the screen its parts move at different speeds.
const crossing = (k) => ({
  ...both("from", ({ stops, travel }) => ((stops[k] - 100) / travel).toFixed(4)),
  ...both("to", ({ stops, travel }) => ((stops[k] + 100) / travel).toFixed(4)),
});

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

// The result is the headline. The product stands under it, on a computer and on a phone.
function Headliner({ project, index }) {
  const { title, image, tone, result, unit, text, stack } = project;
  return (
    <article className="wk-big" data-stop={index} style={{ "--bg": tone[0], "--fg": tone[1], ...crossing(index) }}>
      <h3 className="scrub">
        <b>{result}</b> <span>{unit}</span>
      </h3>
      <div className="wk-say">
        <h4>{title}</h4>
        <p>{text}</p>
        <p className="wk-stack">{stack}</p>
        <Links {...project} />
      </div>
      <div className="wk-set" aria-hidden="true">
        <div className="wk-computer scrub">
          <ProductShot name={image} sizes="(max-aspect-ratio: 1/1) 130vw, 60vw" loading="lazy" />
        </div>
        <div className="wk-phone scrub">
          <img src={`/img/products/${image}-mobile.webp`} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    </article>
  );
}

// Everything else is a column in the product's own colour, so its screen has no frame around it.
function Column({ project, index }) {
  const { title, image, picture, film, tone, status, text, stack } = project;
  return (
    <article className="wk-column" data-stop={index} style={{ "--bg": tone[0], "--fg": tone[1] }}>
      <h3>{title}</h3>
      <p className="wk-status">{status}</p>
      <div className="wk-shot" data-kind={film ? "film" : image ? "page" : "drawing"} aria-hidden="true">
        {film ? <img src={`/img/products/${image}-phone.webp`} alt="" loading="lazy" decoding="async" /> : image ? <ProductShot name={image} sizes="(max-aspect-ratio: 1/1) 150vw, 60vw" loading="lazy" /> : <img src={picture} alt="" loading="lazy" decoding="async" />}
        {film && <ProductFilm name={`${image}-phone`} />}
      </div>
      <p>{text}</p>
      <p className="wk-stack">{stack}</p>
      <Links {...project} />
    </article>
  );
}

export default function Work() {
  const rootRef = useRef(null);

  // Tabbing to a product, pushing the wall with a finger or a sideways wheel all move the page to match.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = rootRef.current;
    const abort = new AbortController();
    const { signal } = abort;
    const marks = [...root.querySelectorAll(".wk-mark")];
    const place = (mark) => root.getBoundingClientRect().top + window.scrollY + mark.offsetTop;

    root.addEventListener("focusin", ({ target }) => {
      const panel = target.closest("[data-stop]");
      if (panel && target.matches(":focus-visible")) scrollToTarget(place(marks[+panel.dataset.stop]));
    }, { signal });

    root.addEventListener("wheel", (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      window.scrollBy({ top: event.deltaX, behavior: "instant" });
    }, { signal, passive: false });

    let grab = null;
    let pushed = false;
    root.addEventListener("pointerdown", (event) => {
      pushed = false;
      if (event.pointerType !== "mouse") grab = { x: event.clientX, from: window.scrollY };
    }, { signal });
    root.addEventListener("pointermove", (event) => {
      if (!grab) return;
      const across = event.clientX - grab.x;
      if (Math.abs(across) > 10) pushed = true;
      if (pushed) window.scrollTo({ top: grab.from - across, behavior: "instant" });
    }, { signal });
    root.addEventListener("pointerup", (event) => {
      if (!grab) return;
      const push = Math.sign(grab.x - event.clientX);
      grab = null;
      if (!pushed) return;
      const top = root.getBoundingClientRect().top + window.scrollY;
      const stops = [top, ...marks.map(place)];
      const next = push > 0 ? stops.find((stop) => stop > window.scrollY + 4) : stops.reverse().find((stop) => stop < window.scrollY - 4);
      if (next !== undefined) scrollToTarget(next);
    }, { signal });
    // The browser takes over when the finger goes up or down instead.
    root.addEventListener("pointercancel", () => { grab = null; }, { signal });
    // The end of a sideways push is not a tap on what lies underneath.
    root.addEventListener("click", (event) => pushed && event.preventDefault(), { signal, capture: true });
    return () => abort.abort();
  }, []);

  return (
    <section ref={rootRef} id="work" className="wk" data-scrub="pin" style={wallStyle}>
      {projects.map(({ id }, k) => (
        <span key={id} id={`work-${id}`} className="wk-mark" style={both("at", ({ marks }) => marks[k].toFixed(4))} />
      ))}
      <div className="wk-stage">
        <div className="wk-wall scrub">
          <div className="wk-title">
            <h2 className="section-title">Real products. Go&nbsp;and open&nbsp;them.</h2>
          </div>
          {headliners.map((project, k) => (
            <Headliner key={project.id} project={project} index={k} />
          ))}
          {others.map((project, k) => (
            <Column key={project.id} project={project} index={headliners.length + k} />
          ))}
          <div className="wk-small">
            <h3>And three small ones.</h3>
            {smallerBuilds.map(({ title, live }) => (
              <a key={title} href={live} target="_blank" rel="noreferrer">
                {title} <ArrowUpRight size={20} strokeWidth={2.2} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
