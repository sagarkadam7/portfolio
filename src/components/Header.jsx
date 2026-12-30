import { useEffect, useState } from "react";
import { navLinks } from "../data/content.js";
import Word from "../pulse/Word.jsx";

// On the landing the name and the links sit in the corners. Further down they come together in one slim bar,
// which steps aside while you read and is back when you scroll up or reach for the top of the screen. A phone gets the pill instead (Pill.jsx).
export default function Header({ menuOpen, onOpenMenu, active }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(null); // null until the page has moved

  useEffect(() => {
    let lastY = window.scrollY;
    let timer = 0;
    let isOver = false; // the mouse is up there
    const isDown = () => window.scrollY > 160;
    const show = () => {
      setHidden(false);
      clearTimeout(timer);
      timer = setTimeout(() => !isOver && isDown() && setHidden(true), 2000);
    };
    const onMove = ({ clientY }) => {
      const wasOver = isOver;
      isOver = clientY < 88;
      if (isOver !== wasOver && isDown()) show();
    };
    if (lastY > 60) setScrolled(true);
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((was) => y > 60 || (was === null ? null : false));
      if (Math.abs(y - lastY) < 6) return;
      if (y > lastY && y > 160 && !isOver) setHidden(true);
      else show();
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <header inert={menuOpen} className={`site-header ${hidden ? "is-hidden" : ""} ${scrolled ? "is-scrolled" : scrolled === false ? "is-back" : ""} ${menuOpen ? "is-open" : ""}`}>
      <div className="nav-bar">
        <a className="nav-name" href="#top">
          <span className="sr-only">Sagar Kadam, back to the top</span>
          <Word text="SAGAR" />
          <Word text="KADAM" />
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          {navLinks.map(([label, href]) => (
            <a key={href} className={href === "#contact" ? "nav-cta" : "nav-link"} href={href} aria-current={active === href.slice(1) ? "true" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <button type="button" className="nav-open" onClick={onOpenMenu} aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label="Open the menu">
          <i className="two-lines" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
