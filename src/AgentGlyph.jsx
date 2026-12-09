// Sagar's AI, drawn as a small silver orb: a slow highlight turns around it and a soft core breathes.
export default function AgentGlyph({ size = 24, animated = true, className = "" }) {
  return (
    <span
      className={`agent-orb ${animated ? "is-animated" : ""} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <i />
    </span>
  );
}
