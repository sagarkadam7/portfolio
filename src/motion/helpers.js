import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const all = (selector, scope) => gsap.utils.toArray(selector, scope);

// The motion code arrives after the page does. Anything already on screen by then stays
// as it is, instead of vanishing and coming back.
const onScreen = (trigger) => {
  const element = typeof trigger === "string" ? document.querySelector(trigger) : trigger;
  return element.getBoundingClientRect().top < window.innerHeight * 0.95;
};

// The default entrance: a short lift into place.
export const rise = (targets, trigger, { start = "top 80%", y = 28, duration = 0.85, stagger = 0.08 } = {}) =>
  onScreen(trigger) ||
  gsap.fromTo(
    targets,
    { y, opacity: 0 },
    { y: 0, opacity: 1, duration, stagger, ease: "power3.out", scrollTrigger: { trigger, start } },
  );

// Headlines turn up line by line. SplitText re-measures them when the font loads.
export const revealLines = (selector, trigger, start = "top 75%") =>
  onScreen(selector) ||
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
  onScreen(selector) ||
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
