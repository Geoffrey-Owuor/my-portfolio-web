"use client";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { useCollapseOut } from "@/hooks/useCollapseOut";
import ProjectStack from "./ProjectStack";
import ProjectThumb from "./ProjectThumb";
import ShowMoreButtons from "./ShowMoreButtons";
import { ProgressLink } from "../Modules/RouteProgress";
import SectionTitle from "./SectionTitle";
import EmptyState from "../Modules/EmptyState";
import { RevealItem } from "../Modules/ScrollReveal";

const ROW = 3;
const COUNT_LABEL = ["project", "projects"];

const ProjectsWrapper = ({ projects }) => {
  // Shown a row of three at a time.
  const [visibleCount, setVisibleCount] = useState(ROW);

  // Every card is in the HTML, so crawlers and find-in-page see them all;
  // the ones past visibleCount are only hidden.
  const canShowMore = visibleCount < (projects?.length ?? 0);
  const canShowLess = visibleCount > ROW;

  // Show more's cards lift in (RevealItem); Show less's fade out and the
  // grid closes up (useCollapseOut). A card's key changes as it is shown or
  // hidden, so one that comes back lifts in again rather than snapping in.
  const gridRef = useRef(null);
  const itemRefs = useRef([]);
  const [collapseOut, busy] = useCollapseOut();

  const handleShowMore = () => {
    if (busy.current) return;
    setVisibleCount((prev) => Math.min(prev + ROW, projects.length));
  };
  // Back to the previous full row: a last, partial row (7 of 7) goes whole.
  const handleShowLess = () => {
    const next = Math.max(Math.ceil(visibleCount / ROW) * ROW - ROW, ROW);
    collapseOut(
      itemRefs.current.slice(next, visibleCount),
      gridRef.current,
      () => setVisibleCount(next),
    );
  };

  return (
    <>
      <div className="min-w-0">
        {/* Section Title */}
        <SectionTitle title="My Projects" subtitle="Things I've built" />
        {/* Responsive Projects Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {/* Staggered across a row of up to three. */}
          {(projects ?? []).map((project, index) => (
            <RevealItem
              key={`${project.id}-${index < visibleCount ? "shown" : "hidden"}`}
              ref={(el) => (itemRefs.current[index] = el)}
              from="lift"
              index={index % 3}
              step={0.08}
              className={index < visibleCount ? "h-full" : "hidden"}
            >
              {/* The card is one real link, so it can be middle-clicked or
                  opened in a new tab. Its name is the project's title; the
                  rest of the card is still read as its content. */}
              <ProgressLink
                href={`/projects/${project.slug}`}
                aria-labelledby={`project-title-${project.id}`}
                className="group border-border-subtle hover:border-accent focus-visible:border-accent rounded-card flex h-full flex-col overflow-hidden border p-6 transition-colors duration-150 focus-visible:outline-none"
              >
                <ProjectThumb
                  slug={project.slug}
                  image={project.project_image}
                  blur={project.image_blur}
                  name={project.project_name}
                />

                <h3
                  id={`project-title-${project.id}`}
                  className="text-text-primary text-h3 mb-3 line-clamp-2 font-semibold"
                >
                  {project.project_name}
                </h3>

                {/* Tech stack pills — quick-scan metadata, high in the hierarchy */}
                <ProjectStack projectStack={project.project_stack} limit={4} />

                {/* Card Description (rendered on the server), clamped for a
                    consistent, skimmable card height. The wrapper takes the
                    card's spare height, not the clamped box: a line-clamp box
                    stretched past 3 lines shows the text below its ellipsis.
                    It also keeps the preview an only child: a server element
                    among siblings here makes React warn about a missing key. */}
                <div className="flex-1">{project.preview}</div>

                {/* Footer: says where the card goes */}
                <span className="border-border-subtle text-accent -mx-6 mt-4 flex items-center gap-1.5 border-t px-6 pt-4 text-sm font-semibold underline-offset-4 group-hover:underline">
                  View case study
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                </span>
              </ProgressLink>
            </RevealItem>
          ))}
        </div>

        {/* Show more buttons */}
        <ShowMoreButtons
          canShowMore={canShowMore}
          canShowLess={canShowLess}
          handleShowLess={handleShowLess}
          handleShowMore={handleShowMore}
          shown={visibleCount}
          total={projects?.length}
          label={COUNT_LABEL}
        />

        {!projects?.length && (
          <EmptyState
            command="ls ~/projects"
            failed={!projects}
            emptyMessage="No projects published yet."
          />
        )}
      </div>
    </>
  );
};

export default ProjectsWrapper;
