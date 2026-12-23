import { LINKS, facts } from "../data/content.js";

function Out({ href, children }) {
  return (
    <a
      className="text-bone underline decoration-black/25 decoration-1 underline-offset-[5px] transition-colors hover:decoration-bone"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

export default function About() {
  return (
    <section id="about" className="about-section relative overflow-clip bg-ink px-4 py-24 text-bone md:px-10 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <div className="rule-draw mb-12 grid gap-3 pb-6 md:mb-14 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14 lg:pb-10">
          <p className="about-label text-sm font-medium text-muted lg:pt-3">About</p>
          <h2 className="about-title section-title">
            <span className="about-line block">Computer engineer.</span>
            <span className="about-line block text-bone/50">AI in production.</span>
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-[0.36fr_1fr] lg:gap-14">
          <figure className="about-portrait m-0 w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[380px]">
            <div className="about-portrait-frame aspect-[4/5] overflow-hidden rounded-[28px] bg-paper">
              <img
                className="about-portrait-img h-full w-full object-cover object-[center_30%]"
                src="/img/sagar-booth-760.webp"
                alt="Sagar Kadam at the Think Health booth with AED SmartX on screen"
                width="760"
                height="1013"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="mt-4 text-[13px] font-medium text-muted">PSP-ASIS Connect Conclave 04, Mumbai</figcaption>
          </figure>

          <div className="min-w-0">
            <p className="about-lead max-w-[34ch] text-[clamp(22px,2.2vw,34px)] font-semibold leading-[1.25] tracking-[-0.03em] text-muted">
              I&apos;m Sagar, an AI full stack engineer in Pune. I lead products and I build them myself. I built{" "}
              <Out href={LINKS.gateSmartx}>GateSmartX</Out>, <Out href={LINKS.aedSmartx}>AED SmartX</Out>,{" "}
              <Out href={LINKS.aedInspect}>AED Inspect</Out> and <Out href={LINKS.thinkHealth}>thinkhealth.in</Out> at
              Think Health. Before that, agentic AI for <Out href={LINKS.callIq}>Call IQ</Out> at SageAlpha.ai, a fintech
              AI startup.
            </p>

            <dl className="about-facts mt-12 grid border-t border-black/12 sm:grid-cols-2 md:mt-16">
              {facts.map((fact) => (
                <div
                  key={fact.v}
                  className="about-fact border-b border-black/12 py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8"
                >
                  <dt className="text-[13px] font-medium text-muted">{fact.k}</dt>
                  <dd className="m-0 mt-3 text-[clamp(18px,1.5vw,22px)] font-semibold leading-tight tracking-[-0.03em]">
                    {fact.href ? (
                      <a className="transition-colors hover:text-muted" href={fact.href} target="_blank" rel="noreferrer">
                        {fact.v}
                      </a>
                    ) : (
                      fact.v
                    )}
                  </dd>
                  <dd className="m-0 mt-1.5 text-sm font-medium text-muted">{fact.s}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
