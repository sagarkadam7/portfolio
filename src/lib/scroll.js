import { useEffect } from "react";
import { prefersReducedMotion } from "./device.js";
import { unfoldAll } from "./unfold.js";

// Desktop gets a smooth scroller (see useSmoothScroll.js). Touch screens scroll natively.
let scroller = null;

export const setScroller = (instance) => {
  scroller = instance;
};
export const pauseScroll = () => scroller?.stop();
export const resumeScroll = () => scroller?.start();

export function scrollToTarget(target, { duration, immediate = false } = {}) {
  const element = typeof target === "string" ? document.querySelector(target) : target;
  if (element === null) return;
  const behavior = immediate || prefersReducedMotion() ? "instant" : "smooth";
  if (scroller) {
    // Further away takes a little longer, so a long jump is a glide and not a blur.
    const distance = Math.abs(typeof element === "number" ? element - window.scrollY : element.getBoundingClientRect().top);
    const seconds = duration ?? Math.min(1.7, 0.7 + distance / 9000);
    scroller.scrollTo(element, { duration: seconds, easing: (t) => 1 - (1 - t) ** 4, immediate });
  } else if (typeof element === "number") window.scrollTo({ top: element, behavior });
  else element.scrollIntoView({ behavior });
}

export function navigateToSection(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  unfoldAll();
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  const heading = target.querySelector("h1, h2") || target;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  scrollToTarget(hash);
}

// In-page links scroll smoothly, update the address bar and move keyboard focus.
export function useSectionLinks() {
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || link.classList.contains("skip-link")) return;
      const hash = link.getAttribute("href");
      if (!document.getElementById(hash.slice(1))) return;
      event.preventDefault();
      navigateToSection(hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
