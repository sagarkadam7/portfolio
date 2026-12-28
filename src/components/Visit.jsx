import { useEffect, useState } from "react";

const CHECK = 180; // seconds AED Inspect needs for one full inspection

const spell = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes && `${minutes} min`, (rest || !minutes) && `${rest} s`].filter(Boolean).join(" ");
};

// Puts the visit next to what my software does in the same time. The clock never leaves the page.
export default function Visit() {
  const [seconds, setSeconds] = useState(null);

  useEffect(() => {
    const tick = () => setSeconds(Math.floor(performance.now() / 1000));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  if (seconds === null) return <p className="end-visit">&nbsp;</p>;
  const checked = Math.floor(seconds / CHECK);
  return (
    <p className="end-visit">
      You’ve been here <b>{spell(seconds)}</b>.{" "}
      {checked === 0 && `In another ${spell(CHECK - seconds)}, my AI would have finished a full safety inspection.`}
      {checked === 1 && "My AI could have finished a full safety inspection by now."}
      {checked > 1 && `My AI could have finished ${checked} full safety inspections by now.`}
    </p>
  );
}
