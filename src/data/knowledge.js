// Facts the "Ask my AI" assistant may use. Shared by the browser (local retrieval)
// and the serverless function (Claude), so both answer from the same source of truth.

export const CONTACT = {
  email: "sagarkadam8081@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagar-kadam-engineer7",
  github: "https://github.com/sagarkadam7",
};

export const KNOWLEDGE = [
  {
    id: "about",
    title: "About Sagar",
    section: "#about",
    keywords:
      "who sagar about summary intro introduce overview profile background engineer location located based live city pune india remote",
    text: "Sagar Kadam is an AI Full Stack Engineer in Pune, India. He leads and builds AI products. At Think Health Care & Safety that's thinkhealth.in, AED SmartX, AED Inspect, GateSmartX, ActionReadyX and the CPRSeekho course. Before that he worked on Call IQ at SageAlpha. His main tools are agentic AI, LLMs, RAG, MERN and Next.js.",
  },
  {
    id: "now",
    title: "Where he works now · Think Health",
    section: "#experience",
    link: { label: "thinkhealth.in", href: "https://www.thinkhealth.in" },
    keywords:
      "current job role now today work working employer company experience think health healthcare care safety full stack engineer present building",
    text: "Sagar is currently an AI Full Stack Engineer at Think Health Care & Safety in Pune, a health and safety company that supplies AEDs and first-aid kits and runs certified safety training. He leads product and engineering there, from scoping and priorities to build decisions and running things in production. He rebuilt thinkhealth.in and built AED SmartX, AED Inspect, GateSmartX, ActionReadyX and CPRSeekho.",
  },
  {
    id: "products",
    title: "Products and projects",
    section: "#work",
    keywords:
      "products product projects project portfolio apps built builds shipped made list examples everything all biggest achievement achievements",
    text: "At Think Health, Sagar leads and builds GateSmartX (live at 10 five-star hotels), AED SmartX (10,000+ accounts), AED Inspect, ActionReadyX, thinkhealth.in and CPRSeekho. At SageAlpha he built Call IQ. He also made the AI Mock Interview platform and an automated media pipeline. Each one has a card in the Work section, and four have a demo you can play with.",
  },
  {
    id: "aed-smartx",
    title: "AED SmartX",
    section: "#work",
    link: { label: "aedsmartx.com", href: "https://aedsmartx.com" },
    keywords:
      "aed smartx marriott hyatt oberoi hotel hotels clients customers who uses platform saas program management defibrillator device devices inspection supplies expiry alerts training certification compliance site portal dashboard health tech product",
    text: "AED SmartX is Think Health's AED program-management platform, built by Sagar. Organisations track defibrillators across sites, log inspections, get supply and expiry alerts, and manage training certifications and compliance from one web portal. India's premium hotel chains, including Marriott, Hyatt and Oberoi, use it to manage their AEDs. More than 10,000 accounts are registered on it. It's live at aedsmartx.com.",
  },
  {
    id: "aed-inspect",
    title: "AED Inspect",
    section: "#work",
    link: { label: "inspector.aedsmartx.com", href: "https://inspector.aedsmartx.com" },
    keywords:
      "aed inspect ai vision computer multimodal photo photos image label labels inspection automated report pdf emergency ready defibrillator product",
    text: "AED Inspect is an AI inspection app Sagar built for Think Health. You photograph six parts of a defibrillator; the AI reads every label and reports in about three minutes whether the device would work in an emergency, then emails a PDF report. It's free and live at inspector.aedsmartx.com.",
  },
  {
    id: "thinkhealth-site",
    title: "thinkhealth.in",
    section: "#work",
    link: { label: "thinkhealth.in", href: "https://www.thinkhealth.in" },
    keywords:
      "thinkhealth.in think health website site rebuild wix next.js nextjs seo lighthouse performance city pages schema structured data",
    text: "Sagar rebuilt thinkhealth.in, Think Health's website, moving it from Wix to Next.js. In Lighthouse mobile tests every page scores 100 for SEO, home-page performance went from 55 to 99 and the main content now loads in under 2 seconds instead of 13. He added 8 city pages and rich structured data (Organization, LocalBusiness, Course, FAQ and more).",
  },
  {
    id: "gatesmartx",
    title: "GateSmartX",
    section: "#work",
    link: { label: "gatesmartx.com", href: "https://gatesmartx.com" },
    keywords:
      "gatesmartx gate smartx premium hotel live client visitor visitors management security guard register whatsapp approval events material pass courier multi-tenant hotel office",
    text: "GateSmartX, built by Sagar for Think Health, replaces the paper gate register. Visitors, event guests, material passes and couriers are checked in at the gate and approved by the host on WhatsApp in one tap, with a live view of who is on the premises. WhatsApp is the main channel, and Telegram, SMS and email work too. The first 8 Aadhaar digits are hidden before anything is saved, and each client runs its own private copy, so data never mixes. It is live at 10 five-star hotels across India. Site: gatesmartx.com.",
  },
  {
    id: "actionreadyx",
    title: "ActionReadyX",
    section: "#work",
    link: { label: "See it on thinkhealth.in", href: "https://www.thinkhealth.in/solutions" },
    keywords:
      "actionreadyx action ready premium hotel live emergency response team ert evacuation muster assembly point readiness real-time",
    text: "ActionReadyX, by GateSmartX, is an emergency-response product Sagar built. It answers one question: who can respond right now? It shows a live response-team board, sends a one-tap evacuation alert with the assembly point to everyone on site, and keeps a live muster count until everyone is safe. It's running live at a premium hotel in India.",
  },
  {
    id: "cprseekho",
    title: "CPRSeekho",
    section: "#work",
    keywords:
      "cprseekho cpr seekho learning management lms course platform education certificate quiz hinglish mongodb",
    text: "CPRSeekho is a self-paced CPR learning platform Sagar built for Think Health (Next.js and MongoDB). Learners tap out the compression rhythm, take quizzes graded on the server, and move from a free intro to certified levels, in English and Hinglish. It is preparing for launch.",
  },
  {
    id: "calliq",
    title: "Call IQ · SageAlpha",
    section: "#experience",
    link: { label: "Call IQ", href: "https://witty-grass-0d70a0a10.6.azurestaticapps.net/" },
    keywords:
      "sagealpha call iq calliq agentic workflow transcription call intelligence follow-up automation azure static web apps react previous prior before intern",
    text: "Before Think Health, Sagar was a Full Stack & AI Developer Intern at SageAlpha (sagealpha.ai). He built Call IQ across the full stack, from the React screens to the backend and APIs. Call IQ is an AI tool that makes sense of calls, hosted on Azure. He also wired in the agent workflows for multi-step tasks, live transcript insights and automatic follow-ups. It runs on Azure.",
  },
  {
    id: "mock-interview",
    title: "AI Mock Interview",
    section: "#work",
    link: { label: "Live demo", href: "https://interviewai-web-h2ht.onrender.com" },
    keywords:
      "mock interview gemini mern jwt speech analytics scoring pdf jspdf render saas full stack project demo",
    text: "The AI Mock Interview platform runs job-description-aware technical interviews powered by Gemini Pro, with speech analytics, automated scoring and PDF reports. It's a full-stack MERN app with JWT auth, live on Render, with the code on GitHub.",
  },
  {
    id: "media-pipeline",
    title: "Automated Media Pipeline",
    section: "#work",
    keywords:
      "media pipeline genai orchestration tts text speech avatar avatars youtube oauth human loop approval script publish automation",
    text: "The Automated Media Pipeline is a script-to-publish GenAI workflow: text-to-speech, AI avatars, human-in-the-loop approval gates, and automated YouTube delivery over OAuth 2.0.",
  },
  {
    id: "web-projects",
    title: "React projects",
    section: "#work",
    keywords: "react commerce ecommerce storefront projects list learning platform edtech vercel frontend portfolio",
    text: "He has also shipped React Commerce (a responsive storefront), Projects List (an index of his repos and demos) and a Learning Platform UI. All three are live on Vercel and the code is public.",
  },
  {
    id: "ai-stack",
    title: "AI stack at a glance",
    section: "#skills",
    keywords:
      "ai stack tech technology technologies skill skills toolkit toolchain expertise strength strengths specialise specialize",
    text: "Sagar's AI stack at a glance: agents with LangGraph, LangChain and MCP; cloud and local LLMs (Ollama with Llama, Qwen and Mistral, plus OpenAI, Claude and Gemini); RAG with LlamaIndex, pgvector, Pinecone and Chroma; shipped on MERN and Next.js with TypeScript.",
  },
  {
    id: "agentic",
    title: "Agentic AI stack",
    section: "#skills",
    keywords:
      "agentic agent agents langgraph langchain mcp model context protocol tool calling function evals observability langfuse human loop multi-step orchestration",
    text: "Agentic AI is Sagar's core focus: multi-step agents with LangGraph and LangChain, MCP and tool calling, Langfuse for evals and tracing, and human-in-the-loop approval where it matters.",
  },
  {
    id: "llms",
    title: "LLMs · cloud and local",
    section: "#skills",
    keywords:
      "llm llms model models local ollama llama qwen mistral openai gpt claude anthropic gemini open source self hosted prompt engineering",
    text: "He works with both cloud and local LLMs: Ollama for running open models like Llama, Qwen and Mistral locally, plus the OpenAI, Claude and Gemini APIs.",
  },
  {
    id: "rag",
    title: "RAG pipelines",
    section: "#skills",
    keywords:
      "rag retrieval augmented generation vector database embedding embeddings llamaindex pgvector pinecone chroma rerank reranking search grounded knowledge",
    text: "For RAG he builds retrieval pipelines with LlamaIndex, vector stores such as pgvector, Pinecone and Chroma, embeddings and reranking, so answers stay grounded in real data. This assistant is a small RAG system itself.",
  },
  {
    id: "web",
    title: "MERN, Next.js & SEO",
    section: "#skills",
    keywords:
      "mern mongodb express react node nodejs typescript nextjs next app router vercel ai sdk seo technical core web vitals schema structured data search console frontend backend full stack api rest",
    text: "On the web side he ships MERN apps (MongoDB, Express, React, Node.js) with TypeScript, and Next.js App Router apps with the Vercel AI SDK. He also handles technical SEO: Core Web Vitals, schema.org structured data and Search Console.",
  },
  {
    id: "tools",
    title: "AI-native workflow",
    section: "#skills",
    keywords: "tool tools claude code cursor copilot github v0 perplexity chatgpt ai coding workflow productivity",
    text: "His daily AI-native toolkit includes Claude Code, Cursor, GitHub Copilot, v0, Perplexity and ChatGPT.",
  },
  {
    id: "education",
    title: "Education",
    section: "#about",
    keywords:
      "education degree college university cgpa gpa grade graduated graduation be btech computer engineering diploma iot internet things genba sopanrao moze pimpri chinchwad pccoe 2026 2023 study",
    text: "Sagar holds a B.E. in Computer Engineering from Genba Sopanrao Moze College of Engineering (CGPA 8.80, graduated May 2026) and a Diploma in IoT from Pimpri Chinchwad College of Engineering (CGPA 8.36, 2023).",
  },
  {
    id: "earlier",
    title: "Earlier roles",
    section: "#experience",
    keywords:
      "internship internships scalefull gssoc girlscript open source contributor react intern experience history earlier year years",
    text: "Earlier he was a React Intern at Scalefull Technologies and an open-source contributor in GirlScript Summer of Code 2025.",
  },
  {
    id: "contact",
    title: "Contact",
    section: "#contact",
    link: { label: "Email Sagar", href: `mailto:${CONTACT.email}` },
    keywords:
      "contact email mail hire hiring reach linkedin github connect message talk collaborate resume cv available opportunity freelance",
    text: `The best way to reach Sagar is email at ${CONTACT.email} or LinkedIn (linkedin.com/in/sagar-kadam-engineer7). His code is on GitHub at github.com/sagarkadam7. He's based in Pune, India and open to conversations.`,
  },
  {
    id: "decisions",
    title: "Decisions behind the products",
    section: "#demos",
    keywords: "decision decisions tradeoff trade-off architecture design choice reasoning safeguard privacy demo demos engineering judgement judgment",
    text: "GateSmartX: hosts approve on WhatsApp, so there is no app to install, and Aadhaar digits are hidden before saving. AED Inspect: six guided photos read one label at a time, and a model it doesn't know goes to a person, not a guess. ActionReadyX: people reply SAFE on WhatsApp and the count stays open until every name is accounted for. You can try working models of all three in the Demos section.",
  },
  {
    id: "principles",
    title: "How he leads",
    section: "#contact",
    keywords: "principle principles how work team approach value values philosophy process culture",
    text: "How he leads the work: start with the business problem and pick the tech after. Make the call, write down why, and own the result. Keep clients and teammates in the loop, with short updates and no surprises. If there's AI in it, show where answers come from and what happens when it fails. And stay with it from scope to support, so nothing gets dropped.",
  },
  {
    id: "leadership",
    title: "Leadership & ownership",
    section: "#experience",
    keywords:
      "leadership lead leader leads manage manager management ownership owner own team teams people stakeholder stakeholders client clients roadmap priorities decisions ceo cto founder responsibility senior",
    text: "At Think Health, Sagar leads six products: thinkhealth.in, AED SmartX, AED Inspect, GateSmartX, ActionReadyX and CPRSeekho. He agrees the scope with the business, decides what comes first, makes the build calls, ships, and keeps them running for clients. When something goes wrong, he's the one who answers for it.",
  },
];

const STOPWORDS = new Set(
  "a an the is are was were be been being his he him her sagar kadam what which who whom whose how where when why does do did can could would should will to of in on for with and or at by from about any has have had it its this that these those me you your i my we our tell know show give list some there here also just than then them they as into more most much many very please does doing done worked use uses used using best get got see want like need looking look let make".split(
    " ",
  ),
);

function stem(word) {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

export function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/\.js\b/g, "js")
    .replace(/['’](s|re|ve|ll|d|m|t)\b/g, "")
    .split(/[^a-z0-9+#]+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token))
    .map(stem);
}

// BM25 over title + keywords (weighted double) + text.
const docs = KNOWLEDGE.map((chunk) => tokenize(`${chunk.title} ${chunk.keywords} ${chunk.keywords} ${chunk.text}`));
const titles = KNOWLEDGE.map((chunk) => new Set(tokenize(chunk.title)));
const avgLength = docs.reduce((sum, doc) => sum + doc.length, 0) / docs.length;
const documentFrequency = new Map();
docs.forEach((doc) => {
  new Set(doc).forEach((term) => documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1));
});

// Rare words say more about a question than common ones.
const weight = (term) => {
  const df = documentFrequency.get(term) || 0;
  return Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
};

// "How does the gate work?" is about the gate. "Where does he work?" really is about work.
const FILLER = new Set(["work", "open"]);
function termsOf(query) {
  const all = [...new Set(tokenize(query))];
  const telling = all.filter((term) => !FILLER.has(term));
  return telling.length ? telling : all;
}

/** How much of the question one note covers, from 0 to 1. Words my notes never use count double. */
function coverage(query, chunk) {
  const doc = docs[KNOWLEDGE.indexOf(chunk)];
  const terms = termsOf(query);
  if (!terms.length) return 1;
  const sum = (list) => list.reduce((total, term) => total + weight(term) * (documentFrequency.has(term) ? 1 : 2), 0);
  return sum(terms.filter((term) => doc.includes(term))) / sum(terms);
}

// "Who is Sagar?" has no rare word in it, but it is the one question that must never fail.
const ABOUT_SAGAR = /\b(sagar|kadam|he|him|his|she|her|they|them|you|yourself|this (guy|person|site))\b/i;

export function retrieve(query, limit = 3) {
  const terms = termsOf(query);
  if (!terms.length) return ABOUT_SAGAR.test(query) ? [{ chunk: KNOWLEDGE.find((chunk) => chunk.id === "about"), score: 5 }] : [];
  const k1 = 1.2;
  const b = 0.75;
  return docs
    .map((doc, index) => {
      let score = 0;
      for (const term of terms) {
        const tf = doc.filter((token) => token === term).length;
        if (!tf) continue;
        score += (weight(term) * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.length) / avgLength));
        // A note named after the thing asked about beats one that only mentions it.
        if (titles[index].has(term) && weight(term) > 0.9) score += weight(term) * 1.5;
      }
      return { chunk: KNOWLEDGE[index], score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, limit);
}

const GREETING = /^(hi|hello|hey|yo|hola|namaste|good (morning|afternoon|evening))\b/i;

export function localAnswer(question) {
  const trimmed = question.trim();
  if (GREETING.test(trimmed) && trimmed.split(/\s+/).length <= 4) {
    const about = KNOWLEDGE.find((chunk) => chunk.id === "about");
    return {
      text: `Hi! ${about.text} Ask me about his projects, AI stack, or how to reach him.`,
      sources: [about],
    };
  }

  const results = retrieve(trimmed, 3);
  // Touching on one word of the question is not the same as answering it.
  if (!results.length || results[0].score < 1 || coverage(trimmed, results[0].chunk) < 0.36) {
    return {
      text: `I don't have that in Sagar's portfolio. I can tell you about his current work at Think Health, his AI stack (agents, LLMs, RAG), his projects, or how to contact him. You can also email him at ${CONTACT.email}.`,
      sources: [KNOWLEDGE.find((chunk) => chunk.id === "contact")],
    };
  }

  const [top, second] = results;
  const picked = [top.chunk];
  // Only merge a second passage when it is nearly as relevant; otherwise answers get repetitive.
  if (second && second.score >= top.score * 0.9) picked.push(second.chunk);
  return { text: picked.map((chunk) => chunk.text).join(" "), sources: picked };
}

export function knowledgeAsText() {
  return KNOWLEDGE.map((chunk) => `## ${chunk.title}\n${chunk.text}`).join("\n\n");
}
