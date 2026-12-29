import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import { unfold } from "./lib/unfold.js";
import "@fontsource-variable/instrument-sans";
import "./styles.css";

const root = document.getElementById("root");

// Production pages arrive already rendered (see scripts/prerender.mjs); the dev server sends an empty root.
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);

unfold();

// See public/sw.js. It waits until the page has everything it needs.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const keep = () => setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => {}), 3000);
  if (document.readyState === "complete") keep();
  else window.addEventListener("load", keep, { once: true });
}
