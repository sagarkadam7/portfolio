import { Suspense, useCallback, useEffect, useState } from "react";
import { ASK_OPEN_EVENT } from "../lib/askEvents.js";
import { lazyPart } from "../lib/lazyPart.js";

// Only downloaded when someone asks something.
const AskPanel = lazyPart(() => import("./AskPanel.jsx"));

export default function AskAgent() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = (event) => {
      const text = event?.detail?.question;
      // A new object each time, so asking the same thing twice still counts.
      if (text) setQuestion({ text });
      setStarted(true);
      setOpen(true);
    };
    const onKey = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      show();
    };
    window.addEventListener(ASK_OPEN_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(ASK_OPEN_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!started) return null;
  return (
    <Suspense fallback={null}>
      <AskPanel open={open} question={question} onClose={close} />
    </Suspense>
  );
}
