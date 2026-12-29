import { useState } from "react";
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import ProductFilm from "./ProductFilm.jsx";
import "./work.css";

const headliners = projects.filter(({ result }) => result);
const others = projects.filter(({ result }) => !result);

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
function Headliner({ project }) {
  const { id, title, image, tone, result, unit, text, stack } = project;
  return (
    <article id={`work-${id}`} className="wk-big" style={{ "--bg": tone[0], "--fg": tone[1] }}>
      <h3>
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
          <ProductShot name={image} sizes="(max-width: 899px) 130vw, 60vw" loading="lazy" />
        </div>
        <div className="wk-phone scrub">
          <img src={`/img/products/${image}-mobile.webp`} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    </article>
  );
}

function Index() {
  const [open, setOpen] = useState(0);
  return (
    <div className="wk-index">
      <h3 className="wk-also">Also built and shipped</h3>
      <ul>
        {others.map((project, index) => {
          const { id, title, image, picture, film, tone, whole, status, text, stack } = project;
          const on = open === index;
          return (
            <li key={id} id={`work-${id}`} data-on={on}>
              <button
                type="button"
                className="wk-row"
                aria-expanded={on}
                aria-controls={`work-${id}-more`}
                onClick={() => setOpen(index)}
                onFocus={(event) => event.target.matches(":focus-visible") && setOpen(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)}
              >
                <span>{title}</span>
                <span>{status}</span>
                <Plus size={22} strokeWidth={2} aria-hidden="true" />
              </button>
              <div id={`work-${id}-more`} className="wk-more" inert={!on}>
                <div className="wk-shot" data-whole={Boolean(whole)} style={{ background: tone[0] }}>
                  {image ? <ProductShot name={image} sizes="(max-width: 899px) 100vw, 46vw" loading="lazy" /> : <img src={picture} alt="" loading="lazy" decoding="async" />}
                  {film && on && <ProductFilm name={image} />}
                </div>
                <p>{text}</p>
                <p className="wk-stack">{stack}</p>
                <Links {...project} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="wk-small">
        Smaller ones:{" "}
        {smallerBuilds.map(({ title, live }) => (
          <a key={title} href={live} target="_blank" rel="noreferrer">
            {title}
          </a>
        ))}
      </p>
    </div>
  );
}

export default function Work() {
  return (
    <section id="work" className="wk">
      <h2 className="section-title wk-title">Real products. Go&nbsp;and open&nbsp;them.</h2>
      {headliners.map((project) => (
        <Headliner key={project.id} project={project} />
      ))}
      <Index />
    </section>
  );
}
