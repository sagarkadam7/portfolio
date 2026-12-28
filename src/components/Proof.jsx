import { ArrowUpRight } from "lucide-react";
import SwapIcon from "./SwapIcon.jsx";
import { openAskAgent } from "../lib/askEvents.js";

// Every claim on the page ends in somewhere to check it: a live site, a section or the assistant.
export default function Proof({ label, href, ask }) {
  const body = (
    <>
      {label} <SwapIcon icon={ArrowUpRight} size={15} strokeWidth={2.4} />
    </>
  );
  if (ask) {
    return (
      <button type="button" className="proof" onClick={() => openAskAgent(ask)}>
        {body}
      </button>
    );
  }
  const outside = href.startsWith("http");
  return (
    <a className="proof" href={href} target={outside ? "_blank" : undefined} rel={outside ? "noreferrer" : undefined}>
      {body}
    </a>
  );
}
