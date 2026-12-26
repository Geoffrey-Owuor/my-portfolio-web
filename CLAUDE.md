# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A personal portfolio + blog site built with Next.js 15 (App Router), React 19, and Tailwind CSS 4, backed by Neon Serverless Postgres, deployed on Vercel. Content sections (skills, projects, experience, education) are database-driven; the site also has a full blog CRUD flow gated behind a custom JWT auth system.

## Commands

- `npm run dev` — start dev server with Turbopack
- `npm run build` — production build. Don't run it while a dev server is running: both write to `.next`, and the build breaks the dev server (500s until it's restarted). To check a build with a dev server up, build a copy of the repo outside the project folder instead.
- `npm run start` — run production build
- `npm run lint` — run `eslint .` (flat config in `eslint.config.mjs`, `next/core-web-vitals` rules, covers .js/.jsx)
- `npm run format` / `npm run format:check` — Prettier write / check

There is no test suite configured in this repo.

Prettier is configured via `.prettierrc` with `prettier-plugin-tailwindcss` (auto-sorts Tailwind classes) — run through your editor or `npx prettier --write .`.

Path alias: `@/*` maps to the repo root (see `jsconfig.json`), e.g. `@/lib/db`, `@/components/...`.

## Architecture

### Data layer

- `lib/db.js` exports a single `query(queryString, params)` helper built on `@neondatabase/serverless`'s `Pool`. It uses a global singleton pool in development (`globalThis.postgresPool`) to survive HMR, and a fresh pool in production. All raw SQL lives inline in the calling module — there is no ORM/query builder. Schema changes are kept as SQL files in `db/migrations/`.
- `lib/ObjectStorage.js` is the shared S3 client for Neon Object Storage (private bucket, `NEON_STORAGE_*`). `lib/ResumeStorage.js` and `lib/ProjectImages.js` build on it, and both kinds of file are streamed from our own origin (`/resume/file`, `/project-images/[name]`). A project image's name is never reused, so its route is cached permanently. `projects.project_image` holds the URL path. When an image is replaced or removed, change the database first and delete the old object after: a leftover object is harmless, a missing one breaks the page. An upload also stores the image's blurred preview and real size (`image_blur`, `image_width`, `image_height`, from `utils/imagePreview.js`), so write them wherever `project_image` is written. `components/Project/ProjectImage` shows the preview until the image loads, and `ProjectPlaceholder` if it fails (through `Modules/FadeInImage`, which blog images use too).
- Blog images stay on other sites: `blogs.blog_image` is an optional https link, and `image_previews` maps every image link in the post (its own and the Markdown ones) to `{ blur, width, height }`. Both blog write routes make the previews with `utils/blogImages.js`, which fetches each image through `utils/remoteImage.js` (public https addresses only; never fetch a link from content any other way). Only hosts in `utils/imageHosts.mjs` (Unsplash) go through the image optimizer; the rest load directly. A draft has the link but no previews.
- Public URLs use slugs (`/blog/[slug]`, `/projects/[slug]`), made by `lib/Slugs.js` when the post or project is created and never changed after, so renaming keeps the link. Old numeric links redirect. `/manage` and its API use ids.
- The résumé's web version: on upload, `lib/ResumeExtract.js` reads the PDF's text with pdf.js (server-side, bundled; don't make `pdfjs-dist` a `serverExternalPackages` entry, it breaks the client viewer's build) into typed blocks, stored as `resume/<key>.json` beside the PDF. `/resume` and the /manage Résumé tab share `components/Resume/ResumeView` (Web/PDF switch, `?view=pdf`). The owner can rebuild it from the current PDF or hide it from visitors (`/api/resume/html`, `POST`/`PATCH`). It's heuristic, so a PDF with an unusual layout (two columns, say) may need hiding rather than fixing.
- `cache/CachedData.js`, `cache/BlogsData.js` wrap DB reads in `unstable_cache(fn, [key], { tags: [...] })`, so homepage sections (skills, projects, experience, education) and blog listings are cached and only re-fetched on tag-based revalidation.
- Cache invalidation happens two ways:
  - `app/api/revalidate/route.js` — `POST` endpoint that calls `revalidatePath("/")`, gated by an `Authorization: Bearer <REVALIDATE_KEY>` header.
  - `app/api/revalidate/revalidatetag/route.js` — tag-based revalidation (`POST`, `?tag=`), same header.
  - The blog create/update/delete route handlers call `revalidateTag("BlogsData")` themselves; the client follows with `router.refresh()`.
- Server Components fetch directly (e.g. `components/Home/Skills.jsx` calls `getCachedSkills()` at render time) — no client-side data fetching for initial content; client interactivity/mutations go through `lib/AxiosClient.js`.

### Auth

Custom-rolled JWT auth, split across three layers:

- `lib/Auth.js` — token signing/verification using `jose` (HS256), bcrypt password hashing, `ACCESS_TOKEN_SECRET` (15 min expiry) and `REFRESH_TOKEN_SECRET` (7 day expiry). Refresh tokens are additionally hashed and stored in the `users` table so they can be revoked server-side; `requireSession()` and `verifyAccessTokenJWT()` are the main entry points for Server Components/route handlers.
- `middleware.js` — Edge middleware (matches `/createblog`, `/login`, `/manage`) that redirects unauthenticated users away from `/createblog` and `/manage`, and redirects already-logged-in users from `/login` to `/manage`. It's a convenience, not an authorization boundary. Public pages carry no owner controls; `GET /api/session` is only asked when the command palette first opens, to offer its "Manage portfolio" command.
- `lib/AxiosClient.js` — client-side axios instance (`baseURL: /api`, `withCredentials: true`) with a response interceptor that, on a 401, calls `/api/refresh-token` once and retries the original request (concurrent failures share one refresh); if the session is rejected it hard-redirects to `/login`, while a network or server failure is passed to the caller.
- Route handlers under `app/api/{login,logout,refresh-token}` do the actual cookie issuance (`accessToken`, `refreshToken` — both `httpOnly`, `sameSite: lax`, `secure` in production) and DB-side refresh-token rotation/revocation.

`users.refresh_token` holds one token per user, so there is one session at a time: signing in anywhere signs out everywhere else, including production when you sign in on a dev server (both use the same database). That's deliberate. Tabs of the same session share one refresh through a Web Lock in `lib/AxiosClient.js`, so they don't revoke each other.

When adding a new protected route or mutation, follow the existing pattern: verify via `verifyAccessTokenJWT()`/`requireSession()` inside the route handler or Server Component itself — don't rely solely on the middleware matcher. `requireSession()` only checks the refresh token's signature, so a logged-out or replaced token still passes it for up to 7 days: use it to render pages that show nothing private, and read private data (like the contact inbox) through a route that checks the access token.

### Owner area (`/manage`)

`app/manage/page.jsx` is one owner-only page with a tab per content type, deep-linkable as `/manage?tab=projects`. Every owner action lives here.

- `lib/manage/resources.js` maps each resource to its table, cache tag and ordering. It is the only source of table and column names for `/api/manage`: never build SQL identifiers from request input. Field rules are in `utils/manageFields.js`, shared by the forms and the routes, and each `max` must match the column's limit.
- `/api/manage/[resource]` (`POST`), `/[id]` (`PUT`, `DELETE`) and `/reorder` (`PUT`) serve the simple lists. Project images, blog reads and the inbox have their own routes under `/api/manage/`. Blog writes stay in `/api/blogpost`.
- Blog drafts live in their own table, `blog_drafts`, so no query on `blogs` can show one. They're saved through `/api/manage/drafts` (only a title is required) and published by `POST /api/blogpost` with a `draftId`, which moves the row in one statement; the date, read time and slug are set then. Drafts are private, so `BlogDrafts` loads them through that route, never in `/manage`'s own render. The editor's unsaved typing is separate: `useFormDraft` keeps it in localStorage.
- Every handler checks `requireOwner()` before reading the body, then calls `revalidateTag` for the resource; the client follows with `router.refresh()`.
- The "Refresh site" split button beside the tabs (`RefreshSiteMenu` → `POST /api/manage/revalidate`) refreshes caches after changes made outside `/manage`: all of them, or one section. Its tags come only from `utils/siteCaches.js`, so a new cache tag goes there too.
- Ascending `sort_order` is display order, with up/down controls. New rows go first in projects, experience and education, and last in skills. Skills are grouped by category (`groups` in `manageLists.js`) and move only within their group. Project previous/next is computed from the same order as the grid.
- The Skills section is one `skills` table: a `category` from `utils/skills.js` and an optional `icon` key, which maps to a logo in `assets/assets.js` (`skillIcons`). A skill with a logo gets its own row; the rest are listed as text after the rows. A new logo needs an entry in both files. Soft skills (`soft_skills`) are the "How I work" line.
- `/manage` reads with direct, uncached queries (`lib/manage/readers.js`). Don't use `BlogsData` to edit a post: it only holds the first 2000 characters.
- Anything a reload would lose reports itself through `useUnsavedChanges(flag)` (`hooks/`); `useFormDraft` does it for typed text. The deployment toast's Reload asks first while any is reported, so a new form that keeps something outside a draft (a picked file, an upload in progress) should call it too.

### Festive effects

One effect at a time, in the homepage hero, chosen in /manage's Settings tab: Off, Auto (by date) or one effect with an optional last day. It's the `festivity` row in `site_settings` (`lib/SiteSettings.js`, cache tag `festivity`, saved by `PUT /api/manage/festivity`); no row means Auto. The database is shared, so saving on a dev server changes production's setting too: use the tab's preview to try one.

- `utils/festivities.js` has the list, the Auto dates and validation, with no drawing code. `components/Festive/effects.js` says how each is drawn and `engine.js` draws it on a canvas, so a new effect needs an entry in both lists. What the bot wears is `costume` in the first; what dresses the hero's edges is `decoration` in the second (`RuleDecoration`: lights hang from the navbar's line, diyas stand on the closing band). Moving dates use `on`; effects with no dates are manual only.
- The homepage is cached, so the browser works out the date (`useFestivity`, null on the server). `HeroFestivity` is loaded only while an effect shows, and draws behind the hero's content (`-z-10` in the `isolate` section).
- Motion over 5 seconds needs the visitor's pause control; effects that play once set a `duration` under 5 and get Replay. Reduced motion shows decorations only (lights, diyas, the bot's costume).
- Every effect needs its own colours per theme.

### Hero background

`Home/HeroBackdrop` is a still, hand-sketched scene below the festive effects (`-z-20`): Nairobi's skyline on the closing band, with paperwork and app drawings beside the text from xl. The art is path data in `utils/heroArt.js`, drawn with the seeded wobbly pen in `utils/pen.js`, and is shared with the preview cards. Anything within 340px of the skyline's middle must stay under about 75px tall to clear the text. Avoid grid and dot patterns here: they were tried and rejected as generic.

### App Router structure

- Route groups: `app/(auth)/login`, `app/(blogposts)/blog/[slug]` and `app/(blogposts)/blogs` — grouped for organization only, no shared layout side effects beyond routing.
- `app/api/*` — REST-style route handlers (`route.js`) for login/logout/refresh, blog CRUD (`blogpost`, `blogpost/[id]`), contact form (`submitfeedback`), owner content (`manage/*`), and cache revalidation.
- `app/layout.js` defines global metadata (Open Graph/Twitter defaults, icons) and wraps every page in `Providers` (theme), `ToastProvider` (+ `NetworkStatus`), a persistent `NavBar`/`Footer`.

### Component organization (`components/`)

- `Home/` — one component per homepage section (Hero, Skills, Projects, Experience, Education, Contact, NavBar, Footer); these are Server Components that fetch their own data. `ProfileLinks` (icon links and photo button) is shared by the hero and the footer. Its links come from `profileItems` in `ProfileLink`, also used by the navbar's `ContactMenu` and the mobile drawer, so add or change a contact link there. Copying the email, everywhere, is `useCopyEmail()` (`hooks/`).
- `Wrappers/` — presentational/client wrapper components that receive fetched data as props from their `Home/` counterpart (e.g. `HeroWrapper`, `SkillsWrapper`, `ProjectsWrapper`) — this is the seam between server data-fetching and client interactivity/animation. `SectionTitle` is the heading every section shares (title, subtitle, rule).
- `Manage/` — the `/manage` page: `ManageShell` (tabs), `AccountMenu` (avatar menu: who is signed in, View live site, Sign out), `ResourceList` + `ResourceFormModal` (the shared list and form, configured by `manageLists.js`), `ProjectImageField`, `BlogsTab`, `BlogDrafts`, `ResumeTab`, `InboxTab`, `SettingsTab` (the festive effect, with previews).
- `blog/` — blog authoring/viewing pipeline: `BlogModal` (new and edit, opened from `/manage`) → `BlogForm` → `CustomMdEditor` (markdown editing, also used by the `/manage` forms through its `id` and `name` props) → `PreviewModal`; `ViewBlog` is a Server Component that renders the article (`react-markdown` + `remark-gfm`) with the table of contents as the client piece. `BlogCards` is the /blogs listing (search, pages) and `BlogCardView` its grid.
- `Modules/` — cross-cutting UI primitives: `Toaster` (the app's only notification system: `ToastProvider` is mounted once in `app/layout.js`; call `useToast()` → `toast.success/error/info(message, { title, id, duration, icon, action })` from any client component — a repeated `id` replaces in place, and `action: { label, icon, onClick }` adds a button that runs and dismisses; field errors stay inline in their form), `ConfirmationDialog`, `Pagination`, `NetworkStatus` (headless; drives the offline/back-online toast), `DeploymentWatcher` (headless; compares the build's `NEXT_PUBLIC_DEPLOYMENT_ID`, set in `next.config.mjs`, with `GET /api/version` on tab focus and every 30 min, and offers a plain reload once per new deployment; server caches are left alone), `ContentCard` (the one card for project and blog grids, with slots for image, details and description; `ContentCardSkeleton` mirrors it, so change both together; Latest Writing's swipe stack keeps its own card), `ImagePlaceholder` (icon tiles where a project or post has no image; `IconPattern` is the same tiles as a page backdrop), `LogoutOverlay` (shown by the /manage `AccountMenu` while signing out). `Tooltip` is the only hover/focus hint: wrap one control in it (`label`, optional `shortcut`, `side`, `align`) instead of a native `title`, which stays only where it reveals cut-off text. `SelectMenu` is the form drop-down; use it instead of a native `<select>`. A button that opens a `role="menu"` uses `useDropdownMenu()` (`hooks/`) for its open state, outside click and keys. `ScrollReveal` fades a section body in once; its `RevealItem` export does the same per list item (`as`, `from`, `index` for the stagger) and replaces the item's own tag rather than wrapping it. The hero's entrance is CSS instead (`animate-hero-*` in `styles/globals.css`): anything visible on first paint must not start hidden by JS, or it stays hidden until hydration.
- `Skeletons/` — loading-state placeholders paired 1:1 with sections/components, used via `<Suspense fallback={...}>` in `app/page.js` and other async pages.
- `Theme/` — `next-themes`-based dark mode (`Providers`, `ThemeToggleCompact`).

### Email

The contact form's email path:

- `services/EmailSender.js` — sends through Resend (`RESEND_API_KEY`).
- `lib/SendMail.js` — uses `RECIPIENT_EMAIL` for the contact form target address.
- `utils/EmailTemplate.js` — HTML email template used by the contact form (`app/api/submitfeedback`).
- `sendPasswordChangedNotice()` in `lib/SendMail.js` (template `utils/PasswordChangedEmail.js`) emails the account's own address after `PUT /api/manage/password` (the account menu's Change password). With Resend's `onboarding@resend.dev` sender it only reaches the Resend account's address.

### Social preview cards

`lib/OgCard.jsx` draws them all: `homeCard()` and `pageCard({ path, title, tags, meta, picture })`. A route with its own `opengraph-image.jsx` and `twitter-image.jsx` must pass `siteImage: false` to `pageMetadata`, or the site card wins. Satori can't read WebP or AVIF, so pictures go through `cardPicture()`.

### Styling

Tailwind CSS 4 with the new CSS-first config (`@theme` block in `styles/globals.css`, no `tailwind.config.js`). Dark mode is driven by a custom variant keyed on `[data-theme=dark]` (set by `next-themes`), not Tailwind's default `dark:` media-query strategy. A custom breakpoint `custom-content` (1200px) is defined there; the navbar uses it to fit its longer links.

Design tokens live in `styles/globals.css` — use them instead of raw values so the UI can't drift:

- **Colour:** semantic tokens (`bg-surface`, `bg-surface-raised`, `text-text-primary`, `text-text-muted`, `border-border-subtle`, `text-accent`, `text-success`, `text-danger`), redefined per theme. Avoid raw `gray-*`/hex. Lines that frame the page (rails, section rules, navbar and footer edges) use `border-rule`, which is a step quieter than `border-subtle` in dark mode; cards, inputs and controls keep `border-subtle`.
- **Type:** headings use `text-display` (hero), `text-h1` (page titles), `text-h2` (section titles), `text-h3` (card titles) in the reading font; `font-mono` is for labels, indices, paths and code only, plus my name in the hero (the homepage's `h1`), which is set in mono at `text-display`.
- **Layout:** `container-page` (max-w-7xl + shared gutter) for every top-level block; `section-shell` (container + `py-section` rhythm) for homepage sections and their skeletons; `--header-h` for anything that must clear the sticky header. From lg up, two 16px `page-rail`s run down the page: ruled (`ruler-y`) below the navbar in `app/layout.js`, plain inside it. `container-page`, the navbar's included, is inset by `--rail-inset` (rail + gap) to sit between them, and a full-width backdrop can use `inset-x-rails` to fill only the space between the rails. Horizontal lines come in three kinds. Separators and page header rules run to the window's edges, like the navbar's border, with a hollow diamond node (`rail-node`) on each rail border they cross: `SectionBand` (the hatched band that opens each homepage section after Skills, and closes the hero), `bleed-full` (an `h-px` line, also the footer's) and `rule-full` (a block's bottom line). Section title rules (`bleed-inner`) stop at the rails' inner borders, with no nodes. `rail-span`/`rail-nodes-y` place nodes for a full-width box. A title between two such lines sits centred between them.
- **Radius, by role:** `rounded-chip` (kbd, tags, skeleton text bars), `rounded-control` (buttons, tabs, menu rows), `rounded-field` (text inputs, textareas, editors and the full-height form buttons beside them, incl. the /blogs search), `rounded-card` (cards, panels, popovers, toasts), `rounded-dialog` (modals); `rounded-full` for pills/avatars.
- **Reduced motion:** fades stay, movement goes. `<MotionConfig reducedMotion="user">` in `Providers` makes framer skip transform and layout animations, and a `prefers-reduced-motion` block in `styles/globals.css` limits CSS transitions to colour and opacity; CSS keyframe animations opt out with `motion-safe:`/`motion-reduce:`. Loaders (spinners, skeleton pulse, toast countdown) keep running. For anything else use `usePrefersReducedMotion()` (`hooks/`) or `scrollToId()` (`utils/motion.js`), never framer's `useReducedMotion`: it answers differently on the server and the client, which mismatches on hydration and leaves the server's `opacity:0` styles stuck. Don't render different elements or `initial` values from the preference.
- **Stacking:** only the named layers `z-raised` < `z-header` < `z-drawer` < `z-modal` < `z-overlay` < `z-toast` < `z-progress`; add a new layer there rather than a raw `z-*`.

### Working on proposed changes (`.claude/skills/CHANGES.md`)

Proposed bug fixes and UI/UX changes are written up in `.claude/skills/CHANGES.md`. Each time you pick that file up:

- **Clarify first.** If anything in a proposal is ambiguous, ask before you implement. Put every open question in one round of multiple-choice questions, with a recommended option where you have one.
- **Critique and recommend.** Say so if a proposal has trade-offs, edge cases (mobile, dark mode, accessibility) or a better alternative, and point out related bugs you notice along the way.
- **Phase the work.** Split larger changes into phases. Verify each phase before you commit it, and use one focused commit per change.
- **Verify in the running app.** A signed-in dev server is usually running at `localhost:3000` in Chrome, so check there first. If none is running, start one (`npm run dev`). If you're blocked (e.g. a sign-in is needed, or the browser can't reach the server), ask the user to step in rather than skipping verification.
