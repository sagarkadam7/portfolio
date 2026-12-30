import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import { useDive } from "./useDive.js";
import "./work.css";

// Three sizes, so you can see what matters: a poster for each big product, a picture for the next four, a line for the rest.
const posters = projects.filter(({ look }) => look);
const others = projects.filter(({ look }) => !look);

const src = (name) => `/img/work/${name}.webp`;
const external = { target: "_blank", rel: "noreferrer" };

// What a screen turns into when you go through it: the colour of the next product.
const Door = ({ next }) => next && <span className="pj-door" style={{ background: next.look[0] }} />;

function Art({ project, next }) {
  const { id, screen, phone, things = [] } = project;
  return (
    <div className="pj-art" data-art={id} aria-hidden="true">
      {screen && (
        <div className="pj-screen">
          <img src={src(screen)} srcSet={`${src(`${screen}-860`)} 860w, ${src(screen)} 1680w`} sizes="60vw" alt="" loading="lazy" decoding="async" />
          <Door next={next} />
        </div>
      )}
      {things.map((thing) => (
        <div key={thing} className={`pj-thing is-${thing}`} data-side={thing === "aed-orange" ? "right" : "left"}>
          <img src={src(thing)} alt="" loading="lazy" decoding="async" />
        </div>
      ))}
      {phone && (
        <div className="pj-phone">
          <img src={src(phone)} alt="" loading="lazy" decoding="async" />
          <Door next={next} />
        </div>
      )}
    </div>
  );
}

function Poster({ project, next }) {
  const { title, kind, look, em, ratio = 1.6, fact, text, stack, host, live } = project;
  return (
    <article className="pj-scene pj-card" style={{ "--bg": look[0], "--fg": look[1], "--name-ink": look[2] ?? look[1], "--em": em, "--ratio": ratio }}>
      <div className="pj-in">
        <p className="pj-kind">{kind}</p>
        <h3 className="pj-name">{title}</h3>
        <Art project={project} next={next} />
        <p className="pj-fact">
          <b>{fact[0]}</b> {fact[1]}
        </p>
        <div className="pj-say">
          <p>{text}</p>
          <p className="pj-stack">{stack}</p>
          <a className="pj-open" href={live} {...external}>
            Open <span>{host}</span> <SwapIcon icon={ArrowUpRight} size={18} strokeWidth={2.2} />
          </a>
        </div>
      </div>
    </article>
  );
}

function Tile({ project }) {
  const { id, title, kind, image, text, stack, live } = project;
  const link = live ? { href: live, ...external } : { href: "#contact" };
  return (
    <li id={`work-${id}`}>
      <a className="pj-tile" {...link}>
        <span className="pj-shot">
          <img src={src(`${image}-860`)} width="860" height="538" alt="" loading="lazy" decoding="async" />
        </span>
        <h4>
          {title} <SwapIcon icon={ArrowUpRight} size={22} strokeWidth={2} />
        </h4>
        <p className="pj-what">{kind}</p>
        <p>{text}</p>
        <p className="pj-stack">{stack}</p>
      </a>
    </li>
  );
}

export default function Work() {
  const trackRef = useRef(null);
  useDive(trackRef);
  return (
    <section id="work" className="pj">
      <div ref={trackRef} className="pj-dive" style={{ "--count": posters.length }}>
        <span className="pj-mark rest" style={{ "--k": 0 }} />
        {posters.map(({ id }, k) => (
          <span key={id} id={`work-${id}`} className="pj-mark rest" style={{ "--k": k + 1 }} />
        ))}
        <div className="pj-stage">
          <header className="pj-scene pj-head">
            <h2 className="section-title">Real products. Go&nbsp;and open&nbsp;them.</h2>
            <div className="pj-screen" aria-hidden="true">
              <Door next={posters[0]} />
            </div>
          </header>
          {posters.map((project, k) => (
            <Poster key={project.id} project={project} next={posters[k + 1]} />
          ))}
        </div>
      </div>

      <div className="pj-more">
        <h3>And four more.</h3>
        <ul className="pj-tiles">
          {others.map((project) => (
            <Tile key={project.id} project={project} />
          ))}
        </ul>
        <ul className="pj-lines">
          {smallerBuilds.map(({ title, text, live, ask }) => {
            const inside = (
              <>
                <b>{title}</b> <span>{text}</span> <SwapIcon icon={ArrowUpRight} size={20} strokeWidth={2} />
              </>
            );
            return (
              <li key={title}>
                {ask ? (
                  <button type="button" onClick={() => openAskAgent(ask)}>
                    {inside}
                  </button>
                ) : (
                  <a href={live} {...external}>
                    {inside}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
