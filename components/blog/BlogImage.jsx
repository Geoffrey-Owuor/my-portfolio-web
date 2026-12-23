import FadeInImage from "../Modules/FadeInImage";

// Where a post has no image, or its image failed to load: the hatching of the
// bands between sections.
const BlogPlaceholder = () => (
  <span className="bg-surface-raised bg-hatch absolute inset-0 block" />
);

// A post's own image, filling its (positioned, clipped) parent. It only
// illustrates the title beside it, so it has no alternative text.
const BlogImage = ({ src, preview, ...image }) =>
  src ? (
    <FadeInImage
      {...image}
      src={src}
      blur={preview?.blur}
      placeholder={<BlogPlaceholder />}
    />
  ) : (
    <BlogPlaceholder />
  );

export default BlogImage;
