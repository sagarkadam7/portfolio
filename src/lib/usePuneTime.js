import { useEffect, useState } from "react";

const read = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date());

// Null until the page is running, because the prerendered page can't know the time.
export function usePuneTime() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    const tick = () => setTime(read());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);

  return time;
}
