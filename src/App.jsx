import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  ExternalLink,
  GitBranch,
  HeartPulse,
  Linkedin,
  Mail,
  Menu,
  X,
  Zap,
  Compass,
  Users,
  Target,
  Rocket,
} from "lucide-react";
import gsap from "gsap";
import { OpenSourceMock, ReactMock } from "./RoleMocks.jsx";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import AgentGlyph from "./AgentGlyph.jsx";
import AskAgent from "./AskAgent.jsx";
import SkillsTunnel from "./SkillsTunnel.jsx";
import { BrandCluster } from "./brands.jsx";
import { openAskAgent } from "./askEvents.js";
import { SectionDock } from "./SectionNavigation.jsx";
import { useCurrentSection } from "./useCurrentSection.js";

const PROFILE = {
  email: "sagarkadam8081@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagar-kadam-engineer7",
  github: "https://github.com/sagarkadam7",
  mockInterviewLive: "https://interviewai-web-h2ht.onrender.com",
  callIqLive: "https://witty-grass-0d70a0a10.6.azurestaticapps.net/",
  aedSmartxLive: "https://aedsmartx.com",
  aedInspectLive: "https://inspector.aedsmartx.com",
  thinkHealth: "https://www.thinkhealth.in",
  thinkHealthLive: "https://www.thinkhealth.in",
  gateSmartxLive: "https://gatesmartx.com",
  actionReadyx: "https://www.thinkhealth.in/solutions",
  sageAlpha: "https://sagealpha.ai",
  location: "Pune, India",
  graduation: "May 2026",
  heroImage: "/sagar-hero.png",
};

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis = null;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function scrollToTarget(selector) {
  const target = document.querySelector(selector);
  if (!target) return;
  if (lenis && !prefersReducedMotion()) lenis.scrollTo(target, { duration: 0.7 });
  else target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function navigateToSection(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  const heading = target.querySelector("h1, h2") || target;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  scrollToTarget(hash);
}

const hostOf = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

const formatPuneTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

const navLinks = [
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Experience", "#experience"],
  ["Work", "#work"],
  ["Stack", "#stack"],
  ["Contact", "#contact"],
];
const mobileNavLinks = [...navLinks.slice(0, 4), ["Services", "#services"], ...navLinks.slice(4)];

const experience = [
  {
    company: "Think Health Care & Safety",
    industry: "Health Tech",
    site: PROFILE.thinkHealth,
    role: "AI Full Stack Engineer",
    period: "Pune · Present",
    highlight: "Six products, all mine to lead: thinkhealth.in, AED SmartX, AED Inspect, GateSmartX, ActionReadyX and CPRSeekho",
    body: "I lead product and engineering here. I sit with the business to work out what each product needs, decide what gets built first, choose the architecture, then ship it and keep it running. I moved thinkhealth.in off Wix to Next.js, and every page now scores 100 for SEO. I also built AED SmartX, which Marriott, Hyatt and Oberoi hotels use to manage their defibrillators, AED Inspect, which checks one from a few photos, GateSmartX and ActionReadyX, both running live at a premium hotel, and CPRSeekho, an online CPR course.",
    image: "/projects/aedsmartx.jpg",
    imagePosition: "100% 50%",
    visual: "/img/sagar-booth.webp",
    visualPosition: "center 35%",
    caption: "Presenting AED SmartX and ActionReadyX at PSP-ASIS Connect Conclave 04",
    icon: HeartPulse,
    stack: ["Product Leadership", "Agentic AI", "RAG", "Next.js", "Full Stack", "AI Vision", "SaaS"],
    links: [
      { label: "thinkhealth.in", href: PROFILE.thinkHealthLive },
      { label: "AED SmartX", href: PROFILE.aedSmartxLive },
      { label: "AED Inspect", href: PROFILE.aedInspectLive },
      { label: "GateSmartX", href: PROFILE.gateSmartxLive },
    ],
    current: true,
  },
  {
    company: "SageAlpha.ai",
    industry: "Fintech AI",
    site: PROFILE.sageAlpha,
    role: "Full Stack & AI Developer Intern",
    period: "Pune · Prior role",
    highlight: "A fintech AI startup. Call IQ is live on Azure.",
    body: "I built Call IQ across the full stack: an AI tool that makes sense of calls. That meant the React screens, the backend and APIs, the agent workflows behind multi-step tasks, live transcript insights and automatic follow-ups. It runs on Microsoft Azure.",
    image: "/projects/calliq.webp",
    visual: "/projects/calliq.webp",
    icon: Zap,
    stack: ["Full Stack", "React", "Agentic AI", "Azure"],
    links: [{ label: "Visit Call IQ", href: PROFILE.callIqLive }],
  },
  {
    company: "Scalefull Technologies",
    visual: "/img/react-reviews.webp",
    visualPosition: "center top",
    role: "React Intern",
    period: "Internship",
    highlight: "React front end",
    body: "I built responsive React components and screens, and turned repeated pieces of UI into components the team could reuse.",
    image: "/img/1558655146-9f40138edfeb.webp",
    icon: Code2,
    stack: ["React", "JavaScript", "CSS", "Frontend"],
  },
  {
    company: "GirlScript Summer of Code",
    mock: "oss",
    industry: "Open Source",
    role: "Open Source Contributor · GSSoC '25",
    period: "Remote · May to Aug 2025",
    highlight: "Open source",
    body: "I fixed bugs and improved front-end code in open-source projects, working through reviews on GitHub pull requests.",
    image: "/img/1498050108023-c5249f4df085.webp",
    icon: GitBranch,
    stack: ["Open Source", "Frontend", "GitHub PRs"],
  },
];

const services = [
  {
    index: "01",
    kicker: "Agentic AI in Production",
    title: "AI agents that do real work inside a product.",
    body: "Clear screens, data you can trust and code that stays easy to change, front to back. I shipped this on Call IQ, which runs on Azure.",
    proof: "Call IQ · Live on Azure",
    proofHref: PROFILE.callIqLive,
    tools: ["Agent workflows", "Transcription insights", "Follow-up automation", "Azure"],
    image: "/img/cap-calls.webp",
  },
  {
    index: "02",
    kicker: "AI Powered SaaS",
    title: "AI powered SaaS, from idea to live product.",
    body: "I build the whole product myself. The database, the APIs, login, the AI features and the screens people use. Then I ship it and keep it running. AED SmartX alone has 10,000+ accounts on it.",
    proof: "AED SmartX · 10,000+ accounts",
    proofHref: PROFILE.aedSmartxLive,
    tools: ["Next.js", "Node APIs", "LLMs & RAG", "SaaS"],
    image: "/img/cap-build.webp",
  },
  {
    index: "03",
    kicker: "Human-in-the-loop automation",
    title: "Automation that still asks a person.",
    body: "My YouTube pipeline writes the voiceover, builds the avatar video and gets it ready to post. But nothing goes live until I approve it.",
    proof: "Automated Media Pipeline",
    proofHref: PROFILE.github,
    tools: ["Approval gate", "TTS", "AI avatars", "YouTube API"],
    image: "/img/pipeline-yt.svg",
  },
];

const projects = [
  {
    title: "thinkhealth.in",
    type: "Live · Think Health",
    stack: "Next.js 15 · Technical SEO · Health Tech",
    impact:
      "I moved Think Health's website off Wix and rebuilt it in Next.js. Every page scores 100 for SEO, home-page mobile performance went from 55 to 89, and it now loads in 3.6 seconds instead of 13.",
    image: "/projects/thinkhealth.webp",
    imagePosition: "left top",
    screen: true,
    live: PROFILE.thinkHealthLive,
  },
  {
    title: "AED SmartX",
    type: "Live · Marriott, Hyatt, Oberoi",
    stats: [
      { value: "10,000+", label: "Accounts registered" },
    ],
    stack: "Full Stack · Health Tech · SaaS",
    impact:
      "India's premium hotel chains, including Marriott, Hyatt and Oberoi, use it to look after their defibrillators across every site. Inspections, supply and expiry alerts, training certificates and compliance all live in one place.",
    image: "/projects/aedsmartx.jpg",
    imagePosition: "left top",
    screen: true,
    live: PROFILE.aedSmartxLive,
  },
  {
    title: "AED Inspect",
    type: "Live · AI Inspection",
    stack: "AI Vision · PDF Reports",
    impact:
      "Photograph six parts of a defibrillator and the AI reads every label, tells you in about three minutes whether it would work in an emergency, and emails a PDF report.",
    image: "/projects/aed-inspect.jpg",
    screen: true,
    live: PROFILE.aedInspectLive,
  },
  {
    title: "CPRSeekho",
    type: "Learning platform · Think Health",
    stack: "Next.js 16 · MongoDB · Server-side grading",
    impact:
      "A paid CPR course for India that people take at their own pace. You practise compressions by tapping to the beat, quizzes are marked on the server, and it goes from a free intro up to a certificate, in English and Hinglish.",
    image: "/projects/cprseekho.webp",
    imagePosition: "left top",
    screen: true,
    href: "#contact",
    cta: "Ask for a demo",
    domain: "cprseekho.com",
  },
  {
    title: "CallIQ: AI Call Intelligence",
    type: "Live · SageAlpha.ai",
    stack: "Full Stack · Agentic AI · Azure",
    impact:
      "I built this call intelligence tool across the full stack, from the React screens to the backend and agent workflows. It reads call transcripts, takes care of the follow-ups and runs on Azure.",
    image: "/projects/calliq.webp",
    imagePosition: "left top",
    screen: true,
    live: PROFILE.callIqLive,
  },
  {
    title: "AI Mock Interview Platform",
    type: "Live · Full-stack SaaS",
    stack: "MERN · Gemini · JWT · jsPDF",
    impact:
      "Paste in a job description and Gemini runs a technical interview built around it. It scores your answers, looks at how you speak and hands you a PDF report.",
    image: "/img/1552664730-d307ca884978.webp",
    repo: "https://github.com/sagarkadam7/mock-interview-ai",
    live: PROFILE.mockInterviewLive,
  },
  {
    title: "Automated Media Pipeline",
    type: "GenAI · Orchestration",
    stack: "TTS · Avatars · YouTube API",
    impact:
      "Give it a script and it makes the video: a voiceover, an AI avatar, a check by a real person, then an automatic upload to YouTube.",
    image: "/img/pipeline-yt.svg",
    repo: PROFILE.github,
  },
  {
    title: "React Commerce",
    type: "Live · E-commerce",
    stack: "React · Vercel",
    impact: "A responsive online store with product browsing, a working cart and a layout built to sell. React work outside AI.",
    image: "/img/1556742502-ec7c0e9f34b1.webp",
    repo: "https://github.com/sagarkadam7/React-commerce",
    live: "https://react-commerce-rose.vercel.app",
  },
  {
    title: "Projects List",
    type: "Live · Dev portfolio hub",
    stack: "React · Vercel",
    impact: "One page with all my public repos and live demos, so you can check my React work in a minute.",
    image: "/img/1498050108023-c5249f4df085.webp",
    repo: "https://github.com/sagarkadam7/projects-list",
    live: "https://projectslist-nine.vercel.app",
  },
  {
    title: "Learning Platform",
    type: "Live · EdTech UI",
    stack: "React · Vercel",
    impact: "A learning site where the focus was simple: content that is easy to find and easy to read.",
    image: "/img/1516321318423-f06f85e504b3.webp",
    repo: "https://github.com/sagarkadam7/learning",
    live: "https://learning-bay-ten.vercel.app",
  },
  {
    title: "GateSmartX",
    type: "Live at a premium hotel",
    stack: "Next.js · WhatsApp approvals · Multi-tenant",
    impact:
      "Replaces the paper gate register: visitors, events, material passes and couriers, checked in at the gate and approved by the host on WhatsApp in one tap. Built for one of India's premium hotels and running live at their property.",
    image: "/projects/gatesmartx.webp",
    imagePosition: "center top",
    screen: true,
    live: PROFILE.gateSmartxLive,
  },
  {
    title: "ActionReadyX",
    type: "Live at a premium hotel",
    stack: "Real-time · Emergency response",
    impact:
      "Answers one question in an emergency: who can respond right now? A live response-team board, a one-tap evacuation alert with the assembly point, and a live muster count until everyone is safe. Running live at a premium hotel.",
    image: "/projects/actionreadyx.webp",
    imagePosition: "left top",
    domain: "ActionReadyX · demo on request",
    screen: true,
    live: PROFILE.actionReadyx,
  },
];

const education = [
  {
    school: "Genba Sopanrao Moze College of Engineering",
    degree: "B.E. Computer Engineering",
    detail: "CGPA 8.80 / 10.0",
    period: `Graduated ${PROFILE.graduation}`,
  },
  {
    school: "Pimpri Chinchwad College of Engineering",
    degree: "Diploma · Internet of Things (IoT)",
    detail: "CGPA 8.36 / 10.0",
    period: "Completed 2023",
  },
];


const stackPillars = [
  {
    icons: [Compass, Users, Target, Rocket],
    title: "Product Leadership",
    body: "I lead six products at Think Health. I agree the scope with the business, decide what comes first, make the build calls, ship, and keep them running for clients.",
    tools: ["Roadmap & scope", "Client delivery", "Production ownership"],
  },
  {
    logo: "agentic",
    title: "Agentic Workflows",
    body: "Built the multi-step AI behind Call IQ. It analyses calls as they happen and works out the follow-ups.",
    tools: ["LangGraph", "MCP", "Call IQ"],
  },
  {
    logo: "llm",
    title: "LLMs & RAG",
    body: "AI that answers from your own documents, on cloud or local models, with a person checking the answers that matter.",
    tools: ["Ollama", "pgvector", "LlamaIndex"],
  },
  {
    logo: "mern",
    title: "Full-Stack SaaS",
    body: "Fast, secure web apps on MERN, with Gemini built in and proper login.",
    tools: ["MERN", "TypeScript", "Gemini"],
  },
  {
    logo: "seo",
    title: "Next.js & SEO",
    body: "Next.js sites that people can actually find on Google, because the SEO and speed are done properly from day one.",
    tools: ["Next.js", "Vercel AI SDK", "Schema.org"],
  },
];

const skillGroups = [
  {
    logo: "agentic",
    label: "Agentic AI",
    title: "Multi-step AI agents",
    focus: "Core focus",
    image: "/img/1674027444485-cec3da58eef4.webp",
    skills: ["LangGraph", "LangChain", "MCP", "Tool calling", "Langfuse evals", "Human-in-the-loop"],
  },
  {
    logo: "llm",
    label: "LLMs",
    title: "Cloud and local models",
    focus: "Model layer",
    image: "/img/laptop-code.webp",
    skills: ["Ollama", "Llama", "Qwen", "Mistral", "OpenAI", "Claude", "Gemini"],
  },
  {
    logo: "rag",
    label: "RAG + GenAI",
    title: "Context-aware AI systems",
    focus: "Grounded answers",
    image: "/img/1500530855697-b586d89ba3ee.webp",
    skills: ["LlamaIndex", "pgvector", "Pinecone", "Chroma", "Embeddings", "Reranking"],
  },
  {
    logo: "mern",
    label: "MERN Stack",
    title: "Full-stack SaaS delivery",
    focus: "Production builds",
    image: "/img/1551434678-e076c223a692.webp",
    skills: ["MongoDB", "Express", "React", "Node.js", "TypeScript", "REST APIs"],
  },
  {
    logo: "seo",
    label: "Next.js + SEO",
    title: "Fast, findable web apps",
    focus: "Ranking & performance",
    image: "/img/1544197150-b99a580bb7a8.webp",
    skills: ["Next.js App Router", "Vercel AI SDK", "Technical SEO", "Core Web Vitals", "Schema.org", "Search Console"],
  },
  {
    logo: "frontend",
    label: "AI-native workflow",
    title: "Shipping faster with AI tools",
    focus: "Daily toolkit",
    image: "/img/1558655146-9f40138edfeb.webp",
    skills: ["Claude Code", "Cursor", "GitHub Copilot", "v0", "Perplexity", "ChatGPT"],
  },
];


function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const raf = (time) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  }, [enabled]);
}

function useSectionLinks() {
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || link.hasAttribute("data-menu-link") || link.classList.contains("skip-link")) return;
      const hash = link.getAttribute("href");
      if (!document.getElementById(hash.slice(1))) return;
      event.preventDefault();
      navigateToSection(hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

function useMagnetic() {
  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return undefined;

    const cleanups = [...document.querySelectorAll("[data-magnetic]")].map((element) => {
      const xTo = gsap.quickTo(element, "x", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
      const yTo = gsap.quickTo(element, "y", { duration: 0.8, ease: "elastic.out(1, 0.35)" });
      const move = (event) => {
        const rect = element.getBoundingClientRect();
        xTo((event.clientX - (rect.left + rect.width / 2)) * 0.32);
        yTo((event.clientY - (rect.top + rect.height / 2)) * 0.42);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", leave);
      return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
        gsap.set(element, { x: 0, y: 0 });
      };
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
}

// Cards marked [data-spotlight] get a lime glow that tracks the pointer.
function useSpotlight() {
  useEffect(() => {
    if (!hasFinePointer()) return undefined;

    const onMove = (event) => {
      const card = event.target.closest?.("[data-spotlight]");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
}

function Spotlight({ tone = "dark", fill = true }) {
  return (
    <>
      {fill && <span className={`spotlight spotlight--${tone}`} aria-hidden="true" />}
      <span className="spotlight-edge" aria-hidden="true" />
    </>
  );
}

// Two stacked copies of an icon: on hover the first leaves and the second takes its place.
function SwapIcon({ icon: Icon, size = 17, strokeWidth = 3, axis = "diagonal" }) {
  return (
    <span className={`swap-icon swap-icon--${axis}`} style={{ width: size, height: size }} aria-hidden="true">
      <Icon size={size} strokeWidth={strokeWidth} />
      <Icon size={size} strokeWidth={strokeWidth} />
    </span>
  );
}

function Preloader() {
  return (
    <div
      className="preloader fixed inset-0 z-[200] flex flex-col justify-between bg-[#ffffff] px-5 py-6 text-bone md:px-10 md:py-8"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between text-[12px] font-medium text-bone/50">
        <span>Portfolio · {new Date().getFullYear()}</span>
        <span>{PROFILE.location}</span>
      </div>
      <p className="preloader-name text-[clamp(44px,11vw,168px)] font-semibold leading-[1.02] tracking-[-0.035em]">
        Sagar Kadam
      </p>
      <div className="flex items-end justify-between gap-6">
        <p className="max-w-xs text-xs font-medium text-bone/45">
          AI Full Stack Engineer
        </p>
        <p className="preloader-count text-[clamp(56px,10vw,136px)] font-semibold tracking-[-0.035em] leading-none text-signal tabular-nums">
          0
        </p>
      </div>
      <div className="preloader-bar absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-signal" />
    </div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-signal"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}

function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [enabled] = useState(() => hasFinePointer() && !prefersReducedMotion());

  useEffect(() => {
    if (!enabled) return undefined;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3" });
    const interactive = "a, button, [data-cursor]";
    let visible = false;

    const move = (event) => {
      if (!visible) {
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
        visible = true;
      }
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    };
    const over = (event) => {
      const target = event.target.closest(interactive);
      if (!target) return;
      ring.classList.add("is-active");
      const text = target.getAttribute("data-cursor-label");
      if (text) {
        label.textContent = text;
        ring.classList.add("has-label");
      }
    };
    const out = (event) => {
      const target = event.target.closest(interactive);
      if (!target || target.contains(event.relatedTarget)) return;
      ring.classList.remove("is-active", "has-label");
    };
    const hide = () => {
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
      visible = false;
    };
    const press = () => gsap.to(ring, { scale: 0.82, duration: 0.15 });
    const release = () => gsap.to(ring, { scale: 1, duration: 0.4, ease: "back.out(3)" });

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

function Header({ menuOpen, onToggleMenu, active }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > lastY && y > 160);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      inert={menuOpen}
      className={`site-header pointer-events-none fixed left-0 top-0 z-50 flex w-full items-start justify-between px-5 py-5 text-bone md:px-10 ${
        hidden && !menuOpen ? "is-hidden" : ""
      } ${scrolled && !menuOpen ? "is-scrolled" : ""} ${menuOpen ? "is-inactive" : ""}`}
    >
      <a className="nav-glass pointer-events-auto grid text-lg font-semibold leading-[0.82]" href="#top" aria-label="Home">
        <span>Sagar</span>
        <span>Kadam</span>
      </a>
      <nav className="nav-glass pointer-events-auto hidden gap-9 text-sm font-medium md:flex" aria-label="Main navigation">
        {navLinks.map(([label, href]) => {
          const isActive = active === href.slice(1);
          return (
            <a
              key={href}
              className="nav-link relative py-1"
              href={href}
              aria-current={isActive ? "true" : undefined}
            >
              {label}
              <span className={`nav-underline ${isActive ? "is-active" : ""}`} aria-hidden="true" />
            </a>
          );
        })}
      </nav>
      <div className="pointer-events-auto flex items-center gap-2 md:hidden">
      <button
        type="button"
        className="mobile-ask-button"
        onClick={() => openAskAgent()}
      >
        <AgentGlyph size={19} /> Ask AI
      </button>
      <button
        type="button"
        className="pointer-events-auto flex h-10 items-center gap-2 rounded-full border border-black/15 bg-white/75 px-4 text-[12px] font-medium backdrop-blur-xl md:hidden"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
      >
        {menuOpen ? "Close" : "Menu"}
        {menuOpen ? <X size={15} strokeWidth={3} /> : <Menu size={15} strokeWidth={3} />}
      </button>
      </div>
    </header>
  );
}

function MobileMenu({ open, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = () => { if (desktop.matches && open) onClose(); };
    onChange();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const previousFocus = document.activeElement;
    const focusFrame = requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = [...(dialogRef.current?.querySelectorAll("a[href], button:not([disabled])") || [])];
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      lenis?.start();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      if (previousFocus instanceof window.HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  const go = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onClose();
    // Let the menu release the scroll lock before navigating.
    setTimeout(() => navigateToSection(href), 0);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          id="mobile-menu"
          className="fixed inset-0 z-[55] flex flex-col gap-6 overflow-y-auto bg-[#ffffff] px-5 pb-8 pt-5 text-bone md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold tracking-tight">Sagar Kadam</span>
            <button ref={closeRef} type="button" className="mobile-ask-button" onClick={onClose} aria-label="Close menu">
              <X size={16} /> Close
            </button>
          </div>
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {mobileNavLinks.map(([label, href], index) => (
              <div key={href} className="overflow-hidden border-b border-black/10">
                <motion.a
                  href={href}
                  data-menu-link
                  onClick={(event) => go(event, href)}
                  className="flex items-baseline gap-4 py-2 text-[clamp(34px,10.5vw,64px)] font-semibold tracking-[-0.035em] leading-[1.02]"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "110%" }}
                  transition={{ duration: 0.2, delay: index * 0.015, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="text-xs font-medium text-signal">{String(index + 1).padStart(2, "0")}</span>
                  {label}
                </motion.a>
              </div>
            ))}
          </nav>
          <motion.div
            className="mt-10 grid gap-3 text-[12px] font-medium text-bone/60"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <a href={`mailto:${PROFILE.email}`} className="text-bone">
              {PROFILE.email}
            </a>
            <div className="flex gap-6">
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const heroScreens = [
  { src: "/img/hero/inspector.webp", host: "inspector.aedsmartx.com", slot: "far-left", depth: 1.3 },
  { src: "/img/hero/gatesmartx.webp", host: "gatesmartx.com", slot: "left", depth: 0.9 },
  { src: "/img/hero/thinkhealth.webp", host: "thinkhealth.in", slot: "center", depth: 0.45 },
  { src: "/img/hero/aedsmartx.webp", host: "aedsmartx.com", slot: "right", depth: 0.9 },
  { src: "/img/hero/cprseekho.webp", host: "cprseekho.com", slot: "far-right", depth: 1.3 },
];

function Hero() {
  return (
    <section id="top" className="hero-stage relative bg-[#ffffff] px-4 pb-8 pt-28 text-bone md:px-10 md:pb-10 md:pt-32">
      <div className="hero-main relative z-10 lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(270px,25vw,420px)] lg:items-end lg:gap-14">
        <div className="min-w-0">
        <a
          href="#experience"
          className="hero-kicker group inline-flex max-w-full items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-4 pr-4 text-[13px] font-medium text-bone/65 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-300 hover:border-black/25"
        >
          <span className="hidden text-bone sm:inline">Sagar Kadam</span>
          <span className="hidden h-3 w-px bg-black/15 sm:inline-block" aria-hidden="true" />
          <span className="exp-live h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
          <span className="truncate">Leading 6 products at Think Health</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-40 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2.4} />
        </a>

        <h1 className="hero-title mt-6 text-[clamp(40px,5.3vw,104px)] font-semibold leading-[1] tracking-[-0.04em] md:mt-7">
          <span className="hero-line block">AI Full Stack Engineer</span>
          <span className="hero-line hero-line--signal block">
            <span className="lg:block">building AI powered SaaS</span>{" "}
            <span className="lg:block">trusted by Marriott, Hyatt</span>{" "}
            <span className="lg:block">and many more.</span>
          </span>
        </h1>

        <div className="mt-8 grid gap-7 md:mt-9">
          <p className="hero-panel-lead max-w-[54ch] text-lg font-normal leading-relaxed text-bone/55 md:text-xl md:leading-relaxed">
            I lead <span className="text-bone">six products at Think Health</span>, from AI that checks a defibrillator
            in three minutes to gate passes approved on WhatsApp. Before that, <span className="text-bone">Call IQ</span>{" "}
            at fintech AI startup SageAlpha.ai.
          </p>
          <div className="hero-cta flex flex-wrap gap-3">
            <span className="hero-cta-item">
              <a
                data-magnetic
                className="btn-fill inline-flex items-center gap-2 rounded-full border border-signal/60 bg-signal px-6 py-3.5 text-sm font-medium text-ink"
                href="#work"
              >
                View work <SwapIcon icon={ArrowUpRight} />
              </a>
            </span>
            <span className="hero-cta-item">
              <button
                type="button"
                data-magnetic
                className="btn-fill btn-fill--signal inline-flex items-center gap-2 rounded-full border border-signal/35 bg-black/[0.04] px-5 py-3.5 text-sm font-medium text-bone"
                onClick={() => openAskAgent()}
              >
                <AgentGlyph size={20} className="btn-glyph text-signal" /> Ask my AI
              </button>
            </span>
            <span className="hero-cta-item">
              <a
                data-magnetic
                className="btn-fill btn-fill--signal inline-flex items-center gap-2 rounded-full border border-signal/25 px-5 py-3.5 text-sm font-medium text-bone"
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn <SwapIcon icon={Linkedin} size={16} axis="vertical" />
              </a>
            </span>
          </div>
          <div className="hero-mobile-profile lg:hidden">
            <div className="hero-mobile-profile__photo">
              <img src="/img/sagar-cutout.webp" alt="" width="885" height="1330" fetchPriority="high" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-bone">Sagar Kadam</p>
              <p className="mt-1 text-xs font-medium text-bone/55">AI engineer · Pune, India</p>
              <p className="mt-3 flex items-center gap-2 text-xs font-medium text-bone/65">
                <span className="exp-live h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
                Leading six products at Think Health
              </p>
            </div>
          </div>
        </div>
        </div>

        <div className="hero-photo hero-person relative hidden self-stretch lg:-mb-24 lg:block">
          <div className="hero-arch absolute bottom-0 left-[4%] right-[4%] top-[80px] rounded-t-full" aria-hidden="true" />
          <img
            className="absolute bottom-0 left-1/2 w-[96%] max-w-none -translate-x-1/2"
            src="/img/sagar-cutout.webp"
            alt="Sagar Kadam presenting at PSP-ASIS Connect, Mumbai"
            width="885"
            height="1330"
            fetchPriority="high"
          />
          <span className="hero-person-chip absolute -left-[9%] bottom-[30%] z-10 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12px] font-medium text-bone/75 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]">
            <span className="exp-live h-1.5 w-1.5 rounded-full bg-[#34c759]" aria-hidden="true" />
            Presenting at PSP-ASIS Connect
          </span>
        </div>
      </div>

      <div className="hero-showcase relative z-20 mt-10 h-[clamp(300px,40vw,760px)] overflow-hidden rounded-[32px] bg-[#f5f5f7] md:mt-12" aria-label="Products Sagar built">
        <div className="hs-plane absolute inset-0">
          <div className="hs-tilt absolute inset-0">
            {heroScreens.map((screen) => (
              <figure key={screen.host} className={`hs-card hs-card--${screen.slot}`} data-depth={screen.depth}>
                <div className="hs-par">
                  <div className="hs-rot">
                    <div className="hs-frame">
                      <div className="hs-bar">
                        <span />
                        <span />
                        <span />
                        <em>{screen.host}</em>
                      </div>
                      <img
                        src={screen.src}
                        alt={`${screen.host} screen`}
                        width="1280"
                        height="800"
                        decoding="async"
                        fetchPriority={screen.slot === "center" ? "high" : "low"}
                      />
                    </div>
                  </div>
                </div>
              </figure>
            ))}
          </div>
        </div>

        <div className="hs-chip hs-chip--a">
          <div className="mock-float">
            <p className="text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums" data-count="6" data-decimals="0">
              6
            </p>
            <p className="mt-2 text-[13px] font-medium text-bone/75">Products I lead</p>
            <p className="text-[12px] text-bone/45">At Think Health</p>
          </div>
        </div>
        <div className="hs-chip hs-chip--b">
          <div className="mock-float-b">
            <p className="text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums" data-count="100" data-decimals="0">
              100
            </p>
            <p className="mt-2 text-[13px] font-medium text-bone/75">SEO score</p>
            <p className="text-[12px] text-bone/45">Every thinkhealth.in page</p>
          </div>
        </div>
        <div className="hs-chip hs-chip--c">
          <div className="mock-float flex items-center gap-2.5">
            <span className="exp-live h-2 w-2 rounded-full bg-[#34c759]" aria-hidden="true" />
            <span className="text-[13px] font-medium text-bone/80">Call IQ · live on Azure</span>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-24 bg-gradient-to-t from-[#f5f5f7] to-transparent" aria-hidden="true" />
      </div>
    </section>
  );
}

function Manifesto() {
  const link = "text-bone underline decoration-black/25 decoration-1 underline-offset-[5px] transition-colors hover:decoration-bone";
  const facts = [
    { k: "Now", v: "AI Full Stack Engineer", s: "Think Health · Leads 6 products", href: PROFILE.thinkHealth },
    { k: "Before", v: "Full Stack & AI Developer Intern", s: "SageAlpha.ai · Fintech AI", href: PROFILE.sageAlpha },
    ...education.map((e) => ({ k: "Education", v: e.degree, s: `${e.detail.replace(" / 10.0", "")} · ${e.period.match(/\d{4}/)[0]}` })),
  ];
  return (
    <section id="about" className="about-section relative overflow-clip bg-[#ffffff] px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="mx-auto max-w-[1500px]">
        <div className="rule-draw mb-12 grid gap-8 pb-10 md:mb-14 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14">
          <p className="about-label text-sm font-medium text-bone/55 lg:pt-3">About</p>
          <h2 className="about-headline text-[clamp(32px,4.6vw,72px)] font-semibold tracking-[-0.035em] leading-[1.02]">
            <span className="about-line block">Computer engineer.</span>
            <span className="about-line block text-bone/40">AI in production.</span>
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-[0.36fr_1fr] lg:gap-14">
          <figure className="about-portrait m-0 w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[380px]">
            <div className="about-portrait-frame aspect-[4/5] overflow-hidden rounded-[28px] bg-[#f5f5f7]">
              <img
                className="about-portrait-img h-full w-full object-cover object-[center_30%]"
                src="/img/sagar-booth-aed.webp"
                alt="Sagar Kadam at the Think Health booth with AED SmartX on screen"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="mt-4 text-[13px] font-medium text-bone/45">PSP-ASIS Connect Conclave 04, Mumbai</figcaption>
          </figure>

          <div className="min-w-0">
            <p className="about-lead max-w-[34ch] text-[clamp(22px,2.2vw,34px)] font-semibold leading-[1.25] tracking-[-0.035em] text-bone/55">
              I&apos;m Sagar, an AI full stack engineer in {PROFILE.location.split(",")[0]}. I lead products and I
              build them myself. I built{" "}
              <a className={link} href={PROFILE.thinkHealthLive} target="_blank" rel="noreferrer">thinkhealth.in</a>,{" "}
              <a className={link} href={PROFILE.aedSmartxLive} target="_blank" rel="noreferrer">AED SmartX</a>,{" "}
              <a className={link} href={PROFILE.aedInspectLive} target="_blank" rel="noreferrer">AED Inspect</a> and{" "}
              <a className={link} href={PROFILE.gateSmartxLive} target="_blank" rel="noreferrer">GateSmartX</a> at Think
              Health. Before that, agentic AI for{" "}
              <a className={link} href={PROFILE.callIqLive} target="_blank" rel="noreferrer">Call IQ</a> at SageAlpha.ai,
              a fintech AI startup.
            </p>

            <dl className="about-facts mt-12 grid border-t border-black/12 sm:grid-cols-2 md:mt-16">
              {facts.map((f) => (
                <div key={f.v} className="about-edu-card border-b border-black/12 py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                  <dt className="text-[12px] font-medium text-bone/40">{f.k}</dt>
                  <dd className="m-0 mt-3 text-[clamp(18px,1.5vw,22px)] font-semibold tracking-[-0.035em] leading-tight">
                    {f.href ? (
                      <a className="transition-colors hover:text-bone/70" href={f.href} target="_blank" rel="noreferrer">
                        {f.v}
                      </a>
                    ) : (
                      f.v
                    )}
                  </dd>
                  <dd className="m-0 mt-1.5 text-sm font-medium text-bone/50">{f.s}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

function SkillLogo({ type }) {
  const stroke = "currentColor";
  const logos = {
    frontend: (
      <>
        <rect x="5" y="6" width="26" height="22" rx="3" />
        <path d="M5 13h26" />
        <path d="M14 20l-4-3.5L14 13" />
        <path d="M22 13l4 3.5L22 20" />
      </>
    ),
    mern: (
      <>
        <path d="M18 4l12 7v14l-12 7-12-7V11L18 4z" />
        <path d="M12 14l6-3.5 6 3.5v7l-6 3.5-6-3.5v-7z" />
        <path d="M18 10.5v14" />
        <path d="M12 14l12 7" />
        <path d="M24 14l-12 7" />
      </>
    ),
    agentic: (
      <>
        <circle cx="8" cy="18" r="4" />
        <circle cx="18" cy="8" r="4" />
        <circle cx="28" cy="20" r="4" />
        <path d="M11 15l4-4" />
        <path d="M21 11l4 6" />
        <path d="M12 20h12" />
      </>
    ),
    rag: (
      <>
        <path d="M9 6h14l5 5v19H9z" />
        <path d="M23 6v6h5" />
        <path d="M13 17h10" />
        <path d="M13 22h7" />
        <path d="M5 11v19h18" />
        <path d="M28 4l1.5 3L33 8.5 29.5 10 28 13l-1.5-3L23 8.5 26.5 7 28 4z" />
      </>
    ),
    backend: (
      <>
        <ellipse cx="18" cy="8" rx="11" ry="4" />
        <path d="M7 8v9c0 2.2 4.9 4 11 4s11-1.8 11-4V8" />
        <path d="M7 17v9c0 2.2 4.9 4 11 4s11-1.8 11-4v-9" />
        <path d="M13 26h10" />
      </>
    ),
    cloud: (
      <>
        <path d="M13 27H9a6 6 0 010-12 8.5 8.5 0 0116-3.5A7.5 7.5 0 0127 27h-4" />
        <path d="M18 16v15" />
        <path d="M13 21l5-5 5 5" />
      </>
    ),
    llm: (
      <>
        <rect x="9" y="9" width="18" height="18" rx="3" />
        <path d="M14 14h8v8h-8z" />
        <path d="M14 4v5M22 4v5M14 27v5M22 27v5M4 14h5M4 22h5M27 14h5M27 22h5" />
      </>
    ),
    seo: (
      <>
        <circle cx="15" cy="15" r="9" />
        <path d="M21.5 21.5L31 31" />
        <path d="M10.5 18l3-3 2.5 2 4-5" />
      </>
    ),
  };

  return (
    <svg className="skill-logo-svg" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {logos[type]}
    </svg>
  );
}

const jumpTo = (top) => {
  if (lenis) lenis.scrollTo(top, { duration: 1.2 });
  else window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
};
const renderSkillLogo = (type) => <BrandCluster area={type} size={30} />;

function Skills() {
  // Motion: the pinned tunnel. Reduced motion: the original card grid, unchanged.
  const [tunnel] = useState(() => !prefersReducedMotion());
  return (
    <section id="skills" className="skills-section relative overflow-clip bg-[#ffffff] px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="relative mx-auto max-w-[1500px]">
        <div className="rule-draw mb-12 grid gap-8 pb-10 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14">
          <p className="skills-label text-sm font-medium text-bone/55 lg:pt-3">Skills</p>
          <h2 className="skills-title text-[clamp(32px,4.6vw,72px)] font-semibold tracking-[-0.035em] leading-[1.02]">
            AI agents, LLMs &amp; RAG.
            <span className="block text-bone/40">Shipped full stack.</span>
          </h2>
        </div>

        {tunnel ? null : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {skillGroups.map(({ logo, label, title, focus, image, skills }, index) => (
            <motion.article
              key={label}
              data-spotlight
              className="skill-card group relative min-h-[360px] overflow-hidden border border-black/14 bg-black/[0.035] p-6 transition-colors duration-300 hover:border-signal/40 hover:bg-black/[0.06] md:p-7"
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
            >
              <img className="skill-card-bg absolute inset-0 h-full w-full object-cover" src={image} alt="" loading="lazy" decoding="async" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.88)_44%,rgba(255,255,255,0.66)_100%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(29,29,31,0.09),transparent_34%)]" />
              <div className="absolute right-0 top-0 h-28 w-28 translate-x-10 -translate-y-10 rounded-full bg-signal/10 transition-transform duration-500 group-hover:scale-150" />
              <Spotlight />
              <div className="skill-part relative flex items-start justify-between gap-4">
                <div className="skill-logo">
                  <SkillLogo type={logo} />
                </div>
                <span className="skill-num text-[clamp(42px,5vw,74px)] font-semibold tracking-[-0.035em] leading-none text-bone/10 transition-colors duration-500 group-hover:text-signal/30">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="skill-part relative mt-10">
                <p className="text-xs font-medium text-signal">{label}</p>
                <h3 className="mt-3 text-[clamp(26px,2.8vw,40px)] font-semibold tracking-[-0.035em] leading-[1.02]">{title}</h3>
                <p className="mt-4 text-sm font-medium text-bone/45">{focus}</p>
              </div>

              <div className="skill-part relative mt-8 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-black/15 bg-white/15 px-3 py-1.5 text-[12px] font-medium text-bone/72 transition-colors duration-300 group-hover:border-signal/30 group-hover:text-bone"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
        )}
      </div>
      {tunnel && (
        <div className="-mx-4 md:-mx-10">
          <SkillsTunnel groups={skillGroups} renderLogo={renderSkillLogo} onJump={jumpTo} />
        </div>
      )}
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" className="experience-section relative bg-[#ffffff] px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="rule-draw relative mb-4 grid gap-8 pb-10 md:mb-6 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14">
        <p className="experience-label text-sm font-medium text-bone/55 lg:pt-3">Experience</p>
        <h2 className="experience-title text-[clamp(32px,4.6vw,72px)] font-semibold tracking-[-0.035em] leading-[1.02]">
          Health &amp; fintech AI.
          <span className="block text-bone/40">Four roles. Shipped.</span>
        </h2>
      </div>

      <div className="experience-list grid">
        {experience.flatMap((role, index) => [
          <article
            key={role.company}
            className="exp-card relative md:sticky md:top-[calc(104px+var(--i)*22px)] md:h-[min(640px,calc(100svh-140px))] md:pb-8"
            style={{ "--i": index, zIndex: index + 1 }}
          >
            <div className="exp-card-inner relative h-full origin-top overflow-hidden rounded-[32px] border border-black/[0.06] bg-[#f5f5f7] will-change-transform">
              <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-6 p-6 md:grid-cols-[1.05fr_0.95fr] md:grid-rows-none md:gap-10 md:p-12 lg:gap-14 lg:p-14">
                <div className="flex min-w-0 flex-col">
                  <div className="exp-part flex flex-wrap items-center gap-2.5 text-sm font-medium text-bone/55">
                    <span className="tabular-nums text-bone">{String(index + 1).padStart(2, "0")}</span>
                    <span className="h-px w-6 bg-black/20" aria-hidden="true" />
                    <span>{role.period}</span>
                    {role.current && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-bone px-2.5 py-1 text-[12px] text-ink">
                        <span className="exp-live h-1.5 w-1.5 rounded-full bg-[#34c759]" aria-hidden="true" />
                        Current
                      </span>
                    )}
                    {role.industry && (
                      <span className="rounded-full border border-black/15 px-2.5 py-1 text-[12px] text-bone/70">{role.industry}</span>
                    )}
                  </div>

                  <h3 className="exp-part mt-8 text-[clamp(32px,3.6vw,56px)] font-semibold leading-[1] tracking-[-0.035em]">
                    {role.site ? (
                      <a className="inline-flex items-start gap-1.5 transition-colors duration-300 hover:text-bone/60" href={role.site} target="_blank" rel="noreferrer">
                        {role.company}
                        <ArrowUpRight className="mt-[0.1em] h-[0.42em] w-[0.42em] opacity-40" strokeWidth={2.5} />
                      </a>
                    ) : (
                      role.company
                    )}
                  </h3>
                  <p className="exp-part mt-3 text-lg font-medium text-bone/80">{role.role}</p>
                  <p className="exp-part mt-5 max-w-[56ch] text-[15px] leading-[1.6] text-bone/60 md:text-[16px] md:leading-[1.65]">{role.body}</p>

                  <div className="exp-part mt-auto flex flex-wrap items-center gap-2 pt-8">
                    {role.links?.map((link) => (
                      <a
                        key={link.href}
                        className="inline-flex items-center gap-1.5 rounded-full bg-bone px-3.5 py-1.5 text-[12px] font-medium text-ink transition-opacity duration-300 hover:opacity-80"
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.label} <SwapIcon icon={ArrowUpRight} size={13} />
                      </a>
                    ))}
                    {!role.links &&
                      role.stack.map((tool) => (
                        <span key={tool} className="rounded-full border border-black/12 px-3 py-1 text-[12px] font-medium text-bone/60">
                          {tool}
                        </span>
                      ))}
                  </div>
                </div>

                <div className="exp-visual relative min-h-0 overflow-hidden rounded-[22px]">
                  {role.visual ? (
                    <img
                      className="exp-visual-img absolute inset-0 h-full w-full scale-[1.12] object-cover object-left-top"
                      style={role.visualPosition ? { objectPosition: role.visualPosition } : undefined}
                      src={role.visual}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col bg-white p-8 lg:p-10">
                      <p className="text-sm font-medium text-bone/45">{role.highlight}</p>
                      <div className="flex flex-1 items-center justify-center pb-6 pt-4">
                        {role.mock === "react" ? <ReactMock /> : <OpenSourceMock />}
                      </div>
                    </div>
                  )}
                  {role.visual && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-16">
                      <p className="text-[13px] font-medium leading-snug text-white/90">{role.caption || role.highlight}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="exp-card-shade pointer-events-none absolute inset-0 rounded-[32px] bg-[#1d1d1f] opacity-0" aria-hidden="true" />
            </div>
          </article>,
          <div key={`space-${role.company}`} className="exp-scroll-space md:hidden" aria-hidden="true" />,
        ])}
        <div className="h-[16vh] md:h-[22vh]" aria-hidden="true" />
      </div>
    </section>
  );
}

function Stack() {
  return (
    <section id="stack" className="stack-section bg-[#ffffff] px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="rule-draw mb-4 grid gap-8 pb-10 md:mb-6 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14">
        <p className="stack-label text-sm font-medium text-bone/55 lg:pt-3">What I bring</p>
        <h2 className="stack-title text-[clamp(32px,4.6vw,72px)] font-semibold tracking-[-0.035em] leading-[1.02]">
          From product decision
          <span className="block text-bone/40">to production app.</span>
        </h2>
      </div>

      <div className="stack-ledger">
        {stackPillars.map(({ logo, icons, title, body, tools }, index) => (
          <article
            key={title}
            className="stack-card group relative grid gap-x-10 gap-y-5 border-t border-black/12 py-9 md:py-11 lg:grid-cols-[0.36fr_1fr_0.62fr] lg:gap-x-14"
          >
            <div className="stack-part flex items-center gap-4 lg:items-start">
              <span className="stack-num text-[22px] leading-none text-bone/45 tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="stack-logo">
                {icons ? (
                  <span className="brand-cluster brand-cluster--row" aria-hidden="true">
                    {icons.map((Icon, i) => (
                      <Icon key={i} size={18} strokeWidth={1.9} />
                    ))}
                  </span>
                ) : (
                  <BrandCluster area={logo} size={18} className="brand-cluster--row" />
                )}
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-[1fr_1fr] md:gap-10">
              <h3 className="stack-part stack-card-title text-[clamp(28px,3.1vw,46px)] font-semibold leading-[1] tracking-[-0.035em]">
                {title}
              </h3>
              <p className="stack-part max-w-[44ch] text-[16px] leading-[1.6] text-bone/60 md:pt-1.5">{body}</p>
            </div>

            <ul className="stack-part flex flex-wrap content-start gap-x-5 gap-y-1.5 text-[14px] text-bone/50 lg:justify-end lg:pt-2 lg:text-right">
              {tools.map((tool) => (
                <li key={tool} className="transition-colors duration-300 group-hover:text-bone/85">
                  {tool}
                </li>
              ))}
            </ul>
          </article>
        ))}
        <div className="border-t border-black/12" aria-hidden="true" />
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="service-section bg-paper px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="service-head rule-draw mb-12 grid gap-8 pb-10 md:mb-16 lg:grid-cols-[0.36fr_1fr] lg:items-start lg:gap-14">
        <p className="service-head-label text-sm font-medium text-bone/55 lg:pt-3">What I do</p>
        <h2 className="service-title text-[clamp(32px,4.6vw,72px)] font-semibold tracking-[-0.035em] leading-[1.02]">
          Three things I do well.
          <span className="block text-bone/40">Each one already live.</span>
        </h2>
      </div>

      <div className="grid gap-4 md:gap-5">
        {services.map((service, index) => {
          const flipped = index % 2 === 1;

          return (
            <article
              key={service.title}
              className="service-card group relative grid overflow-hidden border border-bone/15 bg-ink transition-colors duration-500 hover:border-signal/60 md:grid-cols-2"
            >
              <div
                className={`flex flex-col justify-center gap-9 p-6 md:p-10 lg:p-12 ${
                  flipped ? "md:order-2" : ""
                }`}
              >
                <div>
                  <div className="service-part flex items-center gap-4">
                    <span className="service-index text-[clamp(30px,3.6vw,52px)] font-semibold tracking-[-0.035em] leading-none text-signal">
                      {service.index}
                    </span>
                    <span className="service-rule h-px flex-1 origin-left bg-bone/15" aria-hidden="true" />
                    <span className="text-[12px] font-medium text-muted md:text-xs">
                      {service.kicker}
                    </span>
                  </div>

                  <h3 className="service-part mt-8 max-w-[15ch] text-[clamp(27px,3.4vw,46px)] font-semibold leading-[1.02] tracking-[-0.035em]">
                    {service.title}
                  </h3>

                  <p className="service-part mt-5 max-w-lg text-base font-normal leading-relaxed text-muted md:text-lg">
                    {service.body}
                  </p>
                </div>

                <div className="service-part">
                  <div className="flex flex-wrap gap-2">
                    {service.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-bone/20 px-3 py-1.5 text-[12px] font-medium text-bone/70 transition-colors duration-300 group-hover:border-bone/45 group-hover:text-bone"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <p className="mt-6 flex items-center gap-2.5 border-t border-bone/12 pt-5 text-[12px] font-medium text-bone/55">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                    {service.proofHref ? (
                      <a
                        className="inline-flex items-center gap-1 text-bone underline decoration-bone/25 decoration-2 underline-offset-4 transition-colors hover:decoration-bone"
                        href={service.proofHref}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {service.proof} <SwapIcon icon={ArrowUpRight} size={13} />
                      </a>
                    ) : (
                      service.proof
                    )}
                  </p>
                </div>
              </div>

              <div
                className={`service-image-wrap relative min-h-[260px] overflow-hidden md:min-h-[440px] ${
                  flipped ? "md:order-1" : ""
                }`}
              >
                <img
                  className="service-image absolute inset-x-0 top-[-20%] h-[140%] w-full scale-110 object-cover"
                  src={service.image}
                  style={service.imagePosition ? { objectPosition: service.imagePosition } : undefined}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Work() {
  const trackRef = useRef(null);
  const [projectIndex, setProjectIndex] = useState(0);

  const syncProjects = () => {
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.children];
    const firstLeft = cards[0]?.offsetLeft || 0;
    const position = track.scrollLeft + firstLeft;
    let nearest = 0;
    cards.forEach((card, index) => {
      if (Math.abs(card.offsetLeft - position) < Math.abs(cards[nearest].offsetLeft - position)) nearest = index;
    });
    setProjectIndex(nearest);
  };

  const moveProject = (direction) => {
    const track = trackRef.current;
    const next = track?.children[projectIndex + direction];
    if (!next) return;
    track.scrollTo({
      left: next.offsetLeft - track.children[0].offsetLeft,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section id="work" className="work-section overflow-hidden bg-ink text-bone">
      <div className="work-pin flex min-h-screen flex-col justify-center px-4 py-20 md:px-10 md:py-24 lg:py-[72px]">
        <div className="mb-8 grid gap-6 md:mb-10 lg:grid-cols-[0.36fr_1fr] lg:items-end lg:gap-14">
          <div className="work-meta">
            <p className="work-meta-item text-sm font-medium text-bone/60">Featured Work</p>
            <p className="work-meta-item mt-2 text-xs font-medium text-bone/45 md:hidden">
              Swipe to explore →
            </p>
            <div className="work-meta-item mt-3 flex max-w-[180px] items-center gap-3 md:mt-5 lg:mt-6 lg:max-w-[260px]">
              <span className="work-progress-track relative h-[2px] flex-1 overflow-hidden bg-black/15">
                <span className="work-progress absolute inset-0 origin-left scale-x-0 bg-signal" />
              </span>
              <span className="text-[12px] font-medium text-bone/45">Scroll</span>
            </div>
          </div>
          <h2 className="work-headline text-[clamp(32px,4.6vw,72px)] font-semibold tracking-[-0.035em] leading-[1.02]">
            Live products.
            <span className="block text-bone/40">Code you can check.</span>
          </h2>
        </div>
        <div className="work-controls" aria-label="Project controls">
          <span aria-live="polite">{String(projectIndex + 1).padStart(2, "0")} / {projects.length}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => moveProject(-1)} disabled={projectIndex === 0} aria-label="Previous project">←</button>
            <button type="button" onClick={() => moveProject(1)} disabled={projectIndex === projects.length - 1} aria-label="Next project">→</button>
          </div>
        </div>
        <div
          ref={trackRef}
          onScroll={syncProjects}
          className="work-track flex gap-5 pb-2 will-change-transform"
          role="region"
          aria-label="Featured projects move horizontally as you scroll"
          tabIndex={0}
        >
          {projects.map((project, position) => {
            const primaryHref = project.live || project.href || project.repo;
            const isExternal = primaryHref.startsWith("http");
            return (
              <article
                key={project.title}
                data-spotlight
                className={`project-card group relative isolate grid h-[clamp(420px,58vh,640px)] w-[84vw] shrink-0 content-end overflow-hidden rounded-[2px] border border-black/10 bg-[#f5f5f7] p-5 sm:w-[72vw] md:w-[42vw] md:p-7 xl:w-[36vw] ${
                  project.screen ? "project-card--screen" : ""
                }`}
              >
                {project.screen ? (
                  // Product screenshots are light UIs: show them crisp in a browser frame
                  // rather than dimming them into a backdrop.
                  <div className="project-frame absolute inset-x-5 bottom-0 top-5 -z-20 overflow-hidden rounded-t-[10px] border border-b-0 border-black/12 bg-[#f5f5f7] md:inset-x-7 md:top-7">
                    <div className="flex h-8 items-center gap-1.5 border-b border-black/10 px-3" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-black/20" />
                      <span className="h-2 w-2 rounded-full bg-black/20" />
                      <span className="h-2 w-2 rounded-full bg-black/20" />
                      <span className="ml-3 truncate text-[12px] font-medium text-bone/45">
                        {project.domain || (project.live ? hostOf(project.live) : "Preview")}
                      </span>
                    </div>
                    <div className="h-[calc(100%-2rem)] overflow-hidden">
                      <img
                        className="project-img project-img--screen h-full w-full object-cover object-top"
                        style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
                        src={project.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  </div>
                ) : (
                  <img
                    className="project-img absolute inset-0 -z-20 h-full w-full object-cover object-center"
                    style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
                    src={project.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <Spotlight fill={false} />
                <a
                  className="absolute inset-0 z-10"
                  href={primaryHref}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noreferrer" : undefined}
                  aria-label={`Open ${project.title}`}
                  data-cursor-label="View"
                />
                <div className="project-body">
                  <div className="mb-5 flex items-center justify-between border-b border-black/20 pb-4 text-xs font-medium md:text-sm">
                    <span className="text-signal">{String(position + 1).padStart(2, "0")}</span>
                    <span className="flex items-center gap-2">
                      {project.live && (
                        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                          <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-signal" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
                        </span>
                      )}
                      {project.type}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-6">
                    <h3 className="text-[clamp(28px,3vw,48px)] font-semibold tracking-[-0.035em] leading-[1.02]">{project.title}</h3>
                    {project.stats?.map((stat) => (
                      <div key={stat.label} className="shrink-0 text-right">
                        <div className="text-[clamp(24px,2.2vw,34px)] font-semibold leading-none tracking-[-0.03em]">{stat.value}</div>
                        <div className="mt-1 text-[11px] font-medium text-bone/55">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 max-w-xl text-[15px] font-normal leading-snug text-bone/80 md:text-base">
                    {project.impact}
                  </p>
                  <div className="relative z-20 mt-5 flex flex-wrap items-center gap-2.5">
                    <span className="mr-1 text-[12px] font-medium text-bone/60">
                      {project.stack}
                    </span>
                    {project.live && (
                      <a className="project-btn project-btn--primary" href={project.live} target="_blank" rel="noreferrer">
                        Live <SwapIcon icon={ArrowUpRight} size={14} />
                      </a>
                    )}
                    {project.repo && (
                      <a className="project-btn" href={project.repo} target="_blank" rel="noreferrer">
                        Code <SwapIcon icon={ExternalLink} size={13} />
                      </a>
                    )}
                    {!project.live && !project.repo && (
                      <a className="project-btn" href={project.href}>
                        {project.cta || "See role"} <SwapIcon icon={ArrowUpRight} size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section id="contact" className="closing-stage relative overflow-hidden bg-paper px-4 py-24 text-bone md:px-10 md:py-36">
      <div className="relative grid gap-12 lg:grid-cols-[1fr_0.72fr] lg:gap-16">
        <div>
          <p className="closing-label mb-6 flex items-center gap-2.5 text-sm font-medium text-muted">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-bone" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-bone" />
            </span>
            Open to conversations
          </p>
          <h2 className="closing-title max-w-5xl text-[clamp(48px,7.4vw,124px)] font-semibold tracking-[-0.035em] leading-[1.02]">
            Let&apos;s build something together.
          </h2>
        </div>

        <div className="closing-side grid content-end gap-8">
          <p className="closing-part max-w-xl text-base font-normal leading-relaxed text-muted md:text-lg">
            I&apos;m in Pune, India. Happy to talk about a role, a product idea or anything you&apos;re building with AI.
          </p>

          <div className="closing-part">
            <p className="text-[12px] font-medium text-muted">Email</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <a
                className="text-[clamp(18px,1.9vw,26px)] font-semibold tracking-[-0.035em] underline decoration-bone/25 decoration-2 underline-offset-[6px] transition-colors duration-300 hover:decoration-bone"
                href={`mailto:${PROFILE.email}`}
              >
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-bone/25 px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-300 hover:border-bone hover:bg-bone hover:text-ink"
              >
                {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} strokeWidth={3} />}
                {copied ? "Copied" : "Copy"}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>
          </div>

          <div className="closing-part flex flex-wrap gap-3">
            <a
              data-magnetic
              className="btn-fill btn-fill--signal inline-flex w-fit items-center gap-3 rounded-full border border-bone bg-bone px-6 py-4 text-sm font-medium text-ink"
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              Message on LinkedIn <SwapIcon icon={Linkedin} size={18} axis="vertical" />
            </a>
            <a
              data-magnetic
              className="btn-fill btn-fill--bone inline-flex w-fit items-center gap-3 rounded-full border border-bone/25 px-6 py-4 text-sm font-medium text-bone"
              href={`mailto:${PROFILE.email}`}
            >
              Email me <SwapIcon icon={Mail} size={18} axis="vertical" />
            </a>
            <a
              data-magnetic
              className="btn-fill btn-fill--bone inline-flex w-fit items-center gap-3 rounded-full border border-bone/25 px-6 py-4 text-sm font-medium text-bone"
              href={PROFILE.mockInterviewLive}
              target="_blank"
              rel="noreferrer"
            >
              Live demo <SwapIcon icon={ArrowUpRight} size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const [time, setTime] = useState(formatPuneTime);

  useEffect(() => {
    const timer = setInterval(() => setTime(formatPuneTime()), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer id="site-footer" className="bg-[#ffffff] px-4 pb-8 pt-12 text-bone md:px-10">
      <div className="grid gap-10 border-t border-black/15 pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="min-w-0">
          <a
            className="footer-name block text-[clamp(44px,9vw,150px)] font-semibold leading-[1.02] tracking-[-0.035em] transition-colors duration-300 hover:text-signal"
            href={`mailto:${PROFILE.email}`}
          >
            Sagar Kadam
          </a>
          <p className="mt-5 max-w-lg text-sm font-medium leading-relaxed text-bone/55">
            AI Full Stack Engineer at Think Health Care &amp; Safety · Previously SageAlpha · B.E. Computer
            Engineering (8.80 CGPA), 2026.
          </p>
        </div>

        <div className="grid gap-6">
          <div className="flex flex-wrap gap-5 text-sm font-medium">
            {[
              ["LinkedIn", PROFILE.linkedin],
              ["GitHub", PROFILE.github],
              ["AED SmartX", PROFILE.aedSmartxLive],
              ["Call IQ", PROFILE.callIqLive],
              ["Mock Interview", PROFILE.mockInterviewLive],
            ].map(([label, href]) => (
              <a
                key={label}
                className="link-draw inline-flex items-center gap-1 transition-colors duration-300 hover:text-signal"
                href={href}
                target="_blank"
                rel="noreferrer"
              >
                {label} <SwapIcon icon={ExternalLink} size={14} />
              </a>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] font-medium text-bone/50">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              Pune · {time} IST
            </span>
            <a className="transition-colors hover:text-bone" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
          </div>
        </div>
      </div>

      {/* Right padding keeps "Back to top" clear of the floating Ask launcher. */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pr-24 pt-6 text-[12px] font-medium text-bone/40 md:pr-36">
        <span>© {new Date().getFullYear()} Sagar Kadam · Designed &amp; engineered in Pune</span>
        <a className="inline-flex items-center gap-2 transition-colors duration-300 hover:text-signal" href="#top">
          Back to top <SwapIcon icon={ArrowUp} size={14} axis="vertical" />
        </a>
      </div>
    </footer>
  );
}

function useGsapAnimations(rootRef) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const finePointer = hasFinePointer();
    const cleanups = [];
    const countRestores = [];

    const countTo = (element, duration = 1.5) => {
      const original = element.textContent;
      const end = parseFloat(element.dataset.count);
      const decimals = Number(element.dataset.decimals || 0);
      const counter = { value: 0 };
      countRestores.push(() => {
        element.textContent = original;
      });
      element.textContent = (0).toFixed(decimals);
      return gsap.to(counter, {
        value: end,
        duration,
        ease: "power3.out",
        paused: true,
        onUpdate: () => {
          element.textContent = counter.value.toFixed(decimals);
        },
      });
    };

    const context = gsap.context(() => {
      const revealLines = (selector, trigger, start = "top 75%") => {
        document.querySelectorAll(selector).forEach((element) => {
          SplitText.create(element, {
            type: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 70,
                opacity: 0,
                rotateX: -35,
                transformOrigin: "50% 100%",
                transformPerspective: 900,
                duration: 1,
                stagger: 0.1,
                ease: "power4.out",
                scrollTrigger: { trigger: trigger || element, start },
              }),
          });
        });
      };

      // Section-head hairlines draw in from the left. Called per section so
      // ScrollTriggers keep being created in document order around the Work pin.
      const drawRule = (scope) => {
        const rule = document.querySelector(`${scope} .rule-draw`);
        if (!rule) return;
        gsap.fromTo(
          rule,
          { "--rule": 0 },
          {
            "--rule": 1,
            duration: 1.4,
            ease: "expo.inOut",
            scrollTrigger: { trigger: rule, start: "top 82%" },
          },
        );
      };

      // ---------- initial states ----------
      gsap.set(".hero-kicker", { y: 24, opacity: 0 });
      gsap.set(".hero-panel-lead", { y: 24, opacity: 0 });
      gsap.set(".hero-photo", { y: 40, scale: 0.96, opacity: 0 });
      gsap.set(".hs-card", { y: 160, opacity: 0 });
      gsap.set(".hs-chip", { y: 30, scale: 0.92, opacity: 0 });
      gsap.set(".hero-cta-item", { y: 20, opacity: 0 });
      gsap.set(".service-card, .stack-card, .skill-card", { y: 90, opacity: 0 });
      gsap.set(".stack-label, .service-head-label", {
        y: 28,
        opacity: 0,
      });
      // Capability rows enter from the side their image sits on.
      gsap.utils.toArray(".service-card").forEach((card, index) => {
        gsap.set(card, { x: index % 2 === 1 ? 60 : -60 });
      });
      gsap.set(".skills-label", { y: 36, opacity: 0 });
      gsap.set(".about-line", { y: 50, opacity: 0 });
      gsap.set(".about-lead, .about-label", { y: 28, opacity: 0 });
      gsap.set(".about-edu-card", { y: 40, opacity: 0 });
      gsap.set(".experience-label", { y: 36, opacity: 0 });
      gsap.set(".work-meta-item", { y: 26, opacity: 0 });
      gsap.set(".project-card", { y: 120, rotate: 2, opacity: 0 });
      gsap.set(".closing-label, .closing-part", { y: 30, opacity: 0 });

      // ---------- hero ----------
      const heroSplit = SplitText.create(".hero-line", { type: "words,chars", tag: "span" });
      gsap.set(heroSplit.words, { display: "inline-block", whiteSpace: "nowrap" });
      gsap.set(heroSplit.chars, {
        display: "inline-block",
        yPercent: 90,
        opacity: 0,
        rotateX: -75,
        transformOrigin: "50% 100%",
        transformPerspective: 800,
      });

      const heroIntro = gsap
        .timeline({ paused: true, defaults: { ease: "power4.out" } })
        .to(".hero-kicker", { y: 0, opacity: 1, duration: 0.7 }, 0.05)
        .to(heroSplit.chars, { yPercent: 0, opacity: 1, rotateX: 0, duration: 1, stagger: 0.012 }, 0.12)
        .to(".hero-panel-lead", { y: 0, opacity: 1, duration: 0.8 }, 0.55)
        .to(".hero-photo", { y: 0, scale: 1, opacity: 1, duration: 1.1, ease: "expo.out" }, 0.3)
        .to(".hero-cta-item", { y: 0, opacity: 1, duration: 0.6, stagger: 0.07 }, 0.65)
        .to(".hs-card", { y: 0, opacity: 1, duration: 1.4, ease: "expo.out", stagger: { each: 0.09, from: "center" } }, 0.55)
        .to(".hs-chip", { y: 0, scale: 1, opacity: 1, duration: 0.9, stagger: 0.12, ease: "back.out(1.6)" }, 1.15);

      gsap.utils.toArray(".hs-chip [data-count]").forEach((element) => {
        heroIntro.add(countTo(element, 1.3).play(), 1.2);
      });

      const preloader = document.querySelector(".preloader");
      if (preloader) {
        if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
        window.scrollTo(0, 0);
        lenis?.stop();

        const nameSplit = SplitText.create(".preloader-name", { type: "words,chars", tag: "span" });
        gsap.set(nameSplit.words, { display: "inline-block", whiteSpace: "nowrap" });
        const count = preloader.querySelector(".preloader-count");
        const progress = { value: 0 };
        gsap.set(".preloader-name", { opacity: 1 });

        gsap
          .timeline({
            onComplete: () => {
              gsap.set(preloader, { display: "none" });
              lenis?.start();
              try {
                sessionStorage.setItem("sk-intro", "1");
              } catch {
                // Private mode can block storage; the intro simply replays next visit.
              }
            },
          })
          .from(nameSplit.chars, {
            display: "inline-block",
            yPercent: 110,
            opacity: 0,
            rotateX: -80,
            transformPerspective: 800,
            stagger: 0.03,
            duration: 0.7,
            ease: "power4.out",
          })
          .to(
            progress,
            {
              value: 100,
              duration: 0.95,
              ease: "power2.inOut",
              onUpdate: () => {
                count.textContent = Math.round(progress.value);
              },
            },
            0,
          )
          .to(".preloader-bar", { scaleX: 1, duration: 0.95, ease: "power2.inOut" }, 0)
          .to(preloader, { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "+=0.05")
          .add(() => heroIntro.play(), "-=0.55");
      } else {
        heroIntro.play();
      }


      // showcase: the fan starts tilted back and settles flat as it scrolls into view
      gsap.fromTo(
        ".hs-tilt",
        { rotateX: 9, scale: 0.97 },
        {
          rotateX: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".hero-showcase", start: "top bottom", end: "top 20%", scrub: true },
        },
      );
      gsap.utils.toArray(".hs-card--left, .hs-card--far-left").forEach((card) => {
        gsap.to(card, { xPercent: -7, ease: "none", scrollTrigger: { trigger: ".hero-showcase", start: "top 80%", end: "bottom top", scrub: true } });
      });
      gsap.utils.toArray(".hs-card--right, .hs-card--far-right").forEach((card) => {
        gsap.to(card, { xPercent: 7, ease: "none", scrollTrigger: { trigger: ".hero-showcase", start: "top 80%", end: "bottom top", scrub: true } });
      });

      gsap.to(".hero-main", {
        yPercent: -8,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: ".hero-stage", start: "top top", end: "45% top", scrub: true },
      });

      if (finePointer) {
        const stage = document.querySelector(".hero-stage");
        const movers = gsap.utils.toArray(".hs-card").map((card) => ({
          depth: Number(card.dataset.depth) || 1,
          x: gsap.quickTo(card.querySelector(".hs-par"), "x", { duration: 1.2, ease: "power3" }),
          y: gsap.quickTo(card.querySelector(".hs-par"), "y", { duration: 1.2, ease: "power3" }),
        }));
        const onMove = (event) => {
          const nx = event.clientX / window.innerWidth - 0.5;
          const ny = event.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * -26 * m.depth);
            m.y(ny * -16 * m.depth);
          });
        };
        stage.addEventListener("pointermove", onMove);
        cleanups.push(() => stage.removeEventListener("pointermove", onMove));
      }

      // ---------- about ----------
      drawRule(".about-section");

      gsap.to(".about-label", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".about-section", start: "top 78%" },
      });

      gsap.to(".about-line", {
        y: 0,
        opacity: 1,
        duration: 0.95,
        stagger: 0.14,
        ease: "power4.out",
        scrollTrigger: { trigger: ".about-headline", start: "top 80%" },
      });

      gsap.utils.toArray(".about-portrait").forEach((figure) => {
        gsap
          .timeline({ scrollTrigger: { trigger: figure, start: "top 85%" } })
          .fromTo(
            figure.querySelector(".about-portrait-frame"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" },
          )
          .fromTo(
            figure.querySelector(".about-portrait-img"),
            { scale: 1.35 },
            { scale: 1, duration: 1.6, ease: "expo.out" },
            0,
          )
;
      });

      gsap.to(".about-lead", {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: ".about-lead", start: "top 88%" },
      });

      gsap.to(".about-edu-card", {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: ".about-facts", start: "top 88%" },
      });

      // ---------- skills ----------
      drawRule(".skills-section");
      revealLines(".skills-title", ".skills-section", "top 72%");

      gsap.to(".skills-label", {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".skills-section", start: "top 75%" },
      });

      if (document.querySelector(".skill-card")) gsap.to(".skill-card", {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".skill-card", start: "top 86%" },
      });

      gsap.utils.toArray(".skill-card").forEach((card) => {
        gsap.fromTo(
          card.querySelectorAll(".skill-part"),
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 86%" },
          },
        );
        gsap.fromTo(
          card.querySelector(".skill-num"),
          { scale: 0.7, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "back.out(1.7)",
            scrollTrigger: { trigger: card, start: "top 86%" },
          },
        );
      });

      // ---------- experience ----------
      drawRule(".experience-section");

      gsap.to(".experience-label", {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: { trigger: ".experience-section", start: "top 75%" },
      });

      gsap.fromTo(
        ".experience-title",
        { clipPath: "inset(0 100% 0 0)", x: -40 },
        {
          clipPath: "inset(0 0% 0 0)",
          x: 0,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: { trigger: ".experience-section", start: "top 70%" },
        },
      );

      const expCards = gsap.utils.toArray(".exp-card");
      expCards.forEach((card) => {
        gsap.fromTo(
          card.querySelectorAll(".exp-part"),
          { y: 32, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 80%" } },
        );
        const img = card.querySelector(".exp-visual-img");
        if (img) {
          gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top top", scrub: true } });
        }
      });

      // The next card drives the depth of the one underneath it.
      const experienceStack = gsap.matchMedia();
      const animateExperienceStack = ({ conditions: { mobile } }) => {
        // The spacers stay in normal flow, even when the cards are already stuck.
        const resize = mobile && new window.ResizeObserver(() => ScrollTrigger.refresh());
        // Late font loading can also move the section without resizing a card.
        if (mobile) resize.observe(document.getElementById("main"));
        expCards.forEach((card, i) => {
          const space = card.nextElementSibling;
          if (mobile) {
            const frame = card.querySelector(".exp-card-inner");
            const content = frame.firstElementChild;
            const overflow = () => Math.max(0, content.offsetHeight - frame.clientHeight);
            const measure = () => { space.style.height = `${overflow()}px`; };
            measure();
            resize.observe(content);
            resize.observe(frame);
            // Short screens use the page scroll to read the entire role before the next arrives.
            gsap.fromTo(content, { y: 0 }, {
              y: () => -overflow(),
              ease: "none",
              scrollTrigger: {
                trigger: space,
                start: () => `top ${card.offsetHeight + parseFloat(window.getComputedStyle(card).top)}px`,
                end: () => `+=${Math.max(1, overflow())}`,
                onRefreshInit: measure,
                invalidateOnRefresh: true,
                scrub: true,
              },
            });
          }
          const next = expCards[i + 1];
          if (!next) return;
          const st = {
            trigger: mobile ? space : next,
            start: mobile ? "bottom bottom" : "top bottom",
            end: () => `${mobile ? "bottom" : "top"} ${window.getComputedStyle(next).top}`,
            scrub: true,
            invalidateOnRefresh: true,
          };
          gsap.to(card.querySelector(".exp-card-inner"), {
            scale: 1 - (expCards.length - i) * 0.025,
            ease: "none",
            scrollTrigger: st,
          });
          gsap.to(card.querySelector(".exp-card-shade"), {
            opacity: 0.18,
            ease: "none",
            scrollTrigger: { ...st },
          });
        });
        return () => {
          if (!mobile) return;
          resize.disconnect();
          expCards.forEach((card) => card.nextElementSibling.style.removeProperty("height"));
        };
      };
      experienceStack.add({
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      }, animateExperienceStack);

      // ---------- work ----------
      revealLines(".work-headline", ".work-section", "top 70%");

      gsap.to(".work-meta-item", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".work-section", start: "top 72%" },
      });

      const track = document.querySelector(".work-track");
      if (track) {
        gsap.to(".project-card", {
          y: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: ".work-section", start: "top 70%" },
        });

        gsap.fromTo(
          ".project-img",
          { scale: 1.32 },
          {
            // When pinned, photos settle oversized so they have room to drift inside the card.
            scale: (index, image) =>
              image.classList.contains("project-img--screen")
                ? 1
                : window.matchMedia("(min-width: 1024px)").matches
                  ? 1.16
                  : 1.02,
            duration: 1.8,
            stagger: 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: ".work-section", start: "top 70%", invalidateOnRefresh: true },
          },
        );

        const addPinnedWorkMotion = () => {
          const horizontal = gsap.to(track, {
            x: () => -Math.max(0, track.scrollWidth - window.innerWidth + 24),
            ease: "none",
            scrollTrigger: {
              trigger: ".work-pin",
              start: "top top",
              end: () => `+=${Math.max(track.scrollWidth, window.innerWidth * 2)}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => gsap.set(".work-progress", { scaleX: self.progress }),
            },
          });

          gsap.utils.toArray(".project-card").forEach((card) => {
            const photo = card.querySelector(".project-img:not(.project-img--screen)");
            if (!photo) return;
            gsap.fromTo(
              photo,
              { xPercent: -6 },
              {
                xPercent: 6,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: horizontal,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          });
        };
        const workMotion = gsap.matchMedia();
        workMotion.add("(min-width: 1024px)", addPinnedWorkMotion);
        workMotion.add("(min-width: 768px) and (max-width: 1023px)", addPinnedWorkMotion);
      }

      // ---------- capabilities (services) ----------
      drawRule(".service-section");

      gsap.to(".service-head-label", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: ".service-section", start: "top 76%" },
      });

      gsap.fromTo(
        ".service-title",
        { clipPath: "inset(0 100% 0 0)", x: -40 },
        {
          clipPath: "inset(0 0% 0 0)",
          x: 0,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: { trigger: ".service-section", start: "top 74%" },
        },
      );

      gsap.utils.toArray(".service-card").forEach((card, index) => {
        const image = card.querySelector(".service-image");

        // The photo wipes open from the card's outer edge as the row slides in.
        gsap.fromTo(
          card.querySelector(".service-image-wrap"),
          { clipPath: index % 2 === 1 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "expo.inOut",
            scrollTrigger: { trigger: card, start: "top 78%" },
          },
        );

        gsap.to(card, {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power4.out",
          scrollTrigger: { trigger: card, start: "top 78%" },
        });

        gsap.fromTo(
          card.querySelectorAll(".service-part"),
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 74%" },
          },
        );

        gsap.fromTo(
          card.querySelector(".service-index"),
          { scale: 0.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "back.out(1.8)",
            scrollTrigger: { trigger: card, start: "top 74%" },
          },
        );

        gsap.fromTo(
          card.querySelector(".service-rule"),
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: "power3.inOut",
            scrollTrigger: { trigger: card, start: "top 74%" },
          },
        );

        gsap.to(image, {
          yPercent: -12,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 1 },
        });
      });

      // ---------- stack ----------
      drawRule(".stack-section");

      gsap.fromTo(
        ".stack-title",
        { clipPath: "inset(0 100% 0 0)", x: -40 },
        {
          clipPath: "inset(0 0% 0 0)",
          x: 0,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: { trigger: ".stack-section", start: "top 70%" },
        },
      );

      gsap.to(".stack-label", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".stack-section", start: "top 74%" },
      });

      gsap.to(".stack-card", {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".stack-card", start: "top 82%" },
      });

      gsap.utils.toArray(".stack-card").forEach((card) => {
        gsap.fromTo(
          card.querySelectorAll(".stack-part"),
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 84%" },
          },
        );
        gsap.fromTo(
          card.querySelector(".stack-num"),
          { scale: 0.7, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: "back.out(1.7)",
            scrollTrigger: { trigger: card, start: "top 84%" },
          },
        );
      });

      // ---------- closing ----------
      gsap.to(".closing-label", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".closing-stage", start: "top 78%" },
      });


      const closingSplit = SplitText.create(".closing-title", { type: "words" });
      gsap.fromTo(
        closingSplit.words,
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.14,
          ease: "none",
          scrollTrigger: { trigger: ".closing-stage", start: "top 78%", end: "top 22%", scrub: true },
        },
      );

      gsap.to(".closing-part", {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".closing-side", start: "top 88%" },
      });

      // ---------- footer ----------
      const footerSplit = SplitText.create(".footer-name", { type: "words,chars", tag: "span" });
      gsap.set(footerSplit.words, { display: "inline-block", whiteSpace: "nowrap" });
      gsap.from(footerSplit.chars, {
        display: "inline-block",
        yPercent: 100,
        opacity: 0,
        rotateX: -80,
        transformPerspective: 800,
        stagger: 0.03,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: { trigger: "#site-footer", start: "top 92%" },
      });
    }, rootRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    cleanups.push(() => window.removeEventListener("load", refresh));

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      context.revert();
      countRestores.forEach((restore) => restore());
    };
  }, [rootRef]);
}

export default function App() {
  const rootRef = useRef(null);
  const [motionEnabled] = useState(() => !prefersReducedMotion());
  const [showIntro] = useState(() => {
    if (!motionEnabled) return false;
    try {
      return !sessionStorage.getItem("sk-intro");
    } catch {
      return true;
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const activeSection = useCurrentSection();
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  useSmoothScroll(motionEnabled);
  useSectionLinks();
  useGsapAnimations(rootRef);
  useMagnetic();
  useSpotlight();

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="min-h-screen bg-bone font-display text-ink">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {showIntro && <Preloader />}
        <ScrollProgress />
        <Cursor />
        <div className="grain" aria-hidden="true" />
        <Header menuOpen={menuOpen} onToggleMenu={toggleMenu} active={activeSection} />
        <MobileMenu open={menuOpen} onClose={closeMenu} />
        <SectionDock active={activeSection} hidden={menuOpen || assistantOpen} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Manifesto />
          <Skills />
          <Experience />
          <Work />
          <Services />
          <Stack />
          <Closing />
        </main>
        <Footer />
        <AskAgent onOpenChange={setAssistantOpen} />
      </div>
    </MotionConfig>
  );
}
