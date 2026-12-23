import { BY_AREA } from "../data/brandMarks.js";

export default function BrandIcon({ icon, size = 16, className = "" }) {
  return (
    <svg
      className={`brand-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      role="img"
      aria-label={icon.title}
    >
      <path d={icon.path} />
    </svg>
  );
}

export function BrandCluster({ area, size = 28, className = "" }) {
  const icons = BY_AREA[area] || [];
  return (
    <span className={`brand-cluster ${className}`}>
      {icons.map((icon) => (
        <BrandIcon key={icon.slug} icon={icon} size={size} />
      ))}
    </span>
  );
}
