import { useEffect } from "react";
import { hasFinePointer, prefersReducedMotion } from "./device.js";
import { setScroller } from "./scroll.js";

const PULL = 8.5; // how firmly the page is drawn to where the wheel sent it, per second
const LINE = 36; // what one "line" of a wheel is worth, for browsers that count in lines

// The trip after a click on a link: it picks up speed for the first third, then lands softly.
const START = 0.3;
const TOP = 1 / (START / 2 + (1 - START) / 3);
const travel = (way) => (way < START ? (TOP * way * way) / (2 * START) : 1 - ((TOP * (1 - START)) / 3) * ((1 - way) / (1 - START)) ** 3);

const pageEnd = () => document.documentElement.scrollHeight - window.innerHeight;

// Something under the mouse that scrolls by itself, like the answers in the assistant.
function scrollsItself(target) {
  for (let el = target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(window.getComputedStyle(el).overflowY)) return true;
  }
  return false;
}

/**
 * A mouse wheel moves in clicks. Here the page has weight: every click adds a push, speed builds and fades
 * without a single jump, and turning the wheel back answers at once. Touch is already smooth and stays native.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return undefined;
    let at = window.scrollY;
    let goal = at;
    let speed = 0;
    let frame = 0;
    let before = 0;
    let glide = null; // a trip to a certain place, after a click on a link

    const rest = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      speed = 0;
      glide = null;
      at = goal = window.scrollY;
    };

    const tick = (now) => {
      const passed = Math.min(0.05, Math.max(0, (now - before) / 1000));
      before = now;
      // The scrollbar, a key or the browser moved the page: carry on from there.
      const moved = window.scrollY - at;
      if (Math.abs(moved) > 2) {
        at += moved;
        goal = Math.min(pageEnd(), Math.max(0, goal + moved));
        if (glide) glide.from += moved;
      }
      if (glide) {
        glide.time += passed;
        const way = Math.min(1, glide.time / glide.seconds);
        at = glide.from + (goal - glide.from) * travel(way);
        if (way === 1) glide = null;
        speed = 0;
      } else {
        const off = at - goal;
        const pull = (speed + PULL * off) * passed;
        const left = Math.exp(-PULL * passed);
        at = goal + (off + pull) * left;
        speed = (speed - PULL * pull) * left;
      }
      const done = !glide && Math.abs(at - goal) < 0.35 && Math.abs(speed) < 12;
      if (done) at = goal;
      window.scrollTo({ top: at, behavior: "instant" });
      if (done) {
        frame = 0;
        speed = 0;
      } else frame = requestAnimationFrame(tick);
    };

    const go = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onWheel = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (document.querySelector("dialog[open]") || scrollsItself(event.target)) return;
      event.preventDefault();
      const push = event.deltaY * (event.deltaMode === 1 ? LINE : event.deltaMode === 2 ? window.innerHeight : 1);
      if (!frame || glide) {
        const kept = speed;
        rest();
        speed = kept;
      }
      // Turned back: forget what was left of the old direction.
      if (push * (goal - at) < 0) goal = at;
      goal = Math.min(pageEnd(), Math.max(0, goal + push));
      go();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    setScroller({
      scrollTo(target, { duration = 1, immediate = false } = {}) {
        rest();
        const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY - (parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0);
        goal = Math.round(Math.min(pageEnd(), Math.max(0, top)));
        if (immediate) {
          window.scrollTo({ top: goal, behavior: "instant" });
          rest();
          return;
        }
        glide = { from: at, time: 0, seconds: duration };
        go();
      },
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      setScroller(null);
    };
  }, []);
}
