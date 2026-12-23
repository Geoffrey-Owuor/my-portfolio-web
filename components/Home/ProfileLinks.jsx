"use client";

import Tooltip from "../Modules/Tooltip";
import ProfileLink, { profileItems } from "./ProfileLink";
import ProfilePhoto from "./ProfilePhoto";

/**
 * How to reach me, shared by the hero and the footer: icon links to copy my
 * email, résumé, LinkedIn and GitHub, then my photo (see ProfilePhoto). Icon
 * only, named by their tooltips and labels.
 */
const ProfileLinks = ({ tooltipSide = "bottom", className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <ul aria-label="Contact and profiles" className="flex gap-1">
      {profileItems.map((item) => (
        <li key={item.label} className="flex">
          <Tooltip label={item.label} side={tooltipSide}>
            <ProfileLink
              item={item}
              className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control flex h-10 w-10 cursor-pointer items-center justify-center transition-colors"
            >
              <item.Icon className="h-5.5 w-5.5" />
            </ProfileLink>
          </Tooltip>
        </li>
      ))}
    </ul>
    <span aria-hidden="true" className="bg-border-subtle h-6 w-px" />
    <ProfilePhoto tooltipSide={tooltipSide} />
  </div>
);

export default ProfileLinks;
