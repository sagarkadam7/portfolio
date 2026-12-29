// Everything the page says lives here, so copy changes never touch layout code.
export const SITE_URL = "https://sagarkadam.in";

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
  ["Work", "#work"],
  ["Skills", "#skills"],
  ["Experience", "#experience"],
  ["Ask", "#ask"],
  ["Contact", "#contact"],
];

export const mobileNavLinks = navLinks;

// Every product has a 1280 and a 640 px shot in /img/products. The ones with a public site
// also have a sharper one and a phone-sized one, captured from the live page.
const SHARP = ["gatesmartx", "aedsmartx", "aed-inspect", "actionreadyx", "thinkhealth", "calliq", "mock-interview"];
export const shot = (name) => ({
  src: `/img/products/${name}-1280.webp`,
  srcSet: [640, 1280, ...(SHARP.includes(name) ? [1920] : [])].map((w) => `/img/products/${name}-${w}.webp ${w}w`).join(", "),
  width: 1280,
  height: 800,
});

// Where I've worked and studied, newest first. The name is in two halves: it opens around the picture.
export const places = [
  {
    name: ["Think", "Health"],
    tone: ["#e4e2dd", "#1d1d1f"],
    role: "AI full stack engineer",
    when: "Pune, now",
    now: true,
    body: "They teach people to save a life. I build the software behind it. I ask what’s needed, decide what comes first and build it. If it breaks, that’s on me.",
    picture: "/img/sagar-booth.webp",
    alt: "Sagar at the Think Health stall, with ActionReadyX on the screen behind",
    caption: "Showing our products at PSP-ASIS Connect, Mumbai",
  },
  {
    name: ["Sage", "Alpha"],
    joined: true,
    tone: ["#190d23", "#fbeef8"],
    role: "Full stack and AI intern",
    when: "Pune, before that",
    body: "I was an intern, but the work was real. I built Call IQ here, from the screens to the servers, and it’s still live.",
    picture: "/img/products/calliq-print.webp",
    kind: "page",
    alt: "The Call IQ website",
  },
  {
    name: ["Scale", "full"],
    joined: true,
    tone: ["#1b2b3c", "#eef3f8"],
    role: "React intern",
    when: "Scalefull Technologies",
    body: "We kept building the same pieces of screen again and again. I turned them into parts the whole team could reuse.",
    icon: "react",
    paper: ["#dfe5ea", "#1b2b3c"],
  },
  {
    name: ["GSSoC", "’25"],
    tone: ["#4b1d1a", "#faeee8"],
    role: "Open source",
    when: "GirlScript Summer of Code, May to Aug 2025",
    body: "I fixed bugs in other people’s code. Then they reviewed mine.",
    icon: "merge",
    paper: ["#efe0d4", "#4b1d1a"],
  },
  {
    name: ["Pune,", "India"],
    tone: ["#ffffff", "#1d1d1f"],
    role: "Computer engineer, 2026 (8.80)",
    when: "Diploma in IoT, 2023 (8.36)",
    body: "I studied here and I work here. I started with small devices, then moved to software. Now it runs in five-star hotels.",
    picture: "/img/sagar-booth-aed.webp",
    alt: "Sagar at a laptop, with AED SmartX on the screen beside",
  },
];

// The ones with a `result` get a screen each. Private client work links to the live product, not to code.
export const projects = [
  {
    id: "aedsmartx",
    title: "AED SmartX",
    tone: ["#0b2a34", "#eef4f5"],
    result: "10,000+",
    unit: "accounts registered",
    phone: true,
    at: "0 0",
    image: "aedsmartx",
    host: "aedsmartx.com",
    status: "10,000+ accounts",
    text: "Marriott, Hyatt and Oberoi use it to keep their defibrillators ready. It knows what needs checking, what is about to expire and who is trained.",
    stack: "Full Stack · Health Tech · SaaS",
    live: LINKS.aedSmartx,
  },
  {
    id: "gatesmartx",
    title: "GateSmartX",
    tone: ["#15130e", "#efe6d4"],
    result: "10",
    unit: "five-star hotels run it",
    phone: true,
    image: "gatesmartx",
    host: "gatesmartx.com",
    status: "Live at 10 five-star hotels",
    text: "No more paper register at the gate. The guard checks you in, your host says yes on WhatsApp, and security knows who is inside.",
    stack: "Next.js · WhatsApp approvals · One private copy per hotel",
    live: LINKS.gateSmartx,
  },
  {
    id: "thinkhealth",
    title: "thinkhealth.in",
    tone: ["#e4e2dd", "#17181a"],
    result: "55→99",
    unit: "mobile speed score",
    phone: true,
    at: "0 0",
    image: "thinkhealth",
    host: "thinkhealth.in",
    status: "SEO score 100",
    text: "On a phone, the old site took 13 seconds to load. I rebuilt it, and now it takes under 2. Every page scores 100 for SEO.",
    stack: "Wix to Next.js · Technical SEO",
    live: LINKS.thinkHealth,
  },
  {
    id: "aed-inspect",
    title: "AED Inspect",
    tone: ["#20382f", "#eef5f0"],
    phone: true,
    whole: "phone",
    image: "aed-inspect",
    film: [155, 46, 650, 1355, 93, 960, 1477], // where the screen sits in its footage: left, top, width, height, corner, and the footage itself
    host: "inspector.aedsmartx.com",
    status: "Live, free to use",
    text: "Take six photos of a defibrillator. The AI reads every label, tells you if it would work in an emergency and emails you the report.",
    stack: "AI Vision · PDF Reports",
    live: LINKS.aedInspect,
  },
  {
    id: "actionreadyx",
    title: "ActionReadyX",
    tone: ["#4b1d1a", "#faeee8"],
    phone: true,
    whole: "always",
    image: "actionreadyx",
    film: [37, 52, 886, 1206, 42, 960, 1317], // where the screen sits in its footage: left, top, width, height, corner, and the footage itself
    host: "ActionReadyX",
    status: "Live at a premium hotel",
    text: "The alarm goes off. Who is still inside? One tap tells everyone where to go, and the count keeps running until everyone is safe.",
    stack: "Real-time · Emergency response",
    live: LINKS.actionReadyx,
  },
  {
    id: "calliq",
    title: "Call IQ",
    tone: ["#190d23", "#fbeef8"],
    at: "0 0",
    long: true,
    image: "calliq",
    host: "Call IQ · SageAlpha.ai",
    status: "Live on Azure",
    text: "Nobody wants to listen to the whole call again. This reads it for you, finds what mattered and lines up the follow-ups.",
    stack: "Full Stack · Agentic AI · Azure",
    live: LINKS.callIq,
  },
  {
    id: "interview",
    title: "AI Mock Interview",
    tone: ["#242a42", "#eef0f8"],
    phone: true,
    whole: "always",
    image: "mock-interview",
    film: [46, 62, 902, 776, 36, 960, 940], // where the screen sits in its footage: left, top, width, height, corner, and the footage itself
    host: "InterviewAI",
    status: "Live, code on GitHub",
    text: "Paste in a job description. Gemini interviews you for that job, scores your answers and gives you a report to learn from.",
    stack: "MERN · Gemini · JWT",
    live: LINKS.mockInterview,
    repo: "https://github.com/sagarkadam7/mock-interview-ai",
  },
  {
    id: "cprseekho",
    title: "CPRSeekho",
    tone: ["#4a3c2c", "#fbf5ea"],
    at: "20% 0",
    image: "cprseekho",
    host: "CPRSeekho · preview",
    status: "Launching soon",
    text: "Learn CPR at your own pace, in English or Hinglish. You tap out the compressions until you have the rhythm.",
    stack: "Next.js · MongoDB",
    cta: { label: "Ask for a demo", href: "#contact" },
  },
  {
    id: "pipeline",
    title: "Automated Media Pipeline",
    tone: ["#e9e9ec", "#1d1d1f"],
    at: "82% 0",
    picture: "/img/pipeline-yt.webp",
    host: "Script to YouTube",
    status: "Nothing goes out without a yes",
    text: "Write a script, get a video. It adds the voice and an AI presenter, waits for a person to say yes, then puts it on YouTube.",
    stack: "TTS · Avatars · YouTube API",
    cta: { label: "Ask how it works", ask: "How does the media pipeline work?" },
  },
];

// The questions people ask first. Answered here in my own words; the rest goes to the assistant.
export const answers = [
  { q: "What are you building now?", a: "Safety software at Think Health. It checks visitors in at hotel gates, keeps defibrillators ready, runs evacuations and teaches CPR." },
  { q: "What do people come to you for?", a: "To take an idea all the way to something people use. I build the AI, the app around it, and I stay after it goes live." },
  { q: "How do you stop AI making things up?", a: "I make it look things up first and show where the answer came from. If it doesn’t know, it says so. If it matters, a person decides." },
  { q: "How do we start?", a: "Write to me and tell me what has to work. It can be one line. I’m in Pune, and my email is just below." },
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

// The stack, from the model up to the screen. Each step ends in somewhere to check it.
export const skillSteps = [
  {
    id: "llms",
    label: "LLMs",
    title: "The right model for the job",
    body: "Sometimes that’s Claude or Gemini in the cloud. Sometimes it’s Llama on your own machine, so your data stays with you.",
    tools: ["Ollama", "Llama", "Qwen", "Mistral", "OpenAI", "Claude", "Gemini"],
    proof: { label: "Read the code on GitHub", href: "https://github.com/sagarkadam7/mock-interview-ai" },
  },
  {
    id: "rag",
    label: "RAG + GenAI",
    title: "AI that looks it up first",
    body: "It finds the answer in your documents instead of guessing. The assistant on this site works that way too, from notes I wrote.",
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
    title: "Agents that know when to ask",
    body: "The ones I built for Call IQ go through a call and work out what to do next. When it matters, a person says yes first.",
    tools: ["LangGraph", "LangChain", "MCP", "Tool calling", "Langfuse evals", "Human-in-the-loop"],
    proof: { label: "Call IQ, live on Azure", href: LINKS.callIq },
  },
  {
    id: "app",
    label: "MERN Stack",
    title: "The whole app, not just the AI",
    body: "Database, APIs, login, screens. I build all of it, so the AI has somewhere useful to live.",
    tools: ["MongoDB", "Express", "React", "Node.js", "TypeScript", "REST APIs"],
    proof: { label: "Open AED SmartX", href: LINKS.aedSmartx },
  },
  {
    id: "web",
    label: "Next.js + SEO",
    title: "Sites that load fast and get found",
    body: "A good site nobody can find is no use. I work on speed and Google from the first day, not after launch.",
    tools: ["Next.js App Router", "Vercel AI SDK", "Technical SEO", "Core Web Vitals", "Schema.org", "Search Console"],
    proof: { label: "Open thinkhealth.in", href: LINKS.thinkHealth },
  },
  {
    id: "ship",
    label: "AI-native workflow",
    title: "I build with AI too",
    body: "These are open on my screen every day. They type fast. I decide what to build and check what comes out.",
    tools: ["Claude Code", "Cursor", "GitHub Copilot", "v0", "Perplexity", "ChatGPT"],
    proof: { label: "See everything I shipped", href: "#work" },
  },
];
