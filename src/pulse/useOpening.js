import { useEffect } from "react";
import { createGlide } from "../lib/glide.js";
import { createHeartbeat, handOver } from "./heartbeat.js";

// The same condition as the CSS that pins the stage, so the two never disagree.
const LIVE = "(scripting: enabled) and (prefers-reduced-motion: no-preference)";

const span = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));

// The opening, measured in screens of scrolling: the name sinks to a flat line, the lights
// go out, minutes pass, a question, an answer.
const STEPS = [0.62, 1.86, 2.42];
const stepAt = (screens) => STEPS.filter((start) => screens >= start).length;

export function useOpening(rootRef) {
  useEffect(() => {
    if (!window.matchMedia(LIVE).matches) return undefined;
    const root = rootRef.current;
    const find = (selector) => root.querySelector(selector);
    const stage = root.firstElementChild;
    const [name, copy, base, me, story, line, clock] = [
      ".pl-name", ".pl-copy", ".pl-base", ".pl-me", ".pl-story", ".pl-story .pl-line", ".pl-clock",
    ].map(find);

    const heart = createHeartbeat(stage, [...name.children], { dot: find(".pl-dot"), trace: find(".pl-trace") });
    const ready = createHeartbeat(stage, [find(".pl-ready svg")], { flat: true });
    let step = -1;
    let time = "";

    const paint = (screens) => {
      const fall = span(screens, 0.03, 0.56);
      name.style.transform = `scaleY(${Math.max(0.004, 1 - fall ** 1.7).toFixed(4)})`;
      const leave = span(screens, 0.02, 0.32);
      [copy, base].forEach((part) => {
        part.style.opacity = 1 - leave;
        part.style.transform = `translateY(${(-34 * leave).toFixed(1)}px)`;
        part.style.visibility = leave === 1 ? "hidden" : "";
      });
      me.style.transform = `scale(${(1 + 0.05 * span(screens, 0, 0.8)).toFixed(4)})`;
      stage.toggleAttribute("data-moving", screens > 0.02);

      const dark = span(screens, 0.46, 0.66);
      story.style.opacity = dark;
      me.style.visibility = dark === 1 ? "hidden" : "";

      // Each minute takes about as much off the line as it takes off the odds.
      const minutes = 5 * span(screens, 0.92, 1.72);
      const now = stepAt(screens);
      const left = now === 3 ? 1 : 1 - 0.085 * minutes;
      line.style.transform = `scaleX(${left.toFixed(4)})`;
      clock.style.transform = `translateX(${(-(1 - left) * stage.clientWidth).toFixed(1)}px)`;
      const seconds = Math.floor(minutes * 60);
      const next = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
      if (next !== time) {
        time = next;
        clock.textContent = next;
      }

      if (now === step) return;
      if (step > 0 && now === 0) heart.beat();
      step = now;
      stage.dataset.step = now;
      ready.raise(now === 3);
    };

    const glide = createGlide(paint);
    const read = () => glide.to(Math.max(0, -root.getBoundingClientRect().top / stage.clientHeight));

    const nearby = new IntersectionObserver(([entry]) => {
      window[entry.isIntersecting ? "addEventListener" : "removeEventListener"]("scroll", read, { passive: true });
      read();
    });
    nearby.observe(root);

    // Only a new width or a rotated phone is a new layout; the address bar sliding is not.
    let size = "";
    const resized = new window.ResizeObserver(() => {
      const next = `${stage.clientWidth}x${stage.clientHeight}`;
      if (next === size) return;
      size = next;
      const flattened = name.style.transform;
      name.style.transform = "none";
      heart.measure();
      ready.measure();
      name.style.transform = flattened;
      read();
    });
    resized.observe(stage);

    const first = setTimeout(() => step === 0 && heart.beat(), 700);
    const takeBack = handOver(heart, stage, name);

    return () => {
      clearTimeout(first);
      nearby.disconnect();
      resized.disconnect();
      glide.stop();
      takeBack();
      ready.stop();
      window.removeEventListener("scroll", read);
    };
  }, [rootRef]);
}
