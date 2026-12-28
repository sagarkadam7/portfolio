import { useCallback, useRef, useState } from "react";
import AskAgent from "./components/AskAgent.jsx";
import Header from "./components/Header.jsx";
import MobileMenu from "./components/MobileMenu.jsx";
import ScrollProgress from "./components/ScrollProgress.jsx";
import SectionDock from "./components/SectionDock.jsx";
import { useSectionLinks } from "./lib/scroll.js";
import { useCurrentSection } from "./lib/useCurrentSection.js";
import { useEagerImages } from "./lib/useEagerImages.js";
import { useScrub } from "./lib/useScrub.js";
import { useSmoothScroll } from "./lib/useSmoothScroll.js";
import { useReveals } from "./motion/useReveals.js";
import About from "./sections/About.jsx";
import Contact from "./sections/Contact.jsx";
import Demos from "./sections/Demos.jsx";
import Experience from "./sections/Experience.jsx";
import Footer from "./sections/Footer.jsx";
import Hero from "./sections/Hero.jsx";
import HowIWork from "./sections/HowIWork.jsx";
import Skills from "./sections/Skills.jsx";
import Work from "./sections/Work.jsx";

export default function App() {
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeSection = useCurrentSection();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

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
      <Header menuOpen={menuOpen} onToggleMenu={toggleMenu} active={activeSection} />
      <MobileMenu open={menuOpen} onClose={closeMenu} />
      <SectionDock active={activeSection} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Demos />
        <Work />
        <Experience />
        <Skills />
        <HowIWork />
        <About />
        <Contact />
      </main>
      <Footer />
      <AskAgent />
    </div>
  );
}
