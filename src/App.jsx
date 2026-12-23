import { useCallback, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import AskAgent from "./components/AskAgent.jsx";
import Cursor from "./components/Cursor.jsx";
import Header from "./components/Header.jsx";
import MobileMenu from "./components/MobileMenu.jsx";
import ScrollProgress from "./components/ScrollProgress.jsx";
import SectionDock from "./components/SectionDock.jsx";
import { useMagnetic } from "./lib/pointer.js";
import { useSectionLinks, useSmoothScroll } from "./lib/scroll.js";
import { useCurrentSection } from "./lib/useCurrentSection.js";
import { useEagerImages } from "./lib/useEagerImages.js";
import { useSiteMotion } from "./motion/useSiteMotion.js";
import About from "./sections/About.jsx";
import Contact from "./sections/Contact.jsx";
import Demos from "./sections/Demos.jsx";
import Experience from "./sections/Experience.jsx";
import Footer from "./sections/Footer.jsx";
import Hero from "./sections/Hero.jsx";
import Services from "./sections/Services.jsx";
import Skills from "./sections/Skills.jsx";
import Stack from "./sections/Stack.jsx";
import Work from "./sections/Work.jsx";

export default function App() {
  const rootRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const activeSection = useCurrentSection();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  useSmoothScroll();
  useSectionLinks();
  useEagerImages();
  useSiteMotion(rootRef);
  useMagnetic();

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="min-h-screen bg-ink font-display text-bone">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ScrollProgress />
        <Cursor />
        <Header menuOpen={menuOpen} onToggleMenu={toggleMenu} active={activeSection} />
        <MobileMenu open={menuOpen} onClose={closeMenu} />
        <SectionDock active={activeSection} hidden={menuOpen || assistantOpen} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <About />
          <Demos />
          <Experience />
          <Work />
          <Skills />
          <Services />
          <Stack />
          <Contact />
        </main>
        <Footer />
        <AskAgent onOpenChange={setAssistantOpen} />
      </div>
    </MotionConfig>
  );
}
