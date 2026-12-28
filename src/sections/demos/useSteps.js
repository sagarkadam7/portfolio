import { useEffect, useRef, useState } from "react";

// Plays a scene one beat at a time. `beats` holds how long to wait before each next step;
// when the list runs out the scene stops, which is where the visitor takes over.
export function useSteps(playing, beats) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing || step >= beats.length) return undefined;
    const timer = setTimeout(() => setStep(step + 1), beats[step]);
    return () => clearTimeout(timer);
  }, [playing, step, beats]);

  return [step, setStep];
}

// If nobody presses the button, the scene presses it, so everyone gets to see what happens.
export function useNudge(waiting, act, after = 6500) {
  const latest = useRef(act);
  latest.current = act;
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => latest.current(), after);
    return () => clearTimeout(timer);
  }, [waiting, after]);
}

// Things pressed in the hotel itself, while this scene is on.
export function usePress(stage, playing, act) {
  const latest = useRef(act);
  latest.current = act;
  useEffect(() => (playing ? stage.listen((what) => latest.current(what)) : undefined), [stage, playing]);
}
