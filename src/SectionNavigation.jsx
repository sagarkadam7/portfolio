import { BriefcaseBusiness, FolderOpen, Layers, Mail, UserRound } from "lucide-react";

const dockSections = [
  { id: "about", label: "About", icon: UserRound },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "work", label: "Work", icon: FolderOpen },
  { id: "contact", label: "Contact", icon: Mail },
];

export function SectionDock({ active, hidden }) {
  return (
    <nav className="section-dock" aria-label="Quick section navigation" hidden={hidden}>
      {dockSections.map(({ id, label, icon: Icon }) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
          <span className="section-dock__icon" aria-hidden="true"><Icon size={21} strokeWidth={1.8} /></span>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
