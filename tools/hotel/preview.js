// Opens the hotel on its own, for looking at a shot while working on the model: /tools/hotel/preview.html
import { createHotel } from "/src/hotel/engine.js";
import { KNOWLEDGE } from "/src/data/knowledge.js";
const canvas = document.querySelector("canvas");
try {
  const started = performance.now();
  window.hotel = await createHotel(canvas, { notes: KNOWLEDGE.map((n) => n.title), still: true });
  window.took = performance.now() - started;
  const free = JSON.parse(new URLSearchParams(location.search).get("free") ?? "null");
  const fit = () => hotel.size(window.innerWidth, window.innerHeight, Math.min(2, window.devicePixelRatio), free ?? []);
  fit();
  window.addEventListener("resize", fit);
  window.ready = true;
} catch (error) {
  window.failed = String(error.stack ?? error);
}
