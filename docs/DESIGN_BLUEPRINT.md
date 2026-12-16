# MineSeek — Brand & Frontend Design Blueprint

**Status:** Design direction proposed; not yet implemented in the product UI  
**Branch:** `design/brand-blueprint`  
**Scope:** Visual identity, UX direction, page structure, motion, and frontend implementation guidance

---

## 1. Product definition

MineSeek is a community-minded Minecraft server discovery atlas. It helps players find a server that fits the way they want to play, understand what makes each community distinct, and eventually help server owners publish and maintain accurate listings.

The product should feel like a curated guide to interesting worlds — not a generic server ranking table, a Minecraft clone, or a template marketplace.

### Primary user jobs

1. **Discover:** Find a server by play style, version, community atmosphere, and supported features.
2. **Evaluate:** Understand a server before joining: description, modes, version, community links, address, and trustworthy status information.
3. **Contribute:** Submit a server and, in a later phase, manage its listing.
4. **Trust:** Understand which information is verified, illustrative, community-submitted, or out of date.

### Product truth that must remain visible to the team

The current app is a frontend demo. Listings, player counts, votes, and browser-local submissions are illustrative/local-only. The Supabase schema exists, but the frontend is not yet connected to it. Do not design copy or UI that implies live server status, verified player counts, shared voting, or published submissions until those features actually work.

---

## 2. Selected creative direction

### Approved direction: A — Immersive Torch / Liquid Glass

**This direction has been selected by the project owner. Do not present another round of three concepts or quietly replace this direction.**

MineSeek should feel like a focused, cinematic Minecraft discovery portal. Its signature is one large Minecraft-style torch, positioned around the center of the hero background, against a nearly black, uncluttered scene.

**Core visual rules**
- A large, recognizable torch is the central background focal point.
- The background stays minimal: near-black/charcoal, a restrained warm orange halo, and only a few tiny ember particles if they improve the composition.
- Do not put forests, castles, landscapes, detailed Minecraft builds, busy textures, floating decorative objects, or dense smoke behind the interface.
- The torch/background layer stays fixed while page content and buttons scroll above it. Use a fixed background/visual layer; do not make the entire page fixed.
- Keep the torch visible as a brand motif, but ensure it never reduces text contrast or covers important controls. Scale/crop it appropriately on mobile.
- Buttons and selected navigation surfaces use black-tinted Liquid Glass: translucent dark fill, backdrop blur, fine subtle border, restrained specular highlight, and a controlled warm reflection.
- Glass effects should feel tactile and premium, not like bright white frosted-glass cards. Avoid thick glowing outlines and excessive blur.
- Use warm amber/orange only for the torch, active states, and small accents. The interface itself remains predominantly black and neutral.
- The interface content should be clean and readable, with generous spacing and clear hierarchy.

**Desired feeling**
- Cinematic, mysterious, confident, modern, gaming-native.
- Minimal and atmospheric rather than visually busy.
- Premium without looking like a generic AI-generated SaaS landing page.

**Avoid**
- Forest/castle/landscape scenes or highly detailed backgrounds.
- Neon cyberpunk styling, rainbow gradients, excessive glow, or constant particle effects.
- Repeating glass panels around every paragraph; reserve Liquid Glass for controls and a few meaningful surfaces.
- Generic rounded-card grids and meaningless decorative widgets.
- Fake live metrics, fake review counts, or fake verification badges.

### Three principles for every page
1. The fixed torch atmosphere creates continuity across the site.
2. Content remains readable and scrolls naturally above the background.
3. Liquid Glass is a deliberate interaction surface, not a decoration applied to everything.

## 3. Visual system

These are starting tokens for exploration, not a command to mechanically recolor every existing component. Validate contrast and actual rendered colors during implementation.

### Color palette

| Token | Suggested value | Use |
|---|---|---|
| Near black | `#070809` | Main page background |
| Charcoal | `#111315` | Secondary dark surfaces |
| Graphite | `#202326` | Quiet surface contrast |
| Torch amber | `#F59A24` | Torch light and restrained active accents |
| Ember | `#C65B18` | Rare warm accent |
| Glass black | `rgba(12, 14, 16, .68)` | Liquid Glass control fill |
| Glass border | `rgba(255, 255, 255, .20)` | Fine glass edge |
| White | `#F5F5F5` | Primary text |
| Muted | `#A7AAAE` | Secondary text |
| Border | `rgba(255, 255, 255, .12)` | Quiet dividers |

Keep orange/amber concentrated around the torch and small interaction cues. Check text, focus, disabled, and hover states separately. Avoid green/olive as a dominant brand color.

### Typography

- **Display:** a distinctive editorial serif (Fraunces is already present; test it against a more restrained alternative before changing dependencies).
- **Interface/body:** DM Sans or a similarly legible neutral sans.
- **Metadata:** DM Mono in small doses for version labels, server addresses, and compact technical metadata.
- Avoid using serif for long descriptions or tiny labels.
- Keep headings expressive but readable; avoid oversized type that pushes the actual discovery controls below the fold.

### Shape, spacing, and surfaces

- Prefer a small, consistent radius scale; not every element needs a pill shape.
- Use borders, tonal shifts, and image composition before relying on heavy shadows.
- Build a spacing scale and reuse it across navigation, sections, cards, and forms.
- The fixed torch is the only major background artwork on the home hero; do not layer detailed scenery behind it.
- Use server screenshots only inside server listings/cards where they communicate the actual destination.
- Use black-tinted Liquid Glass for primary/secondary buttons and selected navigation; keep reading surfaces calm and legible.

### Imagery and art direction

- Prioritize original or properly licensed Minecraft world screenshots/renders that show a recognizable place, not generic abstract backgrounds.
- Each featured server should have a distinct image crop and focal point.
- Use a consistent image treatment (subtle grade, overlay, crop behavior) without making all banners look identical.
- Provide meaningful alt text. Treat missing images with a designed fallback, not a broken image icon.
- Do not use generated imagery to imply a real server or community exists.

---

## 4. Information architecture

### Current routes to preserve

- `/` — Home
- `/servers` — Directory
- `/servers/:slug` — Server profile
- `/submit` — Submit a server

Do not break direct route loading or browser back/forward behavior during a redesign.

### Recommended navigation

- Explore
- About / How it works (can be a section or later page; do not add a dead link)
- List your server (primary contribution action)
- Account entry only when authentication is implemented

Keep navigation concise. On mobile, use a compact menu with clear keyboard and touch behavior.

---

## 5. Page-by-page design requirements

### Home page

**Goal:** communicate the value quickly and give users an obvious route into discovery.

Recommended composition:
1. Compact top navigation with a distinctive wordmark.
2. Hero with one memorable message, one clear primary CTA ("Explore servers"), one secondary CTA ("List your server"), and the large fixed torch visual behind the content.
3. A compact discovery entry point: search field and/or a few high-value category shortcuts. Keep the hero uncluttered; the torch is the only large background focal point.
4. Featured destinations presented as a visually varied editorial collection.
5. A short "How MineSeek works" explanation focused on discovery and honest listing information.
6. A contribution section for server owners.
7. Footer with working links and accurate demo/product status.

Hero copy direction (draft, not final): **"Find a world worth coming back to."** Supporting copy should explain that players can explore Minecraft communities by play style and version.

### Server directory

**Goal:** help users narrow down options without feeling overwhelmed.

Required:
- Search by server name, description, or supported searchable fields.
- Clear filters for game mode, version, and other fields that actually exist in the data model.
- Sort options with explicit labels; do not imply popularity or live status unless backed by real data.
- Active filter chips and a one-click clear-all action.
- Result count that reflects the actual filtered dataset.
- Loading, empty, error, and no-results states.
- Responsive card/list layout; filters should become a usable mobile drawer or compact panel.
- Preserve query/filter state in URL when practical, so links can be shared.

### Server profile

**Goal:** let a player make an informed decision.

Recommended order:
1. World banner and server name.
2. Honest status/verification label (e.g. "Community submitted" or "Demo listing" while using sample data).
3. Short summary and supported modes/version.
4. Server address with a clear copy action and success feedback.
5. Community links, only when present and validated.
6. Longer description and useful details.
7. Related or similar servers only when the data supports them.

Never show fake online status, player counts, uptime, votes, or verification.

### Submit a server

**Goal:** make contribution feel simple while setting accurate expectations.

- Explain what information is needed and why.
- Group fields into identity, connection, gameplay, and community details.
- Show inline validation and clear error messages.
- Explain whether submission is local demo-only or actually sent for moderation. The current demo must say that it is saved only in this browser.
- Do not show a success state that implies a public listing was created.
- Make keyboard navigation, labels, focus, and mobile input behavior first-class.

### Later pages (not part of the first visual pass)

- Account / owner dashboard
- Edit listing
- Moderation queue
- Reporting and safety information
- Legal pages (privacy, terms, community/listing rules)

Design the system so these can be added later without inventing their current functionality.

---

## 6. Motion and interaction language

Motion should make the product feel responsive and alive, not distract from finding a server.

### Recommended motion

- **Page entrance:** short, subtle fade/translate for major content groups, staggered only when it improves scanability.
- **Fixed torch atmosphere:** the torch and its soft halo remain stationary while the page content scrolls. A tiny ambient glow shift is acceptable; avoid heavy canvas effects.
- **Liquid Glass controls:** subtle highlight/border response on hover, press, and keyboard focus; keep motion quick and restrained.
- **Liquid Glass buttons:** slight highlight/reflection and border change on hover/press, with a clear focus-visible state.
- **Server cards:** image scale of only a few percent, slight elevation/border emphasis, and clear focus-visible state.
- **Navigation:** short color/underline transitions.
- **Filters:** animate open/close without delaying interaction.
- **Copy address:** immediate confirmation with text/icon change; do not rely on animation alone.
- **Route transitions:** optional and very brief; never block navigation.

### Motion rules

- Prefer transform and opacity for smooth performance.
- Use consistent easing and short durations; reserve slower motion for ambient background details.
- Respect `prefers-reduced-motion`; provide a genuinely reduced experience.
- Do not animate every card independently on every scroll.
- Avoid parallax on mobile if it harms performance or readability.
- Motion must not hide content, delay clicks, or cause layout shifts.

Framer Motion is already listed in the app dependencies. Reuse it only where it adds value; CSS transitions are enough for simple hover and focus states.

---

## 7. Accessibility, responsive behavior, and quality bar

- Meet WCAG AA contrast for normal text and interactive controls.
- Ensure all actions work with keyboard; use visible focus rings.
- Use semantic landmarks, heading order, labels, and button/link semantics.
- Do not use color as the only way to communicate status.
- Check 320px mobile width, common phone widths, tablet, laptop, and wide desktop.
- Keep tap targets comfortable and avoid hover-only functionality.
- Prevent horizontal overflow and avoid text over images without a contrast overlay.
- Optimize large server banners; use appropriate dimensions and lazy loading below the fold.
- Avoid layout shifts while images load.
- Test loading, empty, error, validation, success, and disabled states — not just the ideal screenshot.

---

## 8. Frontend implementation guidance

### Existing stack to preserve

- React + TypeScript + Vite
- Tailwind CSS v4 and current custom CSS
- Wouter routing
- Lucide icons
- Framer Motion is already present in the app package
- Existing shadcn/Radix primitives where they fit

Do not add another UI framework or animation library without a clear, documented reason. Do not replace the app architecture as part of a visual redesign.

### Suggested component boundaries

Extract or refine components only as the redesign needs them:
- `SiteHeader`
- `MobileNavigation`
- `HeroSection`
- `DiscoverySearch`
- `FilterBar` / `FilterDrawer`
- `ServerCard`
- `ServerGrid`
- `ServerMetadata`
- `CopyAddressButton`
- `EmptyState`
- `SubmissionForm`
- `SiteFooter`

Keep data behavior separate from presentation where possible. Do not duplicate sample server records or introduce fake data to fill a visual gap.

### Implementation sequence

1. Inspect the complete current routes, data types, and CSS before editing.
2. Capture a baseline screenshot of every existing route at desktop and mobile sizes.
3. Explore three distinct visual directions before selecting one. The Lantern Atlas is the preferred starting direction, not a reason to skip comparison.
4. Lock the visual tokens and core interaction patterns.
5. Redesign the home page and shared header/footer.
6. Redesign directory cards, search, filters, and all directory states.
7. Redesign server profile and submission form.
8. Verify responsive behavior, accessibility, reduced motion, and image loading.
9. Run `pnpm typecheck` and `pnpm build`.
10. Run browser-based checks for all routes and important interactions before opening a PR.

### Change management

- Work only on a feature branch; do not push directly to `main`.
- Keep the redesign separate from Supabase/authentication changes.
- Preserve existing route behavior, data contracts, and demo honesty.
- Review the diff before accepting changes.
- Do not deploy to production as part of the design pass.

---

## 9. Definition of done

The visual redesign is ready for review when:

- The brand feels distinctive and coherent across all current routes.
- Users can understand the product and start discovering servers quickly.
- Directory filters and server cards are clear on desktop and mobile.
- Server profiles communicate useful information without fake metrics.
- Submission clearly explains the current demo behavior.
- Motion feels intentional and respects reduced-motion settings.
- Keyboard, focus, contrast, loading, empty, and error states have been checked.
- `pnpm typecheck` and `pnpm build` pass.
- A reviewer can compare before/after screenshots and inspect a focused pull request.

**Important:** this document is a design brief and implementation plan only. It does not claim that the redesign, browser tests, or production integrations have been implemented.
