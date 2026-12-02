"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { EFFECTS } from "./effects";
import { createEngine } from "./engine";

/**
 * One effect's particles, filling whatever positions it. `state` is
 * "playing", "paused" (frozen where it is) or "still" (a settled frame).
 * It only draws while on screen. Give it a new `key` to play again.
 */
const FestiveCanvas = ({ effectId, state, onEnd, className = "" }) => {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const onScreenRef = useRef(false);
  const stateRef = useRef(state);
  const onEndRef = useRef(onEnd);

  const apply = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (stateRef.current === "still") engine.still();
    else if (stateRef.current === "playing" && onScreenRef.current) {
      engine.start();
    } else engine.stop();
  };

  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    const canvas = canvasRef.current;
    engineRef.current = createEngine(canvas, EFFECTS[effectId], {
      theme,
      onEnd: () => onEndRef.current?.(),
    });
    apply();

    const observer = new IntersectionObserver(([entry]) => {
      onScreenRef.current = entry.isIntersecting;
      // A still frame is already drawn, and drawing it again would change it.
      if (stateRef.current !== "still") apply();
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      engineRef.current.destroy();
      engineRef.current = null;
    };
  }, [effectId, theme]);

  useEffect(() => {
    if (stateRef.current === state) return;
    stateRef.current = state;
    apply();
  }, [state]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
};

export default FestiveCanvas;
