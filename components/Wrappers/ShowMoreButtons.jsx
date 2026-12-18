/**
 * Show less / Show more, with how many items are showing between them.
 * `shown` and `total` are optional; `label` is the [singular, plural] noun
 * the count is read with.
 */
const ShowMoreButtons = ({
  canShowMore,
  canShowLess,
  handleShowMore,
  handleShowLess,
  shown,
  total,
  label = ["item", "items"],
}) => {
  if (!canShowLess && !canShowMore) return null;

  return (
    // Three columns so the count stays centred whichever buttons show.
    <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
      <div>
        {canShowLess && (
          <button
            onClick={handleShowLess}
            className="border-border-subtle text-text-muted hover:bg-surface-raised rounded-control border px-5 py-2 text-sm font-semibold transition-colors"
          >
            Show less
          </button>
        )}
      </div>

      {/* Polite, so a screen reader hears the new count after each click. */}
      <p
        aria-live="polite"
        className="text-text-muted font-mono text-xs whitespace-nowrap sm:text-sm"
      >
        {total > 0 && (
          <>
            {/* "Showing" from sm up; phones keep it for screen readers only. */}
            <span className="max-sm:sr-only">Showing </span>
            <span className="text-text-primary">{shown}</span> of {total}
            <span className="sr-only">
              {" "}
              {total === 1 ? label[0] : label[1]}
            </span>
          </>
        )}
      </p>

      <div className="justify-self-end">
        {canShowMore && (
          <button
            onClick={handleShowMore}
            className="border-accent text-accent hover:bg-accent/10 rounded-control border px-5 py-2 text-sm font-semibold transition-colors"
          >
            Show more...
          </button>
        )}
      </div>
    </div>
  );
};

export default ShowMoreButtons;
