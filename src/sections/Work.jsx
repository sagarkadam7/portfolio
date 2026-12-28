import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { prefersReducedMotion } from "../lib/device.js";
import "./work.css";

const COUNT = projects.length + 1;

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
function Panel({ project }) {
  const { title, image, picture, phone, tone, at, status, text, stack, live, host } = project;
  const screen = image ? (
    <picture>
      {phone && <source media="(max-width: 767px)" srcSet={`/img/products/${image}-phone.webp`} />}
      <ProductShot name={image} sizes="(max-width: 767px) 150vw, 72vw" loading="lazy" />
    </picture>
  ) : (
    <img src={picture} alt="" width="1280" height="800" loading="lazy" decoding="async" />
  );

  return (
    <article className="wk-panel" style={{ "--bg": tone[0], "--fg": tone[1], "--at": at }}>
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
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);

  // Phones swipe the row natively; this keeps the counter and arrows in step with it.
  const sync = () => {
    const panels = [...trackRef.current.children];
    const position = trackRef.current.scrollLeft + panels[0].offsetLeft;
    const distance = (panel) => Math.abs(panel.offsetLeft - position);
    setCurrent(panels.reduce((best, panel, index) => (distance(panel) < distance(panels[best]) ? index : best), 0));
  };

  const move = (direction) => {
    const track = trackRef.current;
    const next = track.children[current + direction];
    if (!next) return;
    track.scrollTo({
      left: next.offsetLeft - track.children[0].offsetLeft,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section id="work" className="wk">
      <div className="wk-pin">
        <div className="wk-rail">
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
          <div ref={trackRef} onScroll={sync} className="wk-track" role="region" aria-label="Projects" tabIndex={0}>
            {projects.map((project) => (
              <Panel key={project.title} project={project} />
            ))}
            <SmallerBuilds />
          </div>
        </div>
        <span className="wk-line" aria-hidden="true" />
        <span className="wk-dot" aria-hidden="true">
          <i />
        </span>
      </div>
    </section>
  );
}
