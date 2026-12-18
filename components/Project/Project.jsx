import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { extractHeadings } from "@/utils/blogHeadings";
import { SITE_URL } from "@/utils/metadata";
import ArticleLayout from "../Layout/ArticleLayout";
import ShareLinks from "../Modules/ShareLinks";
import TableOfContents, {
  MobileTableOfContents,
} from "../Modules/TableOfContents";
import ProjectStack from "../Wrappers/ProjectStack";
import ProjectNav from "./ProjectNav";
import MarkdownContent from "../blog/MarkdownContent";

// The screenshots' shared shape; h-auto lets each keep its exact proportions.
const PREVIEW_WIDTH = 1792;
const PREVIEW_HEIGHT = 830;

const RepoLink = ({ project }) => (
  <a
    href={project.project_link}
    target="_blank"
    rel="noopener noreferrer"
    className="border-border-subtle text-text-primary hover:border-accent hover:text-accent focus-visible:border-accent rounded-control inline-flex w-fit shrink-0 items-center gap-2 border px-4 py-2 font-mono text-sm font-medium transition-colors focus-visible:outline-none"
  >
    <span className="text-accent" aria-hidden="true">
      $
    </span>
    open --repo
    {/* The visible label stays the accessible name's start, so
        voice control can target it. */}
    <span className="sr-only">
      : {project.project_name} repository, opens in a new tab
    </span>
    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
  </a>
);

// Rendered on the server, so readers don't download the markdown and syntax
// highlighting libraries. Laid out like a blog post (ArticleLayout): the
// stack and repository link stand in for a post's meta row, and the README
// reads like a post.
const Project = ({ projectInfo }) => {
  const project = projectInfo[0];

  // One set of ids for the README's headings and the table of contents.
  const headings = extractHeadings(project.project_description);

  return (
    <ArticleLayout
      path={`projects/${project.id}`}
      backHref="/#projects"
      backLabel="back to projects"
      title={project.project_name}
      meta={
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <ProjectStack projectStack={project.project_stack} />
            {project.project_link && <RepoLink project={project} />}
          </div>
          <ShareLinks
            url={`${SITE_URL}/projects/${project.id}`}
            title={project.project_name}
            className="mt-6"
          />
        </>
      }
      aside={<TableOfContents headings={headings} />}
      // Neighbouring projects keep the reader inside the case studies
      // instead of bouncing back to the grid between each one.
      footer={<ProjectNav project={project} />}
    >
      {project.project_image && (
        <Image
          src={project.project_image}
          alt={`${project.project_name} preview`}
          width={PREVIEW_WIDTH}
          height={PREVIEW_HEIGHT}
          className="rounded-card mb-8 h-auto w-full object-cover sm:mb-12"
          sizes="(max-width: 1023px) 100vw, 768px"
          priority
        />
      )}

      <MobileTableOfContents headings={headings} />

      <MarkdownContent
        content={project.project_description}
        headings={headings}
      />
    </ArticleLayout>
  );
};

export default Project;
