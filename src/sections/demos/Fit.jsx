import { useLayoutEffect, useRef, useState } from "react";

const WIDE = { width: 1120, height: 560 };
const TALL = { width: 360, height: 372 };

// Every film is drawn once for a wide stage and once for a tall one, in plain pixels.
// This picks the one that fits and zooms it to the room there is, on any screen.
export default function Fit({ children }) {
  const boxRef = useRef(null);
  const [fit, setFit] = useState(null);

  useLayoutEffect(() => {
    const resized = new window.ResizeObserver(([{ contentRect }]) => {
      const { width, height } = contentRect;
      if (!width || !height) return;
      const tall = width / height < 1.3;
      const size = tall ? TALL : WIDE;
      const zoom = Math.min(width / size.width, height / size.height, tall ? 1.9 : 3);
      setFit({ tall, zoom, height: tall ? Math.min(height / zoom, 520) : size.height, width: tall ? width / zoom : size.width });
    });
    resized.observe(boxRef.current);
    return () => resized.disconnect();
  }, []);

  return (
    <div ref={boxRef} className="dm-fit">
      {fit && (
        <div
          className={`dm-canvas ${fit.tall ? "is-tall" : "is-wide"}`}
          data-roomy={fit.height > 455}
          style={{ width: fit.width, height: fit.height, zoom: fit.zoom, "--W": `${fit.width}px`, "--H": `${fit.height}px` }}
        >
          {children(fit.tall)}
        </div>
      )}
    </div>
  );
}
