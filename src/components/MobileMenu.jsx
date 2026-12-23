import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { PROFILE, mobileNavLinks } from "../data/content.js";
import { navigateToSection, pauseScroll, resumeScroll } from "../lib/scroll.js";

export default function MobileMenu({ open, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = () => { if (desktop.matches && open) onClose(); };
    onChange();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    pauseScroll();
    document.documentElement.style.overflow = "hidden";
    const previousFocus = document.activeElement;
    const focusFrame = requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = [...(dialogRef.current?.querySelectorAll("a[href], button:not([disabled])") || [])];
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      resumeScroll();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      if (previousFocus instanceof window.HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  const go = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onClose();
    // Let the menu release the scroll lock before navigating.
    setTimeout(() => navigateToSection(href), 0);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          id="mobile-menu"
          className="fixed inset-0 z-[55] flex flex-col gap-6 overflow-y-auto bg-[#ffffff] px-5 pb-8 pt-5 text-bone md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold tracking-tight">Sagar Kadam</span>
            <button ref={closeRef} type="button" className="mobile-ask-button" onClick={onClose} aria-label="Close menu">
              <X size={16} /> Close
            </button>
          </div>
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {mobileNavLinks.map(([label, href], index) => (
              <div key={href} className="overflow-hidden border-b border-black/10">
                <motion.a
                  href={href}
                  data-menu-link
                  onClick={(event) => go(event, href)}
                  className="flex items-baseline gap-4 py-2 text-[clamp(34px,10.5vw,64px)] font-semibold tracking-[-0.035em] leading-[1.02]"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "110%" }}
                  transition={{ duration: 0.2, delay: index * 0.015, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="text-xs font-medium text-signal">{String(index + 1).padStart(2, "0")}</span>
                  {label}
                </motion.a>
              </div>
            ))}
          </nav>
          <motion.div
            className="mt-10 grid gap-3 text-[12px] font-medium text-muted"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <a href={`mailto:${PROFILE.email}`} className="text-bone">
              {PROFILE.email}
            </a>
            <div className="flex gap-6">
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
