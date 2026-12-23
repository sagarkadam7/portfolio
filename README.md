# sagarkadam.in

Portfolio of Sagar Kadam, AI full stack engineer. Live at [www.sagarkadam.in](https://www.sagarkadam.in).

## Worth a look

- **Playable demos** ([`src/sections/demos`](src/sections/demos)): working models of GateSmartX, AED Inspect and ActionReadyX, with sample data.
- **Ask my AI** ([`api/ask.js`](api/ask.js), [`src/data/knowledge.js`](src/data/knowledge.js)): a question is matched against written notes, and the model answers only from the notes that match. If the model is unavailable, the same search answers in the browser.
- **Static HTML first** ([`scripts/prerender.mjs`](scripts/prerender.mjs)): the build renders the whole page to HTML, so it reads before any JavaScript arrives. It also writes `sitemap.xml` and `llms.txt`.
- **Motion that stays out of the way** ([`src/motion`](src/motion)): one function per section, set up in separate tasks so the page keeps responding. All of it is skipped when the visitor prefers reduced motion.

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # writes dist/
```

The assistant's model needs `ANTHROPIC_API_KEY` in the Vercel project settings. Without it, answers come from the browser search.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/data` | All site text: projects, roles, skills, assistant notes |
| `src/sections` | One file per page section |
| `src/components` | Shared pieces: header, menus, chat |
| `src/motion` | Scroll and entrance animation |
| `src/lib` | Scrolling, pointer and device helpers |
| `api` | The assistant endpoint, a Vercel Edge function |

Built with React 19, Vite, Tailwind CSS, GSAP and Lenis.
