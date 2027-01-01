import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import { PROFILE } from "../data/content.js";
import { usePuneTime } from "../lib/usePuneTime.js";
import PulseName from "../pulse/PulseName.jsx";
import { usePulse } from "../pulse/usePulse.js";

// The opening again with the lights off: same portrait, same line, name in white.
export default function Contact() {
  const [copied, setCopied] = useState(false);
  const figureRef = useRef(null);
  const time = usePuneTime();
  usePulse(figureRef);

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
    <section id="contact" className="end">
      <div className="end-copy">
        <h2 className="section-title end-title">Got something that has to work?</h2>
        <p className="end-say">A role, a product, or an AI you can’t trust yet. Write to me.</p>
        <div className="end-mail">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <button type="button" onClick={copyEmail}>
            {copied ? <Check size={17} strokeWidth={2.4} /> : <Copy size={17} strokeWidth={2.2} />}
            {copied ? "Copied" : "Copy"}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? "Email address copied to clipboard" : ""}
          </span>
        </div>
        <div className="end-links">
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <SwapIcon icon={ArrowUpRight} size={19} strokeWidth={2.2} />
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            GitHub <SwapIcon icon={ArrowUpRight} size={19} strokeWidth={2.2} />
          </a>
        </div>
        <p className="end-where">Pune, India{time && `, ${time}`}. Come and say hello.</p>
      </div>
      <div ref={figureRef} className="end-figure">
        <img
          className="pl-me"
          src="/img/sagar-kadam.webp"
          srcSet="/img/sagar-kadam-560.webp 560w, /img/sagar-kadam.webp 885w"
          sizes="(max-width: 767px) 92vw, 62svh"
          alt="Sagar Kadam, AI full stack engineer in Pune"
          width="885"
          height="1096"
          loading="lazy"
          decoding="async"
        />
        <PulseName />
      </div>
    </section>
  );
}
