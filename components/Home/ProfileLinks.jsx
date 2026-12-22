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
import ProfilePhoto from "./ProfilePhoto";

const buttonClass =
  "text-text-muted hover:bg-surface-raised hover:text-text-primary rounded-control flex h-10 w-10 cursor-pointer items-center justify-center transition-colors";
const iconClass = "h-5.5 w-5.5";

const openMail = () => {
  window.location.href = `mailto:${EMAIL}`;
};

/**
 * How to reach me, shared by the hero and the footer: icon links to copy my
 * email, résumé, LinkedIn and GitHub, then my photo (see ProfilePhoto). Icon
 * only, named by their tooltips and labels. Email copies rather than opening
 * a mail app, which many visitors don't have set up; the toast offers the app
 * too.
 */
const ProfileLinks = ({ tooltipSide = "bottom", className = "" }) => {
  const toast = useToast();

  const copyEmail = async () => {
    try {
      await copyText(EMAIL);
      toast.success(EMAIL, {
        id: "copy-email",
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
    <div className={`flex items-center gap-3 ${className}`}>
      <ul aria-label="Contact and profiles" className="flex gap-1">
        {items.map(({ label, icon, onClick, href, external }) => (
          <li key={label} className="flex">
            <Tooltip label={label} side={tooltipSide}>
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
      <span aria-hidden="true" className="bg-border-subtle h-6 w-px" />
      <ProfilePhoto tooltipSide={tooltipSide} />
    </div>
  );
};

export default ProfileLinks;
