import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUp, ArrowUpRight, Check,
  Code2, Copy, Cpu, Layers3, Menu, Network, Sparkles, X,
} from "lucide-react";
import AskAgent from "./AskAgent.jsx";
import { openAskAgent } from "./askEvents.js";
import { profile, projects, roles } from "./data/portfolio.js";
import { SectionDock } from "./SectionNavigation.jsx";
import { useCurrentSection } from "./useCurrentSection.js";

const links = [
  ["Work", "work"], ["Experience", "experience"], ["Expertise", "skills"], ["About", "about"],
];

function Brand() {
  return (
    <a href="#top" className="pf-brand" aria-label="Sagar Kadam, home">
      <span className="pf-brand-mark" aria-hidden="true">SK<span>.</span></span>
      <span className="pf-brand-name">Sagar Kadam<small>Engineering portfolio</small></span>
    </a>
  );
}

function Modal({ children, onClose, label, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className={`pf-dialog ${className}`} aria-label={label} onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}

function Header({ active }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 850px)");
    const change = () => { if (query.matches) setMenu(false); };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return (
    <header className="pf-header">
      <div className="pf-header-inner pf-container">
        <Brand />
        <nav className="pf-desktop-nav" aria-label="Main navigation">
          {links.map(([label, id]) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>)}
        </nav>
        <a href="#contact" className="pf-header-contact">Get in touch <ArrowUpRight size={16} /></a>
        <button className="pf-menu-trigger" type="button" onClick={() => setMenu(true)} aria-expanded={menu} aria-label="Open navigation menu"><Menu size={21} /></button>
      </div>
      {menu && <Modal label="Navigation menu" className="pf-menu-dialog" onClose={() => setMenu(false)}>
        <div className="pf-menu-content">
          <div className="pf-menu-top"><span>Navigation</span><button type="button" className="pf-icon-button" onClick={() => setMenu(false)} aria-label="Close navigation"><X size={20} /></button></div>
          <nav aria-label="Mobile navigation">
            {[...links, ["Contact", "contact"]].map(([label, id], index) => <a href={`#${id}`} key={id} onClick={() => setMenu(false)}><small>0{index + 1}</small>{label}<ArrowUpRight size={22} /></a>)}
          </nav>
          <button className="pf-button pf-button-dark" type="button" onClick={() => { setMenu(false); window.setTimeout(() => openAskAgent(), 0); }}><Sparkles size={17} /> Ask Sagar’s AI</button>
        </div>
      </Modal>}
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="pf-hero">
      <div className="pf-container">
        <div className="pf-hero-grid">
          <div className="pf-hero-copy">
            <p className="pf-eyebrow"><span className="pf-eyebrow-line" /> Independent engineering portfolio</p>
            <h1>AI products,<br /><span>built to ship.</span></h1>
            <p className="pf-hero-description">I’m <strong>Sagar Kadam</strong>, an AI full-stack engineer building production software for real teams and real operations.</p>
            <div className="pf-actions">
              <a href="#work" className="pf-button pf-button-dark">Explore selected work <ArrowDownRight size={19} /></a>
              <button type="button" className="pf-button pf-button-light" onClick={() => openAskAgent()}><Sparkles size={17} /> Ask my AI</button>
            </div>
            <div className="pf-hero-location"><span className="pf-status-dot" /> Pune, India <span className="pf-location-divider" /> Open to conversations</div>
          </div>
          <div className="pf-portrait" role="img" aria-label="Portrait of Sagar Kadam">
            <div className="pf-portrait-grid" aria-hidden="true" />
            <div className="pf-orbit pf-orbit-one" aria-hidden="true" /><div className="pf-orbit pf-orbit-two" aria-hidden="true" /><div className="pf-orbit pf-orbit-three" aria-hidden="true" />
            <div className="pf-portrait-top" aria-hidden="true"><span>SK / 01</span><span>FIELD PORTRAIT</span></div>
            <img src="/img/sagar-cutout.webp" alt="" width="885" height="1330" fetchPriority="high" />
            <div className="pf-portrait-caption"><span><strong>Sagar Kadam</strong><small>AI Full Stack Engineer</small></span><span className="pf-caption-cross" aria-hidden="true">✳</span></div>
          </div>
        </div>
        <div className="pf-proof" aria-label="Selected career highlights">
          <div><strong>06</strong><span>Products led at Think Health</span></div>
          <div><strong>10k<span>+</span></strong><span>Registered AED SmartX accounts</span></div>
          <div><strong>100</strong><span>SEO score on Think Health pages</span></div>
          <a href="#work" className="pf-proof-link" aria-label="Scroll to selected work"><ArrowDown size={20} /></a>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ number, eyebrow, title, children }) {
  return <div className="pf-section-heading">
    <div className="pf-section-kicker"><span>{number}</span><span className="pf-kicker-line" />{eyebrow}</div>
    <div><h2>{title}</h2>{children && <p>{children}</p>}</div>
  </div>;
}

function ProjectVisual({ project, eager = false }) {
  return <div className="pf-project-visual" style={{ "--project-color": project.color || "#e2e5ed" }}>
    <div className="pf-browser-frame">
      <div className="pf-browser-bar" aria-hidden="true"><i /><i /><i /><span>{project.name.toLowerCase().replaceAll(" ", "")} </span></div>
      <img src={project.image} alt={`${project.name} product interface`} loading={eager ? "eager" : "lazy"} decoding="async" />
    </div>
  </div>;
}

function ProjectCard({ project, index, onSelect, featured = false }) {
  return <article className={`pf-project-card ${featured ? "pf-project-featured" : ""}`}>
    <ProjectVisual project={project} eager={featured} />
    <div className="pf-project-copy">
      <div className="pf-project-meta"><span>{project.category}</span><span>/{String(index + 1).padStart(2, "0")}</span></div>
      <h3>{project.name}</h3><p>{project.summary}</p>
      {featured && <div className="pf-project-result"><span className="pf-status-dot" /> {project.result}</div>}
      <button type="button" className="pf-text-link" onClick={() => onSelect(project)}>View case study <ArrowUpRight size={17} /></button>
    </div>
  </article>;
}

function Work() {
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(false);
  return <section id="work" className="pf-section pf-work">
    <div className="pf-container">
      <SectionHeading number="01" eyebrow="Selected work" title="Products in the real world.">A selection of platforms I’ve built, from health operations to AI-powered workflows.</SectionHeading>
      <ProjectCard project={projects[0]} index={0} onSelect={setSelected} featured />
      <div className="pf-project-grid">{projects.slice(1, 5).map((project, index) => <ProjectCard key={project.name} project={project} index={index + 1} onSelect={setSelected} />)}</div>
      <div className="pf-more-wrap">
        <button className="pf-button pf-button-light" type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="more-projects">{expanded ? "Show fewer projects" : "Explore all projects"} <ArrowDown size={17} className={expanded ? "pf-rotate" : ""} /></button>
        <span> {projects.length} projects in total</span>
      </div>
      {expanded && <div id="more-projects" className="pf-more-list">{projects.slice(5).map((project, index) =>
        <button type="button" key={project.name} onClick={() => setSelected(project)}><span className="pf-list-index">{String(index + 6).padStart(2, "0")}</span><span><strong>{project.name}</strong><small>{project.category}</small></span><ArrowUpRight size={19} /></button>)}
      </div>}
    </div>
    {selected && <Modal label={`${selected.name} case study`} className="pf-case-dialog" onClose={() => setSelected(null)}>
      <div className="pf-case-content">
        <button type="button" className="pf-icon-button pf-case-close" onClick={() => setSelected(null)} aria-label="Close case study"><X size={20} /></button>
        <ProjectVisual project={selected} eager />
        <div className="pf-case-body"><p className="pf-eyebrow">{selected.category}</p><h2>{selected.name}</h2><p className="pf-case-lead">{selected.summary}</p>
          {selected.role && <div className="pf-case-facts"><div><small>My role</small><strong>{selected.role}</strong></div><div><small>Outcome</small><strong>{selected.result}</strong></div></div>}
          {selected.challenge && <><h3>The challenge</h3><p>{selected.challenge}</p><h3>The approach</h3><p>{selected.approach}</p></>}
          <div className="pf-actions">{selected.live && <a className="pf-button pf-button-dark" href={selected.live} target="_blank" rel="noreferrer">Visit live product <ArrowUpRight size={17} /></a>}
            {selected.repo && <a className="pf-button pf-button-light" href={selected.repo} target="_blank" rel="noreferrer">View code <ArrowUpRight size={17} /></a>}
            {selected.href && <a className="pf-button pf-button-dark" href={selected.href} onClick={() => setSelected(null)}>Ask for a demo <ArrowRight size={17} /></a>}</div>
        </div>
      </div>
    </Modal>}
  </section>;
}

function Experience() {
  const [open, setOpen] = useState(0);
  return <section id="experience" className="pf-section pf-experience"><div className="pf-container">
    <SectionHeading number="02" eyebrow="Experience" title="The work behind the work.">Product ownership, engineering delivery and hands-on AI development.</SectionHeading>
    <div className="pf-timeline">{roles.map((role, index) => <article className={`pf-role ${open === index ? "is-open" : ""}`} key={role.company}>
      <button type="button" className="pf-role-trigger" aria-expanded={open === index} aria-controls={`role-${index}`} onClick={() => setOpen(open === index ? -1 : index)}>
        <span className="pf-role-number">0{index + 1}</span><span className="pf-role-title"><strong>{role.company}</strong><small>{role.role}</small></span>
        <span className="pf-role-period">{role.period}</span><span className="pf-role-toggle" aria-hidden="true">{open === index ? "−" : "+"}</span>
      </button>
      <div id={`role-${index}`} className="pf-role-details" hidden={open !== index}><p>{role.description}</p><div className="pf-tags">{role.tools.map(tool => <span key={tool}>{tool}</span>)}</div></div>
    </article>)}</div>
  </div></section>;
}

const capabilities = [
  { icon: Network, title: "Agentic AI", description: "Multi-step agents, retrieval and human review built into production workflows.", tags: ["LangGraph", "MCP", "RAG"] },
  { icon: Layers3, title: "Full-stack products", description: "From data models and APIs to responsive interfaces and deployment.", tags: ["React", "Next.js", "Node.js"] },
  { icon: Cpu, title: "AI systems", description: "Cloud and local models, document retrieval and visual inspection workflows.", tags: ["LLMs", "pgvector", "Vision"] },
  { icon: Code2, title: "Product delivery", description: "Scope the problem, make architecture decisions, ship and maintain the product.", tags: ["Architecture", "SEO", "Delivery"] },
];

function Expertise() {
  return <section id="skills" className="pf-section pf-expertise"><div className="pf-container">
    <SectionHeading number="03" eyebrow="Expertise" title="From model to production.">The capabilities I bring to a product team.</SectionHeading>
    <div className="pf-cap-grid">{capabilities.map(({ icon: Icon, title, description, tags }, index) => <article className="pf-cap-card" key={title}>
      <div className="pf-cap-top"><span className="pf-cap-icon"><Icon size={25} strokeWidth={1.7} /></span><span>0{index + 1}</span></div>
      <h3>{title}</h3><p>{description}</p><div className="pf-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
    </article>)}</div>
  </div></section>;
}

function About() {
  return <section id="about" className="pf-section pf-about"><div className="pf-container">
    <SectionHeading number="04" eyebrow="About" title="An engineer who owns the outcome." />
    <div className="pf-about-grid"><figure><img src="/img/sagar-booth.webp" alt="Sagar presenting AED SmartX and ActionReadyX at PSP-ASIS Connect" loading="lazy" /><figcaption>PSP-ASIS Connect Conclave 04 · Mumbai</figcaption></figure>
      <div className="pf-about-copy"><p>I work at the intersection of AI, product and full-stack engineering. At Think Health Care & Safety, I lead six products from the first business conversation through production.</p>
        <p>Previously, I built call intelligence software at SageAlpha. I’m based in Pune, India, and studied Computer Engineering at Genba Sopanrao Moze College of Engineering.</p>
        <div className="pf-education"><small>Education</small><strong>B.E. Computer Engineering</strong><span>CGPA 8.80 / 10 · 2026</span></div>
        <button type="button" className="pf-text-link" onClick={() => openAskAgent("Tell me about Sagar’s experience")}>Ask about my background <ArrowUpRight size={17} /></button>
      </div></div>
  </div></section>;
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email); setCopied(true);
      window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch { window.location.href = `mailto:${profile.email}`; }
  };
  return <section id="contact" className="pf-contact"><div className="pf-container"><div className="pf-contact-panel">
    <div className="pf-contact-pattern" aria-hidden="true" /><p className="pf-eyebrow"><span className="pf-eyebrow-line" /> 05 / Contact</p>
    <h2>Have a product<br />worth building?</h2><p>Let’s talk about engineering roles, AI products or a project you’re bringing to life.</p>
    <div className="pf-actions"><a className="pf-button pf-button-white" href={`mailto:${profile.email}`}>Email me <ArrowUpRight size={18} /></a>
      <a className="pf-button pf-button-outline" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={17} /></a></div>
    <button type="button" className="pf-copy" onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Email copied" : profile.email}</button><span className="sr-only" aria-live="polite">{copied ? "Email copied to clipboard" : ""}</span>
  </div></div></section>;
}

export default function App() {
  const active = useCurrentSection();
  const [assistantOpen, setAssistantOpen] = useState(false);
  return <>
    <a className="pf-skip" href="#main">Skip to content</a>
    <Header active={active} />
    <main id="main" tabIndex={-1}><Hero /><Work /><Experience /><Expertise /><About /><Contact /></main>
    <footer className="pf-footer"><div className="pf-container"><Brand /><div className="pf-footer-links"><a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14} /></a><a href="#top">Back to top <ArrowUp size={14} /></a></div><small>© {new Date().getFullYear()} Sagar Kadam</small></div></footer>
    <SectionDock active={active} hidden={assistantOpen} />
    <AskAgent onOpenChange={setAssistantOpen} />
  </>;
}
