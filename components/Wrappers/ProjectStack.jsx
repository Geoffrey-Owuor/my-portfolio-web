// `className` adds to the row, e.g. justify-end so wrapped rows line up right.
const ProjectStack = ({ projectStack, limit, className = "" }) => {
  // Turn the stack string into an array
  const stackArray = projectStack.split(",").map((s) => s.trim());
  const visibleStack = limit ? stackArray.slice(0, limit) : stackArray;
  const remaining = limit ? stackArray.length - visibleStack.length : 0;

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {visibleStack.map((stack, index) => (
        <div
          key={index}
          className="bg-accent/10 text-accent rounded-chip px-2.5 py-0.5 font-mono text-sm text-nowrap"
        >
          {stack}
        </div>
      ))}
      {remaining > 0 && (
        <div className="text-text-muted border-border-subtle rounded-chip border px-2.5 py-0.5 font-mono text-sm text-nowrap">
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default ProjectStack;
