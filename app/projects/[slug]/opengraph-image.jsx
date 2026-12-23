import { getCachedProjects } from "@/cache/CachedData";
import {
  cardPicture,
  EDITABLE_CARD,
  OG_CONTENT_TYPE,
  OG_SIZE,
  pageCard,
} from "@/lib/OgCard";
import { readProjectImageBytes } from "@/lib/ProjectImages";
import { SITE_NAME } from "@/utils/metadata";

// Each project's social preview: its name and stack beside its screenshot,
// or on their own when it has none.
export const alt = `A project by ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const MAX_TAGS = 5;

export default async function ProjectCard({ params }) {
  const { slug } = await params;
  // The cached list already holds every name, so no extra query.
  const project = (await getCachedProjects())?.find((p) => p.slug === slug);

  const bytes = await readProjectImageBytes(project?.project_image);

  return pageCard(
    {
      path: "~/projects",
      title: project?.project_name ?? "Projects",
      tags: (project?.project_stack ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, MAX_TAGS),
      picture:
        bytes && (await cardPicture(bytes, { height: 250, position: "top" })),
    },
    EDITABLE_CARD,
  );
}
