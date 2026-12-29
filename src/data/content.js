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
    name: ["Pune,", "India"],
    tone: ["#ffffff", "#1d1d1f"],
    role: "Computer engineer, 2026 (8.80)",
    when: "Diploma in IoT, 2023 (8.36)",
    body: "I studied here and I work here. I started with small devices. Now my software runs in five-star hotels.",
    earlier: [
      ["React intern", "Scalefull Technologies"],
      ["Open source", "GirlScript Summer of Code"],
    ],
    picture: "/img/sagar-booth-aed.webp",
    alt: "Sagar at a laptop, with AED SmartX on the screen beside",
  },
];

// `kind` says what the product is in one plain line. `fact` is one thing you can check: a figure and what it counts.
// Private client work links to the live product, not to code. Every picture is the real screen.
export const projects = [
  {
    id: "aedsmartx",
    title: "AED SmartX",
    kind: "Keeps a company’s defibrillators ready",
    tone: ["#0b2a34", "#eef4f5"],
    image: "aedsmartx",
    phone: true,
    fact: ["10,000+", "accounts registered"],
    text: "Marriott, Hyatt and Oberoi use it. It knows which defibrillator needs checking, what is about to expire and who is trained.",
    stack: "Full Stack · Health Tech · SaaS",
    host: "aedsmartx.com",
    live: LINKS.aedSmartx,
  },
  {
    id: "gatesmartx",
    title: "GateSmartX",
    kind: "Visitor check-in for hotel gates",
    tone: ["#15130e", "#efe6d4"],
    image: "gatesmartx",
    phone: true,
    fact: ["10", "five-star hotels run it"],
    text: "No more paper register. The guard checks you in, your host says yes on WhatsApp, and security knows who is inside.",
    stack: "Next.js · WhatsApp approvals · One private copy per hotel",
    host: "gatesmartx.com",
    live: LINKS.gateSmartx,
  },
  {
    id: "actionreadyx",
    title: "ActionReadyX",
    kind: "Gets everyone out when the alarm goes off",
    tone: ["#4b1d1a", "#faeee8"],
    image: "actionreadyx",
    fact: [null, "Live at a premium hotel"],
    text: "Who is still inside? One tap tells everyone where to go, and the count keeps running until everyone is safe.",
    stack: "Real-time · Emergency response",
    host: "ActionReadyX",
    live: LINKS.actionReadyx,
  },
  {
    id: "aed-inspect",
    title: "AED Inspect",
    kind: "AI that checks a defibrillator by photo",
    tone: ["#20382f", "#eef5f0"],
    image: "aed-inspect",
    phone: true,
    fact: ["3 min", "for a full check, free"],
    text: "Take six photos. The AI reads every label, tells you if it would work in an emergency and emails you the report.",
    stack: "AI Vision · PDF Reports",
    host: "inspector.aedsmartx.com",
    live: LINKS.aedInspect,
  },
  {
    id: "thinkhealth",
    title: "thinkhealth.in",
    kind: "The company’s website, rebuilt from zero",
    tone: ["#e4e2dd", "#17181a"],
    image: "thinkhealth",
    phone: true,
    fact: ["55→99", "mobile speed score"],
    text: "On a phone, the old site took 13 seconds to load. Now it takes under 2, and every page scores 100 for SEO.",
    stack: "Wix to Next.js · Technical SEO",
    host: "thinkhealth.in",
    live: LINKS.thinkHealth,
  },
  {
    id: "calliq",
    title: "Call IQ",
    kind: "AI that reads your sales calls for you",
    tone: ["#190d23", "#fbeef8"],
    image: "calliq",
    fact: [null, "Live on Azure, built at SageAlpha"],
    text: "Nobody wants to listen to the whole call again. It finds what mattered and lines up the follow-ups.",
    stack: "Full Stack · Agentic AI · Azure",
    host: "Call IQ",
    live: LINKS.callIq,
  },
  {
    id: "interview",
    title: "AI Mock Interview",
    kind: "Practise a job interview with an AI",
    tone: ["#242a42", "#eef0f8"],
    image: "mock-interview",
    phone: true,
    fact: [null, "Live, and the code is open"],
    text: "Paste in a job description. It interviews you for that job, scores your answers and gives you a report to learn from.",
    stack: "MERN · Gemini · JWT",
    host: "InterviewAI",
    live: LINKS.mockInterview,
    repo: "https://github.com/sagarkadam7/mock-interview-ai",
  },
  {
    id: "cprseekho",
    title: "CPRSeekho",
    kind: "Learn CPR on your phone",
    tone: ["#4a3c2c", "#fbf5ea"],
    image: "cprseekho",
    fact: [null, "Launching soon"],
    text: "Learn at your own pace, in English or Hinglish. You tap out the compressions until you have the rhythm.",
    stack: "Next.js · MongoDB",
    cta: { label: "Ask for a demo", href: "#contact" },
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
    title: "Media Pipeline",
    text: "Write a script, get a video. It adds the voice and an AI presenter, waits for a person to say yes, then puts it on YouTube.",
    ask: "How does the media pipeline work?",
  },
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
