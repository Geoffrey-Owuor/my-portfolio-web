import { Fragment } from "react";

// The entrance is CSS, like the hero's: everything here is visible on first
// paint, so it must not wait for hydration to appear. Each block rises in turn.
const rise = "motion-safe:animate-hero-rise";

/**
 * The shared frame of a blog post and a project page, three areas between
 * full-width rules:
 *   - the header: the title over one line of `meta` items, joined by `|`
 *     from sm (below it they wrap, and the gaps part them),
 *     with the `actions` (share links) at its right end, wrapping under it
 *     on phones; centred between the navbar's border and its own rule (the
 *     way back is the navbar's back button);
 *   - the body: the article at the reading width (about 72 characters a
 *     line), with the `aside` (the table of contents) beside it from lg up,
 *     both starting at the same height;
 *   - the neighbours (`footer`): centred between their rule and the site
 *     footer's (whose own py-8 puts its rule 2rem down).
 */
const ArticleLayout = ({
  title,
  meta = [],
  actions,
  aside,
  footer,
  children,
}) => (
  <div className="container-page">
    <header className="rule-full py-6 md:py-8">
      <h1 className={`text-text-primary text-h1 font-semibold ${rise}`}>
        {title}
      </h1>

      <div
        className={`text-text-muted mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm [--hero-delay:80ms] ${rise}`}
      >
        {meta.filter(Boolean).map((item, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="text-text-muted/50 hidden sm:inline"
              >
                |
              </span>
            )}
            {item}
          </Fragment>
        ))}
        {actions && (
          <div className="w-full sm:ml-auto sm:w-auto">{actions}</div>
        )}
      </div>
    </header>

    <div
      className={`py-section flex justify-between gap-10 [--hero-delay:160ms] xl:gap-16 ${rise}`}
    >
      <article className="w-full max-w-3xl min-w-0">{children}</article>
      {aside}
    </div>

    {footer && (
      <div className={`[--hero-delay:240ms] ${rise}`}>
        <div className="border-border-rule bleed-full h-px border-t" />
        <div className="pt-section pb-[calc(var(--spacing-section)-2rem)]">
          {footer}
        </div>
      </div>
    )}
  </div>
);

export default ArticleLayout;
