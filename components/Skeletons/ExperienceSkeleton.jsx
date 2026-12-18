import SectionTitleSkeleton from "./SectionTitleSkeleton";
import SectionBand from "@/components/Layout/SectionBand";

/**
 * Loading placeholder for the Experience and Education sections, matching
 * what EntryList shows first: one entry card and the Show more button.
 */
const ExperienceSkeleton = () => {
  return (
    <section id="experience-skeleton" className="section-shell">
      <SectionBand />
      <div>
        <SectionTitleSkeleton />

        {/* Two columns from lg up, like EntryList's cards */}
        <div className="border-border-subtle rounded-card grid grid-cols-1 gap-3 border p-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
          <div className="flex flex-col gap-3">
            {/* Timeline */}
            <div className="bg-border-subtle rounded-chip h-4 w-24 animate-pulse"></div>
            {/* Title */}
            <div className="bg-border-subtle rounded-chip h-6 w-1/2 animate-pulse lg:w-3/4"></div>
            {/* Place */}
            <div className="bg-border-subtle rounded-chip h-5 w-1/3 animate-pulse lg:w-2/3"></div>
          </div>
          {/* Description */}
          <div className="lg:border-border-subtle flex flex-col gap-3 lg:-my-6 lg:border-l lg:py-6 lg:pl-8">
            <div className="bg-border-subtle rounded-chip h-4 w-full animate-pulse"></div>
            <div className="bg-border-subtle rounded-chip h-4 w-full animate-pulse"></div>
            <div className="bg-border-subtle rounded-chip h-4 w-3/4 animate-pulse"></div>
          </div>
        </div>

        {/* Show more */}
        <div className="mt-10 flex justify-end">
          <div className="bg-border-subtle rounded-control h-9 w-32 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSkeleton;
