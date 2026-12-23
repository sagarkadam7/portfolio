import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { prefersReducedMotion } from "./device.js";

let lenis = null;

export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();

export function scrollToTarget(target, { duration = 0.7, immediate = false } = {}) {
  const element = typeof target === "string" ? document.querySelector(target) : target;
  if (element === null) return;
  if (lenis) lenis.scrollTo(element, { duration, immediate });
  else if (typeof element === "number") window.scrollTo({ top: element });
  else element.scrollIntoView();
}

export function navigateToSection(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  const heading = target.querySelector("h1, h2") || target;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  scrollToTarget(hash);
}

export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const raf = (time) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  }, []);
}

// In-page links scroll smoothly, update the address bar and move keyboard focus.
export function useSectionLinks() {
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || link.hasAttribute("data-menu-link") || link.classList.contains("skip-link")) return;
      const hash = link.getAttribute("href");
      if (!document.getElementById(hash.slice(1))) return;
      event.preventDefault();
      navigateToSection(hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
