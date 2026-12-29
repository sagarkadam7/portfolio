import { lazy } from "react";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// A part of the page that downloads later. On a bad line it is asked for again; if it never comes,
// only that part stays empty. Without this, one lost file would take the whole page down.
export const lazyPart = (load) =>
  lazy(async () => {
    for (let n = 0; n < 4; n += 1) {
      try {
        return await load();
      } catch {
        await wait(700 * 2 ** n);
      }
    }
    return { default: () => null };
  });
