import { useEffect } from "react";
import { RAIL } from "./useRail.js";

const RISE = 0.46; // how far down a screen starts, as a share of its space
const FROM = 0.06; // of the panel's way across the window: where it starts to come up…
const TO = 0.52; // …and where it is all the way up

// The screen in each panel comes up as fast as you scroll.
export function useRise(listRef) {
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const row = window.matchMedia(RAIL); // there useRail.js moves them
    const parts = [...listRef.current.children].map((panel) => ({ panel, space: panel.querySelector(".pj-rise"), screen: panel.querySelector(".pj-rise img"), near: false, at: null }));
    let frame = 0;

    const paint = () => {
      frame = 0;
      if (row.matches) return parts.forEach((part) => (part.at = null));
      const tall = window.innerHeight;
      const next = parts.map(({ panel, space, near, at }) => {
        if (still.matches) return 0;
        if (!near) return at;
        const { top, height } = panel.getBoundingClientRect();
        const way = ((tall - top) / (tall + height) - FROM) / (TO - FROM);
        return Math.round((1 - Math.min(1, Math.max(0, way))) * RISE * space.clientHeight * 10) / 10;
      });
      parts.forEach((part, k) => {
        if (part.at === next[k]) return;
        part.at = next[k];
        part.screen.style.transform = part.at ? `translate3d(0, ${part.at}px, 0)` : "";
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(paint);
    };
    const watch = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => (parts.find(({ panel }) => panel === target).near = isIntersecting));
        schedule();
      },
      { rootMargin: "25% 0px" },
    );
    parts.forEach(({ panel }) => watch.observe(panel));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    still.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      still.removeEventListener("change", schedule);
      parts.forEach(({ screen }) => (screen.style.transform = ""));
    };
  }, [listRef]);
}
