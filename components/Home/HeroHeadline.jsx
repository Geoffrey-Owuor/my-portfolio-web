"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import Tooltip from "../Modules/Tooltip";

// What the headline rotates through. The first is the one that arrives with
// the hero's entrance, and the one screen readers and search engines get.
const TITLES = [
  "Building web apps that make everyday work a little easier.",
  "Turning paperwork and long email threads into simple tools.",
  "Designing the database, the API and the interface as one.",
  "Taking ideas from a rough sketch to a live product.",
  "Writing code that is clear today and easy to change tomorrow.",
  "Sweating the details so the hard parts feel simple.",
  "Shipping software people actually enjoy using.",
  "Learning something new with every single project.",
];

// Each title stays this long. Longer than the editor card's 5s tabs, so the
// two don't change in step.
const INTERVAL = 6500;

/**
 * The hero's headline: it arrives with the entrance's wipe (title 1), then
 * rotates through TITLES, each leaving upwards as the next rises in. The
 * titles share one grid cell, so the headline is always as tall as the
 * longest and nothing below it moves. Reduced motion: the global
 * reduced-motion rule drops the movement, so they crossfade. It's set in
 * `font-mono`, so it follows the mono pairing of the selected reading font.
 *
 * It's visual only: the h1's accessible text is title 1, so screen readers
 * aren't interrupted. Rotation pauses while the headline is hovered, while
 * the pause button has focus, while the tab is hidden and while the hero is
 * off screen, and the button stops it until pressed again (WCAG 2.2.2).
 * The button sits in the corner of its `relative` parent, the copy card.
 *
 * `ref` is the h1, which HeroFestivity watches for the entrance to finish.
 */
const HeroHeadline = ({ ref }) => {
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false); // hover or focus
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const headingRef = useRef(null);

  const setRefs = (el) => {
    headingRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(headingRef.current);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const running = !stopped && !held && onScreen && tabVisible;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % TITLES.length),
      INTERVAL,
    );
    return () => clearTimeout(timer);
  }, [running, index]);

  const previous = (index - 1 + TITLES.length) % TITLES.length;
  const label = stopped ? "Play rotating headline" : "Pause rotating headline";
  const Icon = stopped ? Play : Pause;

  return (
    <>
      <h1
        ref={setRefs}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        className="text-text-primary text-display motion-safe:animate-hero-wipe grid pr-8 font-mono font-semibold [--hero-delay:320ms]"
      >
        <span className="sr-only">{TITLES[0]}</span>
        {TITLES.map((title, i) => (
          <span
            key={title}
            aria-hidden="true"
            className={`col-start-1 row-start-1 text-balance transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              i === index
                ? "translate-y-0 opacity-100"
                : i === previous
                  ? "-translate-y-[0.4em] opacity-0 select-none"
                  : "translate-y-[0.4em] opacity-0 select-none"
            }`}
          >
            {title}
          </span>
        ))}
      </h1>
      <Tooltip
        label={label}
        align="end"
        className="motion-safe:animate-hero-fade absolute top-3 right-3 [--hero-delay:900ms]"
      >
        <button
          type="button"
          onClick={() => setStopped((s) => !s)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
          aria-label={label}
          className="border-border-subtle bg-surface text-text-muted hover:border-accent hover:text-accent rounded-control flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </button>
      </Tooltip>
    </>
  );
};

export default HeroHeadline;
