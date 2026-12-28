import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/device.js";

// Footage of the real product, laid over its picture. It downloads when the product is close
// and only runs while it is the one being looked at.
export default function ProductFilm({ name }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || navigator.connection?.saveData) return undefined;
    const film = ref.current;
    const approach = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && setNear(true), { rootMargin: "20% 60%" });
    const watch = new IntersectionObserver(
      ([{ intersectionRatio }]) => {
        if (intersectionRatio > 0.55) film.play().catch(() => {});
        else film.pause();
      },
      { threshold: [0, 0.3, 0.55, 0.6] },
    );
    approach.observe(film);
    watch.observe(film);
    return () => {
      approach.disconnect();
      watch.disconnect();
    };
  }, []);

  // The first look can come before the film has arrived.
  const onCanPlay = () => {
    const { left, width } = ref.current.getBoundingClientRect();
    const middle = left + width / 2;
    if (middle > 0 && middle < window.innerWidth) ref.current.play().catch(() => {});
  };

  const cut = near && (window.matchMedia("(max-width: 767px)").matches ? "phone" : "wide");
  return (
    <video
      ref={ref}
      className="wk-film scrub"
      src={cut ? `/film/${name}-${cut}.mp4` : undefined}
      data-seen={seen}
      onCanPlay={onCanPlay}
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
