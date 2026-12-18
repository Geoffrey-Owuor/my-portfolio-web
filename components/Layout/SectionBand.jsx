// The band between homepage sections: two hairlines a rail's width apart
// (16px), hatched between, running to the window's edges with a 2×2 block of
// nodes on each rail from lg up. In flow, at content width: the hatch and the
// lines bleed out from it, and the nodes sit on the rails' borders.
//
// At the top of a section it cancels the section's top padding and adds the
// same space below itself, so the band → title gap matches the previous
// section's content → band gap. The hero ends on one (its bot sits on it),
// so Skills has none.
const SectionBand = ({ className = "", position = "top" }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none relative h-4 ${
      position === "top" ? "-mt-section mb-section" : ""
    } ${className}`}
  >
    <span className="border-border-rule bg-surface bg-hatch absolute inset-x-[calc(50%-50vw)] inset-y-0 border-y" />
    <span className="rail-nodes-y absolute inset-0 border-y border-transparent lg:inset-x-[calc(var(--rail-inset)*-1)]" />
  </div>
);

export default SectionBand;
