import { useEffect } from "react";
import { followStops } from "../lib/stops.js";

// Has to match "one row on a phone" in work.css.
export const RAIL = "(max-width: 899px) and (orientation: portrait) and (min-height: 521px) and (prefers-reduced-motion: no-preference)";
const RISE = 0.34; // how far down the next screen still is, as a share of its space

/** On a phone the other projects are one row that stays in place: scrolling down moves it sideways, one project at a time. */
export function useRail(boxRef) {
  useEffect(() => {
    const box = boxRef.current;
    const media = window.matchMedia(RAIL);
    const pin = box.querySelector(".pj-pin");
    const rail = box.querySelector(".pj-rail");
    const marks = [...box.querySelectorAll(".pj-stop")];
    const panels = [...box.querySelectorAll(".pj-half")];
    const cards = [...panels, box.querySelector(".pj-others")];
    const names = panels.map(({ id }) => id);
    const last = marks.length - 1;
    let way = 0; // how far the row goes in all
    let rises = [];
    let stops = null;
    let touch = null;
    let rest = 0;

    const paint = (at) => {
      rail.style.transform = `translate3d(${((-at / last) * way).toFixed(1)}px, 0, 0)`;
      rises.forEach(({ screen, space }, k) => {
        const off = Math.min(1, Math.max(0, k - at));
        screen.style.transform = off ? `translate3d(0, ${(off * RISE * space).toFixed(1)}px, 0)` : "";
      });
    };

    const setUp = () => {
      if (media.matches) {
        const end = cards.at(-1);
        way = end.offsetLeft + end.offsetWidth + cards[0].offsetLeft - pin.clientWidth;
        rises = panels.map((panel) => ({ screen: panel.querySelector(".pj-rise img"), space: panel.querySelector(".pj-rise").clientHeight }));
        if (stops) return stops.jump();
        // A link to one of these projects has to land on its place in the scroll.
        panels.forEach((panel, k) => {
          panel.removeAttribute("id");
          marks[k].id = names[k];
        });
        stops = followStops(box, marks, paint, 11);
        const asked = marks.find(({ id }) => id && `#${id}` === window.location.hash);
        if (asked) requestAnimationFrame(() => asked.scrollIntoView({ behavior: "instant" }));
        return;
      }
      if (!stops) return;
      stops.stop();
      stops = null;
      rail.style.transform = "";
      rises.forEach(({ screen }) => (screen.style.transform = ""));
      panels.forEach((panel, k) => {
        marks[k].removeAttribute("id");
        panel.id = names[k];
      });
    };

    const yOf = (k) => marks[k].getBoundingClientRect().top + window.scrollY;
    const snap = (on) => (document.documentElement.style.scrollSnapType = on ? "" : "none");

    // Whoever pushes the row itself sideways moves it too.
    const onDown = ({ touches }) => {
      if (!stops || touches.length > 1) return (touch = null);
      const from = window.scrollY;
      const k = marks.reduce((best, _, i) => (Math.abs(yOf(i) - from) < Math.abs(yOf(best) - from) ? i : best), 0);
      touch = { x: touches[0].clientX, y: touches[0].clientY, from, k, dx: 0, sideways: null };
    };
    const onMove = ({ touches }) => {
      if (!touch || touch.sideways === false) return;
      touch.dx = touches[0].clientX - touch.x;
      const dy = touches[0].clientY - touch.y;
      if (touch.sideways === null) {
        if (Math.hypot(touch.dx, dy) < 8) return;
        touch.sideways = Math.abs(touch.dx) > Math.abs(dy);
        if (!touch.sideways) return;
        clearTimeout(rest);
        snap(false);
      }
      const ratio = (yOf(last) - yOf(0)) / way;
      window.scrollTo({ top: Math.min(yOf(last), Math.max(yOf(0), touch.from - touch.dx * ratio)), behavior: "instant" });
    };
    const onUp = () => {
      if (touch?.sideways) {
        const turn = Math.abs(touch.dx) > 36 ? -Math.sign(touch.dx) : 0;
        window.scrollTo({ top: yOf(Math.min(last, Math.max(0, touch.k + turn))), behavior: "smooth" });
        rest = setTimeout(snap, 650, true);
      }
      touch = null;
    };

    const onFocus = ({ target }) => {
      const k = cards.findIndex((card) => card.contains(target));
      if (stops && k >= 0) window.scrollTo({ top: yOf(k), behavior: "instant" });
    };

    const size = new ResizeObserver(setUp);
    size.observe(pin);
    media.addEventListener("change", setUp);
    box.addEventListener("focusin", onFocus);
    rail.addEventListener("touchstart", onDown, { passive: true });
    rail.addEventListener("touchmove", onMove, { passive: true });
    rail.addEventListener("touchend", onUp);
    rail.addEventListener("touchcancel", onUp);
    return () => {
      stops?.stop();
      clearTimeout(rest);
      snap(true);
      size.disconnect();
      media.removeEventListener("change", setUp);
      box.removeEventListener("focusin", onFocus);
      rail.removeEventListener("touchstart", onDown);
      rail.removeEventListener("touchmove", onMove);
      rail.removeEventListener("touchend", onUp);
      rail.removeEventListener("touchcancel", onUp);
    };
  }, [boxRef]);
}
