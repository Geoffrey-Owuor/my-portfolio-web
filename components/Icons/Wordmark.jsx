import JMark from "./JMark";

// "Jeff" with the favicon as its J. The J is half a capital taller than the
// text and hangs below the baseline by that much. `cap` keeps the proportion
// in every font the switcher offers; the `em` values are for browsers without
// it. The negative bottom margin does the hanging, so the line's height and
// the text's position are the same as without the image.
// DM Mono has no semibold, so synthesis is off to stop the browser smearing it.
const Wordmark = () => (
  <span className="text-text-primary font-mono text-[17px] font-semibold whitespace-nowrap [font-synthesis-weight:none]">
    <span className="sr-only">Jeff</span>
    <span aria-hidden="true">
      <JMark className="mr-px -mb-[0.35em] inline h-[1.05em] w-auto max-w-none align-baseline supports-[height:1cap]:-mb-[0.5cap] supports-[height:1cap]:h-[1.5cap]" />
      eff
    </span>
  </span>
);

export default Wordmark;
