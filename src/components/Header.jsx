import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import AgentGlyph from "./AgentGlyph.jsx";
import { navLinks } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";

export default function Header({ menuOpen, onToggleMenu, active }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > lastY && y > 160);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      inert={menuOpen}
      className={`site-header pointer-events-none fixed left-0 top-0 z-50 flex w-full items-start justify-between px-5 py-5 text-bone md:px-10 ${
        hidden && !menuOpen ? "is-hidden" : ""
      } ${scrolled && !menuOpen ? "is-scrolled" : ""} ${menuOpen ? "is-inactive" : ""}`}
    >
      <a className="nav-glass pointer-events-auto grid text-lg font-semibold leading-[0.82]" href="#top" aria-label="Sagar Kadam, back to top">
        <span>Sagar</span>
        <span>Kadam</span>
      </a>
      <nav className="nav-glass pointer-events-auto hidden gap-9 text-sm font-medium md:flex" aria-label="Main navigation">
        {navLinks.map(([label, href]) => {
          const isActive = active === href.slice(1);
          return (
            <a
              key={href}
              className="nav-link relative py-1"
              href={href}
              aria-current={isActive ? "true" : undefined}
            >
              {label}
              <span className={`nav-underline ${isActive ? "is-active" : ""}`} aria-hidden="true" />
            </a>
          );
        })}
      </nav>
      <div className="pointer-events-auto flex items-center gap-2 md:hidden">
      <button
        type="button"
        className="mobile-ask-button"
        onClick={() => openAskAgent()}
      >
        <AgentGlyph size={19} /> Ask AI
      </button>
      <button
        type="button"
        className="pointer-events-auto flex h-10 items-center gap-2 rounded-full border border-black/15 bg-white/75 px-4 text-[12px] font-medium backdrop-blur-xl md:hidden"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
      >
        {menuOpen ? "Close" : "Menu"}
        {menuOpen ? <X size={15} strokeWidth={3} /> : <Menu size={15} strokeWidth={3} />}
      </button>
      </div>
    </header>
  );
}
