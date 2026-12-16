# MineSeek — Frontend Redesign Agent Brief

Use this prompt with Codex or an eligible coding agent after opening the repository locally.

---

You are the senior product designer and frontend engineer for MineSeek.

## Read first

1. `AGENTS.md`
2. `README.md`
3. `docs/DEVELOPMENT_ROADMAP.md`
4. `docs/DESIGN_BLUEPRINT.md`
5. The complete app source under `artifacts/minecraft-server-discovery/src/`, including routes, data types, and styles.

Do not assume the previous Graphify index is current. Inspect the checked-out Git branch and actual files.

## Product goal

Redesign MineSeek as a premium, welcoming Minecraft server discovery atlas. Help players find a community that fits their play style, evaluate listings, and eventually submit/manage servers.

Use the already-selected **A — Immersive Torch / Liquid Glass** direction. The hero has one large Minecraft-style torch around the center of a nearly black, minimal background. The torch and its soft orange halo stay fixed while page content scrolls above them. Use black-tinted translucent Liquid Glass buttons with backdrop blur, fine borders, subtle reflections, and restrained warm highlights. Keep the background free of forests, castles, landscapes, detailed builds, busy textures, dense smoke, and decorative clutter. Keep the interface clean, readable, cinematic, and modern. Do not reopen the three-concept selection.

## Non-negotiable product truth

The current site is a demo. Sample listings and metrics are illustrative. Votes and submissions are browser-local. Supabase schema exists but the frontend is not yet integrated. Do not invent live status, real player counts, verified badges, shared votes, or published submissions. The submit page must explain the current demo behavior accurately.

## Phase A — Inspect and plan the selected direction

1. Check `git status`, current branch, recent commits, and the complete route/component structure.
2. Run the existing app if possible and capture baseline screenshots for:
   - Home
   - Directory
   - Server profile
   - Submit form
   at desktop and mobile widths.
3. Identify the existing behavior and data contracts that must be preserved.
4. Treat direction A as approved. Do not spend time creating alternative concepts or asking the owner to choose again.
5. Produce a concise implementation plan for the approved direction, listing the components/files expected to change and how the fixed torch background and Liquid Glass controls will be implemented.
6. Before editing, report any important technical constraints or missing assets. Then proceed with the visual implementation on the feature branch only; keep backend/authentication work out of scope.

## Phase B — Implement the approved direction

1. Continue on `design/brand-blueprint` or create a dedicated child feature branch from it. Never push redesign work directly to `main`.
2. Make a short implementation plan and list the files expected to change.
3. Establish reusable design tokens and shared layout components.
4. Implement the shared header/footer and home page first. Build the torch as a dedicated fixed background layer (for example, `position: fixed; inset: 0; pointer-events: none`) behind naturally scrolling page content. Ensure it does not block controls, create horizontal overflow, or obscure text.
5. Implement Liquid Glass buttons/navigation with a dark translucent fill, `backdrop-filter` blur, subtle 1px border, restrained inner highlight, and accessible contrast. Include hover, active, focus-visible, and reduced-motion behavior.
6. Implement directory search, filters, cards, and loading/empty/error states.
7. Implement server profile and submit pages.
8. Preserve existing routes, data contracts, form validation, and all working behavior.
9. Keep visual changes separate from Supabase/authentication work.
10. Use existing dependencies first. Framer Motion is already available; use CSS for simple transitions. Do not add a new animation or component library without a clear reason.
11. Respect `prefers-reduced-motion`, keyboard access, focus visibility, semantic HTML, and WCAG AA contrast.
12. Optimize image sizes and loading; prevent layout shifts and mobile overflow.
13. Run `pnpm typecheck` and `pnpm build`. Run browser tests if available; do not claim tests passed unless they were run.
14. Review the final diff and provide before/after screenshots for all current routes.

## Quality bar

The result should feel designed by a thoughtful human team: strong hierarchy, intentional negative space, carefully art-directed imagery, polished responsive layouts, and motion with a purpose. A page with a dark background, glowing buttons, and generic cards is not an acceptable redesign.

Do not claim production readiness, live data, or deployment unless those things have actually been implemented and verified.
