"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { X } from "lucide-react";
import { assets } from "@/assets/assets";
import { useFocusTrapping } from "@/hooks/useFocusTrapping";
import { useBackdropClose } from "@/hooks/useBackdropClose";
import { useHideScrollbar } from "@/hooks/useHideScrollbar";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ClientPortal from "../Modules/ClientPortal";
import Tooltip from "../Modules/Tooltip";

// Fetched the first time the photo opens: nothing else on the page uses it.
const SphereBg = dynamic(() => import("../Modules/SphereBg"), { ssr: false });

// Past this much scroll the tab has gone under the navbar: hidden from
// pointer and keyboard too.
const AWAY_AT = 64;

// The dip's depth (px below the border) at rest, at the peak of its stretches
// on load, and while hovered. The hover tooltip is held clear of the deepest.
const DEPTH = { rest: 48, peak: 54, hover: 55 };
const TIP_GAP = DEPTH.hover - DEPTH.rest + 8;

/**
 * The dip's outline (1px) and its fill. The window starts 1px above the
 * navbar's bottom edge, on the border's line: the outline's flat ends run
 * along it, and the fill (closed above, and bounded by the outline's centre
 * below) covers it across the dip.
 *
 * The depth changes by reshaping the curve, never by scaling the svg: a scale
 * would move and thicken the flat ends off the border's line.
 */
const dip = (depth) => {
  const e = 0.5;
  const d = depth - 0.5;
  const curve = `C32 ${e} 34 ${d} 64 ${d} C94 ${d} 96 ${e} 128 ${e}`;
  return { stroke: `M0 ${e} ${curve}`, fill: `M0 0 L0 ${e} ${curve} L128 0 Z` };
};

/**
 * My portrait, out of the hero's way: the navbar's border dips into the hero
 * (an upside-down hill, in the page's colour and the border's line) with a
 * thumbnail in the dip, centred from sm and at the right before. It opens the
 * photo, larger, in an overlay.
 *
 * The navbar stacks over the hero, so the tab can't be drawn in the hero and
 * still cover the border's line. It's portalled into #header-tab (app/
 * layout.js), a sticky strip at the navbar's bottom edge, inside a window that
 * clips at the border, and moved up as the page scrolls: it leaves with the
 * hero, sliding under the navbar.
 *
 * It slides out on load and its dip stretches a few times (under 5s, so no
 * pause control); hovering deepens it and lifts the photo out.
 *
 * In the overlay a dot globe, about 1.3x the photo, sits behind it as a halo:
 * it spins for a few seconds and settles (under 5s again), then tilts toward
 * the pointer. It takes no clicks, so a click on it still closes the overlay.
 */
const HeroPhoto = () => {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const dialogRef = useRef(null);
  const close = () => setOpen(false);
  useFocusTrapping(dialogRef, open, close);
  useHideScrollbar(open);
  const backdrop = useBackdropClose(close);

  const reduceMotion = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [intro, setIntro] = useState(true);

  const rest = dip(DEPTH.rest);
  const deep = dip(DEPTH.hover);
  const peak = dip(DEPTH.peak);
  const shape = (key) =>
    hovered
      ? {
          animate: { d: deep[key] },
          transition: { duration: reduceMotion ? 0 : 0.3, ease: "easeOut" },
        }
      : intro && !reduceMotion
        ? {
            animate: { d: [rest[key], peak[key], rest[key]] },
            transition: {
              duration: 1.2,
              ease: "easeInOut",
              repeat: 2,
              delay: 1,
            },
          }
        : {
            animate: { d: rest[key] },
            transition: { duration: reduceMotion ? 0 : 0.3, ease: "easeOut" },
          };

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (v) => -v);
  useMotionValueEvent(scrollY, "change", (v) => setAway(v > AWAY_AT));

  return (
    <>
      <ClientPortal selector="#header-tab">
        {/* The window: from the border's line down, clipping what scrolls
            above it. */}
        <div className="container-page -mt-px h-28 overflow-hidden">
          <motion.div style={{ y }} className="relative h-full">
            <Tooltip
              label="View photo"
              gap={TIP_GAP}
              className={`motion-safe:animate-hero-drop absolute top-0 right-0 [--hero-delay:200ms] sm:right-auto sm:left-1/2 sm:-translate-x-1/2 ${away ? "invisible" : ""}`}
            >
              <button
                type="button"
                onClick={() => setOpen(true)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setHovered(true);
                  setIntro(false);
                }}
                onPointerLeave={() => setHovered(false)}
                aria-label="View photo of Geoffrey Owuor"
                aria-haspopup="dialog"
                className="group/tab pointer-events-auto relative block h-12 w-32 cursor-pointer focus-visible:outline-none"
              >
                <svg
                  viewBox="0 0 128 48"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full overflow-visible"
                >
                  <motion.path
                    initial={{ d: rest.fill }}
                    {...shape("fill")}
                    className="fill-surface"
                  />
                  <motion.path
                    initial={{ d: rest.stroke }}
                    {...shape("stroke")}
                    onAnimationComplete={() => setIntro(false)}
                    className="stroke-border-rule group-focus-visible/tab:stroke-accent fill-none transition-colors"
                  />
                </svg>
                <span className="motion-safe:animate-hero-bob absolute top-1.5 left-1/2 -ml-4 block [--hero-delay:200ms]">
                  <Image
                    src={assets.profile_photo}
                    alt=""
                    width={64}
                    height={64}
                    sizes="32px"
                    className="ring-border-rule block h-8 w-8 rounded-full object-cover ring-1 transition-[translate,scale] duration-300 ease-out group-hover/tab:translate-y-1 group-hover/tab:scale-110"
                  />
                </span>
              </button>
            </Tooltip>
          </motion.div>
        </div>
      </ClientPortal>

      <AnimatePresence>
        {open && (
          <ClientPortal>
            {/* Opens near the top, like the command palette, rather than
                centred on tall screens: just below the dip, so the photo
                hangs under its trigger instead of covering it. */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                paddingTop: `calc(var(--header-h) + ${DEPTH.rest + 24}px)`,
              }}
              // The whole overlay is the dialog, so the focus trap holds the
              // close button, which sits in the corner and not on the photo.
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Photo of Geoffrey Owuor"
              className="z-modal fixed inset-0 flex touch-none items-start justify-center bg-black/60 px-6 dark:bg-black/70"
              {...backdrop}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                // The halo's globe overhangs the photo by about 15% of its
                // size (2.5rem, 3rem from sm): kept clear of the dip too.
                className="relative mt-10 sm:mt-12"
              >
                <SphereBg
                  className="pointer-events-none absolute -inset-[20%] h-[140%] w-[140%]"
                  radiusRatio={0.42}
                  spinFor={3.2}
                  trackWindow
                  colorVar="--halo"
                />
                <Image
                  src={assets.profile_photo}
                  alt="Portrait of Geoffrey Owuor"
                  width={384}
                  height={384}
                  sizes="(min-width: 640px) 320px, 256px"
                  className="relative h-64 max-h-[60svh] w-64 max-w-[60svh] rounded-full object-cover shadow-2xl sm:h-80 sm:w-80"
                />
              </motion.div>
              {/* Top right on the content edge, away from the navbar: below
                  the hero's social links (below the dip on phones, where it
                  hangs at the right). Clear of the photo and the halo, and on
                  screen at any window height. The strip passes clicks to the
                  backdrop. */}
              <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+3.75rem)] sm:top-[calc(var(--header-h)+5.5rem)]">
                <div className="container-page flex justify-end">
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close photo"
                    className="border-border-subtle bg-surface-raised text-text-muted hover:text-text-primary pointer-events-auto cursor-pointer rounded-full border p-1.5 shadow-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </ClientPortal>
        )}
      </AnimatePresence>
    </>
  );
};

export default HeroPhoto;
