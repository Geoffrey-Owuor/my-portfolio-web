import { IconTiles } from "./IconPattern";

// Fills its (positioned, clipped) parent where a project or post has no image,
// or its image failed to load: the login page's icons, drawn stronger since
// here they are the picture. `label` is set over them in mono, and `seed`
// (the slug) shifts them, so each card differs a little. All spans, as
// FadeInImage needs.
const ImagePlaceholder = ({ label, seed }) => (
  <span className="bg-surface-raised text-text-muted absolute inset-0 flex items-center justify-center">
    <IconTiles seed={seed} className="opacity-45" />
    {label && (
      <span className="border-border-subtle bg-surface rounded-chip relative mx-4 truncate border px-2 py-1 font-mono text-xs">
        {label}
      </span>
    )}
  </span>
);

export default ImagePlaceholder;
