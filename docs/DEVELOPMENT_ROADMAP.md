# MineSeek — Development Roadmap

Last reviewed: 2026-12-15

## Current verified state

- Public site: https://mine-seek-minecraft-saa-s.vercel.app
- Repository: https://github.com/jakovstojcevic-ui/MineSeek
- Stack: React 19, TypeScript, Vite, Tailwind CSS, Wouter, pnpm workspace.
- App directory: `artifacts/minecraft-server-discovery`.
- Hosting: Vercel is linked to GitHub; production alias exists.
- CI: GitHub Actions installs dependencies, runs TypeScript typecheck, and builds the app.
- Security automation: CodeQL, Dependabot, and Snyk workflows are configured. Snyk requires the repository secret `SNYK_TOKEN`; verify the actual workflow run when checking scan status.
- Database: Supabase project is active. The initial schema and RLS hardening migrations are applied. Tables: `profiles`, `servers`, `server_submissions`, `server_votes`.
- Notion contains the shared project context and AI development workflow.

## What is not finished yet

- The frontend no longer seeds fictional sample servers; submissions and votes remain browser-local in `localStorage`.
- Supabase is not yet connected to the frontend.
- No real user registration/login, shared server directory, moderation dashboard, or production server-status checker is implemented.
- Current package scripts are `dev`, `typecheck`, and `build`. No dedicated lint or Playwright test script has been confirmed.

## Recommended implementation order

### Phase 0 — Local development readiness
- [ ] Clone the repository on the development laptop.
- [ ] Install/use Node.js 22+ and pnpm 10.26.1 via Corepack.
- [ ] Refresh `pnpm-lock.yaml` so it matches the package manifests, then switch CI/Vercel/local installs to `--frozen-lockfile`.
- [ ] Install dependencies and run `pnpm typecheck` and `pnpm build`.
- [ ] Start `pnpm dev` and verify the homepage, `/servers`, `/submit`, and a server detail route.
- [ ] Create a feature branch before coding.
- [ ] Use an AI coding agent permitted by its provider's age and account rules and supporting repository instructions such as `AGENTS.md`.

**Done when:** the project runs locally, the existing checks pass, and the developer can safely create a branch and commit.

### Phase 1 — Supabase client and authentication
- [ ] Inspect the current source and confirm the installed Supabase client dependency; add it only if missing.
- [ ] Configure the frontend with the Supabase project URL and publishable/anon key using local environment variables.
- [ ] Add a typed Supabase client and document the required variable names.
- [ ] Implement sign-up, sign-in, sign-out, session persistence, and profile creation.
- [ ] Add loading, error, and unauthenticated states.
- [ ] Test RLS with anonymous, signed-in, owner, and non-owner accounts.

**Security:** only the publishable/anon key belongs in browser configuration. Never expose the service-role key. Do not weaken RLS to make a UI test pass.

**Done when:** users can register and sign in, profile records are created safely, and unauthorized database access is denied.

### Phase 2 — Real server directory
- [ ] Replace hard-coded server listing data with reads from `servers`.
- [ ] Show only published servers to the public.
- [ ] Preserve search, filters, sorting, and server detail routes.
- [ ] Add empty, loading, and error states.
- [ ] Keep sample data clearly identified in development/demo mode only.

**Done when:** published records in Supabase appear in the directory and unpublished records remain private.

### Phase 3 — Submission and moderation
- [ ] Submit server listings into `server_submissions` with status `pending`.
- [ ] Validate fields both in the browser and on a trusted server-side boundary.
- [ ] Build a private moderation workflow for reviewing, approving, rejecting, and suspending listings.
- [ ] On approval, create/publish the corresponding server record through a trusted server-side action.
- [ ] Record moderator identity, timestamps, and notes where appropriate.
- [ ] Add abuse reporting and basic rate limiting before opening submissions publicly.

**Security:** clients must not be able to approve submissions or change a server's publication status. Use a trusted server-side function for privileged actions; never ship service-role credentials to the browser.

**Done when:** a normal user can submit a pending listing, but only an authorized moderator can publish it.

### Phase 4 — Owner tools and voting
- [ ] Let authenticated owners view and edit only their own listings.
- [ ] Connect voting to `server_votes` and enforce one vote per user per server.
- [ ] Display vote totals from trusted database queries.
- [ ] Add clear handling for duplicate votes and removed/suspended listings.

**Done when:** ownership and vote restrictions are verified against RLS, not just hidden in the UI.

### Phase 5 — Quality, safety, and launch readiness
- [ ] Add Playwright tests for browsing, filtering, details, sign-in, submission, and moderation.
- [ ] Add accessibility and mobile responsive checks.
- [ ] Review server address/URL validation and protect any status-checking service against SSRF, abuse, and excessive requests.
- [ ] Add privacy policy, terms, moderation rules, contact/report process, and data deletion workflow.
- [ ] Review logs, backups, rate limits, and error handling.
- [ ] Run CodeQL, Snyk, CI, and end-to-end tests; resolve high/critical findings.
- [ ] Only then consider a controlled public launch.

## Working rules for each coding session

1. Start by checking `git status`, current branch, and recent commits.
2. Ask the agent to inspect the relevant code before proposing edits.
3. Give it one focused task from this roadmap.
4. Require a short plan before implementation.
5. Review the diff before accepting changes.
6. Run `pnpm typecheck` and `pnpm build`; run relevant tests if present.
7. Commit to a feature branch and use a pull request for review.
8. Do not deploy manually or change database permissions/migrations without explicit approval.

## First coding task when the laptop is ready

Start with **Phase 1: Supabase client and authentication**, but first have the agent inspect the current app source and verify the existing schema, dependencies, and environment-variable setup. Do not begin by rewriting the UI or opening public submissions.
