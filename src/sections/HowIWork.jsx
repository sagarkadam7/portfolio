import Measured from "../components/Measured.jsx";
import Proof from "../components/Proof.jsx";
import { principles } from "../data/content.js";

export default function HowIWork() {
  return (
    <section id="stack" className="hw">
      <h2 className="section-title hw-title">Five rules I work by.</h2>

      <ol className="hw-list">
        {principles.map(({ say, then, note, proof }) => (
          <li key={say} className="hw-item">
            <h3>
              {say} <span>{then}</span>
            </h3>
            <div>
              <p>{note}</p>
              <Proof {...proof} />
            </div>
          </li>
        ))}
      </ol>

      <Measured />
    </section>
  );
}
