import { navigateToSection } from "./scroll.js";

export const ASK_EVENT = "ask";

// Takes the visitor to the Ask section, with a question already on its way if there is one.
export function openAsk(question) {
  navigateToSection("#ask");
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: { question } }));
}
