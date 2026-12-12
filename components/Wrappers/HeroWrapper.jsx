"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useMotionValue, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useFestivity } from "@/hooks/useFestivity";
import { getFestivity } from "@/utils/festivities";
import HeroEditor from "../Home/HeroEditor";
import HeroBot from "../Home/HeroBot";
import HeroLinks from "../Home/HeroLinks";
import HeroPhoto from "../Home/HeroPhoto";
import HeroHeadline from "../Home/HeroHeadline";

// Loaded only when an effect is showing.
const HeroFestivity = dynamic(() => import("../Festive/HeroFestivity"), {
  ssr: false,
});

const STACK = ["Next.js", "React", "Node.js", "PostgreSQL", "Tailwind CSS"];

/**
 * Editorial, text-led intro in the shared page measure, in two bands split
 * by a section rule: who (name, role, location and icon links, see
 * HeroLinks, with the photo behind a pin, see HeroPhoto: kept short so the
 * headline sits high), then what (the rotating
 * headline, see HeroHeadline), a short bio and the editor card, and a
 * closing rule with the core stack. The section links live in the navbar.
 * Content-height on every screen — it never stretches to fill the viewport.
 *
 * The copy (in a bordered card with no surface) and the editor card share a
 * row from custom-content (1200px) up, half each and equally tall. Below
 * that a half would be too narrow to show the code, so they stack, both at
 * the full width.
 *
 * The entrance is CSS (the hero-* animations in globals.css), one motion per
 * element on a shared timeline, so it plays on first paint rather than
 * waiting for hydration.
 *
 * Leaving is tied to scroll, and reverses on the way back: once the hero
 * reaches the top of the viewport both cards drift up and fade together.
 * Two-column layout only — stacked, the hero is taller
 * than the screen and would fade content that is still being read.
 *
 * `festivity` is the owner's setting for the festive effect drawn behind all
 * this (see Festive/HeroFestivity), or null for none.
 */
const HeroWrapper = ({ festivity }) => {
  const festive = useFestivity(festivity);

  // "⌘K" on Apple platforms, "Ctrl K" elsewhere — resolved after mount so
  // the server-rendered label never mismatches (same as the navbar).
  const [shortcutLabel, setShortcutLabel] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcutLabel("⌘K");
  }, []);

  const prefersReducedMotion = usePrefersReducedMotion();
  const [isTwoColumn, setIsTwoColumn] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 75rem)"); // custom-content
    const update = () => setIsTwoColumn(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // 0 as the grid's top reaches the viewport's, 1 as its bottom leaves —
  // and held at 0 (everything at rest) whenever the effect is off. Gating the
  // progress rather than swapping the style props keeps the motion values
  // bound to the elements from the first render.
  const gridRef = useRef(null);
  const headlineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ["start start", "end start"],
  });
  const enabled = useMotionValue(0);
  useEffect(() => {
    enabled.set(isTwoColumn && !prefersReducedMotion ? 1 : 0);
  }, [enabled, isTwoColumn, prefersReducedMotion]);
  const progress = useTransform(() => enabled.get() * scrollYProgress.get());

  // One exit for both cards, so they leave as a pair.
  const exitY = useTransform(progress, [0, 1], [0, -48]);
  const exitOpacity = useTransform(progress, [0.35, 1], [1, 0.2]);
  const exit = { y: exitY, opacity: exitOpacity };

  return (
    <section id="home" className="container-page pb-section relative isolate">
      {/* Who: name, role and where I am, with the contact and profile links
          beside them from sm, below them before. The photo pin hangs from
          the navbar's border between them (at the right on phones, where
          the name keeps clear of it). */}
      <div className="relative flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between md:py-8">
        <HeroPhoto />
        <div className="motion-safe:animate-hero-slide min-w-0 pr-16 [--hero-delay:60ms] sm:pr-0">
          <p className="text-text-primary text-xl font-semibold sm:text-2xl">
            Geoffrey Owuor
          </p>
          <p className="text-text-muted mt-0.5 text-sm sm:text-base">
            Full-stack developer <span aria-hidden="true">·</span> Nairobi,
            Kenya
          </p>
        </div>
        <HeroLinks className="motion-safe:animate-hero-rise [--hero-delay:160ms]" />
      </div>

      {/* Same rule as the section titles: to the rails' outer borders, with
          their nodes, from lg; content width before. */}
      <div className="bg-border-rule bleed-rails motion-safe:animate-hero-draw h-px origin-left [--hero-delay:260ms]" />

      {/* Takes no space: particles fill the section behind everything else,
          and decorations dress the rule above. */}
      {festive && (
        <HeroFestivity
          key={festive}
          effectId={festive}
          headlineRef={headlineRef}
        />
      )}

      <div
        ref={gridRef}
        className="custom-content:grid-cols-2 grid gap-6 pt-8 md:pt-10"
      >
        {/* The copy's card: only the editor card's border and radius, no
            surface, so the copy stays on the page. Stretched to the row's
            height (the grid's default), with the copy centred in it. The
            border is its own element so it can rise with the editor card's
            frame, as a pair, while the copy keeps its own stagger. */}
        <motion.div
          style={exit}
          className="relative flex min-w-0 flex-col justify-center p-6 sm:p-8"
        >
          <span
            aria-hidden="true"
            className="border-border-subtle rounded-card motion-safe:animate-hero-rise pointer-events-none absolute inset-0 border [--hero-delay:300ms]"
          />
          <HeroHeadline ref={headlineRef} />

          <p className="text-text-muted motion-safe:animate-hero-rise mt-5 max-w-2xl text-base leading-relaxed [--hero-delay:460ms] md:text-lg">
            I enjoy every part of the job, from designing the database and
            writing the code behind it to shaping what people see and getting it
            live. Most of what I build replaces paperwork and long email threads
            with something simpler. I&apos;m curious by nature and always
            learning.
          </p>
        </motion.div>

        {/* Beside the copy from custom-content, stacked below it before.
            The scroll transform sits on this wrapper and the entrance on the
            div inside, so the two never fight over one element. Both fill
            the row's height, which the editor card stretches to. The frame
            rises with the copy's border; HeroEditor brings in its contents. */}
        <motion.div style={exit} className="min-w-0">
          <div className="motion-safe:animate-hero-rise h-full [--hero-delay:300ms]">
            <HeroEditor />
          </div>
        </motion.div>
      </div>

      {/* Closing band: a ruled strip the bot sits on, then the core stack
          and where to find everything else. The band is its own element so
          it can draw across. Below lg it bleeds to the screen's edges (the
          page's overflow-x-hidden wrapper clips the scrollbar gutter's
          overshoot); from lg it spans the page rails' outer borders, and its
          16px height matches their width. The top margin leaves the bot room
          under the card. */}
      <div className="relative mt-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-8.5 font-mono text-xs">
        <span
          aria-hidden="true"
          className="border-border-rule ruler-x rail-nodes-y motion-safe:animate-hero-draw absolute inset-x-[calc(50%-50vw)] top-0 h-4 origin-left border-y [--hero-delay:720ms] lg:inset-x-[calc(var(--rail-inset)*-1)]"
        />
        <HeroBot costume={getFestivity(festive)?.costume} />
        {/* HeroFestivity puts the visitor's control here. */}
        <div
          id="festive-control"
          className="absolute right-0 bottom-[calc(100%+0.75rem)]"
        />
        <p className="text-text-muted motion-safe:animate-hero-fade [--hero-delay:900ms]">
          <span className="text-accent">stack:</span> {STACK.join(" · ")}
        </p>
        <p className="text-text-muted motion-safe:animate-hero-fade hidden [--hero-delay:1000ms] lg:block">
          Press{" "}
          <kbd className="border-border-subtle text-text-primary rounded-chip border px-1.5 py-0.5">
            {shortcutLabel}
          </kbd>{" "}
          to search projects, posts and more
        </p>
      </div>
    </section>
  );
};

export default HeroWrapper;
