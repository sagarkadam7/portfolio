import { BrandCluster } from "../components/BrandIcon.jsx";
import SectionHead from "../components/SectionHead.jsx";
import { skillGroups } from "../data/content.js";
import { prefersReducedMotion, useClientValue } from "../lib/device.js";
import SkillsTunnel from "./SkillsTunnel.jsx";

// Shown instead of the tunnel to visitors who ask for less motion.
function SkillsGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {skillGroups.map(({ logo, label, title, image, skills }) => (
        <article key={label} className="relative overflow-hidden rounded-[28px] border border-black/10 bg-paper p-6 md:p-7">
          <img className="absolute inset-0 h-full w-full object-cover opacity-10" src={image} alt="" loading="lazy" decoding="async" />
          <div className="relative">
            <BrandCluster area={logo} size={20} className="brand-cluster--row" />
            <p className="mt-10 text-sm font-medium text-muted">{label}</p>
            <h3 className="mt-2 text-[clamp(26px,2.8vw,40px)] font-semibold leading-[1.02] tracking-[-0.035em]">{title}</h3>
            <ul className="mt-8 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <li key={skill} className="rounded-full border border-black/15 bg-white/70 px-3 py-1.5 text-[13px] font-medium">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Skills() {
  const still = useClientValue(prefersReducedMotion, false);

  return (
    <section id="skills" className="skills-section relative overflow-clip bg-ink px-4 py-24 text-bone md:px-10 md:py-32">
      <div className="relative mx-auto max-w-[1500px]">
        <SectionHead name="skills" label="Skills" title="AI agents, LLMs &amp; RAG." tail="Shipped full stack." />
        {still && <SkillsGrid />}
      </div>
      {!still && (
        <div className="-mx-4 md:-mx-10">
          <SkillsTunnel groups={skillGroups} />
        </div>
      )}
    </section>
  );
}
