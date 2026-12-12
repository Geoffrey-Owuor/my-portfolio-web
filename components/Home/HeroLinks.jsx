"use client";

import { Mail } from "lucide-react";
import {
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  ResumeIcon,
} from "../Icons/BrandIcons";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/utils/links";
import { copyText } from "@/utils/copyText";
import { useToast } from "../Modules/Toaster";
import { ProgressLink } from "../Modules/RouteProgress";
import Tooltip from "../Modules/Tooltip";

// Hovered like the footer's social links.
const buttonClass =
  "text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control flex h-10 w-10 cursor-pointer items-center justify-center transition-colors";
const iconClass = "h-5.5 w-5.5";

const openMail = () => {
  window.location.href = `mailto:${EMAIL}`;
};

/**
 * The hero's icon links: copy my email, résumé, LinkedIn, GitHub. Icon only,
 * named by their tooltips and labels. Email copies rather than opening a mail
 * app, which many visitors don't have set up; the toast offers the app too.
 */
const HeroLinks = ({ className = "" }) => {
  const toast = useToast();

  const copyEmail = async () => {
    try {
      await copyText(EMAIL);
      toast.success(EMAIL, {
        id: "hero-email",
        title: "Email address copied",
        action: { label: "Open mail app", icon: Mail, onClick: openMail },
      });
    } catch {
      openMail();
    }
  };

  const items = [
    {
      label: "Copy email address",
      icon: <MailIcon className={iconClass} />,
      onClick: copyEmail,
    },
    {
      label: "Résumé",
      icon: <ResumeIcon className={iconClass} />,
      href: RESUME_URL,
    },
    {
      label: "LinkedIn",
      icon: <LinkedInIcon className={iconClass} />,
      href: LINKEDIN_URL,
      external: true,
    },
    {
      label: "GitHub",
      icon: <GitHubIcon className={iconClass} />,
      href: GITHUB_URL,
      external: true,
    },
  ];

  return (
    <ul
      aria-label="Contact and profiles"
      className={`-mx-2 flex gap-1 ${className}`}
    >
      {items.map(({ label, icon, onClick, href, external }) => (
        <li key={label} className="flex">
          <Tooltip label={label}>
            {onClick ? (
              <button
                type="button"
                onClick={onClick}
                aria-label={label}
                className={buttonClass}
              >
                {icon}
              </button>
            ) : external ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                className={buttonClass}
              >
                {icon}
              </a>
            ) : (
              <ProgressLink
                href={href}
                aria-label={label}
                className={buttonClass}
              >
                {icon}
              </ProgressLink>
            )}
          </Tooltip>
        </li>
      ))}
    </ul>
  );
};

export default HeroLinks;
