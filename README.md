# MineSeek

A community-minded Minecraft server discovery atlas. Find a server that fits your play style, explore community listings, and submit your own world.

**Live demo:** https://mine-seek-minecraft-saa-s.vercel.app  
**Repository:** https://github.com/jakovstojcevic-ui/MineSeek

## Current features

- Responsive React/Vite application with landing page, directory, profile, and submission routes
- Supabase email magic-link authentication and persisted sessions
- Shared directory reads from published Supabase server records
- Authenticated server submissions stored as pending review requests
- Shared votes with one vote per account/server and a database-maintained vote total
- On-demand Minecraft Java/Bedrock status checks through `api/server-status.ts`
- Search, game-mode/version/edition/region filters, sorting, address copy, and optional Discord community links
- Vercel SPA fallback for direct navigation to app routes
- GitHub Actions workflow for unit tests, TypeScript checks, and production build
- CodeQL, Snyk workflow (requires `SNYK_TOKEN`), and Dependabot automation
- GitHub Actions pinned to reviewed full commit SHAs, least-privilege workflow permissions, and a scoped Snyk token

## Important limitations

The app reads only published listings from Supabase. The connected database had no public server rows at the last audit, so the public directory may be empty until real listings are published.

Authenticated submissions are stored as pending requests. A moderation dashboard and trusted approval endpoint are not implemented yet; submissions do not automatically become public.

Live status is best-effort and can be unavailable if the upstream provider or server cannot be reached. A failed check is not proof that a server is offline.

Comparison, saved-server, recent-view, and share features from PR #5 have not yet been ported into the Supabase-backed app. PR #5 must not be merged wholesale because it uses a browser-local data model.

## Tech stack

- React 19 + TypeScript
- Vite, Wouter, Tailwind CSS
- pnpm workspace
- Supabase Auth and PostgREST
- Vercel hosting

## Run locally

Requires Node.js 22+ and pnpm 10.26.1. From the repository root:

```bash
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm install --no-frozen-lockfile
pnpm dev
```

For the full Windows walkthrough, see [docs/LOCAL_SETUP.md](./docs/LOCAL_SETUP.md).

## Security scanning

See [docs/SECURITY_BASELINE.md](./docs/SECURITY_BASELINE.md) for the current security posture and the remaining manual GitHub settings.

- CodeQL runs automatically on pushes, pull requests, and its configured schedule.
- Snyk workflow requires the repository secret `SNYK_TOKEN`. Never commit the token into source code or chat.
- Dependabot checks npm/pnpm dependencies and GitHub Actions weekly.

## Checks

```bash
pnpm test
pnpm typecheck
pnpm build
```

GitHub Actions runs unit tests, typechecking, and a production build on pushes to `main` and pull requests.

## Production deployment

Vercel is connected to this GitHub repository. The workspace root is the repository root.

- Build command: `pnpm build`
- Output directory: `artifacts/minecraft-server-discovery/dist/public`
- Vercel config: [`vercel.json`](./vercel.json)

## Supabase backend

The connected Supabase project has the `profiles`, `servers`, `server_submissions`, and `server_votes` tables with RLS enabled. The frontend uses Supabase Auth and PostgREST through `artifacts/minecraft-server-discovery/src/lib/supabase.ts`.

The applied migration versions are `20261215121503`, `20261215121600`, `20261216181012`, and `20261217203653`; migration files are stored under `supabase/migrations` with those version prefixes. All four public tables have RLS enabled. The latest security hardening removed unnecessary `TRUNCATE`, `TRIGGER`, `REFERENCES`, and `MAINTAIN` privileges from browser-facing roles while preserving the app's required read/insert access. The app does not expose a moderation dashboard or trusted approval path yet. Supabase still reports leaked-password protection disabled; the current app uses magic-link authentication, not password login. Review this setting before introducing password auth. The pnpm lockfile is currently out of sync with the app package manifest; CI and Vercel temporarily use `--no-frozen-lockfile` until it is regenerated and checked in. This should be fixed before release. This is not a full penetration test.

The browser may store the authenticated session locally; server listings, pending submissions, and votes are shared database records. Never expose a Supabase service-role key to the browser.

## Planned product milestones

1. Build a trusted moderation workflow for pending submissions; never let a browser client publish listings.
2. Add owner tools so authenticated owners can edit only their own published listings.
3. Port comparison, saved servers, recent views, and sharing from PR #5 onto the Supabase-backed data model.
4. Add browser tests for discovery, filters, profiles, sign-in, submission, and moderation.
5. Improve rate limits, abuse reporting, privacy policy, terms, and data-deletion workflows before a public launch.
6. Consolidate the CSS and implement the approved cinematic torch/liquid-glass design without sacrificing existing behavior.

## License

MIT. See [`LICENSE`](./LICENSE).
