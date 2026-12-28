import { useEffect } from "react";
import { prefersReducedMotion } from "../lib/device.js";

// What arrives with a little motion when it first scrolls into view.
// [what, group that triggers it, milliseconds between items, how]
const REVEALS = [
  [".demos-title", null, 90, "lines"],
  [".dm-head p", null, 0, "rise"],
  [".xp-title", null, 90, "lines"],
  [".xp-copy > *", ".xp-sheet", 55, "rise"],
  [".xp-earlier li", ".xp-earlier", 110, "rise"],
  [".skills-title", null, 90, "lines"],
  [".hw-title", null, 90, "lines"],
  [".measured > *", ".measured", 80, "rise"],
  [".about-line", ".about-title", 130, "rise"],
  [".about-lead", null, 0, "rise"],
  [".about-fact", ".about-facts", 110, "rise"],
  [".end-title", null, 90, "lines"],
  [".end-copy > :not(h2)", ".end-copy", 80, "rise"],
];

// Every word gets a mask to rise out of, and waits for the line it sits on.
function maskWords(title, gap) {
  const walk = document.createTreeWalker(title, window.NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walk.nextNode()) texts.push(walk.currentNode);
  const words = [];
  texts.forEach((text) => {
    const parts = text.data.split(/(\s+)/).filter(Boolean);
    text.replaceWith(
      ...parts.map((part) => {
        if (!part.trim()) return document.createTextNode(" ");
        const mask = document.createElement("span");
        const word = document.createElement("span");
        mask.className = "mask";
        word.textContent = part;
        mask.append(word);
        words.push(mask);
        return mask;
      }),
    );
  });
  const tops = [...new Set(words.map((word) => word.offsetTop))].sort((a, b) => a - b);
  words.forEach((word, index) => word.style.setProperty("--wait", `${tops.indexOf(word.offsetTop) * gap + index * 18}ms`));
}

export function useReveals(rootRef) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = rootRef.current;
    const groups = new Map();
    // Whatever is on screen when the page wakes up stays as it is.
    const below = (element) => element.getBoundingClientRect().top > window.innerHeight * 0.95;

    REVEALS.forEach(([selector, group, gap, how]) => {
      root.querySelectorAll(group ?? selector).forEach((trigger) => {
        if (!below(trigger)) return;
        const items = group ? [...trigger.querySelectorAll(selector)] : [trigger];
        items.forEach((item, index) => {
          if (how === "lines") maskWords(item, gap);
          else item.style.setProperty("--wait", `${index * gap}ms`);
          item.dataset.reveal = how;
        });
        groups.set(trigger, items);
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          groups.get(target).forEach((item) => item.setAttribute("data-shown", ""));
        });
      },
      { rootMargin: "0px 0px -16% 0px" },
    );
    groups.forEach((_, trigger) => observer.observe(trigger));
    return () => {
      observer.disconnect();
      groups.forEach((items) => items.forEach((item) => item.removeAttribute("data-reveal")));
    };
  }, [rootRef]);
}
