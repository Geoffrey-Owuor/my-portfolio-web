import SectionTitleSkeleton from "./SectionTitleSkeleton";
import SectionBand from "@/components/Layout/SectionBand";

const bar = "bg-border-subtle rounded-chip animate-pulse";

/**
 * A loading skeleton component for the Projects section.
 * Mirrors a card (ProjectsWrapper) part by part, and the first row of three,
 * so the section doesn't jump when the projects stream in.
 */
const ProjectsSkeleton = () => {
  const skeletonCards = Array.from({ length: 3 });

  return (
    <section id="projects-skeleton" className="section-shell">
      <SectionBand />
      <div>
        <SectionTitleSkeleton />

        {/* Responsive Projects Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {skeletonCards.map((_, index) => (
            <div
              key={index}
              className="border-border-subtle rounded-card flex flex-col overflow-hidden border p-6"
            >
              {/* Screenshot (ProjectThumb) */}
              <div className="border-border-subtle bg-surface-raised -mx-6 -mt-6 mb-5 aspect-[16/9] animate-pulse border-b" />
              {/* Title */}
              <div className={`${bar} mb-3 h-7 w-3/5`} />
              {/* Tech stack pills: four and a count, usually two rows */}
              <div className="flex flex-wrap gap-1.5">
                {["w-24", "w-28", "w-16", "w-24", "w-10"].map((width, i) => (
                  <div key={i} className={`${bar} h-6 ${width}`} />
                ))}
              </div>
              {/* Description: three lines of leading-relaxed text (26px) */}
              <div className="mt-3 flex-1">
                {["w-full", "w-11/12", "w-3/5"].map((width) => (
                  <div key={width} className="flex h-6.5 items-center">
                    <div className={`${bar} h-4 ${width}`} />
                  </div>
                ))}
              </div>
              {/* Footer */}
              <div className="border-border-subtle -mx-6 mt-4 border-t px-6 pt-4">
                <div className={`${bar} h-5 w-28`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSkeleton;
