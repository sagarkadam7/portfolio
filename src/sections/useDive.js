import { useEffect } from "react";
import { followStops } from "../lib/stops.js";

const clamp = (value) => Math.min(1, Math.max(0, value));

// Has to match the pinned layout in work.css.
export const MOVES = "(prefers-reduced-motion: no-preference) and (min-height: 521px)";

const isShown = (part) => part && part.offsetWidth > 0;

function placeIn(part, scene) {
  let x = part.clientLeft;
  let y = part.clientTop;
  for (let up = part; up && up !== scene; up = up.offsetParent) {
    x += up.offsetLeft;
    y += up.offsetTop;
  }
  return { x, y, width: part.clientWidth, height: part.clientHeight };
}

// The next scene fits into this scene's screen. `x` and `y` are the one point that stays where it is while everything grows.
function measure(scene) {
  const { offsetWidth: W, offsetHeight: H } = scene;
  const upright = H > W;
  const [screen, phone] = [".pj-screen", ".pj-phone"].map((name) => scene.querySelector(name));
  const way = isShown(screen) ? screen : upright && isShown(phone) ? phone : null;
  const near = [...scene.querySelectorAll(".pj-thing")].map((part) => ({ part, side: part.dataset.side === "left" ? -1 : 1 }));
  if (!upright && isShown(phone)) near.push({ part: phone });
  if (!way) return { scene, near, fit: 1, x: 0, y: 0 };

  const box = placeIn(way, scene);
  const style = window.getComputedStyle(way);
  const inset = 0.32 * parseFloat(style.borderTopLeftRadius); // clear of the round corners
  const isCut = parseFloat(style.borderBottomLeftRadius) === 0; // it runs off the bottom of the page
  const wide = (box.width - 2 * inset) / W;
  const fit = upright && isCut ? wide : Math.min(wide, (box.height - (isCut ? 1 : 2) * inset) / H);
  const left = box.x + (box.width - fit * W) / 2;
  let top = box.y + (box.height - fit * H) / 2;
  if (isCut) top = upright ? box.y + inset : box.y + box.height - fit * H;
  return { scene, near, door: way.querySelector(".pj-door"), top: box.y - top, tall: box.height, fit, x: left / (1 - fit), y: top / (1 - fit) };
}

// away: -1 not there yet, 0 in place, 1 gone past the camera
function setNear({ part, side }, away) {
  const far = Math.abs(away);
  if (!side) part.style.transform = `translate3d(0, ${(far * 106).toFixed(2)}%, 0)`;
  else {
    part.style.transform = away < 0 ? `translate3d(${(side * far * 16).toFixed(2)}%, ${(far * 12).toFixed(2)}%, 0) scale(${(1 - far * 0.16).toFixed(4)})` : `translate3d(${(side * far * 80).toFixed(2)}%, ${(far * 34).toFixed(2)}%, 0) scale(${(1 + far * 0.6).toFixed(4)})`;
    part.style.opacity = away < 0 ? (1 - far).toFixed(3) : (1 - far ** 3).toFixed(3);
  }
}

/** Every product is on the screen of the one before it. Scrolling moves the camera through that screen. */
export function useDive(trackRef) {
  useEffect(() => {
    const track = trackRef.current;
    const media = window.matchMedia(MOVES);
    const scenes = [...track.querySelectorAll(".pj-scene")];
    const marks = [...track.querySelectorAll(".pj-mark")];
    const last = scenes.length - 1;
    let set = [];
    let stops = null;

    const put = ({ scene }, { x, y }, size, opacity) => {
      scene.style.transform = `translate3d(${(x * (1 - size)).toFixed(2)}px, ${(y * (1 - size)).toFixed(2)}px, 0) scale(${size.toFixed(5)})`;
      scene.style.opacity = opacity;
    };

    const paint = (at) => {
      const k = Math.min(last, Math.floor(at + 0.0004));
      const way = clamp(at - k);
      const here = set[k];
      const zoom = way ** 1.5;
      // The next product comes up over the screen like a turned page: its colour (the door) and its poster, cut at the same line.
      const turn = k === 0 ? 0 : (1 - clamp((way - 0.05) / 0.4)) ** 2;
      const cut = Math.max(0, (here.top + turn * here.tall) / here.fit);
      const current = Math.round(at);
      set.forEach((one, i) => {
        one.scene.toggleAttribute("data-on", i === current);
        if (i === k) {
          put(one, here, here.fit ** -zoom, 1);
          one.scene.style.clipPath = "";
          one.near.forEach((part) => setNear(part, clamp(way / 0.26) ** 1.6));
          if (one.door) one.door.style.transform = `translate3d(0, ${(turn * 100).toFixed(2)}%, 0)`;
        } else if (i === k + 1) {
          // Barely there rather than hidden, so the browser has it ready before it is needed.
          put(one, here, here.fit ** (1 - zoom), turn < 1 ? 1 : 0.002);
          one.scene.style.clipPath = turn > 0 && turn < 1 ? `inset(${cut.toFixed(1)}px 0 0)` : "";
          one.near.forEach((part) => setNear(part, -((1 - clamp((way - 0.5) / 0.5)) ** 3)));
          if (one.door) one.door.style.transform = "translate3d(0, 101%, 0)";
        } else one.scene.style.opacity = 0;
      });
    };

    const setUp = () => {
      if (media.matches) {
        set = scenes.map(measure);
        if (stops) stops.jump();
        else stops = followStops(track, marks, paint);
        return;
      }
      stops?.stop();
      stops = null;
      set.forEach(({ scene, near, door }) => [scene, door, ...near.map(({ part }) => part)].forEach((part) => part && Object.assign(part.style, { transform: "", opacity: "", clipPath: "" })));
      set = [];
    };

    // Someone tabbing through the page gets taken to the product they are on.
    const onFocus = ({ target }) => {
      const i = scenes.findIndex((scene) => scene.contains(target));
      if (stops && i > 0 && !scenes[i].hasAttribute("data-on")) window.scrollTo({ top: marks[i].getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    };

    const size = new ResizeObserver(setUp);
    size.observe(scenes[0]);
    media.addEventListener("change", setUp);
    track.addEventListener("focusin", onFocus);
    return () => {
      stops?.stop();
      size.disconnect();
      media.removeEventListener("change", setUp);
      track.removeEventListener("focusin", onFocus);
    };
  }, [trackRef]);
}
