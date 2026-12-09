import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { openAskAgent } from "./askEvents.js";
import { brandFor } from "./brandMarks.js";
import { BrandIcon } from "./brands.jsx";

// Work and tooling photos that fly past while the six skill chapters play.
const PHOTOS = [
  ...["01", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"].map(
    (n) => `/skills/t${n}.webp`,
  ),
  "/projects/aedsmartx.webp",
  "/projects/aed-inspect.webp",
];

// Each chapter has its own light: accent colour and the giant word behind the art.
const LOOK = [
  { acc: "#1d1d1f", word: "AGENTS" },
  { acc: "#1d1d1f", word: "MODELS" },
  { acc: "#1d1d1f", word: "RAG" },
  { acc: "#1d1d1f", word: "MERN" },
  { acc: "#1d1d1f", word: "SEO" },
  { acc: "#1d1d1f", word: "SHIP" },
];

const SPAN = 0.42; // share of the scroll one photo takes to fly from far away to past the camera

// Golden-angle spread round the tunnel wall, so the middle stays clear for the words.
const CARDS = PHOTOS.map((src, i) => {
  const a = i * 137.5 * (Math.PI / 180);
  const rx = 32 + (i % 3) * 6;
  const ry = 27 + (i % 2) * 8;
  return {
    src,
    x: Math.cos(a) * rx,
    y: Math.sin(a) * ry,
    rot: (i % 2 ? -1 : 1) * (2 + (i % 4) * 1.5),
    start: -SPAN * 0.6 + (i / PHOTOS.length) * (1 + SPAN * 0.35),
  };
});

function Card({ c, p, px, py, k }) {
  const t = useTransform(p, [c.start, c.start + SPAN], [0, 1], { clamp: true });
  const z = useTransform(t, [0, 1], [-2400, 700]);
  const opacity = useTransform(t, [0.12, 0.3, 0.84, 0.97], [0, 1, 1, 0]);
  // off-screen photos are not painted at all, so only the few in flight cost anything
  const visibility = useTransform(t, (v) => (v > 0.12 && v < 0.97 ? "visible" : "hidden"));
  const transform = useTransform([z, px, py], ([zz, mx, my]) =>
    `translate3d(calc(-50% + ${c.x}vw - ${mx * 30}px), calc(-50% + ${c.y}vh - ${my * 22}px), ${zz}px) rotate(${c.rot}deg)`,
  );
  return (
    <motion.figure className="st-card" style={{ transform, opacity, visibility, zIndex: k + 1 }}>
      <img src={c.src} alt="" decoding="async" draggable={false} />
    </motion.figure>
  );
}

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/**
 * Scroll-driven skills tunnel: the stage pins while photos fly past and the six
 * skill chapters take turns in the middle. Each chapter: copy on the left, its
 * icon core with orbiting tools in front of a giant word on the right.
 */
export default function SkillsTunnel({ groups, renderLogo, onJump }) {
  const root = useRef(null);
  const N = groups.length;
  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.0005 });
  const [cur, setCur] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const k = Math.min(N - 1, Math.max(0, Math.floor(v * N)));
    setCur((c) => (c === k ? c : k));
  });

  // slight camera drift with the pointer
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 22 });
  const py = useSpring(my, { stiffness: 60, damping: 22 });
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    const move = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mx, my]);

  // fetch and decode every photo before the section arrives, so nothing decodes mid-flight
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        Promise.all(
          PHOTOS.map((src) => {
            const img = new window.Image();
            img.src = src;
            return img.decode().catch(() => {});
          }),
        ).then(() => setReady(true));
        setTimeout(() => setReady(true), 2500);
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fill = useTransform(p, [0, 1], ["0%", "100%"]);

  // jump to a chapter: the middle of its stretch of scroll
  const go = (k) => {
    const el = root.current;
    if (!el) return;
    const run = el.offsetHeight - window.innerHeight;
    onJump(el.getBoundingClientRect().top + window.scrollY + run * ((k + 0.5) / N));
  };

  return (
    <div ref={root} className="st-root" aria-label="Skills, one area at a time" role="region">
      <div className="st-stage">
        <div className="st-space" aria-hidden="true">
          {ready && CARDS.map((c, k) => <Card key={c.src} c={c} p={p} px={px} py={py} k={k} />)}
        </div>
        <span className="st-vignette" aria-hidden="true" />

        <div className="st-center">
          {groups.map((g, k) => {
            const on = k === cur;
            const look = LOOK[k % LOOK.length];
            const orbit = g.skills.slice(0, 6);
            return (
              <article
                key={g.label}
                className={`st-chap ${on ? "is-on" : ""}`}
                style={{ "--acc": look.acc }}
                aria-hidden={!on}
                inert={!on}
              >
                <div className="st-copy">
                  <p className="st-num" style={{ "--k": 0 }}>
                    <b>{String(k + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}
                    <em>{g.label}</em>
                  </p>
                  <h3 className="st-name" style={{ "--k": 1 }}>{g.title}</h3>
                  <p className="st-tease" style={{ "--k": 2 }}>{g.focus}</p>
                  <ul className="st-learn">
                    {g.skills.map((s, j) => (
                      <li key={s} style={{ "--k": 3 + j * 0.6 }}>
                        {brandFor(s) ? <BrandIcon icon={brandFor(s)} size={24} /> : <Check />}
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="st-cta" style={{ "--k": 7 }}>
                    <button type="button" className="st-more" onClick={() => openAskAgent(`What has Sagar built with ${g.label}?`)}>
                      Ask about {g.label}
                    </button>
                    <a href="#work" className="st-link">
                      See the work
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </a>
                  </div>
                </div>

                <div className="st-art" aria-hidden="true" style={{ "--len": look.word.length }}>
                  <span className="st-word">{look.word}</span>
                  <span className="st-disc" />
                  <div className="st-orbit" style={{ "--n": orbit.length }}>
                    {orbit.map((s, j) => (
                      <span key={s} className="st-sat" style={{ "--j": j }}>
                        <i>
                          {brandFor(s) && <BrandIcon icon={brandFor(s)} size={14} />}
                          {s}
                        </i>
                      </span>
                    ))}
                  </div>
                  <div className="st-core">{renderLogo(g.logo)}</div>
                </div>
              </article>
            );
          })}
        </div>

        <nav className="st-rail" aria-label="Skill areas">
          <span className="st-track" aria-hidden="true">
            <motion.i style={{ width: fill }} />
          </span>
          <ol>
            {groups.map((g, k) => (
              <li key={g.label}>
                <button
                  type="button"
                  className={k === cur ? "is-on" : ""}
                  aria-current={k === cur ? "true" : undefined}
                  onClick={() => go(k)}
                >
                  {g.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
