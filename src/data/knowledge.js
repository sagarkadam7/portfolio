// Facts the "Ask my AI" assistant may use. Shared by the browser (local retrieval)
// and the serverless function (Claude), so both answer from the same source of truth.

export const CONTACT = {
  email: "sagarkadam8081@gmail.com",
  linkedin: "https://www.linkedin.com/in/sagar-kadam-engineer7",
  github: "https://github.com/sagarkadam7",
};

// Notes in my own words. `when` catches the ways people really ask for a note; everything else is found by search.
// `how` is the answer when someone asks how a product was made rather than what it is.
export const KNOWLEDGE = [
  {
    id: "bot",
    title: "What this assistant is",
    section: "#contact",
    when: /\b(real (person|human)|are you (an? )?(ai|bot|robot|human|chatbot|llm)|chat ?gpt|am i (talking|speaking|chatting))\b/i,
    keywords: "",
    text: "This is my assistant, not me typing. It looks things up in notes I wrote and answers only from those. For the real me, write to sagarkadam8081@gmail.com.",
  },
  {
    id: "thanks",
    title: "Contact",
    section: "#contact",
    when: /^(thanks?|thank you|thx|ok(ay)?|cool|great|nice|awesome|bye|perfect)\b[^?]{0,24}$/i,
    keywords: "",
    text: `Glad it helped. If you want to talk about something real, write to me at ${CONTACT.email}.`,
  },
  {
    id: "trust",
    tab: "Honest AI",
    title: "Keeping AI honest",
    section: "#skills",
    when: /hallucinat|(mak(e|es|ing)|made) (things|stuff|it|facts|answers)? ?up\b|\b(trust|reliable|wrong answers?|guardrails?|guess(es|ing)?)\b|(test|check|measure|evaluate|verify)\w* (the |your |an? )?(ai|answers?|llms?|rag|agents?|models?)\b|\btests? for\b|\b(ai|it|model|llm)\b.*\b(right|correct|wrong|accurate|accuracy|mistakes?|errors?)\b/i,
    keywords: "hallucination hallucinate trust guardrail guardrails reliable accuracy wrong evaluate evaluation evals faithfulness recall honest",
    text: "I make it look things up first and show where the answer came from. If it doesn't know, it says so. I test it on a fixed set of questions, to see if it finds the right passage and sticks to it. And if it matters, a person decides. AED Inspect works like that: a defibrillator it doesn't recognise goes to a person, not to a guess.",
  },
  {
    id: "availability",
    tab: "Hiring me",
    title: "Working together",
    section: "#contact",
    link: { label: "Email me", href: `mailto:${CONTACT.email}` },
    when: /\b(salary|ctc|compensation|pay|rates?|charge|cost|price|pricing|budget|notice period|remote(ly)?|relocat\w*|freelanc\w*|contract(or|ing)?|availab\w*|part[- ]time|full[- ]time|visa|joining|join (us|our|my))\b|(looking|open) (for|to) (a |an |new )?(job|role|work|opportunit\w*|offers?)|\bhir(e|ing)\b/i,
    keywords: "hire hiring salary notice remote relocate freelance contract available opportunity",
    text: `That's a conversation, not a line in my notes. Write to me at ${CONTACT.email} with what the work is, and I'll answer you myself. Right now I work at Think Health in Pune.`,
  },
  {
    id: "start",
    tab: "First steps",
    title: "How we start",
    section: "#contact",
    link: { label: "Email me", href: `mailto:${CONTACT.email}` },
    when: /how (do|can|would|should) (we|i) (start|begin|get started)|\b(build|make|create|develop) (me |us )?(an? |my |our )?[\w ]{0,30}\b(for (me|us|my|our)|app|website|agent|chatbot|product)\b.*\?*$|\b(i|we)( have|'ve got| got| need| want) an? [\w ]{0,24}\b(idea|project|app|website|site|chatbot|agent|assistant|bot|tool|software)\b/i,
    not: /\b(did|this|you (built|made|build most)|have you|was|were)\b/i,
    keywords: "start begin idea",
    text: `Write to me at ${CONTACT.email} and tell me what has to work. One line is enough. I'll ask what's needed, tell you what I'd build first, and we go from there.`,
  },
  {
    id: "help",
    tab: "What I do",
    title: "What people come to me for",
    section: "#work",
    when: /come to you|(what|how) (can|could|do) you (do|offer|help)\b.*\b(for|with|me|us|business|company)\b|\b(services?|why (should|would) (i|we))\b|what makes you|your (strengths?|superpower)/i,
    keywords: "help service services offer strength",
    text: "People come to me to take an idea all the way to something others use. I build the AI, the app around it and the website in front of it, and I stay after it goes live. GateSmartX, AED SmartX and AED Inspect all went that way.",
  },
  {
    id: "this-site",
    tab: "This website",
    title: "This website",
    section: "#top",
    when: /\b(this|your) (web ?site|site|portfolio|page)\b/i,
    not: /\b(websites|think ?health)\b/i,
    keywords: "portfolio website design",
    text: "Yes, I built it. It's React, and every page is made ready in advance, so it opens fast. The product screens are the real ones, and this assistant answers from notes I wrote. I work with AI tools beside me, and I decide what stays.",
  },
  {
    id: "experience",
    tab: "Experience",
    title: "My experience",
    section: "#experience",
    when: /\b(how (much|many|long)|years?)\b.*\b(experience|working|coding|work)\b|\b(your|work) (experience|background|career|history|journey)\b|\bfresher\b|\b(junior|senior)\b/i,
    keywords: "experience years career background journey fresher senior junior",
    text: "I finished my computer engineering degree in May 2026, and I was building before that. I was a React intern at Scalefull, then a full stack and AI intern at SageAlpha, where I built Call IQ. Now I'm the AI full stack engineer at Think Health, and my software runs at 10 five-star hotels.",
  },
  {
    id: "place",
    tab: "Where I am",
    title: "Where I am",
    section: "#experience",
    when: /\bwhere (are|do|is|r) (you|u|sagar|he|she|they) ?(based|live|living|from|located|stay)?[^a-z]*$|\byour (city|location)\b/i,
    keywords: "",
    text: "In Pune, India. I studied here and I work here.",
  },
  {
    id: "about",
    tab: "About me",
    title: "About me",
    section: "#experience",
    when: /^(so )?((what('?s| is) )?(your|ur) name|who (is|are|r) (sagar( kadam)?|you|he|she|they|this)|tell me (more )?about (yourself|sagar|you)|introduce yourself|what do you do)\b[^a-z]*$/i,
    keywords:
      "who sagar about summary intro introduce overview profile background engineer location located based city pune india",
    text: "I'm Sagar Kadam, an AI full stack engineer in Pune, India. I build AI products and look after them once people use them. At Think Health that's GateSmartX, AED SmartX, AED Inspect, ActionReadyX, CPRSeekho and thinkhealth.in. Before that I built Call IQ at SageAlpha.",
  },
  {
    id: "now",
    tab: "My job now",
    title: "Where I work now",
    section: "#experience",
    link: { label: "thinkhealth.in", href: "https://www.thinkhealth.in" },
    when: /\b(where (do|does|are) \w+ (work|working)|(current|present) (job|role|work|company|employer)|(work|working|building|build|doing) (on )?((right )?now|these days|today|currently|at the moment)|think health care)\b/i,
    keywords:
      "current job role now today employer company think health healthcare care safety engineer present",
    text: "I'm the AI full stack engineer at Think Health Care & Safety in Pune. They teach people to save a life, with CPR and first-aid training and defibrillators. I build the software behind it: visitor check-in for hotels, defibrillator checks, evacuations and CPR lessons.",
  },
  {
    id: "products",
    tab: "All my work",
    title: "Everything I built",
    section: "#work",
    when: /\b(best|favou?rite|proud\w*|biggest|top|all|other|your|what|which) (of )?(your |the )?(projects?|products?|work|apps?|achievements?)\b(?!.*\b(gate|aed|call|cpr|media|interview|react|hotels?)\b)|\b(proud)\b|what (have|did|else) you (built|build|made|make|shipped?)|what (have you|else did you) (built|build|made|shipped)/i,
    keywords:
      "products product projects project apps built shipped list examples everything achievement achievements",
    text: "Start with GateSmartX, which checks visitors in at 10 five-star hotels. Then AED SmartX with 5,000+ accounts, AED Inspect, ActionReadyX, CPRSeekho and thinkhealth.in, all at Think Health. I also built Call IQ at SageAlpha, and an AI mock interview and a media pipeline of my own. Most have a card on this page with a link to open them.",
  },
  {
    id: "gatesmartx",
    tab: "GateSmartX",
    title: "GateSmartX",
    section: "#work-gatesmartx",
    link: { label: "gatesmartx.com", href: "https://gatesmartx.com" },
    when: /\b(aadh?aar|visitors?)\b/i,
    keywords:
      "gatesmartx gate smartx premium hotel hotels visitor visitors check-in security guard register paper whatsapp approval pass courier aadhaar privacy data protect safe",
    text: "GateSmartX replaces the paper register at a hotel gate. The guard checks you in, your host says yes on WhatsApp with one tap, and security can see who is inside. The first 8 Aadhaar digits are hidden before anything is saved. It's live at 10 five-star hotels in India: gatesmartx.com.",
    how: "GateSmartX is built on Next.js. Approvals go over WhatsApp, so hosts have no app to install, and Telegram, SMS and email work too. The first 8 Aadhaar digits are hidden before anything is saved, and every client runs a private copy, so data never mixes.",
  },
  {
    id: "aed-smartx",
    tab: "AED SmartX",
    title: "AED SmartX",
    section: "#work-aedsmartx",
    link: { label: "aedsmartx.com", href: "https://aedsmartx.com" },
    when: /\bwhat('s| is| are) (an? )?(aeds?|defibrillators?)\b(?! (smart|inspect))|\b(which|what|your|big|any) (hotels?|clients?|customers?|brands?)\b/i,
    keywords:
      "aed smartx marriott hyatt oberoi clients customers platform saas program management defibrillator device devices supplies expiry alerts training certification compliance dashboard",
    text: "An AED is the machine that restarts a heart, and it's useless if its battery or pads are dead. AED SmartX tells a company which ones need checking, what is about to expire and who is trained. Marriott, Hyatt and Oberoi use it, and more than 5,000 accounts are registered: aedsmartx.com.",
  },
  {
    id: "aed-inspect",
    tab: "AED Inspect",
    title: "AED Inspect",
    section: "#work-aed-inspect",
    when: /\b(aeds?|defibrillators?) (checks?|inspections?|photos?|reports?)\b|\b(checks?|checking|inspect\w*) (a |an |my |our |the )?(aeds?|defibrillators?)\b/i,
    link: { label: "inspector.aedsmartx.com", href: "https://inspector.aedsmartx.com" },
    keywords:
      "aed inspect inspector inspection ai vision computer multimodal photo photos picture image camera label labels report pdf ready defibrillator read reads",
    text: "You take six photos of a defibrillator. The AI reads every label, tells you in about three minutes if it would work in an emergency, and emails you a PDF report. It's free: inspector.aedsmartx.com.",
    how: "AED Inspect asks for six guided photos and reads one label at a time, so each answer has a photo behind it. If it doesn't recognise the model, a person looks at it instead of the AI guessing. You get a PDF with every check and its photo.",
  },
  {
    id: "actionreadyx",
    tab: "ActionReadyX",
    title: "ActionReadyX",
    section: "#work-actionreadyx",
    when: /\b(fires?|evacuat\w*|emergency (team|response))\b/i,
    keywords:
      "actionreadyx action ready emergency response team ert fire alarm evacuation evacuate muster assembly point safe count",
    text: "ActionReadyX gets everyone out when the alarm goes off. One tap tells everyone where to go. People reply SAFE on WhatsApp, and the count stays open until every name is accounted for. On a normal day it shows who on the team is on site. It's live at a premium hotel in India.",
  },
  {
    id: "thinkhealth-site",
    tab: "thinkhealth.in",
    title: "thinkhealth.in",
    section: "#work-thinkhealth",
    link: { label: "thinkhealth.in", href: "https://www.thinkhealth.in" },
    when: /think ?health(\.in)?('s)? ?(web ?site|site)|thinkhealth\.in|\b(wix|lighthouse)\b/i,
    keywords:
      "thinkhealth website site rebuild rebuilt wix next.js seo google lighthouse performance speed fast score",
    text: "I moved Think Health's website from Wix to Next.js. On a phone it took 13 seconds to load, and now it takes under 2. The home page went from 55 to 99 for mobile speed, and every page scores 100 for SEO in Lighthouse.",
  },
  {
    id: "cprseekho",
    tab: "CPRSeekho",
    title: "CPRSeekho",
    section: "#work-cprseekho",
    when: /\blearn (cpr|first[- ]aid)\b/i,
    keywords:
      "cprseekho cpr seekho lesson lessons course certificate quiz hinglish rhythm compression",
    text: "CPRSeekho teaches CPR on your phone, in English or Hinglish. You tap out the compressions until you have the rhythm, then take a quiz. It starts with a free lesson. I built it for Think Health with Next.js and MongoDB, and it's launching soon.",
  },
  {
    id: "calliq",
    tab: "Call IQ",
    title: "Call IQ",
    section: "#work-calliq",
    link: { label: "Call IQ", href: "https://witty-grass-0d70a0a10.6.azurestaticapps.net/" },
    keywords:
      "sagealpha call calls iq calliq sales transcript transcription follow-up followup azure before previous",
    text: "Call IQ reads your sales calls for you. It finds what mattered in the transcript and lines up the follow-ups. I built it at SageAlpha, from the React screens to the servers and the agents behind it, and it's still live on Azure.",
  },
  {
    id: "mock-interview",
    tab: "Mock interview",
    title: "AI Mock Interview",
    section: "#work-interview",
    link: { label: "Live demo", href: "https://interviewai-web-h2ht.onrender.com" },
    keywords:
      "mock interview interviews practise practice gemini mern jwt speech scoring score pdf render",
    text: "Paste in a job description and it interviews you for that job, listens to how you speak, scores your answers and gives you a report. It's a MERN app using Gemini, it's live, and the code is on GitHub.",
  },
  {
    id: "media-pipeline",
    tab: "Media pipeline",
    title: "Media Pipeline",
    section: "#work",
    keywords:
      "media pipeline video videos script voice presenter speech avatar avatars youtube oauth publish automation automatically",
    text: "You write a script and it makes the video. It adds the voice and an AI presenter, waits for a person to say yes, and then puts it on YouTube.",
  },
  {
    id: "web-projects",
    tab: "React projects",
    title: "React projects",
    section: "#work",
    keywords: "commerce ecommerce storefront shop cab cabs taxi booking vercel small smaller",
    text: "I also made SB Cabs, where you book a cab from Pune in three steps and it goes out on WhatsApp, and React Commerce, a small shop with a working cart. Both are live and the code is public.",
  },
  {
    id: "ai-stack",
    tab: "My stack",
    title: "What I build with",
    section: "#skills",
    when: /\b(tech(nology|nical)? ?(stack|skills?)|technolog(y|ies)|your (stack|skills?)|skill ?set|(programming|coding) languages?)\b/i,
    keywords:
      "stack tech technology technologies skill skills toolkit expertise language languages",
    text: "For AI: LangGraph, LangChain and MCP for agents, LlamaIndex with pgvector, Pinecone or Chroma for search, and Claude, Gemini, OpenAI or open models on Ollama. For the app around it: React, Next.js, Node.js, Express, MongoDB and TypeScript.",
  },
  {
    id: "agentic",
    tab: "AI agents",
    title: "AI agents",
    section: "#skills",
    when: /\bagents?\b|\bagentic\b|\b(lang(graph|chain|fuse)|mcp)\b/i,
    not: /\b(rag|stack)\b/i,
    keywords:
      "agentic agent agents langgraph langchain mcp protocol tool calling function observability langfuse tracing human loop approval multi-step",
    text: "Yes. The agents I built for Call IQ go through a call and work out what to do next. When it matters, a person says yes first. I use LangGraph and LangChain to build them, MCP to give them tools, and Langfuse to see every step they took.",
  },
  {
    id: "llms",
    tab: "AI models",
    title: "Which models I use",
    section: "#skills",
    when: /\bllms?\b|\b(which|what) (ai )?models?\b|\blocal(ly)?\b/i,
    not: /\brag\b/i,
    keywords:
      "llm llms model models local locally ollama llama qwen mistral openai gpt claude anthropic gemini open source self hosted offline prompt",
    text: "I pick the model for the job. Sometimes that's Claude, Gemini or OpenAI in the cloud. Sometimes it's Llama, Qwen or Mistral running on your own machine with Ollama, so your data stays with you.",
  },
  {
    id: "rag",
    tab: "RAG",
    title: "RAG",
    section: "#skills",
    when: /\brag\b|\b(vector|embedding)s?\b|\brerank\w*|\b(llama ?index|pinecone|chroma|pg ?vector)\b/i,
    keywords:
      "rag retrieval augmented generation vector database embedding embeddings llamaindex pgvector pinecone chroma rerank reranking search chunk chunking documents",
    text: "RAG means the AI looks things up in your documents before it answers. I split by meaning, search by keyword and by meaning together, rerank what comes back, and let it answer only from the best few passages. I use LlamaIndex with pgvector, Pinecone or Chroma. This assistant is a small version: it searches my notes, and says so when the answer isn't there.",
  },
  {
    id: "web",
    tab: "Web and SEO",
    title: "Web and SEO",
    section: "#skills",
    when: /\b(react|next\.?js|node(\.?js)?|mongo(db)?|typescript|javascript|mern|seo|front ?end|back ?end|full ?stack)\b/i,
    not: /\b(commerce|projects)\b/i,
    keywords:
      "mern mongodb express react node nodejs typescript javascript nextjs vercel sdk seo core web vitals schema search console frontend backend api rest",
    text: "Yes, that's my everyday work. I build the whole app: screens in React and Next.js, servers in Node.js and Express, data in MongoDB, all in TypeScript. I work on speed and Google from the first day too. thinkhealth.in scores 99 for mobile speed.",
  },
  {
    id: "tools",
    tab: "AI tools",
    title: "AI tools I use",
    section: "#skills",
    when: /\b(cursor|copilot|claude code|v0|perplexity)\b|\bai\b.*\b(to|for|when|while) (you )?(code|coding|program\w*|write code)\b|\b(tools?|daily)\b/i,
    keywords: "tool tools cursor copilot v0 perplexity coding workflow daily",
    text: "Yes. Claude Code, Cursor and GitHub Copilot are open on my screen every day, with v0, Perplexity and ChatGPT around them. They type fast. I decide what to build and check what comes out.",
  },
  {
    id: "education",
    tab: "Education",
    title: "Education",
    section: "#experience",
    when: /\b(stud(y|ied|ies)|college|university|degree|cgpa|gpa|grades?|marks|educat\w*|graduat\w*|school|diploma)\b/i,
    keywords:
      "education degree college university cgpa gpa engineering diploma iot genba sopanrao moze pimpri chinchwad pccoe",
    text: "I have a B.E. in Computer Engineering from Genba Sopanrao Moze College of Engineering, with a CGPA of 8.80, finished in May 2026. Before that I did a Diploma in IoT at Pimpri Chinchwad College of Engineering, CGPA 8.36, in 2023.",
  },
  {
    id: "earlier",
    tab: "Earlier work",
    title: "Earlier work",
    section: "#experience",
    when: /\b(intern(ship)?s?|open[- ]source)\b/i,
    not: /\bmodels?\b/i,
    keywords:
      "intern internship internships scalefull gssoc girlscript open source contributor earlier",
    text: "Before Think Health I was a full stack and AI intern at SageAlpha, and before that a React intern at Scalefull Technologies. I also contributed to open source in GirlScript Summer of Code 2025.",
  },
  {
    id: "leadership",
    tab: "How I lead",
    title: "How I lead and work",
    section: "#experience",
    when: /\b(team|alone|solo|lead|leads|leader\w*|manage[rds]?|ownership)\b/i,
    not: /\b(response|emergency|fire)\b/i,
    keywords:
      "leadership lead leader team alone manager ownership owner stakeholder clients roadmap priorities decisions responsibility principles process",
    text: "I lead six products at Think Health. I agree with the business on what is needed, decide what comes first, build it and keep it running. I start from the problem and pick the tech after, and I send short updates so there are no surprises. If something breaks, that's on me.",
  },
  {
    id: "contact",
    tab: "Contact",
    title: "Contact",
    section: "#contact",
    link: { label: "Email me", href: `mailto:${CONTACT.email}` },
    when: /\b(contact|e-?mail|(phone|your) (number|no)|your (phone|whatsapp|mobile)|reach|linkedin|github|resume|cv|call you|talk to you|get in touch|meet)\b/i,
    not: /\b(interview|copilot)\b/i,
    keywords: "contact email mail reach linkedin github connect message talk resume cv",
    text: `Write to me at ${CONTACT.email}, that's the quickest way. I'm also on LinkedIn (linkedin.com/in/sagar-kadam-engineer7), and my code is at github.com/sagarkadam7.`,
  },
];

const STOPWORDS = new Set(
  "whats hows whos wheres a an the is are was were be been being his he him her sagar kadam what which who whom whose how where when why does do did can could would should will to of in on for with and or at by from about any has have had it its this that these those me you your i my we our tell know show give list some there here also just than then them they as into more most much many very please does doing done worked use uses used using best get got see want like need looking look let make made built build people someone thing stuff know good long much really explain describe ever again please about simple words simply actually also".split(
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

// Asked for by name, however it is spelled: "gate smart x", "Gatesmartx?", "call-iq".
const NAMES = [
  ["aed-smartx", "aedsmart"], ["aed-inspect", "aedinspect", "inspector"], ["gatesmartx", "gatesmart"], ["actionreadyx", "actionready"],
  ["cprseekho", "cprseekho", "seekho"], ["calliq", "calliq", "sagealpha"], ["mock-interview", "mockinterview", "interviewai", "interviewapp"],
  ["media-pipeline", "mediapipeline"], ["earlier", "scalefull", "girlscript", "gssoc"],
];
const named = (question) => {
  const joined = question.toLowerCase().replace(/[^a-z0-9]/g, "");
  return NAMES.find(([, ...spellings]) => spellings.some((name) => joined.includes(name)))?.[0];
};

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

const GREETING = /^(hi+|hello|hey|yo|hola|namaste|good (morning|afternoon|evening))\b/i;
const MAKING = /\bhow\b.*\b(build|built|made|make|works?|reads?|protect|keep)\b|\b(architecture|stack|tech|safe|secure|security|privacy|private|protect\w*)\b/i;
const POINTS_BACK = /\b(it|its|that|this|there)\b/i;
const note = (id) => KNOWLEDGE.find((chunk) => chunk.id === id);

/** `before` is the note the last answer came from, so "who uses it?" still makes sense. */
export function localAnswer(question, before) {
  const asked = question.trim().replace(/[\u2018\u2019]/g, "'");
  if (GREETING.test(asked) && asked.split(/\s+/).length <= 4) {
    return { hello: true, text: "Hi! I'm Sagar's assistant, and I answer from notes Sagar wrote. Ask about the products, how the AI in them works, or how to get in touch.", sources: [] };
  }

  const say = (chunk) => ({ text: chunk.how && MAKING.test(asked) ? chunk.how : chunk.text, sources: [chunk] });
  const name = named(asked);
  if (name) return say(note(name));
  const meant = KNOWLEDGE.find(({ when, not }) => when?.test(asked) && !not?.test(asked));
  if (meant) return say(meant);
  if (before && POINTS_BACK.test(asked)) return say(before);
  // Touching on one word of the question is not the same as answering it.
  const [top] = retrieve(asked, 1);
  if (top && top.score >= 1 && coverage(asked, top.chunk) >= 0.36) return say(top.chunk);
  return {
    miss: true,
    text: `That isn't in my notes, and I'd rather say so than guess. Ask me about the products, how the AI in them works, or write to me at ${CONTACT.email}.`,
    sources: [note("contact")],
  };
}

/** The notes as a visitor can look through them. The other two are only manners. */
export const NOTES = KNOWLEDGE.filter(({ tab }) => tab);

const vocabulary = [...documentFrequency.keys()];

// How many letters apart two words are, counted up to `most`.
function apart(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let row = Array.from({ length: b.length + 1 }, (_, n) => n);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

// The word someone is still typing ("gatesm"), or mistyped ("defibrilator").
function meantBy(word) {
  if (word.length < 3 || documentFrequency.has(word)) return [];
  const coming = vocabulary.filter((term) => term.startsWith(word));
  if (coming.length || word.length < 6) return coming.slice(0, 5);
  const most = word.length > 8 ? 2 : 1;
  return vocabulary.filter((term) => term[0] === word[0] && apart(word, term, most) <= most).slice(0, 2);
}

/**
 * What the search finds for a question, also while it is still being typed: the answer, the note it
 * comes from followed by the next best ones, and the words that led there.
 */
export function search(question, before) {
  // Words my notes don't know are read as the nearest one they do.
  const meant = [];
  const asked = question
    .trim()
    .split(/\s+/)
    .map((word) => {
      const tokens = tokenize(word);
      const near = tokens.length === 1 ? meantBy(tokens[0]) : [];
      meant.push(...near);
      return near[0] ?? word;
    })
    .join(" ");
  const query = [asked, ...meant].join(" ");
  const answer = localAnswer(asked, before);
  const found = retrieve(query, KNOWLEDGE.length).map(({ chunk }) => chunk);
  const notes = [...new Set([...(answer.miss ? [] : answer.sources), ...found])].filter(({ tab }) => tab);
  return { answer, notes: notes.slice(0, 4), count: notes.length, terms: termsOf(query) };
}

const sentences = (text) => text.replace(/([.!?])\s+(?=[A-Z])/g, "$1\n").split("\n");
const alike = (token, term) => token === term || (term.length > 4 && token.length > 4 && token.slice(0, 5) === term.slice(0, 5));

/** Cuts a note in three: what comes before the sentence that has most of the question in it, that sentence, and the rest. */
export function passage(text, terms) {
  const all = sentences(text);
  const worth = all.map((sentence) => {
    const tokens = tokenize(sentence);
    return terms.reduce((sum, term) => sum + (tokens.some((token) => alike(token, term)) ? weight(term) : 0), 0);
  });
  const best = worth.indexOf(Math.max(...worth));
  if (!worth[best]) return [text, "", ""];
  return [all.slice(0, best).join(" "), all[best], all.slice(best + 1).join(" ")];
}

export function knowledgeAsText() {
  return KNOWLEDGE.map(({ title, text, how }) => `## ${title}\n${[text, how].filter(Boolean).join(" ")}`).join("\n\n");
}
