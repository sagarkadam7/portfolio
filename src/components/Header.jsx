import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import AgentGlyph from "./AgentGlyph.jsx";
import { navLinks } from "../data/content.js";
import { openAskAgent } from "../lib/askEvents.js";
import Word from "../pulse/Word.jsx";

export default function Header({ menuOpen, onToggleMenu, active }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    setScrolled(lastY > 60);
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
      className={`site-header pointer-events-none fixed left-0 top-0 z-50 flex w-full items-center justify-between px-5 py-5 text-bone md:px-10 ${
        hidden && !menuOpen ? "is-hidden" : ""
      } ${scrolled && !menuOpen ? "is-scrolled" : ""} ${menuOpen ? "is-inactive" : ""}`}
    >
      <a className="nav-glass nav-name pointer-events-auto" href="#top">
        <span className="sr-only">Sagar Kadam, back to the top</span>
        <Word text="SAGAR" />
        <Word text="KADAM" />
      </a>
      <nav className="nav-glass pointer-events-auto nav-links hidden gap-9 font-medium md:flex" aria-label="Main navigation">
        {navLinks.map(([label, href]) => {
          const isActive = active === href.slice(1);
          return (
            <a
              key={href}
              className={href === "#contact" ? "nav-cta" : "nav-link"}
              href={href}
              aria-current={isActive ? "true" : undefined}
            >
              {label}
              {href !== "#contact" && <span className={`nav-underline ${isActive ? "is-active" : ""}`} aria-hidden="true" />}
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
        <AgentGlyph size={26} /> Ask me
      </button>
      <button
        type="button"
        className="mobile-ask-button"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
      >
        {menuOpen ? "Close" : "Menu"}
        {menuOpen ? <X size={15} strokeWidth={3} /> : <Menu size={15} strokeWidth={2.4} />}
      </button>
      </div>
    </header>
  );
}
