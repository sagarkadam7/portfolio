import { education } from "../data/content.js";

export default function About() {
  return (
    <section id="about" className="about-section">
      <div className="ab-copy">
        <h2 className="section-title about-title">
          <span className="about-line">Diploma in IoT.</span>
          <span className="about-line">Degree in computers.</span>
          <span className="about-line">
            Software in <span className="whitespace-nowrap">five-star</span> hotels.
          </span>
        </h2>
        <p className="about-lead">I&apos;m Sagar, an AI full stack engineer in Pune. I lead products and I build them myself.</p>
        <dl className="about-facts">
          {education.map(({ k, v, s }) => (
            <div key={v} className="about-fact">
              <dt>{k}</dt>
              <dd>{v}</dd>
              <dd>{s}</dd>
            </div>
          ))}
        </dl>
      </div>

      <figure className="ab-photo">
        <div className="ab-frame">
          <img
            src="/img/sagar-booth-aed.webp"
            srcSet="/img/sagar-booth-760.webp 760w, /img/sagar-booth-aed.webp 1050w"
            sizes="(max-width: 899px) 100vw, 46vw"
            alt="Sagar Kadam at the Think Health booth with AED SmartX on screen"
            width="1050"
            height="1400"
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption>PSP-ASIS Connect Conclave 04, Mumbai</figcaption>
      </figure>
    </section>
  );
}
