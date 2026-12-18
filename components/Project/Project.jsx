import Image from "next/image";
import { ExternalLink, ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { highlightPlugin } from "@/utils/rehypeHighlight";
import { rehypeBlogAnchors } from "@/utils/markdownPlugins";
import { extractHeadings } from "@/utils/blogHeadings";
import { ProgressLink } from "../Modules/RouteProgress";
import TableOfContents, {
  MobileTableOfContents,
} from "../Modules/TableOfContents";
import ProjectStack from "../Wrappers/ProjectStack";
import ProjectNav from "./ProjectNav";
import { headingComponents } from "../blog/MarkdownContent";

// The screenshots' shared shape; h-auto lets each keep its exact proportions.
const PREVIEW_WIDTH = 1792;
const PREVIEW_HEIGHT = 830;

// The entrance is CSS, like the hero's: everything here is visible on first
// paint, so it must not wait for hydration to appear. Each block rises in turn.
const rise = "motion-safe:animate-hero-rise";

// The sidebar's headings, styled like the table of contents' own.
const sidebarLabel =
  "text-text-muted border-border-subtle mb-4 border-b-2 pb-2 text-sm font-bold tracking-wider uppercase";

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
// highlighting libraries.
const Project = ({ projectInfo }) => {
  const project = projectInfo[0];

  // One set of ids for the README's headings and the table of contents.
  const headings = extractHeadings(project.project_description);
  const idsByOffset = new Map(headings.map((h) => [h.offset, h.id]));

  return (
    <section className="container-page py-8">
      <div>
        {/* Breadcrumb + Back */}
        <div className={rise}>
          <p className="text-text-muted mb-3 font-mono text-xs">
            ~/projects/{project.id}
          </p>
          <ProgressLink
            href="/#projects"
            className="group text-text-muted hover:text-accent inline-flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
            Back to projects
          </ProgressLink>
        </div>

        {/* Title */}
        <h1
          className={`text-text-primary text-h1 mt-8 font-semibold [--hero-delay:80ms] ${rise}`}
        >
          {project.project_name}
        </h1>

        {/* Stack + repository link. From lg up they move to the sidebar
            beside the README. */}
        <div
          className={`mt-5 flex flex-col gap-4 [--hero-delay:160ms] sm:flex-row sm:items-center sm:justify-between lg:hidden ${rise}`}
        >
          <ProjectStack projectStack={project.project_stack} />
          {project.project_link && <RepoLink project={project} />}
        </div>

        {/* The preview and README at the blog's reading width (about 72
            characters a line), with a sidebar from lg up: the stack and
            repository link, then the README's headings, which stay in view
            while reading. */}
        <div
          className={`mt-10 flex justify-between gap-10 [--hero-delay:240ms] xl:gap-16 ${rise}`}
        >
          <div className="w-full max-w-3xl min-w-0">
            {/* Preview pane */}
            {project.project_image && (
              <div className="border-border-subtle bg-surface rounded-card mb-6 overflow-hidden border">
                <div className="border-border-subtle text-text-muted flex items-center gap-2 border-b px-4 py-2.5 font-mono text-xs">
                  <span className="text-accent" aria-hidden="true">
                    ●
                  </span>
                  preview.png
                </div>
                <Image
                  src={project.project_image}
                  alt={`${project.project_name} preview`}
                  width={PREVIEW_WIDTH}
                  height={PREVIEW_HEIGHT}
                  className="h-auto w-full object-cover"
                  sizes="(max-width: 1023px) 100vw, 768px"
                  priority
                />
              </div>
            )}

            <MobileTableOfContents headings={headings} />

            <div className="border-border-subtle bg-surface rounded-card overflow-hidden border">
              <div className="border-border-subtle text-text-muted flex items-center gap-2 border-b px-4 py-2.5 font-mono text-xs">
                <span className="text-accent" aria-hidden="true">
                  ●
                </span>
                README.md
              </div>
              <div className="prose dark:prose-invert prose-img:rounded-card prose-headings:font-semibold prose-headings:scroll-mt-6 prose-a:text-accent max-w-none px-6 py-8 wrap-break-word">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[
                    highlightPlugin,
                    [rehypeBlogAnchors, { idsByOffset }],
                  ]}
                  components={headingComponents}
                >
                  {project.project_description}
                </ReactMarkdown>
              </div>
            </div>
          </div>

          <aside
            aria-label="Project details"
            className="hidden w-70 shrink-0 flex-col gap-8 lg:flex"
          >
            <div>
              <p className={sidebarLabel}>Built with</p>
              <ProjectStack projectStack={project.project_stack} />
              {project.project_link && (
                <div className="mt-6">
                  <RepoLink project={project} />
                </div>
              )}
            </div>
            <TableOfContents headings={headings} />
          </aside>
        </div>

        {/* Neighbouring projects — keeps the reader inside the case studies
            instead of bouncing back to the grid between each one. */}
        <div className={`[--hero-delay:320ms] ${rise}`}>
          <div className="bg-border-subtle mt-10 h-px" />
          <ProjectNav project={project} />
        </div>
      </div>
    </section>
  );
};

export default Project;
