// Phones keep a tab for days and show it again without loading it. When someone comes back to the page,
// it checks if there is a newer version and opens that one, at the same place.
const TRIED = "fresh-tried";
const build = document.documentElement.dataset.build;

async function check() {
  if (!build || document.visibilityState !== "visible") return;
  // Never while someone is writing or reading something they opened.
  if (document.querySelector("dialog[open], textarea:focus")) return;
  try {
    const reply = await fetch("/version.txt", { cache: "no-store" });
    const newest = reply.ok ? (await reply.text()).trim() : "";
    if (!/^[a-f0-9]{12}$/.test(newest) || newest === build || sessionStorage.getItem(TRIED) === newest) return;
    sessionStorage.setItem(TRIED, newest); // once per version, so it can never go round in circles
    window.location.reload();
  } catch {
    // No connection: what's on the screen stays.
  }
}

export function stayFresh() {
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", (event) => event.persisted && check());
  // A browser can also draw the whole page from its own storage.
  if (document.readyState === "complete") check();
  else window.addEventListener("load", check, { once: true });
}
