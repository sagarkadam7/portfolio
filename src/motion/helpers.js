import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const all = (selector, scope) => gsap.utils.toArray(selector, scope);

// The default entrance: a short lift into place.
export const rise = (targets, trigger, { start = "top 80%", y = 28, duration = 0.85, stagger = 0.08 } = {}) =>
  gsap.fromTo(
    targets,
    { y, opacity: 0 },
    { y: 0, opacity: 1, duration, stagger, ease: "power3.out", scrollTrigger: { trigger, start } },
  );

// Section-head hairlines draw in from the left.
export const drawRule = (section) =>
  gsap.fromTo(
    `${section} .rule-draw`,
    { "--rule": 0 },
    { "--rule": 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: `${section} .rule-draw`, start: "top 82%" } },
  );

// Headlines turn up line by line. SplitText re-measures them when the font loads.
export const revealLines = (selector, trigger, start = "top 75%") =>
  SplitText.create(selector, {
    type: "lines",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 70,
        opacity: 0,
        rotateX: -35,
        transformOrigin: "50% 100%",
        transformPerspective: 900,
        duration: 1,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: { trigger, start },
      }),
  });

// Headlines wipe open from the left.
export const wipe = (selector, trigger, start = "top 72%") =>
  gsap.fromTo(
    selector,
    { clipPath: "inset(-10% 100% -20% 0%)", x: -40 },
    {
      clipPath: "inset(-10% 0% -20% 0%)",
      x: 0,
      duration: 1.1,
      ease: "power4.out",
      scrollTrigger: { trigger, start },
    },
  );

// Counts up to the number already written in the element.
export const countUp = (element, trigger) => {
  const end = Number(element.dataset.count);
  const counter = { value: 0 };
  gsap.to(counter, {
    value: end,
    duration: 1.4,
    ease: "power3.out",
    scrollTrigger: { trigger, start: "top 92%" },
    onStart: () => {
      element.textContent = "0";
    },
    onUpdate: () => {
      element.textContent = Math.round(counter.value);
    },
  });
  return () => {
    element.textContent = String(end);
  };
};
