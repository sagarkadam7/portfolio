import { useCallback, useRef, useState } from "react";
import AskAgent from "./components/AskAgent.jsx";
import Header from "./components/Header.jsx";
import MobileMenu from "./components/MobileMenu.jsx";
import Pill from "./components/Pill.jsx";
import ScrollProgress from "./components/ScrollProgress.jsx";
import { useSectionLinks } from "./lib/scroll.js";
import { useCurrentSection } from "./lib/useCurrentSection.js";
import { useEagerImages } from "./lib/useEagerImages.js";
import { useScrub } from "./lib/useScrub.js";
import { useSmoothScroll } from "./lib/useSmoothScroll.js";
import { useReveals } from "./motion/useReveals.js";
import Contact from "./sections/Contact.jsx";
import Ask from "./sections/Ask.jsx";
import Experience from "./sections/Experience.jsx";
import Footer from "./sections/Footer.jsx";
import Hero from "./sections/Hero.jsx";
import Skills from "./sections/Skills.jsx";
import Work from "./sections/Work.jsx";

export default function App() {
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeSection = useCurrentSection();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);

  useSectionLinks();
  useEagerImages();
  useSmoothScroll();
  useScrub(rootRef);
  useReveals(rootRef);

  return (
    <div ref={rootRef} className="min-h-screen bg-ink font-display text-bone">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <Header menuOpen={menuOpen} onOpenMenu={openMenu} active={activeSection} />
      <MobileMenu open={menuOpen} onClose={closeMenu} active={activeSection} />
      <Pill active={activeSection} open={menuOpen} onOpen={openMenu} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Work />
        <Skills />
        <Experience />
        <Ask />
        <Contact />
      </main>
      <Footer />
      <AskAgent />
    </div>
  );
}
