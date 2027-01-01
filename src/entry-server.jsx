import { renderToStaticMarkup, renderToString } from "react-dom/server";
import App from "./App.jsx";
import About from "./about/About.jsx";
import { SITE_URL, projects } from "./data/content.js";
import { CONTACT, KNOWLEDGE } from "./data/knowledge.js";

export const render = () => renderToString(<App />);
export const renderAbout = () => renderToStaticMarkup(<About />);

export { SITE_URL };

// A plain-text copy of the site for AI assistants, built from the same facts the chat uses.
export const llmsTxt = () =>
  [
    "# Sagar Kadam",
    "",
    `> ${KNOWLEDGE.find((chunk) => chunk.id === "about").text}`,
    "",
    "## Products",
    "",
    ...projects.map((p) => `- ${p.live ? `[${p.title}](${p.live})` : p.title}: ${p.kind}. ${p.text}`),
    "",
    "## Facts",
    "",
    ...KNOWLEDGE.filter((chunk) => !["about", "bot", "thanks", "contact", "start"].includes(chunk.id)).map((chunk) => `- **${chunk.title}**: ${chunk.text}`),
    "",
    "## Contact",
    "",
    `- Email: ${CONTACT.email}`,
    `- LinkedIn: ${CONTACT.linkedin}`,
    `- GitHub: ${CONTACT.github}`,
    "",
  ].join("\n");
