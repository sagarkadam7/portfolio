import { useEffect } from "react";
import { prefersReducedMotion } from "../lib/device.js";
import { scrollToTarget } from "../lib/scroll.js";
import { ScrollTrigger, gsap } from "./helpers.js";
import { sections } from "./sections.js";

// Sets up one section per task instead of all of them at once, so the page stays
// responsive to taps and scrolling while the motion is being wired.
export function useSiteMotion(rootRef) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {}, rootRef);
    const queue = [...sections];
    let timer = 0;

    const finish = () => {
      ScrollTrigger.refresh();
      // The Work pin adds height, so a link straight to a later section has to be re-aimed.
      const target = window.location.hash.length > 1 && document.getElementById(window.location.hash.slice(1));
      if (target) scrollToTarget(target, { immediate: true });
    };
    const next = () => {
      const section = queue.shift();
      if (!section) {
        finish();
        return;
      }
      context.add(section);
      timer = setTimeout(next, 0);
    };
    next();

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", refresh);
      context.revert();
    };
  }, [rootRef]);
}
