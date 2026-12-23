import { useEffect } from "react";
import gsap from "gsap";
import { hasFinePointer, prefersReducedMotion } from "./device.js";

// Buttons marked [data-magnetic] lean towards the pointer.
export function useMagnetic() {
  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return undefined;

    const cleanups = [...document.querySelectorAll("[data-magnetic]")].map((element) => {
      const xTo = gsap.quickTo(element, "x", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
      const yTo = gsap.quickTo(element, "y", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
      const move = (event) => {
        const rect = element.getBoundingClientRect();
        xTo((event.clientX - (rect.left + rect.width / 2)) * 0.32);
        yTo((event.clientY - (rect.top + rect.height / 2)) * 0.42);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", leave);
      return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
        gsap.set(element, { x: 0, y: 0 });
      };
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
}
