"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { EFFECTS } from "./effects";
import FairyLights from "./FairyLights";
import FestiveCanvas from "./FestiveCanvas";
import FestiveControl from "./FestiveControl";

const PAUSED_KEY = "festive-paused";
// The hero's own entrance (hero-* animations) has finished by then.
const START_DELAY = 1700;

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
 * The control sits by the bot, at the hero's end, so it's portalled there.
 */
const HeroFestivity = ({ effectId }) => {
  const { motion, decoration, duration } = EFFECTS[effectId];
  const prefersReducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(readPaused);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [run, setRun] = useState(0);
  const [slot, setSlot] = useState(null);

  useEffect(() => {
    setSlot(document.getElementById("festive-control"));
    const timer = setTimeout(() => setStarted(true), START_DELAY);
    return () => clearTimeout(timer);
  }, []);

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

  const playsOnce = Boolean(duration);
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
          className={`inset-x-rails animate-hero-settle pointer-events-none absolute inset-x-0 top-0 -z-10 [mask-image:linear-gradient(black_75%,transparent)] ${
            // What plays once plays in the first screenful: stacked, the hero
            // is taller than the window and most of it would be missed.
            playsOnce ? "h-[min(100%,100svh-var(--header-h))]" : "h-full"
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
      {decoration === "lights" && (
        // The rule's own line is the top edge.
        <div className="relative">
          <FairyLights paused={paused} />
        </div>
      )}
      {slot &&
        action &&
        !prefersReducedMotion &&
        createPortal(
          <FestiveControl
            action={action}
            onClick={playsOnce ? replay : togglePaused}
          />,
          slot,
        )}
    </>
  );
};

export default HeroFestivity;
