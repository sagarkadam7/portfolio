import { useEffect } from "react";

// Browsers hold back lazy images that sit off to the side or behind a reveal, so they
// can arrive late. Load a whole section's pictures once it is a screen or so away.
export function useEagerImages() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          target.querySelectorAll('img[loading="lazy"]').forEach((image) => {
            image.loading = "eager";
          });
        });
      },
      { rootMargin: "150% 0px" },
    );
    document.querySelectorAll("main > section").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
}
