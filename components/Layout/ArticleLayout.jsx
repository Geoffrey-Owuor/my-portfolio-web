import { ArrowLeft } from "lucide-react";
import { ProgressLink } from "../Modules/RouteProgress";

// The entrance is CSS, like the hero's: everything here is visible on first
// paint, so it must not wait for hydration to appear. Each block rises in turn.
const rise = "motion-safe:animate-hero-rise";

/**
 * The shared frame of a blog post and a project page, three areas between
 * full-width rules:
 *   - the header: `~/path`, a back link, the title and its `meta`, centred
 *     between the navbar's border and its own rule;
 *   - the body: the article at the reading width (about 72 characters a
 *     line), with the `aside` (the table of contents) beside it from lg up,
 *     both starting at the same height;
 *   - the neighbours (`footer`): centred between their rule and the site
 *     footer's (whose own py-8 puts its rule 2rem down).
 */
const ArticleLayout = ({
  path,
  backHref,
  backLabel,
  title,
  meta,
  aside,
  footer,
  children,
}) => (
  <div className="container-page">
    <header className="rule-full py-section">
      <div className={rise}>
        <p className="text-text-muted truncate font-mono text-xs">~/{path}</p>
        <ProgressLink
          href={backHref}
          className="group text-text-muted hover:text-text-primary mt-3 inline-flex items-center gap-1.5 font-mono text-sm transition-colors duration-150"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden
          />
          {backLabel}
        </ProgressLink>
      </div>

      <h1
        className={`text-text-primary text-h1 mt-6 font-semibold [--hero-delay:80ms] ${rise}`}
      >
        {title}
      </h1>

      {meta && (
        <div className={`mt-4 [--hero-delay:160ms] ${rise}`}>{meta}</div>
      )}
    </header>

    <div
      className={`py-section flex justify-between gap-10 [--hero-delay:240ms] xl:gap-16 ${rise}`}
    >
      <article className="w-full max-w-3xl min-w-0">{children}</article>
      {aside}
    </div>

    {footer && (
      <div className={`[--hero-delay:320ms] ${rise}`}>
        <div className="border-border-rule bleed-full h-px border-t" />
        <div className="pt-section pb-[calc(var(--spacing-section)-2rem)]">
          {footer}
        </div>
      </div>
    )}
  </div>
);

export default ArticleLayout;
