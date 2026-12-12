"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { assets } from "@/assets/assets";
import { useFocusTrapping } from "@/hooks/useFocusTrapping";
import { useBackdropClose } from "@/hooks/useBackdropClose";
import { useHideScrollbar } from "@/hooks/useHideScrollbar";
import ClientPortal from "../Modules/ClientPortal";
import Tooltip from "../Modules/Tooltip";

/**
 * My portrait, out of the hero's way: a map-pin teardrop that hangs from the
 * navbar's border (centred from sm, at the right before, clear of the name)
 * with a thumbnail in its head. It drops in, bobs a few times (under 5s, so
 * no pause control) and opens the photo, larger, in an overlay.
 *
 * The pin is a square with three round corners turned 45°, so the sharp
 * corner points down; the thumbnail is turned back upright inside it.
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
      <Tooltip
        label="View photo"
        className="motion-safe:animate-hero-drop absolute top-0 right-0 [--hero-delay:200ms] sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="View photo of Geoffrey Owuor"
          aria-haspopup="dialog"
          className="group/pin flex cursor-pointer justify-center pb-2.5"
        >
          <span className="border-border-subtle bg-surface-raised group-hover/pin:border-accent group-focus-visible/pin:border-accent flex h-11 w-11 rotate-45 items-center justify-center rounded-[50%_50%_0_50%] border shadow-lg shadow-black/5 transition-colors dark:shadow-black/30">
            <Image
              src={assets.profile_photo}
              alt=""
              width={64}
              height={64}
              sizes="32px"
              className="h-8 w-8 -rotate-45 rounded-full object-cover"
            />
          </span>
        </button>
      </Tooltip>

      <AnimatePresence>
        {open && (
          <ClientPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="z-modal fixed inset-0 flex items-center justify-center bg-black/60 p-6 dark:bg-black/70"
              {...backdrop}
            >
              <motion.figure
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Photo of Geoffrey Owuor"
                initial={{ opacity: 0, scale: 0.9, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
                className="border-border-subtle bg-surface-raised rounded-dialog relative flex flex-col items-center border px-8 pt-8 pb-6 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close photo"
                  className="text-text-muted hover:bg-surface hover:text-text-primary rounded-control absolute top-2 right-2 cursor-pointer p-1.5 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <Image
                  src={assets.profile_photo}
                  alt="Portrait of Geoffrey Owuor"
                  width={384}
                  height={384}
                  sizes="(min-width: 640px) 320px, 256px"
                  className="ring-border-subtle h-64 max-h-[50svh] w-64 max-w-[50svh] rounded-full object-cover ring-1 sm:h-80 sm:w-80"
                />
                <figcaption className="mt-5 text-center">
                  <p className="text-text-primary text-lg font-semibold">
                    Geoffrey Owuor
                  </p>
                  <p className="text-text-muted text-sm">
                    Full-stack developer · Nairobi, Kenya
                  </p>
                </figcaption>
              </motion.figure>
            </motion.div>
          </ClientPortal>
        )}
      </AnimatePresence>
    </>
  );
};

export default HeroPhoto;
