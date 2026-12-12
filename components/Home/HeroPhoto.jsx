"use client";

import { useRef, useState } from "react";
import Image from "next/image";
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
import ClientPortal from "../Modules/ClientPortal";
import Tooltip from "../Modules/Tooltip";

// Past this much scroll the tab has gone under the navbar: hidden from
// pointer and keyboard too.
const AWAY_AT = 64;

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
 * pause control); hovering stretches it and lifts the photo out.
 */
const HeroPhoto = () => {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const dialogRef = useRef(null);
  const close = () => setOpen(false);
  useFocusTrapping(dialogRef, open, close);
  useHideScrollbar(open);
  const backdrop = useBackdropClose(close);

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
              className={`motion-safe:animate-hero-drop absolute top-0 right-0 [--hero-delay:200ms] sm:right-auto sm:left-1/2 sm:-translate-x-1/2 ${away ? "invisible" : ""}`}
            >
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="View photo of Geoffrey Owuor"
                aria-haspopup="dialog"
                className="group/tab pointer-events-auto relative block h-12 w-32 cursor-pointer focus-visible:outline-none"
              >
                <svg
                  viewBox="0 0 128 48"
                  aria-hidden="true"
                  className="motion-safe:animate-hero-stretch absolute inset-0 h-full w-full origin-top overflow-visible transition-[scale] duration-300 ease-out [--hero-delay:200ms] group-hover/tab:scale-y-115"
                >
                  {/* The fill covers the border's line across the dip; the
                      stroke carries it down and around. */}
                  <path
                    d="M0 0 C32 0 34 48 64 48 C94 48 96 0 128 0 Z"
                    className="fill-surface"
                  />
                  <path
                    d="M0 0.5 C32 0.5 34 47.5 64 47.5 C94 47.5 96 0.5 128 0.5"
                    vectorEffect="non-scaling-stroke"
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
                centred on tall screens. */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="z-modal fixed inset-0 flex items-start justify-center bg-black/60 px-6 pt-[12vh] dark:bg-black/70"
              {...backdrop}
            >
              <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Photo of Geoffrey Owuor"
                initial={{ opacity: 0, scale: 0.9, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="relative"
              >
                <Image
                  src={assets.profile_photo}
                  alt="Portrait of Geoffrey Owuor"
                  width={384}
                  height={384}
                  sizes="(min-width: 640px) 320px, 256px"
                  className="h-64 max-h-[60svh] w-64 max-w-[60svh] rounded-full object-cover shadow-2xl sm:h-80 sm:w-80"
                />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close photo"
                  className="border-border-subtle bg-surface-raised text-text-muted hover:text-text-primary absolute top-1 right-1 cursor-pointer rounded-full border p-1.5 shadow-lg transition-colors sm:top-3 sm:right-3"
                >
                  <X className="h-5 w-5" />
                </button>
              </motion.div>
            </motion.div>
          </ClientPortal>
        )}
      </AnimatePresence>
    </>
  );
};

export default HeroPhoto;
