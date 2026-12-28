// Everything the page says lives here, so copy changes never touch layout code.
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
  ["Demos", "#demos"],
  ["Work", "#work"],
  ["Experience", "#experience"],
  ["Skills", "#skills"],
  ["About", "#about"],
  ["Contact", "#contact"],
];

export const mobileNavLinks = [...navLinks.slice(0, 4), ["How I work", "#stack"], ...navLinks.slice(4)];

// Every product has a 1280 and a 640 px shot in /img/products. The ones with a public site
// also have a sharper one and a phone-sized one, captured from the live page.
const SHARP = ["gatesmartx", "aedsmartx", "aed-inspect", "actionreadyx", "thinkhealth", "calliq", "mock-interview"];
export const shot = (name) => ({
  src: `/img/products/${name}-1280.webp`,
  srcSet: [640, 1280, ...(SHARP.includes(name) ? [1920] : [])].map((w) => `/img/products/${name}-${w}.webp ${w}w`).join(", "),
  width: 1280,
  height: 800,
});

export const experience = [
  {
    company: "Think Health Care & Safety",
    site: LINKS.thinkHealth,
    role: "AI Full Stack Engineer",
    period: "Pune, now",
    body: "I lead product and engineering here. I sit with the business to work out what each product needs, decide what gets built first, choose the architecture, then ship it and keep it running.",
    results: [
      { name: "GateSmartX", href: LINKS.gateSmartx, text: "Live at 10 five-star hotels" },
      { name: "AED SmartX", href: LINKS.aedSmartx, text: "10,000+ accounts registered" },
      { name: "AED Inspect", href: LINKS.aedInspect, text: "AI reads six photos in 3 minutes" },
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
    site: LINKS.sageAlpha,
    role: "Full Stack & AI Developer Intern",
    period: "Pune, before that",
    tone: ["#190d23", "#fbeef8"],
    body: "I built Call IQ across the full stack: an AI tool that makes sense of calls. That meant the React screens, the backend and APIs, the agent workflows behind multi-step tasks, live transcript insights and automatic follow-ups. It runs on Microsoft Azure.",
    visual: "/img/products/calliq-1920.webp",
    caption: "A fintech AI startup. Call IQ is live on Azure.",
    links: [{ label: "Visit Call IQ", href: LINKS.callIq }],
  },
];

export const earlierRoles = [
  {
    company: "Scalefull Technologies",
    role: "React Intern",
    period: "Internship",
    body: "Built responsive React components and screens, and turned repeated pieces of UI into components the team could reuse.",
  },
  {
    company: "GirlScript Summer of Code",
    role: "Open Source Contributor · GSSoC '25",
    period: "Remote · May to Aug 2025",
    body: "Fixed bugs and improved front-end code in open-source projects, working through reviews on GitHub pull requests.",
  },
];

// Strongest proof first. Private client work links to the live product, not to code.
export const projects = [
  {
    id: "gatesmartx",
    title: "GateSmartX",
    tone: ["#0f0e0a", "#f6f1e4"],
    phone: true,
    image: "gatesmartx",
    host: "gatesmartx.com",
    status: "Live at 10 five-star hotels",
    text: "Replaces the paper gate register. The guard checks a visitor in, the host approves on WhatsApp in one tap, and security always knows who is inside.",
    stack: "Next.js · WhatsApp approvals · One private copy per hotel",
    live: LINKS.gateSmartx,
  },
  {
    id: "aedsmartx",
    title: "AED SmartX",
    tone: ["#dfecf0", "#0a3a4d"],
    phone: true,
    at: "0 0",
    image: "aedsmartx",
    host: "aedsmartx.com",
    status: "10,000+ accounts",
    text: "Marriott, Hyatt and Oberoi hotels run their safety equipment on it. Inspections, expiry alerts, training certificates and compliance in one place.",
    stack: "Full Stack · Health Tech · SaaS",
    live: LINKS.aedSmartx,
  },
  {
    id: "aed-inspect",
    title: "AED Inspect",
    tone: ["#0b4350", "#f0fafb"],
    phone: true,
    whole: "phone",
    image: "aed-inspect",
    film: true,
    host: "inspector.aedsmartx.com",
    status: "Live, free to use",
    text: "Take six photos of a life-saving device. The AI reads every label, says whether it would work in an emergency, and emails a PDF report.",
    stack: "AI Vision · PDF Reports",
    live: LINKS.aedInspect,
  },
  {
    id: "actionreadyx",
    title: "ActionReadyX",
    tone: ["#f79a1e", "#1c0709"],
    phone: true,
    whole: "always",
    image: "actionreadyx",
    film: true,
    host: "ActionReadyX",
    status: "Live at a premium hotel",
    text: "Who can respond right now? A live response board, a one-tap evacuation alert, and a muster count that runs until everyone is safe.",
    stack: "Real-time · Emergency response",
    live: LINKS.actionReadyx,
  },
  {
    id: "thinkhealth",
    title: "thinkhealth.in",
    tone: ["#02070f", "#f2f6fb"],
    phone: true,
    at: "0 0",
    image: "thinkhealth",
    host: "thinkhealth.in",
    status: "SEO score 100",
    text: "I moved Think Health off Wix and rebuilt the site in Next.js. Mobile speed went from 55 to 99, and it loads in under 2 seconds instead of 13.",
    stack: "Next.js · Technical SEO",
    live: LINKS.thinkHealth,
  },
  {
    id: "calliq",
    title: "Call IQ",
    tone: ["#190d23", "#fbeef8"],
    at: "0 0",
    image: "calliq",
    host: "Call IQ · SageAlpha.ai",
    status: "Live on Azure",
    text: "An AI tool that makes sense of calls. I built the React screens, the backend and the agent workflows that read transcripts and handle follow-ups.",
    stack: "Full Stack · Agentic AI · Azure",
    live: LINKS.callIq,
  },
  {
    id: "cprseekho",
    title: "CPRSeekho",
    tone: ["#4d4030", "#fbf5ea"],
    at: "20% 0",
    image: "cprseekho",
    host: "CPRSeekho · preview",
    status: "Launching soon",
    text: "A paid CPR course people take at their own pace. You practise compressions by tapping to the beat, and quizzes are marked on the server.",
    stack: "Next.js · MongoDB",
    cta: { label: "Ask for a demo", href: "#contact" },
  },
  {
    id: "interview",
    title: "AI Mock Interview",
    tone: ["#5423c4", "#f6f1ff"],
    phone: true,
    whole: "always",
    image: "mock-interview",
    film: true,
    host: "InterviewAI",
    status: "Live, code on GitHub",
    text: "Paste in a job description and Gemini runs a technical interview built around it, scores your answers and hands you a PDF report.",
    stack: "MERN · Gemini · JWT",
    live: LINKS.mockInterview,
    repo: "https://github.com/sagarkadam7/mock-interview-ai",
  },
  {
    id: "pipeline",
    title: "Automated Media Pipeline",
    tone: ["#ffffff", "#1d1d1f"],
    at: "82% 0",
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

export const education = [
  { k: "Degree", v: "B.E. Computer Engineering", s: "CGPA 8.80 · 2026" },
  { k: "Diploma", v: "Internet of Things (IoT)", s: "CGPA 8.36 · 2023" },
];

// The stack, from the model up to the screen. Each step ends in somewhere to check it.
export const skillSteps = [
  {
    id: "llms",
    label: "LLMs",
    title: "Cloud and local models",
    body: "Open models running locally on Ollama, and the big cloud APIs. Gemini runs the interviews in my AI Mock Interview.",
    tools: ["Ollama", "Llama", "Qwen", "Mistral", "OpenAI", "Claude", "Gemini"],
    proof: { label: "Read the code on GitHub", href: "https://github.com/sagarkadam7/mock-interview-ai" },
  },
  {
    id: "rag",
    label: "RAG + GenAI",
    title: "Context-aware AI systems",
    body: "AI that answers from your own documents instead of guessing. The assistant on this site works the same way: it only answers from notes I wrote.",
    // What every answer goes through. The model beside the text plays these six in order.
    pipeline: [
      ["Split", "Cut by meaning, with a little overlap"],
      ["Embed", "Each piece becomes a point in pgvector (HNSW)"],
      ["Search", "By keyword (BM25) and by meaning, merged with RRF"],
      ["Rerank", "A cross-encoder reads the top 50 and keeps 5"],
      ["Answer", "Only from those 5, source shown. No match, no answer"],
      ["Test", "Recall@5 and faithfulness, on a fixed question set"],
    ],
    tools: ["LlamaIndex", "pgvector", "Pinecone", "Chroma", "Embeddings", "Reranking"],
    proof: { label: "Ask the AI on this site", ask: "How does Sagar build RAG?" },
  },
  {
    id: "agents",
    label: "Agentic AI",
    title: "Multi-step AI agents",
    body: "I built the multi-step AI behind Call IQ. It analyses calls as they happen and works out the follow-ups. Where it matters, a person approves before anything goes out.",
    tools: ["LangGraph", "LangChain", "MCP", "Tool calling", "Langfuse evals", "Human-in-the-loop"],
    proof: { label: "Call IQ, live on Azure", href: LINKS.callIq },
  },
  {
    id: "app",
    label: "MERN Stack",
    title: "Full-stack SaaS delivery",
    body: "I build the whole product myself: the database, the APIs, login, the AI features and the screens people use.",
    tools: ["MongoDB", "Express", "React", "Node.js", "TypeScript", "REST APIs"],
    proof: { label: "AED SmartX, 10,000+ accounts", href: LINKS.aedSmartx },
  },
  {
    id: "web",
    label: "Next.js + SEO",
    title: "Fast, findable web apps",
    body: "Sites that people can actually find on Google, because the SEO and speed are done properly from day one.",
    tools: ["Next.js App Router", "Vercel AI SDK", "Technical SEO", "Core Web Vitals", "Schema.org", "Search Console"],
    proof: { label: "thinkhealth.in, mobile speed 55 to 99", href: LINKS.thinkHealth },
  },
  {
    id: "ship",
    label: "AI-native workflow",
    title: "Shipping faster with AI tools",
    body: "The tools I use every day to get from an idea to a live product.",
    tools: ["Claude Code", "Cursor", "GitHub Copilot", "v0", "Perplexity", "ChatGPT"],
    proof: { label: "See everything I shipped", href: "#work" },
  },
];

// How I lead, and where each one shows.
export const principles = [
  {
    say: "Start with the business problem.",
    then: "Pick the tech after.",
    note: "GateSmartX replaced a paper register. Hosts say yes on WhatsApp, so there is no app to install.",
    proof: { label: "Try the gate", href: "#demos" },
  },
  {
    say: "Make the call, write down why,",
    then: "and own the result.",
    note: "Every demo on this page shows the problem, the decision and the safeguard behind it.",
    proof: { label: "Read the decisions", href: "#demos" },
  },
  {
    say: "Keep clients and teammates in the loop.",
    then: "Short updates, no surprises.",
    note: "At Think Health I agree the scope with the business and decide what comes first before I build.",
    proof: { label: "See the role", href: "#experience" },
  },
  {
    say: "If there’s AI in it, show where answers come from",
    then: "and what happens when it fails.",
    note: "The assistant here names the notes it used, and says so when it doesn’t know.",
    proof: { label: "Try to trip it up", ask: "What is Sagar’s favourite film?" },
  },
  {
    say: "Stay with it from scope to support,",
    then: "so nothing gets dropped.",
    note: "I lead six products at Think Health, from the first conversation to keeping them running for clients.",
    proof: { label: "See all six", href: "#experience" },
  },
];
