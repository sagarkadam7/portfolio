import { hasFinePointer } from "../lib/device.js";
import { all, gsap } from "./helpers.js";

// Buttons marked [data-magnetic] lean towards the pointer.
export function magneticButtons() {
  if (!hasFinePointer()) return undefined;

  const cleanups = all("[data-magnetic]").map((element) => {
    const xTo = gsap.quickTo(element, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(element, "y", { duration: 0.6, ease: "power3" });
    const move = (event) => {
      const rect = element.getBoundingClientRect();
      xTo((event.clientX - (rect.left + rect.width / 2)) * 0.28);
      yTo((event.clientY - (rect.top + rect.height / 2)) * 0.36);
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
    };
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}
