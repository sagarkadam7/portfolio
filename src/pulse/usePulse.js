import { useEffect } from "react";
import { prefersReducedMotion } from "../lib/device.js";
import { createHeartbeat, handOver } from "./heartbeat.js";

// A name that is simply on the page: it beats once when it comes into view.
export function usePulse(stageRef) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const stage = stageRef.current;
    const name = stage.querySelector(".pl-name");
    const heart = createHeartbeat(stage, [...name.children], {
      dot: stage.querySelector(".pl-dot"),
      trace: stage.querySelector(".pl-trace"),
    });
    const takeBack = handOver(heart, stage, name);
    const resized = new window.ResizeObserver(heart.measure);
    resized.observe(stage);
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && heart.beat(), { threshold: 0.7 });
    seen.observe(name);
    return () => {
      resized.disconnect();
      seen.disconnect();
      takeBack();
    };
  }, [stageRef]);
}
