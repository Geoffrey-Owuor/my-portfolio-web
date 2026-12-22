"use client";

import { InstagramIcon, XIcon } from "../Icons/BrandIcons";
import { INSTAGRAM_URL, X_URL } from "@/utils/links";
import Tooltip from "../Modules/Tooltip";

const socials = [
  { label: "X", href: X_URL, Icon: XIcon },
  { label: "Instagram", href: INSTAGRAM_URL, Icon: InstagramIcon },
];

// My personal accounts, smaller than the contact and profile icons beside
// them (ProfileLinks), which come first.
const FooterSocials = () => (
  <ul aria-label="Social media" className="flex items-center">
    {socials.map(({ label, href, Icon }) => (
      <li key={label} className="flex">
        <Tooltip label={label} side="top">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className="text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control flex h-8 w-8 items-center justify-center transition-colors"
          >
            <Icon className="h-3.5 w-3.5" />
          </a>
        </Tooltip>
      </li>
    ))}
  </ul>
);

export default FooterSocials;
