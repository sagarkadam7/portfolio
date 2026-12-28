import { useEffect } from "react";
import { prefersReducedMotion } from "../lib/device.js";

// Fetches the animation code once the browser has nothing better to do.
export function useSiteMotion(rootRef) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
    let stop = null;
    let gone = false;
    idle(
      async () => {
        const { start } = await import("./start.js");
        if (!gone) stop = start(rootRef.current);
      },
      { timeout: 1500 },
    );

    return () => {
      gone = true;
      stop?.();
    };
  }, [rootRef]);
}
