// Fills its (positioned) parent where a project has no screenshot, or its
// screenshot failed to load: the hatching of the bands between sections, as
// on blog cards, with the project's path.
const ProjectPlaceholder = ({ slug }) => (
  <div className="text-text-muted bg-surface-raised bg-hatch absolute inset-0 flex items-center justify-center font-mono text-xs">
    <span className="bg-surface-raised rounded-chip mx-4 truncate px-2 py-1">
      ~/projects/{slug}
    </span>
  </div>
);

export default ProjectPlaceholder;
