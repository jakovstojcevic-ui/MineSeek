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

Use **The Lantern Atlas** as the preferred creative starting point: atmospheric forest/charcoal tones, warm lantern-brass accents, editorial typography, distinctive Minecraft world imagery, and restrained purposeful motion. Avoid generic AI SaaS patterns, overdone fantasy ornament, neon overload, pixel-font clichés, and repetitive card grids.

## Non-negotiable product truth

The current site is a demo. Sample listings and metrics are illustrative. Votes and submissions are browser-local. Supabase schema exists but the frontend is not yet integrated. Do not invent live status, real player counts, verified badges, shared votes, or published submissions. The submit page must explain the current demo behavior accurately.

## Phase A — Inspect and propose (no implementation yet)

1. Check `git status`, current branch, recent commits, and the complete route/component structure.
2. Run the existing app if possible and capture baseline screenshots for:
   - Home
   - Directory
   - Server profile
   - Submit form
   at desktop and mobile widths.
3. Identify the existing behavior and data contracts that must be preserved.
4. Present three clearly different visual directions:
   - **A — Lantern Atlas:** preferred atmospheric editorial direction.
   - **B — Modern Field Guide:** lighter parchment/forest palette, structured and highly readable.
   - **C — Night Expedition:** darker, cinematic, image-led, but still restrained and accessible.
5. For each direction, show a coherent home-page composition and explain how it extends to directory, profile, and submit pages. Compare hierarchy, palette, typography, image treatment, motion, and risks.
6. Recommend one direction with reasons.

Stop after presenting the three directions. Do not edit application source, install packages, change Supabase, or deploy until the project owner selects a direction.

## Phase B — Implement after direction is selected

1. Create/use a feature branch. Never push redesign work directly to `main`.
2. Make a short implementation plan and list the files expected to change.
3. Establish reusable design tokens and shared layout components.
4. Implement the shared header/footer and home page first.
5. Implement directory search, filters, cards, and loading/empty/error states.
6. Implement server profile and submit pages.
7. Preserve existing routes, data contracts, form validation, and all working behavior.
8. Keep visual changes separate from Supabase/authentication work.
9. Use existing dependencies first. Framer Motion is already available; use CSS for simple transitions. Do not add a new animation or component library without a clear reason.
10. Respect `prefers-reduced-motion`, keyboard access, focus visibility, semantic HTML, and WCAG AA contrast.
11. Optimize image sizes and loading; prevent layout shifts and mobile overflow.
12. Run `pnpm typecheck` and `pnpm build`. Run browser tests if available; do not claim tests passed unless they were run.
13. Review the final diff and provide before/after screenshots for all current routes.

## Quality bar

The result should feel designed by a thoughtful human team: strong hierarchy, intentional negative space, carefully art-directed imagery, polished responsive layouts, and motion with a purpose. A page with a dark background, glowing buttons, and generic cards is not an acceptable redesign.

Do not claim production readiness, live data, or deployment unless those things have actually been implemented and verified.
