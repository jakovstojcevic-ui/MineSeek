# MineSeek

A community-minded Minecraft server discovery atlas. Find a server that fits your play style, explore community listings, and submit your own world.

**Live demo:** https://mine-seek-minecraft-saa-s.vercel.app  
**Repository:** https://github.com/jakovstojcevic-ui/MineSeek

## Current features

- Cinematic, responsive landing page and featured demo listings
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
- Supabase schema deployed with RLS enabled on all four public tables; Supabase security advisor reports no security findings; RLS policies and status guard received a performance/security hardening migration

## Important demo limitations

This is currently a frontend prototype, not a production server directory. Listings, online-player counts, votes, addresses, and community links are illustrative demo data. The submission form only saves to the submitting browser; it does not publish to a shared database or send a moderation request. There is no user account system, server-side validation, live Minecraft status query, or moderation/admin dashboard yet. Do not treat demo counts or addresses as real server data.

## Tech stack

- React + TypeScript
- Vite
- Wouter for client-side routes
- Tailwind CSS and custom styles
- pnpm workspace
- Vercel hosting
- Supabase backend schema deployed; frontend still in demo/localStorage mode

## Run locally

Requires Node.js 22+ and pnpm 10.26.1.

```bash
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm install --no-frozen-lockfile
pnpm dev
```

## Security scanning\n\n- CodeQL runs automatically on pushes, pull requests, and weekly schedule.\n- Snyk workflow is also configured for pushes, pull requests, weekly schedule, and manual runs. To activate authenticated scans, create a Snyk account, connect/import this repository in Snyk, create a Snyk API token, then add it to GitHub repository Settings → Secrets and variables → Actions as `SNYK_TOKEN`. Never commit the token into source code or chat.\n- The Snyk workflow currently scans dependencies across the pnpm workspace and fails the scan step for high/critical severity issues once the secret is configured.\n\n## Checks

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

The initial schema in [`supabase/migrations/20261215121000_initial_mineseek_schema.sql`](./supabase/migrations/20261215121000_initial_mineseek_schema.sql) and hardening migration [`20261215123000_rls_performance_and_status_guard_hardening.sql`](./supabase/migrations/20261215123000_rls_performance_and_status_guard_hardening.sql) were applied to the connected Supabase project on 2026-12-15. They create profiles, server listings, moderation submissions, votes, indexes, and RLS policies, optimize auth UID policy evaluation, and protect server publication status. Supabase security advisor reports no security findings. Performance advisor only reports unused indexes, expected before the frontend queries real data. This does not constitute a full penetration test or prove that the app is production-secure. This does not constitute a full penetration test or prove that the app is production-secure. The frontend is not yet connected to the database: the demo still uses localStorage and sample data. The next backend phase is wiring auth and data access, then testing policies and moderation end-to-end.

## Planned product milestones

1. Wire Supabase client, authentication, and shared server listings to the applied schema; keep public writes closed until moderation is ready.
2. Replace local-only submissions with persistent server listings and moderation states.
3. Add accounts/ownership so server owners can edit their own listings.
4. Add safe server-address validation and optional real status checks.
5. Add automated browser tests for discovery, filters, profiles, and submission.
6. Add abuse reporting, admin moderation, privacy policy, and terms before opening public submissions at scale.

## License

MIT. See [`LICENSE`](./LICENSE).
