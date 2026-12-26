"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { EFFECTS } from "./effects";
import FestiveCanvas from "./FestiveCanvas";
import FestiveControl from "./FestiveControl";
import RuleDecoration from "./RuleDecoration";

const PAUSED_KEY = "festive-paused";

const readPaused = () => {
  try {
    return localStorage.getItem(PAUSED_KEY) === "true";
  } catch {
    return false;
  }
};

/**
 * The homepage's festive effect, inside the hero: particles behind its
 * content and any decoration. Client-only (HeroWrapper loads it after
 * hydration). Pausing is remembered on this device. Reduced motion: no
 * particles, only the decoration, held still, so there's nothing to pause.
 *
 * What keeps going starts straight away, easing in behind the hero's entrance.
 * What plays once waits for the name (`headingRef`) to finish arriving,
 * so none of it is missed.
 *
 * The control sits by the bot, at the hero's end, so it's portalled there.
 */
const HeroFestivity = ({ effectId, headingRef }) => {
  const { motion, decoration, duration } = EFFECTS[effectId];
  const playsOnce = Boolean(duration);
  const onBand = decoration === "diyas";
  const prefersReducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(readPaused);
  const [started, setStarted] = useState(!playsOnce);
  const [ended, setEnded] = useState(false);
  const [run, setRun] = useState(0);
  const [slot, setSlot] = useState(null);

  useEffect(() => {
    setSlot(document.getElementById("festive-control"));
  }, []);

  useEffect(() => {
    if (!playsOnce) return;
    let cancelled = false;
    // The entrance is CSS from first paint, so it may be part done or over
    // already; settled rather than all, as a cancelled animation rejects.
    const arriving = headingRef.current?.getAnimations() ?? [];
    Promise.allSettled(arriving.map(({ finished }) => finished)).then(() => {
      if (!cancelled) setStarted(true);
    });
    return () => {
      cancelled = true;
    };
  }, [playsOnce, headingRef]);

  const togglePaused = () => {
    const next = !paused;
    setPaused(next);
    try {
      localStorage.setItem(PAUSED_KEY, String(next));
    } catch {
      // Private mode or blocked storage: it still holds for this visit.
    }
  };

  const replay = () => {
    setEnded(false);
    setRun((current) => current + 1);
  };

  const showParticles = motion && started && !prefersReducedMotion;
  const action = playsOnce
    ? ended
      ? "replay"
      : null
    : paused
      ? "play"
      : "pause";

  return (
    <>
      {showParticles && (
        <div
          aria-hidden="true"
          className={`inset-x-rails pointer-events-none absolute inset-x-0 top-0 -z-10 [mask-image:linear-gradient(black_75%,transparent)] ${
            // What plays once plays in the first screenful: stacked, the hero
            // is taller than the window and most of it would be missed.
            playsOnce
              ? "animate-hero-settle h-[min(100%,100svh-var(--header-h))]"
              : "animate-hero-fade h-full"
          }`}
        >
          <FestiveCanvas
            key={run}
            effectId={effectId}
            state={paused && !playsOnce ? "paused" : "playing"}
            onEnd={() => setEnded(true)}
          />
        </div>
      )}
      {/* Lights hang from the navbar's line; diyas stand on the closing band
          (SectionBand is h-4), behind the bot. */}
      <div
        className={`inset-x-rails pointer-events-none absolute inset-x-0 ${
          onBand ? "bottom-4" : "top-0"
        }`}
      >
        <RuleDecoration kind={decoration} paused={paused} />
      </div>
      {slot &&
        action &&
        !prefersReducedMotion &&
        createPortal(
          // Lifted clear of the diyas.
          <div className={onBand ? "mb-6" : undefined}>
            <FestiveControl
              action={action}
              onClick={playsOnce ? replay : togglePaused}
            />
          </div>,
          slot,
        )}
    </>
  );
};

export default HeroFestivity;
