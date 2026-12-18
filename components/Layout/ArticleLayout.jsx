// The entrance is CSS, like the hero's: everything here is visible on first
// paint, so it must not wait for hydration to appear. Each block rises in turn.
const rise = "motion-safe:animate-hero-rise";

/**
 * The shared frame of a blog post and a project page, three areas between
 * full-width rules:
 *   - the header: the title and its `meta`, centred between the navbar's
 *     border and its own rule (the way back is the navbar's back button);
 *   - the body: the article at the reading width (about 72 characters a
 *     line), with the `aside` (the table of contents) beside it from lg up,
 *     both starting at the same height;
 *   - the neighbours (`footer`): centred between their rule and the site
 *     footer's (whose own py-8 puts its rule 2rem down).
 */
const ArticleLayout = ({ title, meta, aside, footer, children }) => (
  <div className="container-page">
    <header className="rule-full py-section">
      <h1 className={`text-text-primary text-h1 font-semibold ${rise}`}>
        {title}
      </h1>

      {meta && <div className={`mt-4 [--hero-delay:80ms] ${rise}`}>{meta}</div>}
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
