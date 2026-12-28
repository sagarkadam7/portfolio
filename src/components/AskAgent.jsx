import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import AgentGlyph from "./AgentGlyph.jsx";
import { ASK_OPEN_EVENT } from "../lib/askEvents.js";

// The chat itself is only downloaded when someone is about to use it.
const loadPanel = () => import("./AskPanel.jsx");
const AskPanel = lazy(loadPanel);

export default function AskAgent() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [wanted, setWanted] = useState(false);
  const [tucked, setTucked] = useState(false);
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

    // The opening, the demos and the products fill the screen, and the contact section has
    // better things to press, so this one only shows in between.
    const covered = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, intersectionRatio }) => covered[intersectionRatio >= 0.35 ? "add" : "delete"](target));
        setWanted(!covered.size);
      },
      { threshold: [0, 0.35] },
    );
    [".pulse-stage", "#demos", ".wk-pin", "#contact", "#site-footer"].forEach((part) => observer.observe(document.querySelector(part)));

    return () => {
      window.removeEventListener(ASK_OPEN_EVENT, show);
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
    };
  }, []);

  // It says what it is once, then rests as a small round button until pointed at.
  useEffect(() => {
    if (!wanted || tucked) return undefined;
    const timer = setTimeout(() => setTucked(true), 4500);
    return () => clearTimeout(timer);
  }, [wanted, tucked]);

  return (
    <>
      <button
        type="button"
        className="ask-launcher"
        data-show={wanted && !open}
        data-tucked={tucked}
        tabIndex={wanted ? 0 : -1}
        onPointerEnter={loadPanel}
        onClick={() => {
          setStarted(true);
          setOpen(true);
        }}
        title="Ctrl + K"
      >
        Ask Sagar&apos;s AI
        <AgentGlyph size={40} />
      </button>
      {started && (
        <Suspense fallback={null}>
          <AskPanel open={open} question={question} onClose={close} />
        </Suspense>
      )}
    </>
  );
}
