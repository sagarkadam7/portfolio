import { BrandCluster } from "../components/BrandIcon.jsx";
import SectionHead from "../components/SectionHead.jsx";
import { stackPillars } from "../data/content.js";

export default function Stack() {
  return (
    <section id="stack" className="stack-section bg-[#ffffff] px-4 py-24 text-bone md:px-10 md:py-36">
      <SectionHead name="stack" className="mb-4 md:mb-6" label="What I bring" title="From product decision" tail="to production app." />

      <div className="stack-ledger">
        {stackPillars.map(({ logo, icons, title, body, tools }, index) => (
          <article
            key={title}
            className="stack-card group relative grid gap-x-10 gap-y-5 border-t border-black/12 py-9 md:py-11 lg:grid-cols-[0.36fr_1fr_0.62fr] lg:gap-x-14"
          >
            <div className="stack-part flex items-center gap-4 lg:items-start">
              <span className="stack-num text-[22px] leading-none text-muted tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="stack-logo">
                {icons ? (
                  <span className="brand-cluster brand-cluster--row" aria-hidden="true">
                    {icons.map((Icon, i) => (
                      <Icon key={i} size={18} strokeWidth={1.9} />
                    ))}
                  </span>
                ) : (
                  <BrandCluster area={logo} size={18} className="brand-cluster--row" />
                )}
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-[1fr_1fr] md:gap-10">
              <h3 className="stack-part stack-card-title text-[clamp(28px,3.1vw,46px)] font-semibold leading-[1] tracking-[-0.035em]">
                {title}
              </h3>
              <p className="stack-part max-w-[44ch] text-[16px] leading-[1.6] text-muted md:pt-1.5">{body}</p>
            </div>

            <ul className="stack-part flex flex-wrap content-start gap-x-5 gap-y-1.5 text-[14px] text-muted lg:justify-end lg:pt-2 lg:text-right">
              {tools.map((tool) => (
                <li key={tool} className="transition-colors duration-300 group-hover:text-bone/85">
                  {tool}
                </li>
              ))}
            </ul>
          </article>
        ))}
        <div className="border-t border-black/12" aria-hidden="true" />
      </div>
    </section>
  );
}
