import { navLinks } from "../data/content.js";

/** The only navigation on a phone: it says where you are, and opens into the menu. */
export default function Pill({ active, open, onOpen }) {
  const here = navLinks.find(([, href]) => href === `#${active}`)?.[0] ?? "Menu";
  return (
    <button type="button" className="pill" onClick={onOpen} aria-expanded={open} aria-controls="mobile-menu">
      <span key={here}>{here}</span>
      <span className="sr-only">, open the menu</span>
      <i className="two-lines" aria-hidden="true" />
    </button>
  );
}
