import { ArrowUpRight } from "lucide-react";
import ReactMock from "../components/ReactMock.jsx";
import SectionHead from "../components/SectionHead.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { experience } from "../data/content.js";

function Results({ items }) {
  return (
    <ul className="exp-results exp-part">
      {items.map(({ name, href, text }) => {
        const body = (
          <>
            <span className="exp-result-name">
              {name}
              {href && <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />}
            </span>
            <span className="exp-result-text">{text}</span>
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

function RoleVisual({ role }) {
  return (
    <div className="exp-visual relative min-h-0 overflow-hidden rounded-[22px]">
      {role.mock ? (
        <div className="absolute inset-0 flex flex-col bg-white p-8 lg:p-10">
          <p className="text-sm font-medium text-muted">{role.caption}</p>
          <div className="flex flex-1 items-center justify-center pb-6 pt-4" aria-hidden="true">
            <ReactMock />
          </div>
        </div>
      ) : (
        <>
          <img
            className="exp-visual-img absolute inset-0 h-full w-full object-cover object-left-top"
            style={role.visualPosition ? { objectPosition: role.visualPosition } : undefined}
            src={role.visual}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-6 pt-16">
            <p className="text-[13px] font-medium leading-snug text-white">{role.caption}</p>
          </div>
        </>
      )}
    </div>
  );
}

function RoleCard({ role, index }) {
  return (
    <article
      className="exp-card relative md:sticky md:top-[calc(104px+var(--i)*22px)] md:h-[min(640px,calc(100svh-140px))] md:pb-8"
      style={{ "--i": index, zIndex: index + 1 }}
    >
      <div className="exp-card-inner relative h-full origin-top overflow-hidden rounded-[32px] border border-black/[0.06] bg-paper will-change-transform">
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-6 p-6 md:grid-cols-[1.05fr_0.95fr] md:grid-rows-none md:gap-10 md:p-10 lg:gap-14 lg:p-12">
          <div className="flex min-w-0 flex-col">
            <div className="exp-part flex flex-wrap items-center gap-2.5 text-sm font-medium text-muted">
              <span>{role.period}</span>
              {role.current && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bone px-2.5 py-1 text-[12px] text-ink">
                  <span className="exp-live h-1.5 w-1.5 rounded-full bg-[#34c759]" aria-hidden="true" />
                  Current
                </span>
              )}
              {role.industry && <span className="rounded-full border border-black/15 px-2.5 py-1 text-[12px]">{role.industry}</span>}
            </div>

            <h3 className="exp-part mt-7 text-[clamp(28px,2.9vw,48px)] font-semibold leading-[1.02] tracking-[-0.035em]">
              {role.site ? (
                <a className="group/name transition-colors duration-300 hover:text-muted" href={role.site} target="_blank" rel="noreferrer">
                  {role.company}
                  <ArrowUpRight className="ml-1 inline-block h-[0.5em] w-[0.5em] -translate-y-[0.45em] text-muted" strokeWidth={2.5} aria-hidden="true" />
                </a>
              ) : (
                role.company
              )}
            </h3>
            <p className="exp-role exp-part mt-2.5 text-lg font-medium text-bone/85">{role.role}</p>
            <p className="exp-body exp-part mt-4 max-w-[58ch] text-[16px] leading-[1.6] text-muted">{role.body}</p>

            {role.results && <Results items={role.results} />}

            {(role.links || role.stack) && (
              <div className="exp-foot exp-part mt-auto flex flex-wrap items-center gap-2 pt-8">
                {role.links?.map((link) => (
                  <a
                    key={link.href}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-bone px-4 text-[13px] font-medium text-ink transition-opacity duration-300 hover:opacity-80"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label} <SwapIcon icon={ArrowUpRight} size={13} />
                  </a>
                ))}
                {role.stack?.map((tool) => (
                  <span key={tool} className="rounded-full border border-black/15 px-3 py-1.5 text-[13px] font-medium text-muted">
                    {tool}
                  </span>
                ))}
              </div>
            )}
          </div>

          <RoleVisual role={role} />
        </div>
        <div className="exp-card-shade pointer-events-none absolute inset-0 rounded-[32px] bg-bone opacity-0" aria-hidden="true" />
      </div>
    </article>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="experience-section relative bg-ink px-4 pt-24 text-bone md:px-10 md:pt-32">
      <SectionHead name="experience" className="mb-4 md:mb-6" label="Experience" title="Health &amp; fintech AI." tail="Four roles. Shipped." />

      <div className="experience-list grid">
        {/* The phone layout scrolls through the spacer after each card; see motion/sections.js. */}
        {experience.flatMap((role, index) => [
          <RoleCard key={role.company} role={role} index={index} />,
          <div key={`space-${role.company}`} className="exp-scroll-space md:hidden" aria-hidden="true" />,
        ])}
        <div className="h-[14vh]" aria-hidden="true" />
      </div>
    </section>
  );
}
