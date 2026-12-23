// One function per section, in page order. Order matters: Work pins the page, so
// everything below it has to be measured after that pin exists.
import { hasFinePointer } from "../lib/device.js";
import { ScrollTrigger, SplitText, all, countUp, drawRule, gsap, revealLines, rise, wipe } from "./helpers.js";

// The hero opens with CSS (see .rise and .rise-word). From here it reacts to scroll and pointer.
function hero() {
  // The product screens start as a loose stack and are dealt outwards as the page scrolls.
  const deal = { "far-left": 92, left: 44, right: -44, "far-right": -92 };
  const drift = { "far-left": -6, left: -7, right: 7, "far-right": 6 };
  Object.keys(deal).forEach((slot) => {
    const card = `.hs-card--${slot}`;
    if (!document.querySelector(card)) return;
    const turn = card.concat(" .hs-rot");
    const rotation = gsap.getProperty(turn, "rotation");
    gsap
      .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".hero-showcase", start: "top 95%", end: "bottom top", scrub: 0.6 } })
      .fromTo(card, { xPercent: deal[slot] }, { xPercent: 0, duration: 0.42, ease: "power1.out" }, 0)
      .fromTo(turn, { rotation: rotation * 0.3 }, { rotation, duration: 0.42, ease: "power1.out" }, 0)
      .to(card, { xPercent: drift[slot], duration: 0.58 }, 0.42);
  });

  gsap.fromTo(
    ".hs-tilt",
    { rotateX: 9, scale: 0.97 },
    { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".hero-showcase", start: "top bottom", end: "top 20%", scrub: true } },
  );

  gsap.to(".hero-main", {
    yPercent: -8,
    opacity: 0.25,
    ease: "none",
    scrollTrigger: { trigger: ".hero-stage", start: "top top", end: "45% top", scrub: true },
  });

  const undoCounts = all(".hs-chip [data-count]").map((element) => countUp(element, ".hero-showcase"));

  if (!hasFinePointer()) return () => undoCounts.forEach((undo) => undo());

  const stage = document.querySelector(".hero-stage");
  const layers = all(".hs-card").map((card) => {
    const layer = card.querySelector(".hs-par");
    return {
      depth: Number(card.dataset.depth),
      x: gsap.quickTo(layer, "x", { duration: 1.2, ease: "power3" }),
      y: gsap.quickTo(layer, "y", { duration: 1.2, ease: "power3" }),
    };
  });
  const onMove = (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    layers.forEach((layer) => {
      layer.x(x * -26 * layer.depth);
      layer.y(y * -16 * layer.depth);
    });
  };
  stage.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    stage.removeEventListener("pointermove", onMove);
    undoCounts.forEach((undo) => undo());
  };
}

function about() {
  drawRule(".about-section");
  rise(".about-label", ".about-section", { start: "top 78%" });
  rise(".about-line", ".about-title", { y: 50, duration: 0.95, stagger: 0.14 });

  gsap
    .timeline({ scrollTrigger: { trigger: ".about-portrait", start: "top 85%" } })
    .fromTo(
      ".about-portrait-frame",
      { clipPath: "inset(100% 0% 0% 0% round 28px)" },
      { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.2, ease: "expo.inOut" },
    )
    .fromTo(".about-portrait-img", { scale: 1.35 }, { scale: 1, duration: 1.6, ease: "expo.out" }, 0);

  rise(".about-lead", ".about-lead", { start: "top 88%" });
  rise(".about-fact", ".about-facts", { start: "top 88%", y: 40, stagger: 0.12 });
}

// The dark stage opens up to full width as it arrives.
function demos() {
  drawRule(".demos-section");
  rise(".demos-label", ".demos-section", { start: "top 78%" });
  revealLines(".demos-title", ".demos-section", "top 74%");

  gsap.fromTo(
    ".dm-stage",
    { clipPath: "inset(7% 7% 7% 7% round 48px)" },
    {
      clipPath: "inset(0% 0% 0% 0% round 32px)",
      ease: "none",
      scrollTrigger: { trigger: ".dm-stage", start: "top 96%", end: "top 45%", scrub: true },
    },
  );
  rise(".dm-tab", ".dm-stage", { start: "top 72%", y: 34, stagger: 0.07 });
  rise(".dm-note", ".dm-notes", { start: "top 92%" });
}

function experience() {
  drawRule(".experience-section");
  rise(".experience-label", ".experience-section", { start: "top 75%", y: 36 });
  wipe(".experience-title", ".experience-section");

  const cards = all(".exp-card");
  cards.forEach((card) => {
    rise(card.querySelectorAll(".exp-part"), card, { y: 32, duration: 0.8, stagger: 0.07 });
    const image = card.querySelector(".exp-visual-img");
    if (!image) return;
    gsap.fromTo(
      image,
      { scale: 1.12 },
      { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top top", scrub: true } },
    );
  });

  // Cards stack as the page scrolls, and each new card pushes the one beneath it back.
  gsap.matchMedia().add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, ({ conditions: { mobile } }) => {
    // The spacers stay in normal flow, even when the cards are already stuck.
    const resize = mobile && new window.ResizeObserver(() => ScrollTrigger.refresh());
    // Late font loading can also move the section without resizing a card.
    if (mobile) resize.observe(document.getElementById("main"));

    cards.forEach((card, index) => {
      const space = card.nextElementSibling;
      if (mobile) {
        const frame = card.querySelector(".exp-card-inner");
        const content = frame.firstElementChild;
        const overflow = () => Math.max(0, content.offsetHeight - frame.clientHeight);
        const measure = () => {
          space.style.height = `${overflow()}px`;
        };
        measure();
        resize.observe(content);
        resize.observe(frame);
        // Short screens use the page scroll to read the entire role before the next arrives.
        gsap.fromTo(
          content,
          { y: 0 },
          {
            y: () => -overflow(),
            ease: "none",
            scrollTrigger: {
              trigger: space,
              start: () => `top ${card.offsetHeight + parseFloat(window.getComputedStyle(card).top)}px`,
              end: () => `+=${Math.max(1, overflow())}`,
              onRefreshInit: measure,
              invalidateOnRefresh: true,
              scrub: true,
            },
          },
        );
      }

      const next = cards[index + 1];
      if (!next) return;
      const scrollTrigger = {
        trigger: mobile ? space : next,
        start: mobile ? "bottom bottom" : "top bottom",
        end: () => `${mobile ? "bottom" : "top"} ${window.getComputedStyle(next).top}`,
        scrub: true,
        invalidateOnRefresh: true,
      };
      gsap.to(card.querySelector(".exp-card-inner"), {
        scale: 1 - (cards.length - index) * 0.025,
        ease: "none",
        scrollTrigger,
      });
      gsap.to(card.querySelector(".exp-card-shade"), { opacity: 0.18, ease: "none", scrollTrigger: { ...scrollTrigger } });
    });

    return () => {
      if (!mobile) return;
      resize.disconnect();
      cards.forEach((card) => card.nextElementSibling.style.removeProperty("height"));
    };
  });
}

function work() {
  revealLines(".work-headline", ".work-section", "top 70%");
  rise(".work-meta-item", ".work-section", { start: "top 72%", stagger: 0.1 });

  const track = document.querySelector(".work-track");
  const cards = all(".project-card");
  gsap.fromTo(
    ".project-img",
    { scale: 1.18 },
    { scale: 1, duration: 1.6, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".work-section", start: "top 70%" } },
  );

  const media = gsap.matchMedia();
  media.add("(max-width: 767px)", () => {
    rise(cards.slice(0, 2), ".work-track", { start: "top 88%", y: 60, stagger: 0.12 });
  });

  // From tablets up the section pins and the row slides sideways with the scroll.
  media.add("(min-width: 768px)", () => {
    const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const slide = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: ".work-pin",
        start: "top top",
        end: () => `+=${distance()}`,
        scrub: 0.8,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => gsap.set(".work-progress", { scaleX: self.progress }),
      },
    });

    // Cards swing in from the right-hand edge and settle flat as they slide.
    cards.forEach((card) => {
      gsap.fromTo(
        card,
        { rotateY: -16, scale: 0.93, transformPerspective: 1400, transformOrigin: "0% 50%" },
        {
          rotateY: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: card, containerAnimation: slide, start: "left 100%", end: "left 62%", scrub: true },
        },
      );
    });

    // Keyboard users tab along the row; bring the focused card into view.
    const onFocus = (event) => {
      const card = event.target.closest(".project-card");
      if (!card || !event.target.matches(":focus-visible")) return;
      const trigger = slide.scrollTrigger;
      const ratio = Math.min(1, card.offsetLeft / distance());
      window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * ratio });
    };
    track.addEventListener("focusin", onFocus);
    return () => track.removeEventListener("focusin", onFocus);
  });
}

function skills() {
  if (!document.querySelector(".st-root")) return;
  drawRule(".skills-section");
  revealLines(".skills-title", ".skills-section", "top 72%");
  rise(".skills-label", ".skills-section", { start: "top 75%", y: 36 });
}

function services() {
  drawRule(".service-section");
  rise(".service-label", ".service-section", { start: "top 76%" });
  wipe(".service-title", ".service-section", "top 74%");

  all(".service-card").forEach((card, index) => {
    const imageOnLeft = index % 2 === 1;
    const picture = card.querySelector(".service-image-wrap");
    // The row slides in from its picture side while the picture wipes open.
    gsap.fromTo(
      card,
      { x: imageOnLeft ? 60 : -60, y: 90, opacity: 0 },
      { x: 0, y: 0, opacity: 1, duration: 1, ease: "power4.out", scrollTrigger: { trigger: card, start: "top 78%" } },
    );
    gsap.fromTo(
      picture,
      { clipPath: imageOnLeft ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: picture, start: "top 86%" } },
    );
    rise(card.querySelectorAll(".service-part"), card, { start: "top 74%", duration: 0.75 });
    gsap.fromTo(
      card.querySelector(".service-rule"),
      { scaleX: 0 },
      { scaleX: 1, duration: 0.9, ease: "power3.inOut", scrollTrigger: { trigger: card, start: "top 74%" } },
    );
    gsap.to(card.querySelector(".service-image"), {
      yPercent: -12,
      scale: 1,
      ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 1 },
    });
  });
}

function stack() {
  drawRule(".stack-section");
  wipe(".stack-title", ".stack-section", "top 70%");
  rise(".stack-label", ".stack-section", { start: "top 74%" });
  all(".stack-card").forEach((card) => {
    gsap.fromTo(
      card,
      { "--rule": 0 },
      { "--rule": 1, duration: 1.2, ease: "expo.inOut", scrollTrigger: { trigger: card, start: "top 88%" } },
    );
    rise(card.querySelectorAll(".stack-part"), card, { start: "top 84%", y: 26, duration: 0.7, stagger: 0.07 });
  });
}

function contact() {
  rise(".closing-label", ".closing-stage", { start: "top 78%" });
  const title = SplitText.create(".closing-title", { type: "words" });
  gsap.fromTo(
    title.words,
    { opacity: 0.12 },
    {
      opacity: 1,
      stagger: 0.14,
      ease: "none",
      scrollTrigger: { trigger: ".closing-stage", start: "top 78%", end: "top 26%", scrub: true },
    },
  );
  rise(".closing-part", ".closing-side", { start: "top 90%", y: 30, stagger: 0.1 });
}

function footer() {
  const name = SplitText.create(".footer-name", { type: "words,chars", tag: "span" });
  gsap.set(name.words, { display: "inline-block", whiteSpace: "nowrap" });
  gsap.from(name.chars, {
    display: "inline-block",
    yPercent: 100,
    opacity: 0,
    rotateX: -80,
    transformPerspective: 800,
    stagger: 0.03,
    duration: 1,
    ease: "power4.out",
    scrollTrigger: { trigger: "#site-footer", start: "top 92%" },
  });
}

export const sections = [hero, about, demos, experience, work, skills, services, stack, contact, footer];
