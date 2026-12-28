import { BriefcaseBusiness, FolderOpen, Layers, Mail, Play } from "lucide-react";

const dockSections = [
  { id: "demos", label: "Demos", icon: Play },
  { id: "work", label: "Work", icon: FolderOpen },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "contact", label: "Contact", icon: Mail },
];

export default function SectionDock({ active }) {
  return (
    <nav className="section-dock" aria-label="Quick section navigation">
      {dockSections.map(({ id, label, icon: Icon }) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
          <span className="section-dock__icon" aria-hidden="true"><Icon size={21} strokeWidth={1.8} /></span>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
