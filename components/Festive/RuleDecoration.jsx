import DiyaRow from "./DiyaRow";
import FairyLights from "./FairyLights";

// What dresses a ruled line: lights hang from it, diyas stand on it. Takes no
// space, and goes straight after the line's element.
const RuleDecoration = ({ kind, paused = false, bot = true }) => {
  if (!kind) return null;
  return (
    <div className="relative">
      {kind === "lights" && <FairyLights paused={paused} />}
      {kind === "diyas" && <DiyaRow paused={paused} bot={bot} />}
    </div>
  );
};

export default RuleDecoration;
