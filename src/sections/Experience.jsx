import { Fragment, useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import { earlierRoles, experience } from "../data/content.js";
import "./experience.css";

function Results({ items }) {
  return (
    <ul className="xp-results">
      {items.map(({ name, href, text }) => {
        const body = (
          <>
            <span>
              {name}
              {href && <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />}
            </span>
            <span>{text}</span>
          </>
        );
        return (
          <li key={name}>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer">
                {body}
              </a>
            ) : (
              <div>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Sheet({ role }) {
  const [bg, fg] = role.tone ?? ["#e6e6e8", "#1d1d1f"];
  return (
    <article className="xp-sheet" style={{ "--bg": bg, "--fg": fg }}>
      <div className="xp-inner scrub scrub--cover">
        <div className="xp-copy">
          <p className="xp-when">
            {role.current && <span className="exp-live" aria-hidden="true" />}
            {role.period}
          </p>
          <h3>{role.company}</h3>
          <p className="xp-role">{role.role}</p>
          <p className="xp-body">{role.body}</p>
          {role.results && <Results items={role.results} />}
          {role.links?.map((link) => (
            <a key={link.href} className="xp-link" href={link.href} target="_blank" rel="noreferrer">
              {link.label} <SwapIcon icon={ArrowUpRight} size={17} strokeWidth={2.2} />
            </a>
          ))}
        </div>
        <figure>
          <img style={{ objectPosition: role.visualPosition }} src={role.visual} alt="" loading="lazy" decoding="async" />
          <figcaption>{role.caption}</figcaption>
        </figure>
      </div>
      <div className="xp-shade scrub scrub--cover" aria-hidden="true" />
    </article>
  );
}

export default function Experience() {
  const rootRef = useRef(null);

  // Each sheet holds still once its last line has been read, so it needs to know its own height.
  useEffect(() => {
    const resized = new window.ResizeObserver((entries) => {
      entries.forEach(({ target }) => target.style.setProperty("--h", `${target.offsetHeight}px`));
    });
    rootRef.current.querySelectorAll(".xp-sheet").forEach((sheet) => resized.observe(sheet));
    return () => resized.disconnect();
  }, []);

  return (
    <section id="experience" ref={rootRef} className="xp">
      <h2 className="section-title xp-title">From intern to leading six products.</h2>
      {experience.map((role, index) => (
        <Fragment key={role.company}>
          {/* Marks where the next sheet starts to slide over the one before it. */}
          {index > 0 && <span className="xp-next" data-scrub="cover" aria-hidden="true" />}
          <Sheet role={role} />
        </Fragment>
      ))}
      <div className="xp-earlier">
        <h3>And where it started.</h3>
        <ul>
          {earlierRoles.map(({ company, role, period, body }) => (
            <li key={company}>
              <h4>{company}</h4>
              <p>
                {role}
                <span>{period}</span>
              </p>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
