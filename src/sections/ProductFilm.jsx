import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/device.js";

// Footage of the real product, laid over its picture. It downloads when its card is next
// and only runs while that card is the one being looked at.
export default function ProductFilm({ name, near, on }) {
  const ref = useRef(null);
  const [load, setLoad] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (near && !prefersReducedMotion() && !navigator.connection?.saveData) setLoad(true);
  }, [near]);
  useEffect(() => {
    if (!load) return;
    if (on) ref.current.play().catch(() => {});
    else ref.current.pause();
  }, [load, on]);

  return (
    <video
      ref={ref}
      className="wk-film"
      src={load ? `/film/${name}.mp4` : undefined}
      data-seen={seen}
      onPlaying={() => setSeen(true)}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="auto"
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}
