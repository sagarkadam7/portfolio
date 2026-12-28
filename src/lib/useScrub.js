import { useEffect } from "react";

const clamp = (value) => Math.min(1, Math.max(0, value));

// Current browsers run the scroll-driven motion themselves (see .scrub in styles.css).
// The rest get told here how far each section has come, and play the same keyframes.
export function useScrub(rootRef) {
  useEffect(() => {
    if (window.CSS?.supports?.("animation-timeline: view()")) return undefined;
    const parts = [...rootRef.current.querySelectorAll("[data-scrub]")];
    let frame = 0;

    const paint = () => {
      frame = 0;
      const screen = window.innerHeight;
      parts.forEach((part) => {
        const { top, height } = part.getBoundingClientRect();
        // "cover" counts from the bottom of the screen to the top, "exit" while the section leaves,
        // and a pinned section while it is pinned.
        const kind = part.dataset.scrub;
        const done = kind === "cover" ? 1 - top / screen : kind === "exit" ? -top / height : -top / (height - screen);
        const next = clamp(done).toFixed(4);
        if (part.dataset.at === next) return;
        part.dataset.at = next;
        (part.dataset.scrub === "cover" ? part.previousElementSibling : part).style.setProperty("--t", next);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [rootRef]);
}
