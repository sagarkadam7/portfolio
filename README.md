# sagarkadam.in

Portfolio of Sagar Kadam, AI full stack engineer. Live at [www.sagarkadam.in](https://www.sagarkadam.in).

## Worth a look

- **A landing cut like a title sequence** ([`src/hero`](src/hero)): one portrait stands still while the scene behind it changes: the word, the colour and real screens of the product. Every move is a transform, so it holds up on old graphics cards. Swipe, tap or use the tabs to change scene.
- **A hotel you can operate** ([`src/hotel`](src/hotel), [`src/sections/demos`](src/sections/demos)): one 3D building, five systems running in it. It is drawn by a small WebGL2 engine written for this page, with no 3D library. The light is path-traced once in Blender ([`tools/hotel`](tools/hotel)) and shipped as four pictures, so an old card can still draw it. Devices without WebGL2 get still pictures and the same working models.
- **Work is a deck of cards** ([`src/sections/Work.jsx`](src/sections/Work.jsx)): each product slides in from the side and lands on the ones before it, which stay visible as a coloured edge you can click to go back. The scroll deals the cards, and so do a swipe, a sideways wheel and the Tab key. Covered cards are drawn only as their edge, which keeps the deck at 60 frames a second on old graphics cards.
- **Opens on the first answer** ([`scripts/prerender.mjs`](scripts/prerender.mjs), [`public/sw.js`](public/sw.js)): the styles travel inside the page, so nothing else has to arrive before it is drawn. A copy stays on the device for the next visit, and a lost file never takes the page down.
- **The stack, in 3D** ([`src/sections/skills`](src/sections/skills)): plain CSS 3D. One function turns the scroll position into the whole model, and the RAG layer walks a real question through split, embed, search, rerank, answer and test.
- **Ask my AI** ([`api/ask.js`](api/ask.js), [`src/data/knowledge.js`](src/data/knowledge.js)): a question is matched against written notes, and the model answers only from the notes that match. It declines questions the notes don't cover. If the model is unavailable, the same search answers in the browser.
- **Static HTML first** ([`scripts/prerender.mjs`](scripts/prerender.mjs)): the build renders the whole page to HTML, so it reads before any JavaScript arrives. It also writes `sitemap.xml` and `llms.txt`.
- **Motion the browser runs** ([`src/lib/useScrub.js`](src/lib/useScrub.js)): scroll scenes are CSS scroll-driven animations on transform and opacity only, so they stay smooth on old graphics cards. A small script covers browsers without them. All of it is skipped when the visitor prefers reduced motion.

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
| `src/hero` | The landing |
| `src/hotel` | The 3D engine, the hotel model, its materials and prints |
| `tools/hotel` | Bakes the hotel's light into `public/hotel` |
| `src/pulse` | The drawn name in the header and footer |
| `src/motion` | Entrance animation |
| `src/lib` | Scrolling, dialog and device helpers |
| `api` | The assistant endpoint, a Vercel Edge function |

Built with React 19, Vite, Tailwind CSS and Lenis.
