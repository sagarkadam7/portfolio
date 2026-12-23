// Everything the page says lives here, so copy changes never touch layout code.
import { Compass, Rocket, Target, Users } from "lucide-react";

export const SITE_URL = "https://www.sagarkadam.in";

export const PROFILE = {
  name: "Sagar Kadam",
  role: "AI Full Stack Engineer",
  location: "Pune, India",
  email: "sagarkadam8081@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagar-kadam-engineer7",
  github: "https://github.com/sagarkadam7",
};

export const LINKS = {
  thinkHealth: "https://www.thinkhealth.in",
  aedSmartx: "https://aedsmartx.com",
  aedInspect: "https://inspector.aedsmartx.com",
  gateSmartx: "https://gatesmartx.com",
  actionReadyx: "https://www.thinkhealth.in/solutions",
  callIq: "https://witty-grass-0d70a0a10.6.azurestaticapps.net/",
  sageAlpha: "https://sagealpha.ai",
  mockInterview: "https://interviewai-web-h2ht.onrender.com",
};

export const navLinks = [
  ["About", "#about"],
  ["Demos", "#demos"],
  ["Experience", "#experience"],
  ["Work", "#work"],
  ["Skills", "#skills"],
  ["Contact", "#contact"],
];

export const mobileNavLinks = [
  ...navLinks.slice(0, 5),
  ["Services", "#services"],
  ["What I bring", "#stack"],
  ...navLinks.slice(5),
];

// Each product has a 1280 and a 640 px shot in /img/products.
export const shot = (name) => ({
  src: `/img/products/${name}-1280.webp`,
  srcSet: `/img/products/${name}-640.webp 640w, /img/products/${name}-1280.webp 1280w`,
  width: 1280,
  height: 800,
});

export const heroScreens = [
  { image: "actionreadyx", host: "ActionReadyX", slot: "far-left", depth: 1.3 },
  { image: "aedsmartx", host: "aedsmartx.com", slot: "left", depth: 0.9 },
  { image: "gatesmartx", host: "gatesmartx.com", slot: "center", depth: 0.45 },
  { image: "thinkhealth", host: "thinkhealth.in", slot: "right", depth: 0.9 },
  { image: "aed-inspect", host: "inspector.aedsmartx.com", slot: "far-right", depth: 1.3 },
];

export const experience = [
  {
    company: "Think Health Care & Safety",
    industry: "Health Tech",
    site: LINKS.thinkHealth,
    role: "AI Full Stack Engineer",
    period: "Pune · Present",
    body: "I lead product and engineering here. I sit with the business to work out what each product needs, decide what gets built first, choose the architecture, then ship it and keep it running.",
    results: [
      { name: "GateSmartX", href: LINKS.gateSmartx, text: "Live at 10 five-star hotels" },
      { name: "AED SmartX", href: LINKS.aedSmartx, text: "10,000+ accounts registered" },
      { name: "AED Inspect", href: LINKS.aedInspect, text: "AI checks a defibrillator in 3 minutes" },
      { name: "ActionReadyX", href: LINKS.actionReadyx, text: "Live at a premium hotel" },
      { name: "thinkhealth.in", href: LINKS.thinkHealth, text: "Off Wix. Mobile speed 55 to 99" },
      { name: "CPRSeekho", text: "Online CPR course, launching soon" },
    ],
    visual: "/img/sagar-booth.webp",
    visualPosition: "center 35%",
    caption: "Presenting AED SmartX and ActionReadyX at PSP-ASIS Connect Conclave 04",
    current: true,
  },
  {
    company: "SageAlpha.ai",
    industry: "Fintech AI",
    site: LINKS.sageAlpha,
    role: "Full Stack & AI Developer Intern",
    period: "Pune · Prior role",
    body: "I built Call IQ across the full stack: an AI tool that makes sense of calls. That meant the React screens, the backend and APIs, the agent workflows behind multi-step tasks, live transcript insights and automatic follow-ups. It runs on Microsoft Azure.",
    visual: "/img/products/calliq-1280.webp",
    caption: "A fintech AI startup. Call IQ is live on Azure.",
    links: [{ label: "Visit Call IQ", href: LINKS.callIq }],
  },
  {
    company: "Scalefull Technologies",
    role: "React Intern",
    period: "Internship",
    body: "I built responsive React components and screens, and turned repeated pieces of UI into components the team could reuse.",
    mock: "react",
    caption: "One component, used everywhere",
    stack: ["React", "JavaScript", "CSS", "Frontend"],
  },
  {
    company: "GirlScript Summer of Code",
    industry: "Open Source",
    role: "Open Source Contributor · GSSoC '25",
    period: "Remote · May to Aug 2025",
    body: "I fixed bugs and improved front-end code in open-source projects, working through reviews on GitHub pull requests.",
    visual: "/img/1498050108023-c5249f4df085.webp",
    caption: "Open source, reviewed in public",
    stack: ["Open Source", "Frontend", "GitHub PRs"],
  },
];

// Strongest proof first. Private client work links to the live product, not to code.
export const projects = [
  {
    title: "GateSmartX",
    image: "gatesmartx",
    host: "gatesmartx.com",
    status: "Live at 10 five-star hotels",
    text: "Replaces the paper gate register. The guard checks a visitor in, the host approves on WhatsApp in one tap, and security always knows who is inside.",
    stack: "Next.js · WhatsApp approvals · One private copy per hotel",
    live: LINKS.gateSmartx,
  },
  {
    title: "AED SmartX",
    image: "aedsmartx",
    host: "aedsmartx.com",
    status: "10,000+ accounts",
    text: "Marriott, Hyatt and Oberoi hotels use it to look after their defibrillators. Inspections, expiry alerts, training certificates and compliance in one place.",
    stack: "Full Stack · Health Tech · SaaS",
    live: LINKS.aedSmartx,
  },
  {
    title: "AED Inspect",
    image: "aed-inspect",
    host: "inspector.aedsmartx.com",
    status: "Live, free to use",
    text: "Photograph six parts of a defibrillator. The AI reads every label, says whether it would work in an emergency, and emails a PDF report.",
    stack: "AI Vision · PDF Reports",
    live: LINKS.aedInspect,
  },
  {
    title: "ActionReadyX",
    image: "actionreadyx",
    host: "ActionReadyX",
    status: "Live at a premium hotel",
    text: "Who can respond right now? A live response board, a one-tap evacuation alert, and a muster count that runs until everyone is safe.",
    stack: "Real-time · Emergency response",
    live: LINKS.actionReadyx,
  },
  {
    title: "thinkhealth.in",
    image: "thinkhealth",
    host: "thinkhealth.in",
    status: "SEO score 100",
    text: "I moved Think Health off Wix and rebuilt the site in Next.js. Mobile speed went from 55 to 99, and it loads in under 2 seconds instead of 13.",
    stack: "Next.js · Technical SEO",
    live: LINKS.thinkHealth,
  },
  {
    title: "Call IQ",
    image: "calliq",
    host: "Call IQ · SageAlpha.ai",
    status: "Live on Azure",
    text: "An AI tool that makes sense of calls. I built the React screens, the backend and the agent workflows that read transcripts and handle follow-ups.",
    stack: "Full Stack · Agentic AI · Azure",
    live: LINKS.callIq,
  },
  {
    title: "CPRSeekho",
    image: "cprseekho",
    host: "CPRSeekho · preview",
    status: "Launching soon",
    text: "A paid CPR course people take at their own pace. You practise compressions by tapping to the beat, and quizzes are marked on the server.",
    stack: "Next.js · MongoDB",
    cta: { label: "Ask for a demo", href: "#contact" },
  },
  {
    title: "AI Mock Interview",
    image: "mock-interview",
    host: "InterviewAI",
    status: "Live, code on GitHub",
    text: "Paste in a job description and Gemini runs a technical interview built around it, scores your answers and hands you a PDF report.",
    stack: "MERN · Gemini · JWT",
    live: LINKS.mockInterview,
    repo: "https://github.com/sagarkadam7/mock-interview-ai",
  },
  {
    title: "Automated Media Pipeline",
    picture: "/img/pipeline-yt.svg",
    host: "Script to YouTube",
    status: "A person approves",
    text: "Give it a script and it makes the video: a voiceover, an AI avatar, a check by a real person, then an automatic upload to YouTube.",
    stack: "TTS · Avatars · YouTube API",
    cta: { label: "Ask how it works", ask: "How does the media pipeline work?" },
  },
];

export const smallerBuilds = [
  {
    title: "React Commerce",
    text: "A responsive store with a working cart.",
    live: "https://react-commerce-rose.vercel.app",
    repo: "https://github.com/sagarkadam7/React-commerce",
  },
  {
    title: "Learning Platform",
    text: "Course content that is easy to find and read.",
    live: "https://learning-bay-ten.vercel.app",
    repo: "https://github.com/sagarkadam7/learning",
  },
  {
    title: "Projects List",
    text: "My public repos and demos on one page.",
    live: "https://projectslist-nine.vercel.app",
    repo: "https://github.com/sagarkadam7/projects-list",
  },
];

export const facts = [
  { k: "Now", v: "AI Full Stack Engineer", s: "Think Health · Leads 6 products", href: LINKS.thinkHealth },
  { k: "Before", v: "Full Stack & AI Developer Intern", s: "SageAlpha.ai · Fintech AI", href: LINKS.sageAlpha },
  { k: "Education", v: "B.E. Computer Engineering", s: "CGPA 8.80 · 2026" },
  { k: "Education", v: "Diploma · Internet of Things (IoT)", s: "CGPA 8.36 · 2023" },
];

export const services = [
  {
    index: "01",
    kicker: "Agentic AI in Production",
    title: "AI agents that do real work inside a product.",
    body: "Clear screens, data you can trust and code that stays easy to change, front to back. I shipped this on Call IQ, which runs on Azure.",
    proof: "Call IQ · Live on Azure",
    proofHref: LINKS.callIq,
    tools: ["Agent workflows", "Transcription insights", "Follow-up automation", "Azure"],
    image: "/img/cap-calls.webp",
  },
  {
    index: "02",
    kicker: "AI Powered SaaS",
    title: "AI powered SaaS, from idea to live product.",
    body: "I build the whole product myself. The database, the APIs, login, the AI features and the screens people use. Then I ship it and keep it running. AED SmartX alone has 10,000+ accounts on it.",
    proof: "AED SmartX · 10,000+ accounts",
    proofHref: LINKS.aedSmartx,
    tools: ["Next.js", "Node APIs", "LLMs & RAG", "SaaS"],
    image: "/img/cap-build.webp",
  },
  {
    index: "03",
    kicker: "Human-in-the-loop automation",
    title: "Automation that still asks a person.",
    body: "My YouTube pipeline writes the voiceover, builds the avatar video and gets it ready to post. But nothing goes live until I approve it.",
    proof: "Automated Media Pipeline",
    tools: ["Approval gate", "TTS", "AI avatars", "YouTube API"],
    image: "/img/pipeline-yt.svg",
  },
];

export const stackPillars = [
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

export const skillGroups = [
  {
    logo: "agentic",
    label: "Agentic AI",
    word: "AGENTS",
    title: "Multi-step AI agents",
    focus: "Core focus",
    image: "/img/1674027444485-cec3da58eef4.webp",
    skills: ["LangGraph", "LangChain", "MCP", "Tool calling", "Langfuse evals", "Human-in-the-loop"],
  },
  {
    logo: "llm",
    label: "LLMs",
    word: "MODELS",
    title: "Cloud and local models",
    focus: "Model layer",
    image: "/img/laptop-code.webp",
    skills: ["Ollama", "Llama", "Qwen", "Mistral", "OpenAI", "Claude", "Gemini"],
  },
  {
    logo: "rag",
    label: "RAG + GenAI",
    word: "RAG",
    title: "Context-aware AI systems",
    focus: "Grounded answers",
    image: "/img/1500530855697-b586d89ba3ee.webp",
    skills: ["LlamaIndex", "pgvector", "Pinecone", "Chroma", "Embeddings", "Reranking"],
  },
  {
    logo: "mern",
    label: "MERN Stack",
    word: "MERN",
    title: "Full-stack SaaS delivery",
    focus: "Production builds",
    image: "/img/1551434678-e076c223a692.webp",
    skills: ["MongoDB", "Express", "React", "Node.js", "TypeScript", "REST APIs"],
  },
  {
    logo: "seo",
    label: "Next.js + SEO",
    word: "SEO",
    title: "Fast, findable web apps",
    focus: "Ranking & performance",
    image: "/img/1544197150-b99a580bb7a8.webp",
    skills: ["Next.js App Router", "Vercel AI SDK", "Technical SEO", "Core Web Vitals", "Schema.org", "Search Console"],
  },
  {
    logo: "frontend",
    label: "AI-native workflow",
    word: "SHIP",
    title: "Shipping faster with AI tools",
    focus: "Daily toolkit",
    image: "/img/1558655146-9f40138edfeb.webp",
    skills: ["Claude Code", "Cursor", "GitHub Copilot", "v0", "Perplexity", "ChatGPT"],
  },
];
