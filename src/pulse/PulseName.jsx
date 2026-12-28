import Word from "./Word.jsx";

// The name standing on its line, with the dot that beats through it.
export default function PulseName() {
  return (
    <>
      <div className="pl-name">
        <Word text="SAGAR" />
        <Word text="KADAM" />
      </div>
      <span className="pl-line" aria-hidden="true" />
      <svg className="pl-trace" aria-hidden="true">
        <polyline />
        <polyline />
        <polyline />
      </svg>
      <span className="pl-dot" aria-hidden="true" />
    </>
  );
}
