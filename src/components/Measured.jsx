import { useEffect, useState } from "react";
import Proof from "./Proof.jsx";

// Reads what the visitor's own browser recorded about this page. Nothing is sent anywhere.
function readMeasurements() {
  const paint = performance.getEntriesByName("first-contentful-paint")[0];
  const files = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")];
  const bytes = files.reduce((sum, file) => sum + (file.transferSize || 0), 0);
  const outside = files.filter((file) => new URL(file.name).origin !== window.location.origin);
  return {
    paint: paint ? `${(paint.startTime / 1000).toFixed(1)} s` : null,
    weight: bytes ? `${Math.round(bytes / 1024)} KB` : null,
    outside: String(outside.length),
  };
}

export default function Measured() {
  const [values, setValues] = useState(null);
  const [shift, setShift] = useState(null);

  useEffect(() => {
    let observer;
    let moved = 0;
    if (window.PerformanceObserver?.supportedEntryTypes?.includes("layout-shift")) {
      setShift(0);
      observer = new window.PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (!entry.hadRecentInput) moved += entry.value;
        });
        setShift(moved);
      });
      observer.observe({ type: "layout-shift", buffered: true });
    }
    const read = () => setValues(readMeasurements());
    read();
    const timer = setInterval(read, 2000);
    return () => {
      clearInterval(timer);
      observer?.disconnect();
    };
  }, []);

  const rows = [
    ["On your screen in", values?.paint],
    ["Downloaded so far", values?.weight],
    ["Layout shift, 0 is perfect", shift === null ? null : shift.toFixed(shift >= 0.005 ? 2 : 0)],
    ["Requests to other companies", values?.outside],
  ].filter(([, value]) => value);

  return (
    <div className="measured">
      <div className="measured-intro">
        <h3>This page has vital signs too.</h3>
        <p>Measured on your device, just now.</p>
        <Proof label="Read its code" href="https://github.com/sagarkadam7/portfolio" />
      </div>
      <dl>
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
