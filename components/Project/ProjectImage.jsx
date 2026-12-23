import FadeInImage from "../Modules/FadeInImage";
import ProjectPlaceholder from "./ProjectPlaceholder";

// A project's screenshot, filling its (positioned, clipped) parent and
// cropped from the top.
const ProjectImage = ({ slug, ...image }) => (
  <FadeInImage
    {...image}
    position="top"
    placeholder={<ProjectPlaceholder slug={slug} />}
  />
);

export default ProjectImage;
