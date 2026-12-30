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
    body: "I studied here and I work here. I started with small devices. Now hotels across India run my software.",
    earlier: [
      ["React intern", "Scalefull Technologies"],
      ["Open source", "GirlScript Summer of Code"],
    ],
    picture: "/img/sagar-booth-aed.webp",
    alt: "Sagar at a laptop, with AED SmartX on the screen beside",
  },
];

// `kind` says what the product is in one plain line. `fact` is one thing you can check: a figure and what it counts.
// Private client work links to the live product, not to code. Every picture is the real screen or the real thing.
// The first four get a poster each: `look` is its paper and ink, and the name's own ink if it has one, `em` how wide the name is in its own font size,
// `ratio` the shape of its screen.
export const projects = [
  {
    id: "gatesmartx",
    title: "GateSmartX",
    kind: "Visitor check-in for hotel gates",
    look: ["#ebe3d3", "#17140f", "#8a672b"],
    em: 5.33,
    screen: "gatesmartx-app",
    phone: "gatesmartx-phone",
    fact: ["10", "five-star hotels run it"],
    text: "No more paper register. The guard checks you in, your host says yes on WhatsApp, and security knows who is inside.",
    stack: "Next.js · WhatsApp approvals",
    host: "gatesmartx.com",
    live: LINKS.gateSmartx,
  },
  {
    id: "aedsmartx",
    title: "AED SmartX",
    kind: "Keeps a company’s defibrillators ready",
    look: ["#063746", "#e9f5f1"],
    em: 5.4,
    ratio: 1.85,
    screen: "aedsmartx-app",
    phone: "aedsmartx-phone",
    things: ["aed-orange", "aed-green"],
    fact: ["5,000+", "accounts registered"],
    text: "It knows which defibrillator needs checking, what is about to expire and who is trained. Marriott, Hyatt and Oberoi use it.",
    stack: "Full stack · SaaS",
    host: "aedsmartx.com",
    live: LINKS.aedSmartx,
  },
  {
    id: "actionreadyx",
    title: "ActionReadyX",
    kind: "Gets everyone out when the alarm goes off",
    look: ["#c4161f", "#ffffff"],
    em: 5.99,
    screen: "actionreadyx",
    phone: "actionreadyx-phone",
    fact: ["1 tap", "tells everyone where to go"],
    text: "Then the count keeps running until every person is safe. It is live at a premium hotel.",
    stack: "Real-time · Emergency response",
    host: "ActionReadyX",
    live: LINKS.actionReadyx,
  },
  {
    id: "aed-inspect",
    title: "AED Inspect",
    kind: "AI that checks a defibrillator by photo",
    look: ["#dfe7ec", "#0d2733"],
    em: 5.22,
    phone: "aed-inspect-verdict",
    things: ["aed-blue"],
    fact: ["3 min", "for a full check, free"],
    text: "Take six photos. The AI reads every label, tells you if it would work in an emergency and emails you the report.",
    stack: "AI vision · PDF reports",
    host: "AED Inspect",
    live: LINKS.aedInspect,
  },
  {
    id: "thinkhealth",
    title: "thinkhealth.in",
    kind: "The company’s website, rebuilt from zero",
    image: "thinkhealth",
    text: "On a phone, the old site took 13 seconds to load. Now it takes under 2. Mobile speed went from 55 to 99.",
    stack: "Wix to Next.js · SEO",
    live: LINKS.thinkHealth,
  },
  {
    id: "calliq",
    title: "Call IQ",
    kind: "AI that reads your sales calls for you",
    image: "calliq",
    text: "Nobody wants to listen to the whole call again. It finds what mattered and lines up the follow-ups.",
    stack: "AI agents · Azure",
    live: LINKS.callIq,
  },
  {
    id: "interview",
    title: "AI Mock Interview",
    kind: "Practise a job interview with an AI",
    image: "mock-interview",
    text: "Paste in a job description. It interviews you for that job, scores your answers and gives you a report.",
    stack: "MERN · Gemini",
    live: LINKS.mockInterview,
  },
  {
    id: "cprseekho",
    title: "CPRSeekho",
    kind: "Learn CPR on your phone",
    image: "cprseekho",
    text: "In English or Hinglish. You tap out the compressions until you have the rhythm. Launching soon.",
    stack: "Next.js · MongoDB",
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
    text: "Write a script, get a video on YouTube, with a voice and an AI presenter.",
    ask: "How does the media pipeline work?",
  },
  {
    title: "React Commerce",
    text: "A small shop with a working cart.",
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
    text: "My public code and demos on one page.",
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
