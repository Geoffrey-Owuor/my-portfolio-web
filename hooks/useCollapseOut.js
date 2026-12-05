import { useRef } from "react";
import { flushSync } from "react-dom";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const FADE_MS = 200;
const CLOSE_MS = 300;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Show less, animated: the leaving items fade out, `hide` runs (the state
 * change that hides them), then `container` closes from its old height to
 * its new one, so what's below glides up rather than jumping. Works for a
 * list or a grid, since only the container's height moves. Reduced motion:
 * the fade, then the jump.
 *
 * Returns `[collapseOut, busy]`. `busy.current` is true until it ends, so a
 * caller can ignore clicks meanwhile (Show more included).
 */
export const useCollapseOut = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const busy = useRef(false);

  const collapseOut = async (items, container, hide) => {
    if (busy.current) return;
    busy.current = true;
    const fades = [];
    try {
      const before = container.offsetHeight;
      for (const el of items) {
        fades.push(
          el.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: FADE_MS,
            easing: "ease-out",
            fill: "forwards",
          }),
        );
      }
      await Promise.all(fades.map((fade) => fade.finished));
      flushSync(hide);

      const after = container.offsetHeight;
      if (!prefersReducedMotion && after < before) {
        container.style.overflow = "hidden";
        await container.animate(
          [{ height: `${before}px` }, { height: `${after}px` }],
          { duration: CLOSE_MS, easing: EASE },
        ).finished;
      }
    } catch {
      // An animation was cancelled (say, the page changed): nothing to undo.
    } finally {
      fades.forEach((fade) => fade.cancel());
      container.style.overflow = "";
      busy.current = false;
    }
  };

  return [collapseOut, busy];
};
