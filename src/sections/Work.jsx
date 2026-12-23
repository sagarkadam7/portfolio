import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { prefersReducedMotion } from "../lib/device.js";

const CARD_COUNT = projects.length + 1;

function Actions({ project }) {
  const { live, repo, cta, title } = project;
  return (
    <div className="project-actions">
      {live && (
        <a className="project-btn project-btn--primary" href={live} target="_blank" rel="noreferrer" aria-label={`Open ${title}`}>
          Open <SwapIcon icon={ArrowUpRight} size={15} strokeWidth={2.4} />
        </a>
      )}
      {repo && (
        <a className="project-btn" href={repo} target="_blank" rel="noreferrer" aria-label={`${title} code on GitHub`}>
          Code <SwapIcon icon={ExternalLink} size={14} strokeWidth={2.4} />
        </a>
      )}
      {cta?.href && (
        <a className="project-btn" href={cta.href}>
          {cta.label} <SwapIcon icon={ArrowDown} size={15} strokeWidth={2.4} axis="vertical" />
        </a>
      )}
      {cta?.ask && (
        <button type="button" className="project-btn" onClick={() => openAskAgent(cta.ask)}>
          {cta.label}
        </button>
      )}
    </div>
  );
}

function ProjectCard({ project }) {
  const { title, image, picture, host, status, text, stack, live } = project;
  const sizes = "(max-width: 767px) 84vw, (max-width: 1023px) 62vw, 40vw";
  const media = (
    <>
      <span className="project-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <em>{host}</em>
      </span>
      <span className="project-screen">
        {image ? (
          <ProductShot name={image} sizes={sizes} className="project-img" loading="lazy" />
        ) : (
          <img className="project-img" src={picture} alt="" width="1280" height="800" loading="lazy" decoding="async" />
        )}
      </span>
    </>
  );

  return (
    <article className="project-card">
      {/* The buttons below are the labelled links; this one just makes the picture clickable. */}
      {live ? (
        <a className="project-shot" href={live} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" data-cursor-label="Open">
          {media}
        </a>
      ) : (
        <div className="project-shot">{media}</div>
      )}
      <div className="project-copy">
        <div className="project-head">
          <h3>{title}</h3>
          <p className="project-status">
            {live && <span className="exp-live h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />}
            {status}
          </p>
        </div>
        <p className="project-text">{text}</p>
        <div className="project-foot">
          <Actions project={project} />
          <p className="project-stack">{stack}</p>
        </div>
      </div>
    </article>
  );
}

function SmallerBuilds() {
  return (
    <article className="project-card project-card--list">
      <h3>Smaller builds</h3>
      <ul>
        {smallerBuilds.map(({ title, text, live, repo }) => (
          <li key={title}>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-[15px] text-muted">{text}</p>
            </div>
            <Actions project={{ title, live, repo }} />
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
    const cards = [...trackRef.current.children];
    const position = trackRef.current.scrollLeft + cards[0].offsetLeft;
    const distance = (card) => Math.abs(card.offsetLeft - position);
    setCurrent(cards.reduce((best, card, index) => (distance(card) < distance(cards[best]) ? index : best), 0));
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
    <section id="work" className="work-section overflow-hidden bg-ink text-bone">
      <div className="work-pin">
        <div className="work-head">
          <div className="work-meta">
            <p className="work-meta-item text-sm font-medium text-muted">Work</p>
            <div className="work-meta-item work-progress-row" aria-hidden="true">
              <span className="work-progress-track">
                <span className="work-progress" />
              </span>
              Scroll
            </div>
          </div>
          <h2 className="work-headline section-title">
            Live products.
            <span className="block text-bone/50">Code you can check.</span>
          </h2>
        </div>
        <div className="work-controls" role="group" aria-label="Project controls">
          <span aria-live="polite">
            {current + 1} of {CARD_COUNT}
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={() => move(-1)} disabled={current === 0} aria-label="Previous project">
              <ArrowLeft size={18} strokeWidth={2} />
            </button>
            <button type="button" onClick={() => move(1)} disabled={current === CARD_COUNT - 1} aria-label="Next project">
              <ArrowRight size={18} strokeWidth={2} />
            </button>
          </div>
        </div>
        <div ref={trackRef} onScroll={sync} className="work-track" role="region" aria-label="Projects" tabIndex={0}>
          {projects.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
          <SmallerBuilds />
        </div>
      </div>
    </section>
  );
}
