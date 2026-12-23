import { ArrowUpRight } from "lucide-react";
import SectionHead from "../components/SectionHead.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { services } from "../data/content.js";

export default function Services() {
  return (
    <section id="services" className="service-section bg-paper px-4 py-24 text-bone md:px-10 md:py-36">
      <SectionHead name="service" className="mb-10 md:mb-14" label="What I do" title="Three things I do well." tail="Each one already live." />

      <div className="grid gap-4 md:gap-5">
        {services.map((service, index) => {
          const flipped = index % 2 === 1;

          return (
            <article
              key={service.title}
              className="service-card group relative grid overflow-hidden border border-bone/15 bg-ink transition-colors duration-500 hover:border-signal/60 md:grid-cols-2"
            >
              <div
                className={`flex flex-col justify-center gap-9 p-6 md:p-10 lg:p-12 ${
                  flipped ? "md:order-2" : ""
                }`}
              >
                <div>
                  <div className="service-part flex items-center gap-4">
                    <span className="service-index text-[clamp(30px,3.6vw,52px)] font-semibold tracking-[-0.035em] leading-none text-signal">
                      {service.index}
                    </span>
                    <span className="service-rule h-px flex-1 origin-left bg-bone/15" aria-hidden="true" />
                    <span className="text-[12px] font-medium text-muted md:text-xs">
                      {service.kicker}
                    </span>
                  </div>

                  <h3 className="service-part mt-8 max-w-[15ch] text-[clamp(27px,3.4vw,46px)] font-semibold leading-[1.02] tracking-[-0.035em]">
                    {service.title}
                  </h3>

                  <p className="service-part mt-5 max-w-lg text-base font-normal leading-relaxed text-muted md:text-lg">
                    {service.body}
                  </p>
                </div>

                <div className="service-part">
                  <div className="flex flex-wrap gap-2">
                    {service.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-bone/20 px-3 py-1.5 text-[12px] font-medium text-bone/70 transition-colors duration-300 group-hover:border-bone/45 group-hover:text-bone"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <p className="mt-6 flex items-center gap-2.5 border-t border-bone/12 pt-5 text-[12px] font-medium text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                    {service.proofHref ? (
                      <a
                        className="inline-flex items-center gap-1 text-bone underline decoration-bone/25 decoration-2 underline-offset-4 transition-colors hover:decoration-bone"
                        href={service.proofHref}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {service.proof} <SwapIcon icon={ArrowUpRight} size={13} />
                      </a>
                    ) : (
                      service.proof
                    )}
                  </p>
                </div>
              </div>

              <div
                className={`service-image-wrap relative min-h-[260px] overflow-hidden md:min-h-[440px] ${
                  flipped ? "md:order-1" : ""
                }`}
              >
                <img
                  className="service-image absolute inset-x-0 top-[-20%] h-[140%] w-full scale-110 object-cover"
                  src={service.image}
                  style={service.imagePosition ? { objectPosition: service.imagePosition } : undefined}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
