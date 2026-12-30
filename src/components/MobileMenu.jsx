import { useEffect } from "react";
import { X } from "lucide-react";
import { PROFILE, navLinks } from "../data/content.js";
import { navigateToSection } from "../lib/scroll.js";
import { useDialog } from "../lib/useDialog.js";

/** The pill, opened up. It closes at the same spot, so the thumb never has to travel. */
export default function MobileMenu({ open, onClose, active }) {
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
  const onTap = (event) => event.target === dialogRef.current && onClose();

  return (
    <dialog ref={dialogRef} id="mobile-menu" className="menu" aria-label="Menu" onClose={onClose} onClick={onTap}>
      <div className="menu-in">
        <nav aria-label="Mobile navigation">
          {navLinks.map(([label, href], index) => (
            <a key={href} href={href} style={{ "--i": index }} aria-current={active === href.slice(1) ? "true" : undefined} onClick={(event) => go(event, href)}>
              {label}
            </a>
          ))}
        </nav>
        <p>
          <a href={`mailto:${PROFILE.email}`}>Email</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </p>
        <button type="button" className="menu-close" onClick={onClose}>
          Close <X size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
