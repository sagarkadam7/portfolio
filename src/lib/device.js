import { useSyncExternalStore } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const never = () => () => {};

// The page is prerendered, so the first client render has to match the server's HTML.
// This returns `serverValue` while hydrating, then switches to what the device says.
export const useClientValue = (read, serverValue) => useSyncExternalStore(never, read, () => serverValue);
