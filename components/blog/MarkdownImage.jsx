import FadeInImage from "../Modules/FadeInImage";

// Narrower than this is a badge or an icon, which may sit in a line of text.
const SMALL = 320;

// An image in a post's text. With a `preview` ({ blur, width, height }, made
// when the post was saved) its space is held and its blur shows until it
// loads; without one it's a plain image.
const MarkdownImage = ({ src, alt = "", title, width, height, preview }) => {
  if (!preview || preview.width < SMALL || width || height) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- of unknown size, or small already
      <img
        src={src}
        alt={alt}
        title={title}
        width={width ?? (height ? undefined : preview?.width)}
        height={height ?? (width ? undefined : preview?.height)}
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <span
      title={title}
      className="not-prose rounded-card bg-surface-raised relative my-8 block overflow-hidden"
      style={{
        aspectRatio: `${preview.width} / ${preview.height}`,
        maxWidth: preview.width,
      }}
    >
      <FadeInImage
        src={src}
        alt={alt}
        blur={preview.blur}
        sizes="(max-width: 768px) 100vw, 768px"
        placeholder={
          <span className="text-text-muted bg-surface-raised bg-hatch absolute inset-0 flex items-center justify-center p-4 text-center text-sm">
            {alt && (
              <span className="bg-surface-raised rounded-chip px-2 py-1">
                {alt}
              </span>
            )}
          </span>
        }
      />
    </span>
  );
};

export default MarkdownImage;
