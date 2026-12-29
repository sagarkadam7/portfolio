// The landing is seven short scenes, one per kind of thing I build. `wide` and `long` are how wide
// the word is on one line, and its longest half on two, in ems of the headline face. Each product shows three of its own screens: a computer here, and
// two phones in /img/stage named after the scene.
export const scenes = [
  { id: "saas", word: ["SaaS"], wide: 2.13, long: 2.13, bg: "#2341ff", fg: "#ffffff", name: "GateSmartX", fact: "Live at 10 five-star hotels", href: "#work-gatesmartx", computer: "products/gatesmartx-1280" },
  { id: "agents", word: ["AI", "agents"], wide: 3.92, long: 2.9, bg: "#ff5aa8", fg: "#1c0709", name: "Call IQ", fact: "Reads calls, drafts follow-ups", href: "#work-calliq", computer: "products/calliq-1280" },
  { id: "vision", word: ["AI", "vision"], wide: 3.43, long: 2.42, bg: "#1fd08a", fg: "#04211c", name: "AED Inspect", fact: "Six photos in, one verdict out", href: "#work-aed-inspect", computer: "products/aed-inspect-1280" },
  { id: "rag", word: ["RAG"], wide: 1.95, long: 1.95, bg: "#6a2cf5", fg: "#ffffff", name: "Ask my AI", fact: "Answers only from my notes", href: "#ask", computer: "stage/rag-wide" },
  { id: "live", word: ["Live", "apps"], wide: 3.9, long: 2.08, bg: "#de2f1b", fg: "#ffffff", name: "ActionReadyX", fact: "Who can respond right now", href: "#work-actionreadyx", computer: "products/actionreadyx-1280" },
  { id: "web", word: ["Web", "sites"], join: "", wide: 3.99, long: 2.05, bg: "#8fd0ff", fg: "#061a33", name: "thinkhealth.in", fact: "Mobile speed 55 to 99", href: "#work-thinkhealth", computer: "products/thinkhealth-1280" },
  { id: "yours", word: ["Your", "idea"], wide: 3.88, long: 1.96, bg: "#0b0b0c", fg: "#ffffff", name: "Talk to me", fact: "Tell me what it has to do", href: "#contact" },
];
