import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "@fontsource-variable/instrument-sans";
import "./styles.css";
import "./portfolio.css";

createRoot(document.getElementById("root")).render(
  <>
    <App />
  </>,
);
