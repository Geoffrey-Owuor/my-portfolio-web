"use client";

import {
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  ResumeIcon,
} from "../Icons/BrandIcons";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/utils/links";
import { useCopyEmail } from "@/hooks/useCopyEmail";
import { ProgressLink } from "../Modules/RouteProgress";

// How to reach me, in display order: the one list behind the hero and footer
// icons (ProfileLinks), the navbar's ContactMenu and the mobile drawer.
// `caption` is a shorter label for tight spaces. An item with no `href`
// copies my email.
export const profileItems = [
  { label: "Copy email address", caption: "Copy email", Icon: MailIcon },
  { label: "Résumé", Icon: ResumeIcon, href: RESUME_URL },
  { label: "LinkedIn", Icon: LinkedInIcon, href: LINKEDIN_URL, external: true },
  { label: "GitHub", Icon: GitHubIcon, href: GITHUB_URL, external: true },
];

/**
 * The control for one of `profileItems`: a button for the email, a link for
 * the rest. It brings the behaviour and the accessible name; the caller
 * brings the look. `onClick` runs as well, e.g. to close a menu.
 */
const ProfileLink = ({ item, onClick, children, ...props }) => {
  const copyEmail = useCopyEmail();
  const { label, href, external } = item;

  if (!href) {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={(e) => {
          onClick?.(e);
          copyEmail();
        }}
        {...props}
      >
        {children}
      </button>
    );
  }

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label} (opens in a new tab)`}
        onClick={onClick}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <ProgressLink href={href} aria-label={label} onClick={onClick} {...props}>
      {children}
    </ProgressLink>
  );
};

export default ProfileLink;
