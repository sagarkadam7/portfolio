import "./pulse.css";
import { drawLetter, setLine } from "./letters.js";

const REST = 190;

// A word at rest. The box is set in CSS and the letters stretch to fill it;
// heartbeat.js redraws them so their strokes stay even, and then makes them move.
export default function Word({ text, className = "" }) {
  const { letters, width } = setLine(text);
  return (
    <svg
      className={`pulse-word ${className}`}
      viewBox={`0 ${-REST} ${width} ${REST}`}
      preserveAspectRatio="none"
      data-text={text}
      aria-hidden="true"
      focusable="false"
    >
      {letters.map(({ char, x }) => (
        <path key={x} transform={`translate(${x} 0)`} d={drawLetter(char, REST)} />
      ))}
    </svg>
  );
}
