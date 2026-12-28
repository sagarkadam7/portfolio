import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../../lib/device.js";

const TAIL = 0.55; // how long the last scene stays, in scenes. Matches --units in demos.css.
const EARLY = 0.2; // a scene takes over just before its colour has fully arrived

// Which scene is on stage, and whether anybody is looking.
export function useReel(reelRef, count) {
  const [active, setActive] = useState(0);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    const reel = reelRef.current;
    let frame = 0;
    const read = () => {
      frame = 0;
      const { top, bottom, height } = reel.getBoundingClientRect();
      const screen = window.innerHeight;
      setAwake(top < screen * 0.45 && bottom > screen * 0.5);
      if (prefersReducedMotion()) {
        const layers = [...reel.querySelectorAll(".dm-layer")];
        const nearest = layers.findIndex((layer) => layer.getBoundingClientRect().bottom > screen * 0.5);
        setActive(Math.max(0, nearest));
        return;
      }
      const at = (-top / (height - screen)) * (count - 1 + TAIL);
      setActive(Math.min(count - 1, Math.max(0, Math.floor(at + EARLY))));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const near = new IntersectionObserver(([entry]) => {
      window[entry.isIntersecting ? "addEventListener" : "removeEventListener"]("scroll", schedule, { passive: true });
      schedule();
    });
    near.observe(reel);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      near.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reelRef, count]);

  return { active, awake };
}
