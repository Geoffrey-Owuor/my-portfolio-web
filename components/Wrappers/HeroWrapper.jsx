"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { useFestivity } from "@/hooks/useFestivity";
import { getFestivity } from "@/utils/festivities";
import SectionBand from "@/components/Layout/SectionBand";
import HeroBot from "../Home/HeroBot";
import ProfileLinks from "../Home/ProfileLinks";

// Loaded only when an effect is showing.
const HeroFestivity = dynamic(() => import("../Festive/HeroFestivity"), {
  ssr: false,
});

/**
 * A short, centred introduction: my name (the page's h1), role and location,
 * one sentence about me, then the icon links and my photo (ProfileLinks),
 * over the closing band with the bot on it. The section links live in the
 * navbar. Content-height, except from xl, where a minimum height keeps the
 * backdrop's side drawings clear of its skyline.
 *
 * The entrance is CSS (the hero-* animations in globals.css), one motion per
 * element on a shared timeline, so it plays on first paint rather than
 * waiting for hydration.
 *
 * `festivity` is the owner's setting for the festive effect drawn behind all
 * this (see Festive/HeroFestivity), or null for none. `backdrop` is the still pattern
 * beneath it (HeroBackdrop), passed in so it stays a Server Component.
 */
const HeroWrapper = ({ festivity, backdrop }) => {
  const festive = useFestivity(festivity);
  const headingRef = useRef(null);

  return (
    <section id="home" className="container-page relative isolate">
      {backdrop}

      {/* Takes no space: particles fill the section behind everything else,
          and decorations dress the lines at its top and bottom. */}
      {festive && (
        <HeroFestivity
          key={festive}
          effectId={festive}
          headingRef={headingRef}
        />
      )}

      <div className="mx-auto flex max-w-xl flex-col items-center justify-center pt-12 text-center xl:min-h-100">
        <h1
          ref={headingRef}
          className="text-text-primary text-display motion-safe:animate-hero-wipe font-mono font-semibold [--hero-delay:60ms]"
        >
          Geoffrey Owuor
        </h1>
        <p className="text-text-muted motion-safe:animate-hero-rise mt-3 font-mono text-xs text-balance [--hero-delay:220ms] sm:text-sm">
          <span className="whitespace-nowrap">Full-stack developer</span>
          <span aria-hidden="true"> · </span>
          <span className="whitespace-nowrap">Nairobi, Kenya</span>
        </p>
        <p className="text-text-muted motion-safe:animate-hero-rise mt-5 text-base leading-relaxed text-balance [--hero-delay:340ms] md:text-lg">
          I enjoy building for the web, from the database to what people see,
          always curious to learn more.
        </p>
        <ProfileLinks className="motion-safe:animate-hero-rise mt-5 [--hero-delay:460ms]" />
      </div>

      {/* Closing band: the band between homepage sections, here closing the
          hero, with the bot sitting on it. It is in place from the start; only
          the bot moves. The top margin leaves the bot room above it. */}
      <div className="relative mt-28 xl:mt-20">
        <SectionBand position="bottom" />
        <HeroBot costume={getFestivity(festive)?.costume} />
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
