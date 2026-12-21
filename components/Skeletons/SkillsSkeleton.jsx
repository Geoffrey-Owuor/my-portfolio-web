import SectionTitleSkeleton from "./SectionTitleSkeleton";

// Mirrors the Skills section: three category cards (logo rows, then a line
// of text) and the "How I work" line.
const ROWS = [5, 4, 3];

const SkillsSkeleton = () => {
  return (
    <section id="skills-skeleton" className="section-shell">
      <div>
        <SectionTitleSkeleton />

        <div className="grid gap-4 md:grid-cols-3">
          {ROWS.map((rows, card) => (
            <div
              key={card}
              className="border-border-subtle bg-surface rounded-card overflow-hidden border"
            >
              <div className="border-border-subtle border-b px-5 py-3">
                <div className="bg-border-subtle rounded-chip h-3 w-24 animate-pulse" />
              </div>
              <div className="divide-border-subtle divide-y">
                {Array.from({ length: rows }).map((_, row) => (
                  <div
                    key={row}
                    className="flex items-center gap-3 px-5 py-2.5"
                  >
                    <div className="bg-border-subtle rounded-chip size-5 animate-pulse" />
                    <div className="bg-border-subtle rounded-chip h-3.5 w-28 animate-pulse" />
                  </div>
                ))}
              </div>
              <div className="border-border-subtle space-y-2 border-t px-5 py-4">
                <div className="bg-border-subtle rounded-chip h-3.5 w-full animate-pulse" />
                <div className="bg-border-subtle rounded-chip h-3.5 w-2/3 animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
          <div className="bg-border-subtle rounded-chip h-3.5 w-24 animate-pulse" />
          <div className="bg-border-subtle rounded-chip h-3.5 w-full max-w-xl animate-pulse" />
        </div>
      </div>
    </section>
  );
};

export default SkillsSkeleton;
