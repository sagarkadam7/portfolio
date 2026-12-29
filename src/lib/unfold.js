// Sections wait for the first screen to be drawn (see styles.css), then get their real size one at a time,
// so the page never stops to work.
const sections = () => [...document.querySelectorAll("main > section:not(:first-child), main ~ footer")];
const open = (section) => {
  section.style.contentVisibility = "visible";
};

// On the way to a certain place, every size has to be final at once.
export const unfoldAll = () => sections().forEach(open);

export function unfold() {
  const start = () => {
    if (window.location.hash) return unfoldAll();
    const waiting = sections();
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 60));
    const next = () => {
      const section = waiting.shift();
      if (!section) return;
      open(section);
      idle(next, { timeout: 400 });
    };
    idle(next, { timeout: 400 });
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
