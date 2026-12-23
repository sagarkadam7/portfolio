import { ArrowDown, ArrowUpRight, Linkedin } from "lucide-react";
import AgentGlyph from "../components/AgentGlyph.jsx";
import ProductShot from "../components/ProductShot.jsx";
import SwapIcon from "../components/SwapIcon.jsx";
import { PROFILE, heroScreens } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";

const HEADLINE = [
  { tone: "text-bone", lines: ["AI Full Stack Engineer"] },
  { tone: "text-bone/50", lines: ["building AI powered SaaS", "trusted by Marriott, Hyatt", "and many more."] },
];

// The headline rises word by word. It is plain CSS, so it plays from the first
// paint and never waits for JavaScript.
function Headline() {
  let order = 0;
  return (
    <h1 className="hero-title mt-6 text-[clamp(40px,5.3vw,104px)] font-semibold leading-[1] tracking-[-0.04em] md:mt-7">
      {HEADLINE.map(({ tone, lines }) => (
        <span key={lines[0]} className={`block ${tone}`}>
          {lines.map((line) => (
            <span key={line} className="lg:block">
              {line.split(" ").map((word) => (
                <span key={word}>
                  <span className="rise-word" style={{ "--i": order++ }}>
                    {word}
                  </span>{" "}
                </span>
              ))}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

function Chip({ slot, value, label, note }) {
  return (
    <div className={`hs-chip hs-chip--${slot}`}>
      <div className={slot === "a" ? "mock-float" : "mock-float-b"}>
        <p className="text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums" data-count={value}>
          {value}
        </p>
        <p className="mt-2 text-[13px] font-medium text-bone">{label}</p>
        <p className="text-[12px] text-muted">{note}</p>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" className="hero-stage relative bg-ink px-4 pb-8 pt-28 text-bone md:px-10 md:pb-10 md:pt-32">
      <div className="hero-main relative z-10 lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(270px,25vw,420px)] lg:items-end lg:gap-14">
        <div className="min-w-0">
          <a
            href="#experience"
            className="rise group inline-flex max-w-full items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-muted shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-300 hover:border-black/25"
            style={{ "--delay": "0ms" }}
          >
            <img className="h-7 w-7 shrink-0 rounded-full" src="/img/sagar-avatar.webp" alt="" width="112" height="112" />
            <span className="shrink-0 text-bone">{PROFILE.name}</span>
            <span className="h-3 w-px shrink-0 bg-black/15" aria-hidden="true" />
            <span className="exp-live h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
            <span className="truncate">
              Leading 6 products<span className="hidden sm:inline"> at Think Health</span>
            </span>
            <ArrowUpRight
              className="hidden h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block"
              strokeWidth={2.4}
            />
          </a>

          <Headline />

          <div className="mt-7 grid gap-7 md:mt-9">
            <p
              className="hero-panel-lead rise max-w-[54ch] text-lg font-normal leading-relaxed text-muted md:text-xl md:leading-relaxed"
              style={{ "--delay": "420ms" }}
            >
              I lead <span className="text-bone">six products at Think Health</span>, from AI that checks a defibrillator
              in three minutes to gate passes approved on WhatsApp at{" "}
              <span className="text-bone">10 five-star hotels</span>. Before that,{" "}
              <span className="text-bone">Call IQ</span> at fintech AI startup SageAlpha.ai.
            </p>
            <div className="hero-cta rise flex flex-wrap gap-3" style={{ "--delay": "520ms" }}>
              <span className="hero-cta-item">
                <a
                  data-magnetic
                  className="btn-fill inline-flex items-center gap-2 rounded-full border border-signal/60 bg-signal px-6 py-3.5 text-sm font-medium text-ink"
                  href="#demos"
                >
                  Try what I built <SwapIcon icon={ArrowDown} axis="vertical" />
                </a>
              </span>
              <span className="hero-cta-item">
                <button
                  type="button"
                  data-magnetic
                  className="btn-fill btn-fill--signal inline-flex items-center gap-2 rounded-full border border-signal/35 bg-black/[0.04] px-5 py-3.5 text-sm font-medium text-bone"
                  onClick={() => openAskAgent()}
                >
                  <AgentGlyph size={20} className="btn-glyph text-signal" /> Ask my AI
                </button>
              </span>
              <span className="hero-cta-item">
                <a
                  data-magnetic
                  className="btn-fill btn-fill--signal inline-flex items-center gap-2 rounded-full border border-signal/25 px-5 py-3.5 text-sm font-medium text-bone"
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn <SwapIcon icon={Linkedin} size={16} axis="vertical" />
                </a>
              </span>
            </div>
          </div>
        </div>

        <div className="hero-person rise relative hidden self-stretch lg:-mb-24 lg:block" style={{ "--delay": "180ms" }}>
          <div className="hero-arch absolute bottom-0 left-[4%] right-[4%] top-[72px] rounded-t-full" aria-hidden="true" />
          <img
            className="absolute bottom-[40px] left-1/2 w-[104%] max-w-none -translate-x-1/2"
            src="/img/sagar-portrait.webp"
            alt="Sagar Kadam presenting at PSP-ASIS Connect, Mumbai"
            width="840"
            height="1055"
          />
          <span className="absolute -left-[9%] bottom-[30%] z-10 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12px] font-medium text-bone/75 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]">
            <span className="exp-live h-1.5 w-1.5 rounded-full bg-[#34c759]" aria-hidden="true" />
            Presenting at PSP-ASIS Connect
          </span>
        </div>
      </div>

      <div
        className="hero-showcase relative z-20 mt-10 h-[clamp(300px,40vw,760px)] overflow-hidden rounded-[32px] bg-paper md:mt-12"
        role="group"
        aria-label="Products Sagar built"
      >
        <div className="hs-plane absolute inset-0">
          <div className="hs-tilt absolute inset-0">
            {heroScreens.map((screen, index) => (
              <figure key={screen.host} className={`hs-card hs-card--${screen.slot}`} data-depth={screen.depth}>
                <div className="hs-par">
                  <div className="hs-rot">
                    <div className="hs-frame rise" style={{ "--delay": `${300 + Math.abs(index - 2) * 90}ms`, "--rise": "120px" }}>
                      <div className="hs-bar">
                        <span />
                        <span />
                        <span />
                        <em>{screen.host}</em>
                      </div>
                      <ProductShot
                        name={screen.image}
                        sizes="(max-width: 767px) 78vw, 46vw"
                        alt={`${screen.host} home screen`}
                        fetchPriority={screen.slot === "center" ? "high" : "low"}
                      />
                    </div>
                  </div>
                </div>
              </figure>
            ))}
          </div>
        </div>

        <Chip slot="a" value="6" label="Products I lead" note="At Think Health" />
        <Chip slot="b" value="100" label="SEO score" note="Every thinkhealth.in page" />
        <div className="hs-chip hs-chip--c">
          <div className="mock-float flex items-center gap-2.5">
            <span className="exp-live h-2 w-2 rounded-full bg-[#34c759]" aria-hidden="true" />
            <span className="text-[13px] font-medium text-bone">GateSmartX · live at 10 five-star hotels</span>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-24 bg-gradient-to-t from-paper to-transparent" aria-hidden="true" />
      </div>
    </section>
  );
}
