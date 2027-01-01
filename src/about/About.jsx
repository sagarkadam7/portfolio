import Word from "../pulse/Word.jsx";
import { PROFILE, places, projects } from "../data/content.js";
import { KNOWLEDGE } from "../data/knowledge.js";

const note = (id) => KNOWLEDGE.find((chunk) => chunk.id === id).text.replaceAll("'", "’");

const facts = [
  ["Full name", "Sagar Ashok Kadam"],
  ["Work", "AI full stack engineer at Think Health Care & Safety"],
  ["City", "Pune, India"],
  ["Degree", "B.E. in Computer Engineering, 2026"],
  ["Before that", "Diploma in IoT, 2023"],
];

const jobs = [
  ...places.slice(0, 2).map(({ name, joined, role, when, body }) => [name.join(joined ? "" : " "), role, when, body]),
  ["Earlier", "React intern at Scalefull Technologies", "", "I also worked on open source, in GirlScript Summer of Code 2025."],
];

// On the home page these follow a headline that says the first half.
const before = { actionreadyx: "One tap tells everyone where to go. " };

const questions = [
  ["How do you stop AI making things up?", note("trust")],
  ["What do you build with?", note("ai-stack")],
  ["Where did you study?", note("education")],
];

// A page of plain HTML about me, at /about. It has no scripts, so nothing has to load before it can be read.
export default function About() {
  return (
    <>
      <header className="ab-top">
        <div className="ab-bar">
          <a className="ab-logo" href="/" aria-label="Sagar Kadam, home page">
            <Word text="SAGAR" />
            <Word text="KADAM" />
          </a>
          <nav aria-label="Main navigation">
            <a href="/#work">My work</a>
            <a className="ab-pill" href="/#contact">
              Contact
            </a>
          </nav>
        </div>
        <h1>
          <span>Sagar</span> <span>Kadam</span>
        </h1>
        <picture>
          <source type="image/avif" srcSet="/img/sagar-kadam.avif" />
          <img src="/img/sagar-kadam.webp" width="885" height="1096" alt="Sagar Kadam, AI full stack engineer in Pune" fetchPriority="high" />
        </picture>
        <p>
          <span>AI full stack engineer</span>
          <span>Pune, India</span>
        </p>
      </header>

      <main>
        <section className="ab-intro">
          <p className="ab-say">I take an idea all the way to something people use. I design it, build it, put it live and keep it running.</p>
          <dl>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ab-built">
          <h2>What I built</h2>
          <ul>
            {projects.map(({ id, title, kind, text, live, tone, look, screen, image }) => {
              const [ground, ink] = tone || look;
              const Tile = live ? "a" : "div";
              return (
                <li key={id}>
                  <Tile className="ab-tile" style={{ background: ground, color: ink }} {...(live && { href: live, target: "_blank", rel: "noreferrer" })}>
                    <h3>{title}</h3>
                    <span>{kind}</span>
                    <img src={`/img/work/${screen || image || id}-860.webp`} alt={`${title} on a computer`} width="860" height="538" loading="lazy" decoding="async" />
                  </Tile>
                  <p>{(before[id] || "") + text}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="ab-jobs">
          <figure>
            <img src="/img/sagar-booth.webp" srcSet="/img/sagar-booth-760.webp 760w, /img/sagar-booth.webp 1050w" sizes="(max-width: 767px) 92vw, 40vw" width="1050" height="1400" alt={places[0].alt} loading="lazy" decoding="async" />
            <figcaption>{places[0].caption}</figcaption>
          </figure>
          <div>
            <h2>Where I’ve worked</h2>
            {jobs.map(([name, role, when, body]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p className="ab-role">
                  {[role, when].filter(Boolean).join(". ")}.
                </p>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-asks">
          <h2>What people ask me</h2>
          {questions.map(([question, answer]) => (
            <article key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </article>
          ))}
          <a href="/#ask">Ask me something else</a>
        </section>
      </main>

      <footer className="ab-end">
        <h2>Write to me.</h2>
        <a className="ab-mail" href={`mailto:${PROFILE.email}`}>
          {PROFILE.email}
        </a>
        <ul>
          <li>
            <a href="/">sagarkadam.in</a>
          </li>
          <li>
            <a href={PROFILE.linkedin} rel="me">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={PROFILE.github} rel="me">
              GitHub
            </a>
          </li>
        </ul>
      </footer>
    </>
  );
}
