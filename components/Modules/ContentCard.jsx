import { ArrowRight } from "lucide-react";
import { ProgressLink } from "./RouteProgress";

// `sizes` for a card's image in the listings' grid: one column, two from md,
// three from lg.
export const CARD_IMAGE_SIZES =
  "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px";

/**
 * The card for a project or a post in a grid: image, title, a row of details,
 * a short description and a link. ContentCardSkeleton mirrors it.
 *
 * - `name`: the title as plain text, for the link's accessible name.
 * - `title`: what to show instead of `name`, e.g. with a search highlighted.
 * - `heading`: the title's tag, to fit the page's outline.
 * - `media`: an image or placeholder that fills its positioned parent.
 * - `meta`: the row under the title.
 * - `description`: should clamp itself (line-clamp-3), for even heights.
 * - `action`: the link's text, e.g. "Read more".
 */
const ContentCard = ({
  href,
  name,
  title = name,
  heading: Heading = "h3",
  media,
  meta,
  description,
  action,
}) => (
  <article className="border-border-subtle group hover:border-accent has-[a:focus-visible]:border-accent rounded-card relative flex h-full flex-col overflow-hidden border transition-colors duration-150">
    <div className="border-border-subtle bg-surface-raised relative aspect-video overflow-hidden border-b">
      {/* Only a real image zooms, not a placeholder. */}
      <div className="absolute inset-0 transition-transform duration-500 ease-out motion-safe:group-hover:has-[img]:scale-[1.04]">
        {media}
      </div>
    </div>

    <div className="flex grow flex-col p-6">
      <Heading className="text-text-primary text-h3 mb-3 line-clamp-2 font-semibold">
        {title}
      </Heading>

      <div className="mb-4">{meta}</div>

      {/* The wrapper takes the card's spare height, not the clamped box: a
          line-clamp box stretched past 3 lines shows the text below its
          ellipsis. It also keeps the description an only child: a server
          element among siblings here makes React warn about a missing key. */}
      <div className="mb-6 grow">{description}</div>

      {/* The card's one link, stretched over the whole card by its ::after,
          so the card can be middle-clicked or opened in a new tab like any
          other link. */}
      <ProgressLink
        href={href}
        aria-label={`${action}: ${name}`}
        className="text-accent inline-flex w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-none"
      >
        {action}
        <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
      </ProgressLink>
    </div>
  </article>
);

export default ContentCard;
