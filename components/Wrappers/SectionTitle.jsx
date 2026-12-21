"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * Editorial section header: title, a one-line subtitle and a hairline rule
 * beneath.
 */
const SectionTitle = ({ title, subtitle }) => {
  const titleRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isInView = useInView(titleRef, { once: true, amount: 0.5 });

  // Reduced motion keeps the fade but drops the rise and the de-blur. The
  // targets stay the same either way (the server rendered `hidden`, so it has
  // to be animated away from): MotionConfig makes the rise instant, and the
  // blur is cleared at once here.
  const hidden = { opacity: 0, y: 6, filter: "blur(4px)" };
  const visible = { opacity: 1, y: 0, filter: "blur(0px)" };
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

        {subtitle && (
          <p className="text-text-muted mt-1.5 text-base">{subtitle}</p>
        )}
      </motion.div>

      <div className="border-border-rule bleed-inner mt-section h-px border-t" />
    </header>
  );
};

export default SectionTitle;
