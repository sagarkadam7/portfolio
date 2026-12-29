import { useEffect } from "react";
import { prefersReducedMotion } from "../../lib/device.js";
import { createGlide } from "../../lib/glide.js";

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const mix = (from, to, t) => from + (to - from) * t;

// Distances are in plate units (one plate is 56 by 35), so the model scales with the screen.
const HOVER = 9.5; // gap under the layer being read
const TIGHT = 5.5; // gap once the next layer has arrived, just enough to read the name
const SOLID = 1.25; // closed up into one block
const DROP = 15; // how far above its place a layer starts
const TILT = 58;
const LEAN = Math.sin((TILT * Math.PI) / 180); // how much of a gap shows on screen at that tilt

/**
 * The whole model follows from one number: the step being read. 0 is the first layer,
 * `count` is the last step, where the stack closes and turns to face the reader.
 */
function pose(at, count, big) {
  const turn = ease((at - count + 0.75) / 0.7);
  let z = 0;
  let height = 0;
  const plates = Array.from({ length: count }, (_, i) => {
    const landed = ease((at - i + 0.64) / 0.5); // it waits until the layer below has been read
    const settled = ease((at - i - 0.2) / 0.62);
    if (i > 0) {
      const gap = mix(mix(HOVER, TIGHT, settled), SOLID, turn);
      z += gap;
      height += gap * landed;
    }
    return { z: z + DROP * (1 - landed), opacity: clamp(landed * 2.2), here: landed > 0.94 };
  });
  return {
    plates,
    lift: (height * LEAN * (1 - turn)) / 2,
    tilt: mix(TILT, 17, turn),
    spin: mix(-45, -7, turn),
    scale: mix(1, big, turn),
  };
}

/** Reports the step nearest the reader and, unless motion is off, builds the stack to match. */
export function useStackScroll(rootRef, count, onStep) {
  useEffect(() => {
    const root = rootRef.current;
    const steps = [...root.querySelectorAll(".sk-step")];
    const rig = root.querySelector(".sk-rig");
    const plates = [...root.querySelectorAll(".sk-plate")].map((plate) => [plate, plate.querySelectorAll(".sk-back, .sk-face, .sk-screens")]);
    const still = prefersReducedMotion();
    let centres = [];
    let line = 0; // the height on screen where a step counts as being read
    let shown = null;
    let close = false;
    let big = 1.1; // how far the finished block can grow in the room it has

    const glide = createGlide((at) => {
      const next = pose(at, count, big);
      rig.style.transform = `translateY(calc(var(--u) * ${next.lift.toFixed(3)})) rotateX(${next.tilt.toFixed(2)}deg) rotateZ(${next.spin.toFixed(2)}deg) scale(${next.scale.toFixed(4)})`;
      plates.forEach(([plate, parts], i) => {
        const { z, opacity, here } = next.plates[i];
        plate.style.transform = `translateZ(calc(var(--u) * ${z.toFixed(3)}))`;
        plate.style.visibility = opacity > 0 ? "visible" : "hidden";
        plate.dataset.here = here;
        parts.forEach((part) => {
          part.style.opacity = opacity;
        });
      });
    });

    const read = () => {
      const y = line - root.getBoundingClientRect().top;
      const last = centres.length - 1;
      let i = 0;
      while (i < last - 1 && y > centres[i + 1]) i += 1;
      const target = Math.min(last, Math.max(-1, i + (y - centres[i]) / (centres[i + 1] - centres[i])));
      const step = Math.max(0, Math.round(target));
      if (step !== shown) {
        shown = step;
        onStep(step);
      }
      if (!still) glide.to(target);
    };

    const measure = () => {
      if (!close) return;
      const top = root.getBoundingClientRect().top;
      centres = steps.map((step) => {
        const box = step.getBoundingClientRect();
        return box.top - top + box.height / 2;
      });
      // Side by side the text is read mid-screen; stacked, it is read below the model.
      const stage = root.querySelector(".sk-stage").getBoundingClientRect();
      const beside = stage.width < root.clientWidth * 0.8;
      line = window.innerHeight * (beside ? 0.5 : 0.7);
      const unit = rig.offsetWidth / 56;
      big = Math.min(1.75, Math.max(1, Math.min((stage.width * 0.95) / (unit * 61), (stage.height * 0.88) / (unit * 43))));
      read();
    };

    // Listen only while the section is close by.
    const listen = (on) => window[on ? "addEventListener" : "removeEventListener"]("scroll", read, { passive: true });
    const nearby = new IntersectionObserver(
      ([entry]) => {
        close = entry.isIntersecting;
        listen(close);
        measure();
      },
      { rootMargin: "30% 0px" },
    );
    nearby.observe(root);
    const resized = new window.ResizeObserver(measure);
    resized.observe(root);

    return () => {
      nearby.disconnect();
      resized.disconnect();
      listen(false);
      glide.stop();
    };
  }, [rootRef, count, onStep]);
}
