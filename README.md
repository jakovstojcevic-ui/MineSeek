# MineSeek

A community-minded Minecraft server discovery atlas. Find a server that fits your play style, explore community listings, and submit your own world.

**Live demo:** https://mine-seek-minecraft-saa-s.vercel.app  
**Repository:** https://github.com/jakovstojcevic-ui/MineSeek

## Current features

- Cinematic, responsive landing page with an animated Minecraft-inspired voxel scene
- Empty community directory until real listings are connected; no fictional starter servers
- Server directory with text search, game-mode/version filters, and sorting
- Individual server profile pages
- Copy server address and browser-local demo voting
- Server submission form with client-side validation
- Submitted listings and votes saved to the current browser's `localStorage`
- Vercel SPA fallback for direct navigation to app routes
- GitHub Actions workflow for TypeScript checks and production build
- Scheduled CodeQL static security analysis for JavaScript/TypeScript
- Snyk CLI workflow for workspace dependency scanning (requires a Snyk account token stored as GitHub Actions secret `SNYK_TOKEN`)
- Dependabot weekly updates for npm/pnpm dependencies and GitHub Actions
- Supabase schema deployed with RLS enabled on all four public tables; Supabase security advisor reported no security findings after the hardening migration

## Important demo limitations

This is currently a frontend prototype, not a production server directory. The directory starts empty rather than showing fictional servers or fabricated player counts. The submission form only saves a draft to the submitting browser; it does not publish to a shared database or send a moderation request. There is no user account system, server-side validation, live Minecraft status query, or moderation/admin dashboard yet. Do not treat demo counts or addresses as real server data.

## Tech stack

- React + TypeScript
- Vite
- Wouter for client-side routes
- Tailwind CSS and custom styles
- pnpm workspace
- Vercel hosting
- Supabase backend schema deployed; frontend still in demo/localStorage mode

## Run locally

Requires Node.js 22+ and pnpm 10.26.1. The repository includes a pnpm lockfile. It currently needs a refresh to match the package manifest, so use the documented install command until that cleanup is completed.

```bash
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm install --frozen-lockfile
pnpm dev
```

For the full Windows walkthrough, see [docs/LOCAL_SETUP.md](./docs/LOCAL_SETUP.md).

## Security scanning

- CodeQL runs automatically on pushes, pull requests, and weekly schedule.
- Snyk workflow runs on pushes, pull requests, weekly schedule, and manual runs. The repository secret `SNYK_TOKEN` must contain a Snyk API token. Never commit the token into source code or chat.
- The Snyk workflow scans dependencies across the pnpm workspace and fails for high/critical severity findings.
- Dependabot checks npm/pnpm dependencies and GitHub Actions weekly.

## Checks

```bash
pnpm typecheck
pnpm build
```

GitHub Actions runs dependency installation, typechecking, and a production build on pushes to `main` and pull requests.

## Production deployment

Vercel is connected to this GitHub repository. The workspace root is the repository root.

- Build command: `pnpm build`
- Output directory: `artifacts/minecraft-server-discovery/dist/public`
- Vercel config: [`vercel.json`](./vercel.json)

## Supabase backend schema (database applied, frontend integration pending)

The initial schema in [`supabase/migrations/20261215121000_initial_mineseek_schema.sql`](./supabase/migrations/20261215121000_initial_mineseek_schema.sql) and hardening migration [`20261215123000_rls_performance_and_status_guard_hardening.sql`](./supabase/migrations/20261215123000_rls_performance_and_status_guard_hardening.sql) were applied to the connected Supabase project on 2026-12-15. They create profiles, server listings, moderation submissions, votes, indexes, and RLS policies, optimize auth UID policy evaluation, and protect server publication status. Supabase security advisor reported no security findings after hardening. Performance advisor reported unused indexes, expected before the frontend queries real data. This does not constitute a full penetration test or prove that the app is production-secure. The frontend is not yet connected to the database: the demo still uses localStorage and sample data. The next backend phase is wiring auth and data access, then testing policies and moderation end-to-end.

## Planned product milestones

1. Wire Supabase client, authentication, and shared server listings to the applied schema; keep public writes closed until moderation is ready.
2. Replace local-only submissions with persistent server listings and moderation states.
3. Add accounts/ownership so server owners can edit their own listings.
4. Add safe server-address validation and optional real status checks.
5. Add automated browser tests for discovery, filters, profiles, and submission.
6. Add abuse reporting, admin moderation, privacy policy, and terms before opening public submissions at scale.

## License

MIT. See [`LICENSE`](./LICENSE).
