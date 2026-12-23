import { useState } from "react";
import { ArrowUpRight, Check, Copy, Linkedin, Mail } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import { LINKS, PROFILE } from "../data/content.js";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section id="contact" className="closing-stage relative overflow-hidden bg-paper px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="relative grid gap-12 lg:grid-cols-[1fr_0.72fr] lg:gap-16">
        <div>
          <p className="closing-label mb-6 flex items-center gap-2.5 text-sm font-medium text-muted">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-bone" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-bone" />
            </span>
            Open to conversations
          </p>
          <h2 className="closing-title max-w-5xl text-[clamp(48px,7.4vw,124px)] font-semibold tracking-[-0.035em] leading-[1.02]">
            Let&apos;s build something together.
          </h2>
        </div>

        <div className="closing-side grid content-end gap-8">
          <p className="closing-part max-w-xl text-base font-normal leading-relaxed text-muted md:text-lg">
            I&apos;m in Pune, India. Happy to talk about a role, a product idea or anything you&apos;re building with AI.
          </p>

          <div className="closing-part">
            <p className="text-[12px] font-medium text-muted">Email</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <a
                className="text-[clamp(18px,1.9vw,26px)] font-semibold tracking-[-0.035em] underline decoration-bone/25 decoration-2 underline-offset-[6px] transition-colors duration-300 hover:decoration-bone"
                href={`mailto:${PROFILE.email}`}
              >
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-bone/25 px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-300 hover:border-bone hover:bg-bone hover:text-ink"
              >
                {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} strokeWidth={3} />}
                {copied ? "Copied" : "Copy"}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>
          </div>

          <div className="closing-part flex flex-wrap gap-3">
            <a
              data-magnetic
              className="btn-fill btn-fill--signal inline-flex w-fit items-center gap-3 rounded-full border border-bone bg-bone px-6 py-4 text-sm font-medium text-ink"
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              Message on LinkedIn <SwapIcon icon={Linkedin} size={18} axis="vertical" />
            </a>
            <a
              data-magnetic
              className="btn-fill btn-fill--bone inline-flex w-fit items-center gap-3 rounded-full border border-bone/25 px-6 py-4 text-sm font-medium text-bone"
              href={`mailto:${PROFILE.email}`}
            >
              Email me <SwapIcon icon={Mail} size={18} axis="vertical" />
            </a>
            <a
              data-magnetic
              className="btn-fill btn-fill--bone inline-flex w-fit items-center gap-3 rounded-full border border-bone/25 px-6 py-4 text-sm font-medium text-bone"
              href={LINKS.aedInspect}
              target="_blank"
              rel="noreferrer"
            >
              Try AED Inspect <SwapIcon icon={ArrowUpRight} size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
