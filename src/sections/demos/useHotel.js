import { useEffect, useState } from "react";
import { KNOWLEDGE } from "../../data/knowledge.js";
import { prefersReducedMotion } from "../../lib/device.js";
import { scrollToTarget } from "../../lib/scroll.js";
import { createStage } from "./stage.js";
import { storyAt } from "./story.js";

// Loads the hotel, tells its camera how far the page has been scrolled, and says which papers are out.
export function useHotel(trackRef, stageRef, canvasRef) {
  const [stage] = useState(createStage);
  const [near, setNear] = useState(0); // the closest stop
  const [on, setOn] = useState(0); // the stop we rest at, or null on the way
  const [awake, setAwake] = useState(false);
  const [mode, setMode] = useState("wait"); // wait, live, or still where the hotel can't be drawn

  useEffect(() => {
    const [track, place, canvas] = [trackRef.current, stageRef.current, canvasRef.current];
    const abort = new AbortController();
    const { signal } = abort;
    let hotel = null;
    let tries = 0;
    let [frame, rest, landing, drawing, u, visible, loading] = [0, 0, 0, 0, 0, false, false];
    let [again, turn] = [0, 0]; // a load that belongs to an earlier turn is dropped
    stage.calm = prefersReducedMotion();

    const redraw = () => {
      if (!stage.calm || !hotel || drawing) return;
      drawing = requestAnimationFrame(() => {
        drawing = 0;
        hotel.still(2);
      });
    };
    stage.redraw = redraw;

    const arrive = (stop) => {
      hotel?.go(stop, stage.calm);
      setOn(stop);
      redraw();
    };
    const read = () => {
      frame = 0;
      u = storyAt(-track.getBoundingClientRect().top / place.offsetHeight);
      const stop = Math.round(u);
      if (landing) return;
      setNear(stop);
      clearTimeout(rest);
      if (stage.calm) return arrive(stop);
      hotel?.go(u);
      const off = Math.abs(u - stop);
      if (off > 0.14) setOn(null);
      // Stopping halfway still ends somewhere: the camera finishes the move by itself.
      rest = setTimeout(() => arrive(stop), off < 0.02 ? 60 : 180);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    // A tab goes straight there. The stage is pinned, so the page can jump underneath without anyone seeing it.
    stage.fly = (stop) => {
      clearTimeout(rest);
      clearTimeout(landing);
      setNear(stop);
      setOn(null);
      landing = setTimeout(() => {
        landing = 0;
        arrive(stop);
      }, stage.calm || !hotel ? 0 : 1000);
      if (!stage.calm) hotel?.fly(stop);
      scrollToTarget(stop ? track.querySelector(`[data-stop="${stop}"]`) : track, { immediate: true });
    };

    const fit = () => {
      if (!hotel) return;
      const box = place.getBoundingClientRect();
      const free = [...place.querySelectorAll("[data-view]")].map((view) => {
        const { left, top, width, height } = view.getBoundingClientRect();
        return { x: left - box.left, y: top - box.top, width, height };
      });
      hotel.size(box.width, box.height, Math.min(2, window.devicePixelRatio), free);
      redraw();
    };

    const load = async () => {
      if (loading) return;
      loading = true;
      const mine = (turn += 1);
      try {
        const [{ createHotel }, { createCrowd }, { canUnpack }] = await Promise.all([import("../../hotel/engine.js"), import("../../hotel/crowd.js"), import("../../hotel/load.js")]);
        stage.crowd ??= createCrowd();
        if (!canUnpack) throw new Error("no unpacking here");
        const made = await createHotel(canvas, { crowd: stage.crowd, notes: KNOWLEDGE.map(({ title }) => title), signal, still: stage.calm });
        if (signal.aborted || mine !== turn) return;
        hotel = made;
        fit();
        hotel.go(u, true);
        if (!stage.calm) await hotel.tune();
        if (signal.aborted || mine !== turn) return;
        hotel.onFrame = () => stage.onFrame?.();
        stage.open(hotel);
        if (stage.calm) redraw();
        else hotel.play(visible);
        setMode("live");
      } catch {
        if (signal.aborted || mine !== turn) return;
        setMode("still");
        // A dropped download gets two more chances. The pictures stand in meanwhile.
        loading = false;
        tries += 1;
        if (tries < 3) again = setTimeout(load, 2500 * tries);
      }
    };
    // A busy graphics card can take the hotel away, and give it back later.
    const lost = (event) => {
      event.preventDefault();
      turn += 1;
      clearTimeout(again);
      hotel?.play(false);
      hotel = stage.hotel = null;
      setMode("still");
    };
    const back = () => {
      loading = false;
      load();
    };
    canvas.addEventListener("webglcontextlost", lost, { signal });
    canvas.addEventListener("webglcontextrestored", back, { signal });

    // Nothing downloads until somebody scrolls towards it. Building the hotel is heavy, so it waits for
    // a pause in the scrolling, unless the hotel is almost on screen.
    let pause = 0;
    const begin = () => {
      window.removeEventListener("scroll", approach);
      load();
    };
    const approach = () => {
      clearTimeout(pause);
      const { top, bottom } = track.getBoundingClientRect();
      if (top > window.innerHeight * 4 || bottom < -window.innerHeight) return;
      if (top < window.innerHeight) begin();
      else pause = setTimeout(begin, 140);
    };
    window.addEventListener("scroll", approach, { passive: true, signal });

    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      window[visible ? "addEventListener" : "removeEventListener"]("scroll", schedule, { passive: true });
      if (!stage.calm && stage.hotel) hotel.play(visible);
      schedule();
    });
    watch.observe(track);
    const wake = new IntersectionObserver(([entry]) => setAwake(entry.intersectionRatio >= 0.55), { threshold: [0, 0.55, 1] });
    wake.observe(place);
    const sizes = new ResizeObserver(fit);
    sizes.observe(place);

    return () => {
      abort.abort();
      [watch, wake, sizes].forEach((observer) => observer.disconnect());
      window.removeEventListener("scroll", schedule);
      [frame, drawing].forEach((id) => cancelAnimationFrame(id));
      [rest, landing, again, pause].forEach((id) => clearTimeout(id));
      hotel?.play(false);
      stage.hotel = null;
    };
  }, [stage, trackRef, stageRef, canvasRef]);

  return { stage, near, on, awake, mode };
}
