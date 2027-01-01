import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import { stayFresh } from "./lib/fresh.js";
import { unfold } from "./lib/unfold.js";
import "@fontsource-variable/instrument-sans";
import "./styles.css";

const root = document.getElementById("root");

// Production pages arrive already rendered (see scripts/prerender.mjs); the dev server sends an empty root.
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);

unfold();

if (import.meta.env.PROD) stayFresh();
