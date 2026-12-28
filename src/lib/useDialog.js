import { useEffect, useRef } from "react";

// Keeps a native <dialog> in step with React state. The browser then handles the hard
// parts: trapping focus, Escape, returning focus and blocking the page behind.
export function useDialog(open) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return ref;
}
