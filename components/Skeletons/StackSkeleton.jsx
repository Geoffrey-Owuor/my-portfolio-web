import SectionTitleSkeleton from "./SectionTitleSkeleton";
import { Layers2 } from "lucide-react";
import SectionBand from "@/components/Layout/SectionBand";

/**
 * A loading skeleton component for the Stack section.
 * It mimics the layout of the Stack component and uses animate-pulse.
 */
const StackSkeleton = () => {
  return (
    <section id="stack-skeleton" className="section-shell">
      <SectionBand />
      <div>
        <SectionTitleSkeleton />

        {/* Core Technologies marquee skeleton */}
        <div className="border-border-subtle rounded-card flex w-full items-center justify-center gap-10 overflow-hidden border py-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="bg-border-subtle rounded-control h-10 w-10 shrink-0 animate-pulse"
            ></div>
          ))}
        </div>

        {/* Other Tools strip skeleton */}
        <div className="mt-8 flex w-full flex-col items-center gap-3 sm:flex-row sm:items-start">
          <span className="text-text-muted flex shrink-0 items-center gap-1.5 pt-0.5 text-sm">
            <Layers2 className="h-3.5 w-3.5" />
            Also using
          </span>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="bg-border-subtle rounded-chip h-7 w-20 animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StackSkeleton;
