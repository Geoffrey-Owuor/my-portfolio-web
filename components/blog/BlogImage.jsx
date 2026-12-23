import FadeInImage from "../Modules/FadeInImage";
import ImagePlaceholder from "../Modules/ImagePlaceholder";

// A post's own image, filling its (positioned, clipped) parent. It only
// illustrates the title beside it, so it has no alternative text. `slug`
// places the placeholder's icons.
const BlogImage = ({ src, preview, slug, ...image }) =>
  src ? (
    <FadeInImage
      {...image}
      src={src}
      blur={preview?.blur}
      placeholder={<ImagePlaceholder seed={slug} />}
    />
  ) : (
    <ImagePlaceholder seed={slug} />
  );

export default BlogImage;
