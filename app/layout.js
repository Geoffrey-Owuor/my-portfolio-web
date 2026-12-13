import {
  DM_Sans,
  DM_Mono,
  Inter,
  Lora,
  Geist,
  Geist_Mono,
  JetBrains_Mono,
  Courier_Prime,
  Source_Serif_4,
  Source_Code_Pro,
} from "next/font/google";
import "../styles/globals.css";
import { Providers } from "@/components/Theme/Providers";
import NetworkStatus from "@/components/Modules/NetworkStatus";
import DeploymentWatcher from "@/components/Modules/DeploymentWatcher";
import { ToastProvider } from "@/components/Modules/Toaster";
import NavBar from "@/components/Home/NavBar";
import { RouteProgressProvider } from "@/components/Modules/RouteProgress";
import Footer from "@/components/Home/Footer";
import { THEME_COLORS } from "@/utils/themeColors";
import {
  RSS_ALTERNATES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/utils/metadata";
import {
  FONT_ORDER,
  FONT_STORAGE_KEY,
  FONT_STORAGE_VERSION,
  RENAMED_FONTS,
} from "@/store/useFontStore";

// Each family is exposed as an `--nf-*` variable, which globals.css wraps in
// the matching `--font-*` theme token (with a generic fallback stack). Weights
// are only listed for static fonts; the variable ones cover their full range
// in a single file.
//
// Only the default pairing (Inter + JetBrains Mono) is preloaded. The
// alternates stay declared, so the browser fetches one only once it's in use
// (a saved preference, or the font switcher's previews), instead of every
// page preloading all of them.
const geistSans = Geist({
  variable: "--nf-geistsans",
  subsets: ["latin"],
  preload: false,
});

const dmMono = DM_Mono({
  variable: "--nf-dm-mono",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500"],
});

const dmsans = DM_Sans({
  variable: "--nf-dmsans",
  subsets: ["latin"],
  preload: false,
});

const inter = Inter({
  variable: "--nf-inter",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--nf-lora",
  subsets: ["latin"],
  preload: false,
});

const sourceSerif = Source_Serif_4({
  variable: "--nf-sourceserif",
  subsets: ["latin"],
  preload: false,
});

// Mono counterparts for the fonts above (see the `--font-mono-active`
// indirection in globals.css) — swapped alongside the reading font so
// `font-mono` always matches whichever family is selected. Geist, DM Sans and
// Source Serif have official mono siblings; Inter and Lora don't, so they're
// paired with a stylistically-matching mono font instead.
const geistMono = Geist_Mono({
  variable: "--nf-geistmono",
  subsets: ["latin"],
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--nf-jetbrainsmono",
  subsets: ["latin"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--nf-sourcecodepro",
  subsets: ["latin"],
  preload: false,
});

const courierPrime = Courier_Prime({
  variable: "--nf-courierprime",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "700"],
});

// Applies the user's saved font preference before hydration to avoid a flash of the wrong font.
// Mirrors the store's migration: v0 preferences are ignored (the store resets
// them to the current default, so the CSS default applies instead), renamed
// fonts map to their replacement, and anything unknown is left to the default.
const fontInitScript = `(function(){try{var raw=localStorage.getItem(${JSON.stringify(
  FONT_STORAGE_KEY,
)});var saved=raw&&JSON.parse(raw);if(!saved||!(saved.version>=1&&saved.version<=${FONT_STORAGE_VERSION})||!saved.state)return;var font=saved.state.font;var renamed=${JSON.stringify(
  RENAMED_FONTS,
)};if(renamed.hasOwnProperty(font))font=renamed[font];if(${JSON.stringify(
  FONT_ORDER,
)}.indexOf(font)!==-1)document.documentElement.setAttribute("data-font",font);}catch(e){}})();`;

// Sets `--hairline` (styles/globals.css) to the width a 1px border really
// draws: browsers round border widths down to whole device pixels, so at a
// pixel ratio of 1.5 it's 1 device pixel (0.667px). Updated when the ratio
// changes (browser zoom, moving the window to another screen). Below a ratio
// of 1 the CSS default (1px) is kept.
const hairlineInitScript = `(function(){function s(){var d=window.devicePixelRatio||1;document.documentElement.style.setProperty("--hairline",(d>=1?Math.floor(d)/d:1)+"px");try{matchMedia("(resolution: "+d+"dppx)").addEventListener("change",s,{once:true})}catch(e){}}s()})();`;

// Browser/app title bar colour. These follow the OS until hydration;
// components/Theme/ThemeColor then repoints them at the site's own theme.
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },

  description: SITE_DESCRIPTION,

  applicationName: SITE_NAME,

  // No canonical here: it would be inherited by every child route. Indexable
  // pages set their own through pageMetadata().
  alternates: { types: RSS_ALTERNATES },

  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    // Preview images come from app/opengraph-image.jsx and app/twitter-image.jsx
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },

  manifest: "/manifest.json",

  // Proves ownership to Google Search Console; removing it unverifies the site.
  verification: { google: "NiBrgievzN1VlVZmMVXroSqS4iDjCUt9x-e3-AXq5l8" },

  authors: [{ name: "Geoffrey Owuor" }],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={` ${geistSans.variable} ${dmMono.variable} ${dmsans.variable} ${inter.variable} ${lora.variable} ${sourceSerif.variable} ${geistMono.variable} ${jetbrainsMono.variable} ${sourceCodePro.variable} ${courierPrime.variable} bg-surface antialiased`}
    >
      <head>
        <meta name="apple-mobile-web-app-title" content="Portfolio" />
        <script dangerouslySetInnerHTML={{ __html: fontInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: hairlineInitScript }} />
        {/* Scroll reveals are server-rendered at `opacity:0` and shown by
            framer once it hydrates. Without JavaScript nothing would ever
            reveal them, so show them outright. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      {/* The column layout pins the footer: a `flex-1` <main> soaks up any
          leftover height on short pages, while tall pages scroll the
          document as normal beneath the sticky header. */}
      <body className="flex min-h-dvh flex-col">
        <Providers>
          {/* The app's single notification system (see Modules/Toaster). */}
          <ToastProvider>
            <NetworkStatus />
            <DeploymentWatcher />

            {/* Owns the app-wide progress line; client navigations go through
              its `useProgressRouter()`/`ProgressLink` so the line tracks them. */}
            <RouteProgressProvider>
              {/* First stop for keyboard users: past the navbar's tabs. */}
              <a
                href="#main"
                className="bg-text-primary text-surface rounded-control z-progress sr-only px-4 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
              >
                Skip to content
              </a>
              <NavBar />
              {/* Hangs from the navbar's border, over it so it can cover the
                  line: the hero's photo tab is portalled in here (see
                  Home/HeroPhoto). Empty on other pages. */}
              <div
                id="header-tab"
                className="z-header-tab pointer-events-none sticky top-(--header-h) h-0"
              />
              {/* Everything below the navbar sits between two ruled rails
                  that hug the page column (see `page-rail` in
                  styles/globals.css). They only appear where the window
                  leaves room for them beside the column. */}
              <div className="relative flex flex-1 flex-col">
                <div
                  aria-hidden="true"
                  className="page-rail page-rail-left ruler-y"
                />
                <div
                  aria-hidden="true"
                  className="page-rail page-rail-right ruler-y"
                />
                <main
                  id="main"
                  tabIndex={-1}
                  className="flex flex-1 flex-col focus:outline-none"
                >
                  {children}
                </main>
                <Footer />
              </div>
            </RouteProgressProvider>
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
