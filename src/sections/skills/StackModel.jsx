import Plate from "./plates.jsx";

// Without scripts, or with motion turned off, the layers simply rest one above the other.
export default function StackModel({ layers, current, onPick }) {
  return (
    <div className="sk-stage" aria-hidden="true">
      <div className="sk-rig">
        {layers.map(({ id, label }, i) => (
          <div
            key={id}
            className={`sk-plate sk-plate--${id} ${current >= i ? "is-landed" : ""} ${current === i ? "is-on" : ""} ${current >= layers.length ? "is-shipped" : ""}`}
            style={{ "--z": i * 6 }}
            onClick={() => onPick(i)}
          >
            <div className="sk-back" />
            <div className="sk-face">
              <Plate id={id} name={label} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
