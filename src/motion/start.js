// Everything that needs GSAP or Lenis starts here. It is loaded after the page is on
// screen, so the first paint and the first tap never wait for animation code.
import Lenis from "lenis";
import { hasFinePointer } from "../lib/device.js";
import { scrollToTarget, setScroller } from "../lib/scroll.js";
import { ScrollTrigger, gsap } from "./helpers.js";
import { magneticButtons } from "./magnetic.js";
import { sections } from "./sections.js";

// Mouse wheels scroll in steps, so desktop gets smoothing. Touch is already smooth.
function smoothWheel() {
  if (!hasFinePointer()) return () => {};
  const lenis = new Lenis({ lerp: 0.12 });
  setScroller(lenis);
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
    setScroller(null);
  };
}

// The Work pin makes the page longer after it is already on screen. Whenever that happens,
// keep what the visitor was looking at in the same spot, within the same frame.
function holdPlace(root) {
  const topOf = (element) => element.getBoundingClientRect().top;
  const pageHeight = () => document.documentElement.scrollHeight;
  const here = [...root.querySelectorAll("main > section")].find((section) => section.getBoundingClientRect().bottom > 1);
  if (!here) return () => {};
  let top = topOf(here);
  let height = pageHeight();
  return () => {
    const moved = topOf(here) - top;
    if (pageHeight() === height) top += moved;
    else if (Math.abs(moved) > 1) scrollToTarget(window.scrollY + moved, { immediate: true });
    height = pageHeight();
  };
}

export function start(root) {
  const hold = holdPlace(root);
  // Phones resize the window whenever the address bar slides; that is not a new layout.
  ScrollTrigger.config({ ignoreMobileResize: true });

  const stopScroller = smoothWheel();
  const context = gsap.context(() => {}, root);
  const queue = [...sections, magneticButtons];
  let timer = 0;

  const finish = () => {
    ScrollTrigger.refresh();
    hold();
    gsap.ticker.remove(hold);
  };
  // One section per task, so the page can answer a tap in between.
  const next = () => {
    const section = queue.shift();
    if (!section) {
      finish();
      return;
    }
    context.add(section);
    timer = setTimeout(next, 0);
  };
  gsap.ticker.add(hold);
  next();

  return () => {
    clearTimeout(timer);
    gsap.ticker.remove(hold);
    context.revert();
    stopScroller();
  };
}
