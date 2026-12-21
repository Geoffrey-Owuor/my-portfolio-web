"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useFestivity } from "@/hooks/useFestivity";
import { getFestivity } from "@/utils/festivities";
import SectionBand from "@/components/Layout/SectionBand";
import HeroBot from "../Home/HeroBot";
import HeroLinks from "../Home/HeroLinks";
import HeroPhoto from "../Home/HeroPhoto";
import HeroHeadline, { HeadlinePause } from "../Home/HeroHeadline";

// Loaded only when an effect is showing.
const HeroFestivity = dynamic(() => import("../Festive/HeroFestivity"), {
  ssr: false,
});

/**
 * Editorial, text-led intro in the shared page measure, centred, in two
 * bands split by a section rule: who (one line with name, role and
 * location, over the icon links, see HeroLinks, and my photo, see
 * HeroPhoto: kept short so the headline sits high), then what (the rotating
 * headline, see HeroHeadline, and a short bio), then the closing band
 * with the bot on it. The section links live in the navbar.
 * Content-height on every screen — it never stretches to fill the viewport.
 *
 * The entrance is CSS (the hero-* animations in globals.css), one motion per
 * element on a shared timeline, so it plays on first paint rather than
 * waiting for hydration.
 *
 * `festivity` is the owner's setting for the festive effect drawn behind all
 * this (see Festive/HeroFestivity), or null for none.
 */
const HeroWrapper = ({ festivity }) => {
  const festive = useFestivity(festivity);
  const headlineRef = useRef(null);
  // The headline's pause button lives in the bot's band, away from it.
  const [headlineStopped, setHeadlineStopped] = useState(false);
  const [headlineHeld, setHeadlineHeld] = useState(false);

  return (
    <section id="home" className="container-page relative isolate">
      {/* Who, centred: name, role and where I am on one mono line (the name
          on a line of its own on phones), then the contact and profile
          links and my photo. */}
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <p className="text-text-muted motion-safe:animate-hero-rise font-mono text-xs text-balance [--hero-delay:60ms] sm:text-sm">
          <span className="text-text-primary block whitespace-nowrap sm:inline">
            Geoffrey Owuor
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            {" · "}
          </span>
          <span className="whitespace-nowrap">Full-stack developer</span>
          <span aria-hidden="true"> · </span>
          <span className="whitespace-nowrap">Nairobi, Kenya</span>
        </p>
        <div className="motion-safe:animate-hero-rise flex items-center gap-3 [--hero-delay:160ms]">
          <HeroLinks />
          <span aria-hidden="true" className="bg-border-subtle h-6 w-px" />
          <HeroPhoto />
        </div>
      </div>

      {/* A page header's rule: to the window's edges, with nodes on the
          rails from lg. */}
      <div className="border-border-rule bleed-full motion-safe:animate-hero-draw h-px origin-left border-t [--hero-delay:260ms]" />

      {/* Takes no space: particles fill the section behind everything else,
          and decorations dress the rule above. */}
      {festive && (
        <HeroFestivity
          key={festive}
          effectId={festive}
          headlineRef={headlineRef}
        />
      )}

      {/* What: the headline and the bio, centred in a reading measure. */}
      <div className="mx-auto flex max-w-3xl flex-col items-center pt-10 text-center md:pt-14">
        <HeroHeadline
          ref={headlineRef}
          paused={headlineStopped || headlineHeld}
        />
        <p className="text-text-muted motion-safe:animate-hero-rise mt-5 max-w-2xl text-base leading-relaxed [--hero-delay:460ms] md:text-lg">
          I enjoy every part of the job, from designing the database and writing
          the code behind it to shaping what people see and getting it live.
          Most of what I build replaces paperwork and long email threads with
          something simpler. I&apos;m curious by nature and always learning.
        </p>
      </div>

      {/* Closing band: the band between homepage sections, here closing the
          hero, with the bot sitting on it. It draws across on load. The top
          margin leaves the bot room above it. */}
      <div className="relative mt-20">
        <SectionBand
          position="bottom"
          className="motion-safe:animate-hero-draw origin-left [--hero-delay:720ms]"
        />
        <HeroBot costume={getFestivity(festive)?.costume} />
        {/* The headline's pause, mirroring the festive control: the bot
            keeps the middle. */}
        <HeadlinePause
          stopped={headlineStopped}
          onToggle={() => setHeadlineStopped((s) => !s)}
          onHold={setHeadlineHeld}
          className="motion-safe:animate-hero-fade absolute bottom-[calc(100%+0.75rem)] left-0 [--hero-delay:900ms]"
        />
        {/* HeroFestivity puts the visitor's control here. */}
        <div
          id="festive-control"
          className="absolute right-0 bottom-[calc(100%+0.75rem)]"
        />
      </div>
    </section>
  );
};

export default HeroWrapper;
