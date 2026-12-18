"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

// The note waits for the section's own entrance animation to land before it
// appears, then retires itself — it's an aside, not something to dismiss.
const APPEAR_DELAY_MS = 900;
const VISIBLE_MS = 4500;

/**
 * Editorial section header: title, a one-line subtitle, an optional timed
 * note, and a hairline rule beneath.
 */
const SectionTitle = ({
  title,
  subtitle,
  alertMessage,
  alertIcon: AlertIcon,
}) => {
  const titleRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Observed on the title block itself rather than the whole section, so the
  // note is tied to the thing it annotates.
  const isInView = useInView(titleRef, { once: true, amount: 0.5 });

  const [showAlert, setShowAlert] = useState(false);
  const hasAlert = Boolean(alertMessage && AlertIcon);

  useEffect(() => {
    if (!hasAlert || !isInView) return;

    const appearTimer = setTimeout(() => setShowAlert(true), APPEAR_DELAY_MS);
    const hideTimer = setTimeout(
      () => setShowAlert(false),
      APPEAR_DELAY_MS + VISIBLE_MS,
    );

    return () => {
      clearTimeout(appearTimer);
      clearTimeout(hideTimer);
    };
  }, [hasAlert, isInView]);

  // Reduced motion keeps the fade but drops the rise and the de-blur. The
  // targets stay the same either way (the server rendered `hidden`, so it has
  // to be animated away from): MotionConfig makes the rise instant, and the
  // blur is cleared at once here.
  const hidden = { opacity: 0, y: 6, filter: "blur(4px)" };
  const visible = { opacity: 1, y: 0, filter: "blur(0px)" };
  const leaving = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: -4, filter: "blur(4px)" };
  const entering = prefersReducedMotion ? { opacity: 0 } : hidden;
  const blur = prefersReducedMotion ? { filter: { duration: 0 } } : null;

  return (
    <header ref={titleRef} className="relative mb-8">
      {/* One short fade-up the first time the header comes into view. */}
      <motion.div
        initial={hidden}
        animate={isInView ? visible : hidden}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], ...blur }}
      >
        <h2 className="text-text-primary text-h2 font-semibold">{title}</h2>

        <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          {subtitle && <p className="text-text-muted text-base">{subtitle}</p>}
          {/* The note's slot, right of the subtitle from sm up: the note
              fades in and out of it, so it needs no space of its own and
              never overlaps the section body. Fixed height, so it can't
              shift the layout: one subtitle line tall, top-aligned rather
              than baseline-aligned, since an empty box and a box with text
              have different baselines. Phones don't get it: below sm it would need
              a row of its own, empty most of the time.
              The note is hidden from assistive tech: it's a transient
              flourish, and a timed live region would only interrupt. */}
          <div className="hidden h-6 min-w-0 items-center sm:flex sm:justify-end">
            <AnimatePresence initial={false}>
              {showAlert && (
                <motion.span
                  key="note"
                  aria-hidden="true"
                  initial={entering}
                  animate={visible}
                  exit={leaving}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="text-text-muted flex min-w-0 items-center gap-1.5 font-mono text-xs"
                >
                  <AlertIcon className="text-accent h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{alertMessage}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      <div className="border-border-rule bleed-inner mt-section h-px border-t" />
    </header>
  );
};

export default SectionTitle;
