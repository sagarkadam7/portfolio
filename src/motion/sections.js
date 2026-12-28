// One function per section, in page order. Order matters: Work pins the page, so
// everything below it has to be measured after that pin exists.
// Only transform and opacity change with the scroll; those never repaint the page.
// The opening and the 3D stack run on their own small loops (see pulse/ and sections/skills/).
import { hasFinePointer } from "../lib/device.js";
import { all, gsap, revealLines, rise, wipe } from "./helpers.js";

function demos() {
  revealLines(".demos-title", ".demos-title", "top 84%");
  rise(".dm-head p", ".dm-head", { start: "top 72%" });
  rise(".dm-stage", ".dm-stage", { start: "top 88%", y: 70, duration: 1.1 });
  rise(".dm-note", ".dm-notes", { start: "top 92%" });
}

function work() {
  const track = document.querySelector(".wk-track");
  const panels = all(".wk-panel");
  const media = gsap.matchMedia();
  const pinned = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
  media.add(`not all and ${pinned}`, () => {
    rise(panels.slice(0, 2), ".wk-track", { start: "top 92%", y: 70, stagger: 0.12 });
  });

  // With a mouse the section pins and the row slides sideways with the scroll. Touch
  // screens keep the native swipe, which is always smoother than anything scripted.
  media.add(pinned, () => {
    const frame = document.querySelector(".wk-pin");
    const rail = document.querySelector(".wk-rail");
    frame.classList.add("is-pinned");
    const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth);
    const slide = gsap.to(rail, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: ".wk-pin",
        start: "top top",
        end: () => `+=${distance() * 0.62}`,
        scrub: 0.5,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => gsap.set(".wk-dot", { xPercent: -100 + self.progress * 100 }),
      },
    });

    // Inside its panel each product drifts the other way, so the panels feel like windows.
    panels.forEach((panel) => {
      const screen = panel.querySelector(".wk-screen > *");
      if (!screen) return;
      gsap.fromTo(
        screen,
        { xPercent: 14 },
        { xPercent: -5, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true } },
      );
    });

    // Keyboard users tab along the row; bring the focused panel into view.
    const onFocus = (event) => {
      const panel = event.target.closest(".wk-panel");
      if (!panel || !event.target.matches(":focus-visible")) return;
      const trigger = slide.scrollTrigger;
      const ratio = Math.min(1, (panel.offsetLeft + track.offsetLeft) / distance());
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * ratio });
    };
    track.addEventListener("focusin", onFocus);
    return () => {
      track.removeEventListener("focusin", onFocus);
      frame.classList.remove("is-pinned");
    };
  });
}

function experience() {
  wipe(".xp-title", ".xp-title", "top 84%");

  const sheets = all(".xp-sheet");
  // Each sheet sticks once its last line has been read, so it needs to know its own height.
  const resize = new window.ResizeObserver((entries) => {
    entries.forEach(({ target }) => target.style.setProperty("--h", `${target.offsetHeight}px`));
  });
  sheets.forEach((sheet, index) => {
    resize.observe(sheet);
    rise(sheet.querySelectorAll(".xp-copy > *"), sheet, { start: "top 62%", y: 36, stagger: 0.06 });

    // The next sheet slides over this one, which sinks into the dark.
    const next = sheets[index + 1];
    if (!next) return;
    const scrollTrigger = { trigger: next, start: "top bottom", end: "top top", scrub: true };
    gsap.to(sheet.querySelector(".xp-shade"), { opacity: 0.6, ease: "none", scrollTrigger });
    if (hasFinePointer()) gsap.to(sheet.querySelector(".xp-inner"), { yPercent: -8, ease: "none", scrollTrigger: { ...scrollTrigger } });
  });
  rise(".xp-earlier li", ".xp-earlier", { start: "top 80%", stagger: 0.12 });

  return () => {
    resize.disconnect();
    sheets.forEach((sheet) => sheet.style.removeProperty("--h"));
  };
}

function skills() {
  revealLines(".skills-title", ".skills-title", "top 84%");
}

function howIWork() {
  wipe(".hw-title", ".hw-title", "top 84%");
  rise(".measured > *", ".measured", { start: "top 74%", y: 44 });
}

function about() {
  rise(".about-line", ".about-title", { start: "top 84%", y: 60, duration: 1, stagger: 0.16 });
  rise(".about-lead", ".about-lead", { start: "top 90%" });
  rise(".about-fact", ".about-facts", { start: "top 92%", stagger: 0.12 });
  // The photo drifts a little slower than its frame.
  gsap.fromTo(
    ".ab-frame img",
    { yPercent: 0 },
    { yPercent: -10.7, ease: "none", scrollTrigger: { trigger: ".ab-frame", start: "top bottom", end: "bottom top", scrub: true } },
  );
}

function contact() {
  revealLines(".end-title", ".end-title", "top 86%");
  rise(".end-copy > :not(h2)", ".end-copy", { start: "top 66%", stagger: 0.09 });
}

export const sections = [demos, work, experience, skills, howIWork, about, contact];
