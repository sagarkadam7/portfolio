import { useRef } from "react";
import Floats from "./floats.jsx";
import Plate, { Screens } from "./plates.jsx";

// Without scripts, or with motion turned off, the layers simply rest one above the other.
export default function StackModel({ layers, current, stage, onPick }) {
  const leanRef = useRef(null);
  // With a mouse, the model leans a little towards the pointer.
  const lean = (event) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const across = (event.clientX - box.left) / box.width - 0.5;
    const down = (event.clientY - box.top) / box.height - 0.5;
    leanRef.current.style.transform = `rotateX(${(down * -7).toFixed(2)}deg) rotateY(${(across * 9).toFixed(2)}deg)`;
  };
  const rest = () => {
    leanRef.current.style.transform = "";
  };

  return (
    <div className="sk-stage" aria-hidden="true" onPointerMove={lean} onPointerLeave={rest}>
      <div ref={leanRef} className="sk-lean">
        <div className="sk-rig">
          {layers.map(({ id, label }, i) => (
            <div
              key={id}
              className={`sk-plate sk-plate--${id} ${current >= i ? "is-landed" : ""} ${current === i ? "is-on" : ""} ${current >= layers.length ? "is-shipped" : ""}`}
              data-stage={id === "rag" ? stage : undefined}
              style={{ "--z": i * 6 }}
              onClick={() => onPick(i)}
            >
              <div className="sk-back" />
              <div className="sk-face">
                <Plate id={id} name={label} />
              </div>
              {id === "web" && <Screens />}
              <Floats id={id} stage={stage} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
