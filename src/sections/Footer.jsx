import { ArrowUp } from "lucide-react";
import SwapIcon from "../components/SwapIcon.jsx";
import Visit from "../components/Visit.jsx";
import { LINKS } from "../data/content.js";

const links = [
  ["GateSmartX", LINKS.gateSmartx],
  ["AED SmartX", LINKS.aedSmartx],
  ["AED Inspect", LINKS.aedInspect],
  ["thinkhealth.in", LINKS.thinkHealth],
  ["Call IQ", LINKS.callIq],
];

export default function Footer() {
  return (
    <footer id="site-footer" className="end-footer">
      <Visit />
      <ul>
        <li>
          <a href="/about">About Sagar Kadam</a>
        </li>
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
      <p className="end-legal">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Sagar Kadam, AI Full Stack Engineer at Think Health
        Care &amp; Safety
      </p>
      <a className="end-top" href="#top">
        Back to the top <SwapIcon icon={ArrowUp} size={16} axis="vertical" />
      </a>
    </footer>
  );
}
