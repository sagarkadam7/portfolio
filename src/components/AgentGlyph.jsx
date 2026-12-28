// The assistant answers for me, so it wears my face. The green dot beats only while it is thinking.
export default function AgentGlyph({ size = 24, busy = false, className = "" }) {
  return (
    <span className={`face ${busy ? "is-busy" : ""} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <img src="/img/sagar-face.webp" alt="" width="160" height="160" />
    </span>
  );
}
