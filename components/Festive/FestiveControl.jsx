"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import Tooltip from "../Modules/Tooltip";

const ACTIONS = {
  pause: { label: "Pause festive effect", icon: Pause },
  play: { label: "Play festive effect", icon: Play },
  replay: { label: "Replay festive effect", icon: RotateCcw },
};

// The visitor's control over the festive effect: pause or resume one that
// keeps moving, or replay one that plays once.
const FestiveControl = ({ action, onClick, className = "" }) => {
  const { label, icon: Icon } = ACTIONS[action];
  return (
    <Tooltip label={label} side="top" align="end">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className={`border-border-subtle bg-surface text-text-muted hover:border-accent hover:text-accent rounded-control animate-hero-settle flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors ${className}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </button>
    </Tooltip>
  );
};

export default FestiveControl;
