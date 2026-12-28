import { useEffect } from "react";
import { X } from "lucide-react";
import { PROFILE, mobileNavLinks } from "../data/content.js";
import { navigateToSection } from "../lib/scroll.js";
import { useDialog } from "../lib/useDialog.js";

export default function MobileMenu({ open, onClose }) {
  const dialogRef = useDialog(open);

  // Turning a tablet sideways brings the full navigation back, so the menu steps away.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = () => desktop.matches && onClose();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [onClose]);

  const go = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialogRef.current.close();
    navigateToSection(href);
  };

  return (
    <dialog ref={dialogRef} id="mobile-menu" className="mobile-menu" aria-label="Site menu" onClose={onClose}>
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-semibold tracking-tight">Sagar Kadam</span>
        <button type="button" className="mobile-ask-button" onClick={onClose}>
          <X size={16} aria-hidden="true" /> Close
        </button>
      </div>
      <nav className="mobile-menu-links" aria-label="Mobile navigation">
        {mobileNavLinks.map(([label, href], index) => (
          <a key={href} href={href} style={{ "--i": index }} onClick={(event) => go(event, href)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="mt-auto grid gap-1 pt-6 text-[15px] font-medium">
        <a href={`mailto:${PROFILE.email}`} className="py-2.5">
          {PROFILE.email}
        </a>
        <div className="flex gap-6 text-muted">
          <a className="py-2.5" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="py-2.5" href={PROFILE.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </dialog>
  );
}
