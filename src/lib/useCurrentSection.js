import { useEffect, useState } from "react";

// Pinned sections can be several viewports tall, so track their start positions.
export function useCurrentSection() {
  const [active, setActive] = useState("top");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = window.innerHeight * 0.32;
      let current = "top";
      document.querySelectorAll("main > section[id]").forEach((section) => {
        if (section.getBoundingClientRect().top <= marker) current = section.id;
      });
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return active;
}
