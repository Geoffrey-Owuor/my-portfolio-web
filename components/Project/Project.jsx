import { ExternalLink } from "lucide-react";
import { extractHeadings } from "@/utils/blogHeadings";
import { SITE_URL } from "@/utils/metadata";
import ArticleLayout from "../Layout/ArticleLayout";
import ShareLinks from "../Modules/ShareLinks";
import TableOfContents, {
  MobileTableOfContents,
} from "../Modules/TableOfContents";
import ProjectStack from "../Wrappers/ProjectStack";
import ProjectImage from "./ProjectImage";
import ProjectNav from "./ProjectNav";
import MarkdownContent from "../blog/MarkdownContent";

// The usual screenshot's shape, for an image whose own size isn't recorded.
const PREVIEW_WIDTH = 1792;
const PREVIEW_HEIGHT = 830;

// A meta item in the header: a soft pill, without the border of the share
// buttons, so it reads as part of the line; the prompt and the arrow mark it
// as the way out to the code.
const RepoLink = ({ project }) => (
  <a
    href={project.project_link}
    target="_blank"
    rel="noopener noreferrer"
    className="bg-surface-raised text-text-primary hover:text-accent focus-visible:outline-accent rounded-control inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-sm font-medium transition-colors"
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
      title={project.project_name}
      meta={[
        <ProjectStack key="stack" projectStack={project.project_stack} />,
        project.project_link && <RepoLink key="repo" project={project} />,
      ]}
      actions={
        <ShareLinks
          url={`${SITE_URL}/projects/${project.slug}`}
          title={project.project_name}
        />
      }
      aside={<TableOfContents headings={headings} />}
      // Neighbouring projects keep the reader inside the case studies
      // instead of bouncing back to the grid between each one.
      footer={<ProjectNav project={project} />}
    >
      {project.project_image && (
        // Holds the screenshot's exact shape, so the text below never moves.
        <div
          className="rounded-card bg-surface-raised relative mb-8 overflow-hidden sm:mb-12"
          style={{
            aspectRatio: `${project.image_width ?? PREVIEW_WIDTH} / ${project.image_height ?? PREVIEW_HEIGHT}`,
          }}
        >
          <ProjectImage
            src={project.project_image}
            blur={project.image_blur}
            slug={project.slug}
            alt={`${project.project_name} preview`}
            sizes="(max-width: 1023px) 100vw, 768px"
            priority
          />
        </div>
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
