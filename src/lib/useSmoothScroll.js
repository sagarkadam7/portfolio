import { useEffect } from "react";
import Lenis from "lenis";
import { hasFinePointer, prefersReducedMotion } from "./device.js";
import { setScroller } from "./scroll.js";

// A mouse wheel scrolls in steps, so desktop gets smoothing. Touch is already smooth.
// The loop only runs while the page is moving.
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return undefined;
    const lenis = new Lenis({ lerp: 0.105 });
    let frame = 0;
    const tick = (time) => {
      lenis.raf(time);
      frame = lenis.isScrolling === "smooth" ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      lenis.time = performance.now();
      frame = requestAnimationFrame(tick);
    };
    lenis.on("virtual-scroll", wake);
    setScroller({
      stop: () => lenis.stop(),
      start: () => lenis.start(),
      scrollTo(target, options) {
        // The page may have grown, and Lenis stops at the length it last measured.
        lenis.resize();
        lenis.scrollTo(target, options);
        wake();
      },
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      setScroller(null);
    };
  }, []);
}
