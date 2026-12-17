# MineSeek — Development Roadmap

Last reviewed: 2026-12-17

## Current verified state

- Stack: React 19, TypeScript, Vite, Tailwind CSS, Wouter, pnpm workspace.
- App directory: `artifacts/minecraft-server-discovery`.
- Frontend uses Supabase Auth magic links and direct PostgREST requests in `src/lib/supabase.ts`.
- Public directory reads only published rows from `servers`; authenticated submissions are written to `server_submissions` as pending requests.
- Votes are written to `server_votes`; a database trigger maintains `servers.votes_count`.
- Live Java/Bedrock status is checked through the same-origin `api/server-status.ts` route and an external status provider.
- The connected Supabase project has four RLS-enabled public tables. Its applied migration versions are `20261215121503`, `20261215121600`, and `20261216181012`.
- The connected database had zero rows in the four public MineSeek tables at the last audit; an empty public directory is therefore expected until real listings are published.
- CI runs dependency installation, focused unit tests, typechecking, and a production build. CodeQL, Dependabot, and Snyk workflows are configured; Snyk requires `SNYK_TOKEN`.
- GitHub Actions are pinned to full commit SHAs, have least-privilege permissions, and only expose the Snyk token to the scan step.
- Supabase migration `20261217203653` revoked unnecessary browser-role table privileges; effective grants were queried and verified after application.

## What is not finished yet

- There is no moderation dashboard or trusted approval endpoint. Submissions remain pending and must never be auto-published.
- Owner tools for editing published listings are not implemented.
- Comparison, saved-server, recent-view, and share features from PR #5 are not yet ported to the Supabase-backed app; PR #5 is a browser-local prototype and must not be merged wholesale.
- The CSS needs deliberate consolidation during the approved redesign, not another appended override layer.
- GitHub `main` branch protection is not yet confirmed/enabled. A repository ruleset listing returned empty; the connected GitHub integration cannot read classic branch-protection settings. Configure protection manually before merging PRs.
- Supabase's leaked-password protection advisor remains a warning; the app currently uses magic links only.
- The platform-owned `supabase_admin` default ACLs still grant broad privileges to newly created public objects. Changing those defaults was denied by the database role boundary; review and explicitly revoke/grant privileges in each future migration.
- The focused unit tests in this branch do not replace browser/end-to-end testing.
- `pnpm-lock.yaml` is stale relative to `artifacts/minecraft-server-discovery/package.json`; CI and Vercel temporarily use `--no-frozen-lockfile`. Regenerate and commit the lockfile, then switch to frozen installs before release.

## Recommended next steps

1. Review and merge this stability branch only after GitHub CI and code review are green.
2. Verify Supabase auth/session behavior and RLS in a real browser with anonymous, signed-in, owner, and non-owner accounts.
3. Build a trusted moderation workflow for pending submissions; do not expose service-role credentials to browser code.
4. Port comparison, saved servers, recent views, and sharing from PR #5 without reintroducing its local-only data model.
5. Consolidate the CSS and implement the approved cinematic torch/liquid-glass design while preserving working Supabase flows.
6. Add browser tests, accessibility/mobile checks, rate limits, abuse reporting, privacy policy, terms, and data-deletion workflows before launch.

## Working rules

1. Check `git status`, current branch, and recent commits.
2. Inspect relevant source before editing; preserve existing work.
3. Make small, reviewable changes on a feature branch.
4. Review the diff before accepting changes.
5. Run `pnpm test`, `pnpm typecheck`, and `pnpm build`; report exactly which checks passed.
6. Use a pull request for review. Do not deploy manually or change database permissions/migrations without explicit approval.
