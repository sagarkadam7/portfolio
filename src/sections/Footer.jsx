import { useEffect, useState } from "react";
import { ArrowUp, ExternalLink } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import { LINKS, PROFILE } from "../data/content.js";

const links = [
  ["LinkedIn", PROFILE.linkedin],
  ["GitHub", PROFILE.github],
  ["GateSmartX", LINKS.gateSmartx],
  ["AED SmartX", LINKS.aedSmartx],
  ["AED Inspect", LINKS.aedInspect],
  ["Call IQ", LINKS.callIq],
];

const puneTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

// Both values belong to the visitor's device, so they fill in after the page loads.
function useDeviceFacts() {
  const [time, setTime] = useState(null);
  const [paint, setPaint] = useState(null);

  useEffect(() => {
    const tick = () => setTime(puneTime());
    tick();
    const timer = setInterval(tick, 30000);
    const first = performance.getEntriesByName("first-contentful-paint")[0];
    if (first) setPaint((first.startTime / 1000).toFixed(1));
    return () => clearInterval(timer);
  }, []);

  return { time, paint };
}

export default function Footer() {
  const { time, paint } = useDeviceFacts();

  return (
    <footer id="site-footer" className="bg-ink px-4 pb-8 pt-12 text-bone md:px-10">
      <div className="grid gap-10 border-t border-black/15 pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="min-w-0">
          <a
            className="footer-name block text-[clamp(44px,9vw,150px)] font-semibold leading-[1.02] tracking-[-0.035em]"
            href={`mailto:${PROFILE.email}`}
          >
            {PROFILE.name}
          </a>
          <p className="mt-5 max-w-lg text-sm font-medium leading-relaxed text-muted">
            AI Full Stack Engineer at Think Health Care &amp; Safety. Previously SageAlpha.ai.
          </p>
        </div>

        <div className="grid gap-6">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm font-medium sm:flex sm:flex-wrap sm:gap-x-5">
            {links.map(([label, href]) => (
              <li key={label}>
                <a className="link-draw inline-flex items-center gap-1 py-1" href={href} target="_blank" rel="noreferrer">
                  {label} <SwapIcon icon={ExternalLink} size={14} />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-muted">
            <span className="tabular-nums">Pune{time && ` · ${time} IST`}</span>
            <a className="py-1 transition-colors hover:text-bone" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
          </div>
        </div>
      </div>

      {/* Right padding keeps "Back to top" clear of the floating Ask launcher. */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6 text-[13px] font-medium text-muted md:pr-56">
        <span>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Sagar Kadam
          {paint && <span className="tabular-nums"> · This page reached your screen in {paint} s</span>}
        </span>
        <a className="inline-flex items-center gap-2 py-1 transition-colors duration-300 hover:text-bone" href="#top">
          Back to top <SwapIcon icon={ArrowUp} size={14} axis="vertical" />
        </a>
      </div>
    </footer>
  );
}
