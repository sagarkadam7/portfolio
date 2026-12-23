// Every section opens the same way: a small label, then a two-tone headline.
export default function SectionHead({ name, label, title, tail, className = "" }) {
  return (
    <div className={`rule-draw relative grid gap-3 pb-6 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14 lg:pb-10 ${className}`}>
      <p className={`${name}-label text-sm font-medium text-muted lg:pt-3`}>{label}</p>
      <h2 className={`${name}-title section-title`}>
        {title}
        <span className="block text-bone/50">{tail}</span>
      </h2>
    </div>
  );
}
