"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Expand, X } from "lucide-react";
import { assets } from "@/assets/assets";
import { useFocusTrapping } from "@/hooks/useFocusTrapping";
import { useBackdropClose } from "@/hooks/useBackdropClose";
import { useHideScrollbar } from "@/hooks/useHideScrollbar";
import ClientPortal from "../Modules/ClientPortal";
import Tooltip from "../Modules/Tooltip";

// Fetched the first time the photo opens: nothing else on the page uses it.
const SphereBg = dynamic(() => import("../Modules/SphereBg"), { ssr: false });

/**
 * My portrait, at the end of the hero's link icons: a round thumbnail in a
 * ring like the controls beside it, with an expand badge on its corner so it
 * reads as something that opens, on touch screens too. It opens the photo,
 * larger, in an overlay.
 *
 * In the overlay a dot globe, about 1.3x the photo, sits behind it as a halo:
 * it spins for a few seconds and settles (under 5s, so no pause control),
 * then tilts toward the pointer. It takes no clicks, so a click on it still
 * closes the overlay.
 */
const HeroPhoto = () => {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const close = () => setOpen(false);
  useFocusTrapping(dialogRef, open, close);
  useHideScrollbar(open);
  const backdrop = useBackdropClose(close);

  return (
    <>
      <Tooltip label="View photo">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="View photo of Geoffrey Owuor"
          aria-haspopup="dialog"
          className="group relative block h-10 w-10 cursor-pointer rounded-full focus-visible:outline-none"
        >
          <Image
            src={assets.profile_photo}
            alt=""
            width={80}
            height={80}
            sizes="40px"
            className="ring-border-subtle group-hover:ring-accent group-focus-visible:ring-accent ring-offset-surface block h-10 w-10 rounded-full object-cover ring-1 ring-offset-2 transition-shadow"
          />
          <span
            aria-hidden="true"
            className="border-border-subtle bg-surface text-text-muted group-hover:text-accent group-focus-visible:text-accent absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border transition-colors"
          >
            <Expand className="h-2.5 w-2.5" />
          </span>
        </button>
      </Tooltip>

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
              style={{ paddingTop: "calc(var(--header-h) + 1.5rem)" }}
              className="z-modal fixed inset-0 flex touch-none items-start justify-center bg-black/60 px-6 dark:bg-black/70"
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
                // The halo's globe overhangs the photo by about 15% of its
                // size (2.5rem, 3rem from sm): kept clear of the navbar.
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
                {/* Just outside the halo's top right: its globe overhangs the
                    photo by about 15%, so the button sits that far out, a
                    little above the globe's top and past its right side.
                    Percentages are of the photo, so it keeps that place at
                    every size, but never closer than 8px to the screen's edge
                    (a narrow phone). */}
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close photo"
                  style={{
                    top: "calc(-15% - 0.875rem)",
                    right:
                      "calc(-1 * min(15% + 0.25rem, (100vw - 100%) / 2 - 0.5rem))",
                  }}
                  className="border-border-subtle bg-surface-raised text-text-muted hover:text-text-primary absolute cursor-pointer rounded-full border p-1.5 shadow-lg transition-colors"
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
