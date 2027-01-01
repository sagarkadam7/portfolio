<p align="center">
  <a href="https://sagarkadam.in"><img src="docs/cover.webp" width="100%" alt="Sagar Kadam, AI full stack engineer in Pune. sagarkadam.in"></a>
</p>

# sagarkadam.in

My own website. It shows the products I built, lets you open them, and answers questions about me from notes I wrote.

**[Open it](https://sagarkadam.in)**

## Worth a look

- **The landing** ([`src/hero`](src/hero)): my portrait stands still while the word, the colour and the product screens change behind it.
- **The products** ([`src/sections/Work.jsx`](src/sections/Work.jsx)): each screen grows as you scroll and turns into the next one. On a phone the smaller projects move sideways while you scroll down.
- **Ask me anything** ([`src/sections/Ask.jsx`](src/sections/Ask.jsx), [`src/data/knowledge.js`](src/data/knowledge.js)): a real search over my notes, running in the browser. It forgives typos, marks the sentence it used, and says so when the answer isn't there.
- **How I build with AI** ([`src/sections/skills`](src/sections/skills)): the layers of an AI product in plain CSS 3D. One of them walks a question through split, embed, search, rerank, answer and test.

## Why it opens fast

- **The page arrives finished** ([`scripts/prerender.mjs`](scripts/prerender.mjs)). The build writes it as HTML with the styles inside, so you can read it before any script arrives. The same step writes the [About page](https://sagarkadam.in/about), the sitemap and `llms.txt`.
- **Only transforms and opacity move**, so it stays smooth on an old graphics card. If you prefer less motion, it holds still.
- **You always get the newest version** ([`src/lib/fresh.js`](src/lib/fresh.js)). An old tab notices that it is old and refreshes itself once.

## Run it on your computer

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # writes dist/
```

All the words live in [`src/data`](src/data). React 19, Vite and Tailwind CSS.

---

Made by **[Sagar Kadam](https://sagarkadam.in)**, AI full stack engineer in Pune, India.
