import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import { projects, smallerBuilds } from "../data/content.js";
import { openAsk } from "../lib/askEvents.js";
import { useDive } from "./useDive.js";
import { useRail } from "./useRail.js";
import { useRise } from "./useRise.js";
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

// Half a poster: the name, what it is, and the real screen coming up from below as you scroll.
function Panel({ project }) {
  const { id, title, kind, image, phone, tone, text, stack, live } = project;
  const Box = live ? "a" : "div"; // nothing to open yet
  return (
    <li id={`work-${id}`} className="pj-half" data-kind={phone ? "phone" : "screen"} style={{ "--bg": tone[0], "--fg": tone[1] }}>
      <Box {...(live && { href: live, ...external })}>
        <h4>{title}</h4>
        {live && (
          <span className="pj-go" aria-hidden="true">
            <SwapIcon icon={ArrowUpRight} size={24} strokeWidth={2} />
          </span>
        )}
        <p className="pj-what">{kind}</p>
        <p>
          {text} <span>{stack}</span>
        </p>
        <div className="pj-rise">
          <img src={src(phone ?? image)} alt="" loading="lazy" decoding="async" />
        </div>
      </Box>
    </li>
  );
}

function Small({ title, text, image, steps, live, ask }) {
  const inside = (
    <>
      {image ? (
        <img src={src(image)} width="1000" height="625" alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="pj-steps">
          {steps.map((step) => (
            <span key={step}>{step}</span>
          ))}
        </span>
      )}
      <b>
        {title} <SwapIcon icon={ArrowUpRight} size={22} strokeWidth={2} />
      </b>
      <span>{text}</span>
    </>
  );
  return (
    <li>
      {ask ? (
        <button type="button" onClick={() => openAsk(ask)}>
          {inside}
        </button>
      ) : (
        <a href={live} {...external}>
          {inside}
        </a>
      )}
    </li>
  );
}

export default function Work() {
  const trackRef = useRef(null);
  useDive(trackRef);
  const halvesRef = useRef(null);
  useRise(halvesRef);
  const moreRef = useRef(null);
  useRail(moreRef);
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

      <div ref={moreRef} className="pj-more" style={{ "--count": others.length }}>
        {[...others, "small"].map((_, k) => (
          <span key={k} className="pj-stop rest" style={{ "--k": k }} />
        ))}
        <div className="pj-pin">
          <h3>And four more.</h3>
          <div className="pj-rail">
            <ul className="pj-halves" ref={halvesRef}>
              {others.map((project) => (
                <Panel key={project.id} project={project} />
              ))}
            </ul>
            <div className="pj-others">
              <h3 className="pj-last">Smaller, but they work.</h3>
              <ul className="pj-small">
                {smallerBuilds.map((build) => (
                  <Small key={build.title} {...build} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
