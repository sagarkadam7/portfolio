import { useEffect, useState } from "react";

// Plays a demo one beat at a time. `beats` holds how long to wait before each next
// step; when the list runs out the demo stops, which is where the visitor takes over.
export function useSteps(playing, beats) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing || step >= beats.length) return undefined;
    const timer = setTimeout(() => setStep(step + 1), beats[step]);
    return () => clearTimeout(timer);
  }, [playing, step, beats]);

  return [step, setStep];
}
