import profile_photo from "../public/profile3.webp";
import github_avatar from "../public/profile1.webp";
import {
  AzureIcon,
  FacebookIcon,
  GitHubIcon,
  GitIcon,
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
