import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, X } from "lucide-react";
import AgentGlyph from "./AgentGlyph.jsx";
import { localAnswer, retrieve } from "../data/knowledge.js";
import { useDialog } from "../lib/useDialog.js";

const SUGGESTIONS = [
  "What is he building right now?",
  "What's his AI stack?",
  "Tell me about AED Inspect",
  "How can I contact him?",
];

const WELCOME = {
  role: "assistant",
  text: "Hi, I'm Sagar's AI assistant. Ask me about his work, his AI stack, his projects, or how to reach him.",
  sources: [],
};

const LINK_PATTERN =
  /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+|\b(?:[\w-]+\.)+(?:com|in|ai|app|net|dev)(?:\/[^\s)]*)?)/g;

const hrefFor = (text) => {
  if (text.startsWith("http")) return text;
  return text.includes("@") ? `mailto:${text}` : `https://${text}`;
};

// Turns the addresses in an answer into links.
function RichText({ text }) {
  return text
    .replace(/\*\*/g, "")
    .split(LINK_PATTERN)
    .map((part, index) => {
      if (index % 2 === 0) return part;
      const address = part.replace(/[.,;:]+$/, "");
      const href = hrefFor(address);
      return (
        <span key={`${part}-${index}`}>
          <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
            {address}
          </a>
          {part.slice(address.length)}
        </span>
      );
    });
}

function Sources({ items, onLeave }) {
  return (
    <div className="ask-sources">
      {items.map(({ id, title, link, section }) => {
        const href = link?.href ?? section;
        const newTab = link && !href.startsWith("mailto:");
        return (
          <a key={id} href={href} target={newTab ? "_blank" : undefined} rel={newTab ? "noreferrer" : undefined} onClick={link ? undefined : onLeave}>
            {link?.label ?? title} <ArrowUpRight size={13} strokeWidth={2.4} aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}

export default function AskPanel({ open, question, onClose }) {
  const dialogRef = useDialog(open);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState("local");
  const remoteAvailable = useRef(true);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const updateLast = useCallback((patch) => {
    setMessages((current) => [...current.slice(0, -1), { ...current.at(-1), ...patch }]);
  }, []);

  const typeOut = useCallback(
    (text) =>
      new Promise((resolve) => {
        let shown = 0;
        const step = () => {
          shown = Math.min(text.length, shown + 4);
          updateLast({ text: text.slice(0, shown) });
          if (shown < text.length) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    [updateLast],
  );

  // Streams an answer from the model. Returns false if it could not, so the caller can fall back.
  const askRemote = useCallback(
    async (history) => {
      if (!remoteAvailable.current) return false;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!response.ok || response.headers.get("x-ask-engine") !== "claude" || !response.body) {
          if ([404, 405, 503].includes(response.status)) remoteAvailable.current = false;
          return false;
        }
        setEngine("claude");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let received = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          received += decoder.decode(value, { stream: true });
          updateLast({ text: received });
        }
        return received.trim().length > 0;
      } catch {
        clearTimeout(timer);
        return false;
      }
    },
    [updateLast],
  );

  const ask = useCallback(
    async (raw) => {
      const text = raw.trim().slice(0, 400);
      if (!text || busy) return;
      setBusy(true);
      setInput("");

      const history = [...messagesRef.current, { role: "user", text }]
        .filter((message) => message !== WELCOME)
        .map((message) => ({ role: message.role, content: message.text }));

      setMessages((current) => [
        ...current,
        { role: "user", text },
        { role: "assistant", text: "", sources: retrieve(text, 2).map(({ chunk }) => chunk), pending: true },
      ]);

      if (!(await askRemote(history))) {
        setEngine("local");
        const answer = localAnswer(text);
        updateLast({ sources: answer.sources });
        await typeOut(answer.text);
      }
      updateLast({ pending: false });
      setBusy(false);
    },
    [askRemote, busy, typeOut, updateLast],
  );

  // A question can arrive from a button elsewhere on the page.
  const askRef = useRef(ask);
  askRef.current = ask;
  useEffect(() => {
    if (question) askRef.current(question.text);
  }, [question]);

  // Skip this on touch screens, where it would throw the keyboard over the chat.
  useEffect(() => {
    if (open && !window.matchMedia("(pointer: coarse)").matches) inputRef.current.focus();
  }, [open]);

  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  return (
    <dialog
      ref={dialogRef}
      className="ask-panel"
      aria-label="Ask Sagar's AI assistant"
      data-lenis-prevent
      onClose={onClose}
      // The dialog's own box is only hit when the click lands on the backdrop.
      onClick={(event) => event.target === dialogRef.current && onClose()}
    >
      <div className="ask-body">
        <header>
          <img src="/img/sagar-avatar.webp" alt="" width="44" height="44" />
          <div>
            <p>Sagar&apos;s AI</p>
            <p>{engine === "claude" ? "Claude, answering from his notes" : "Answers from his notes"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close assistant">
            <X size={18} strokeWidth={2.2} />
          </button>
        </header>

        <div ref={listRef} className="ask-list" aria-live="polite">
          {messages.map((message, index) => (
            <div key={index} className="ask-message" data-from={message.role}>
              <div className="ask-bubble">
                {message.pending && !message.text ? (
                  <span className="inline-flex items-center gap-2 text-muted">
                    <AgentGlyph size={20} busy /> Searching his notes
                  </span>
                ) : (
                  <RichText text={message.text} />
                )}
              </div>
              {message.role === "assistant" && !message.pending && message.sources.length > 0 && (
                <Sources items={message.sources} onLeave={onClose} />
              )}
            </div>
          ))}
          {messages.length === 1 && (
            <div className="ask-suggestions">
              {SUGGESTIONS.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => ask(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            ask(input);
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={400}
            placeholder="Ask about his work"
            aria-label="Your question"
            autoComplete="off"
            enterKeyHint="send"
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send question">
            <ArrowUp size={18} strokeWidth={2.6} />
          </button>
        </form>
      </div>
    </dialog>
  );
}
