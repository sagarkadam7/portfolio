import { useEffect } from "react";
import { hasFinePointer, prefersReducedMotion } from "../lib/device.js";

/** On a computer the layers lean a little with the mouse, the near ones more than the far ones. */
export function useStage(rootRef) {
  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return undefined;
    const root = rootRef.current;
    const layers = [...root.querySelectorAll("[data-depth]")].map((layer) => [layer, Number(layer.dataset.depth)]);
    const goal = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;

    const step = () => {
      at.x += (goal.x - at.x) * 0.075;
      at.y += (goal.y - at.y) * 0.075;
      layers.forEach(([layer, depth]) => {
        layer.style.translate = `${(at.x * depth).toFixed(2)}px ${(at.y * depth * 0.5).toFixed(2)}px`;
      });
      const moving = Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) > 0.002;
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const aim = (x, y) => {
      goal.x = x;
      goal.y = y;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onMove = (event) => aim((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    const onLeave = () => aim(0, 0);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [rootRef]);
}
