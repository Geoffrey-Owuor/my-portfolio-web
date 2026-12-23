// Other sites whose images go through the image optimizer: resized for the
// screen and sent as AVIF or WebP. A short list, because a host allowed here
// can be used by anyone to resize its images on our account. Images from
// anywhere else load straight from their own site. Also read by
// next.config.mjs.
export const OPTIMIZED_HOSTS = ["images.unsplash.com"];

export const isOptimizable = (src) =>
  !/^https?:/i.test(src) ||
  (src.startsWith("https://") &&
    URL.canParse(src) &&
    OPTIMIZED_HOSTS.includes(new URL(src).host));
