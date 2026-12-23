"use client";
import { useRef, useState } from "react";
import { useCollapseOut } from "@/hooks/useCollapseOut";
import ProjectStack from "./ProjectStack";
import ShowMoreButtons from "./ShowMoreButtons";
import ContentCard, { CARD_IMAGE_SIZES } from "../Modules/ContentCard";
import ProjectImage from "../Project/ProjectImage";
import ProjectPlaceholder from "../Project/ProjectPlaceholder";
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
              <ContentCard
                href={`/projects/${project.slug}`}
                name={project.project_name}
                action="View case study"
                media={
                  project.project_image ? (
                    <ProjectImage
                      src={project.project_image}
                      blur={project.image_blur}
                      slug={project.slug}
                      alt={`${project.project_name} preview`}
                      sizes={CARD_IMAGE_SIZES}
                    />
                  ) : (
                    <ProjectPlaceholder slug={project.slug} />
                  )
                }
                meta={
                  <ProjectStack
                    projectStack={project.project_stack}
                    limit={4}
                  />
                }
                description={project.preview}
              />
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
