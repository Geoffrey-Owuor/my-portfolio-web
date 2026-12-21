import profile_photo from "../public/profile3.webp";
import github_avatar from "../public/profile1.webp";
import {
  AzureIcon,
  FacebookIcon,
  GitHubIcon,
  GitIcon,
  InstagramIcon,
  JavaScriptIcon,
  LinkedInIcon,
  MySQLIcon,
  NextjsIcon,
  NodejsIcon,
  PostgreSQLIcon,
  PythonIcon,
  ReactIcon,
  TailwindIcon,
  TypeScriptIcon,
  VercelIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/Icons/BrandIcons";
import { GITHUB_URL, LINKEDIN_URL } from "@/utils/links";

export const assets = {
  profile_photo,
  github_avatar,
};

// The Skills section's logos, keyed by the ids in utils/skills.js (stored in
// skills.icon).
export const skillIcons = {
  react: ReactIcon,
  nextjs: NextjsIcon,
  typescript: TypeScriptIcon,
  javascript: JavaScriptIcon,
  tailwind: TailwindIcon,
  nodejs: NodejsIcon,
  postgresql: PostgreSQLIcon,
  mysql: MySQLIcon,
  azure: AzureIcon,
  vercel: VercelIcon,
  git: GitIcon,
  python: PythonIcon,
};

export const shareIcons = {
  twitterLink: XIcon,
  linkedinLink: LinkedInIcon,
  facebookLink: FacebookIcon,
  whatsappLink: WhatsAppIcon,
};

export const socials = {
  twitterLogo: {
    link: "https://x.com/OwuorOkinyi22?t=MJ00GFR3LOn0aZi1zCO6wQ&s=08",
    icon: XIcon,
  },
  instagramLogo: {
    link: "https://www.instagram.com/geoffreyowuor22?igsh=MWF4MTF4Y2FubDR1dg==",
    icon: InstagramIcon,
  },
  githubLogo: {
    link: GITHUB_URL,
    icon: GitHubIcon,
  },
  linkedinLogo: {
    link: LINKEDIN_URL,
    icon: LinkedInIcon,
  },
};
