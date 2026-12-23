import ImagePlaceholder from "../Modules/ImagePlaceholder";

// Stands in for a project's screenshot, with the project's path on it.
const ProjectPlaceholder = ({ slug }) => (
  <ImagePlaceholder label={`~/projects/${slug}`} seed={slug} />
);

export default ProjectPlaceholder;
