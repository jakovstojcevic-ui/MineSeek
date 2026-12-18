# MineSeek — instructions for AI coding agents

## Project source of truth
- Read `README.md`, `docs/DEVELOPMENT_ROADMAP.md`, and relevant source files before making changes.
- MineSeek is a React + TypeScript + Vite application in a pnpm workspace. The app package is `artifacts/minecraft-server-discovery`.
- Use the existing design system and dependencies. Avoid unrelated rewrites or adding packages without a clear reason.

## Working style
- Explain plans and important decisions in plain Croatian.
- Make small, reviewable changes and preserve existing work.
- Work on a feature branch; do not push directly to `main` when a branch/PR workflow is available.
- Never claim a test, build, scan, or deployment passed unless its result was actually checked.

## Product truth
- The frontend connects to Supabase Auth and PostgREST through `src/lib/supabase.ts` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Public directory reads return only published servers; authenticated submissions are inserted as pending review requests.
- Votes are stored in `server_votes`; a database trigger maintains `servers.votes_count`.
- Live status uses the same-origin `api/server-status.ts` endpoint. Never replace it with arbitrary URL fetching or an SSRF-prone proxy.
- The connected database had zero rows in the four public MineSeek tables at the last audit; do not invent listings, player counts, votes, or online states.
- There is no moderation dashboard or trusted approval workflow yet. Never automatically publish a submission or weaken RLS.
- PR #5 is a browser-local prototype. Port useful features selectively; do not merge its local-only data model over the Supabase-backed app.

## Security boundaries
- Never commit, print, or expose API tokens, passwords, private keys, or service-role credentials.
- Browser code may use only the Supabase publishable/anon key with appropriate RLS. Never put service-role credentials in frontend code or `VITE_*` variables.
- Keep publication/moderation actions on a trusted server-side path.
- Ask before destructive migrations, deleting data, changing authentication/RLS permissions, adding paid services, or deploying manually to production.
- Validate and constrain user-supplied URLs/addresses. Do not introduce SSRF-prone status checks.
- Keep RLS enabled on every exposed `public` table. Grant browser roles only the exact table/column privileges needed; do not grant `TRUNCATE`, `TRIGGER`, `REFERENCES`, or `MAINTAIN` to `anon`/`authenticated`.
- Audit effective grants and RLS policies after every database change. New tables, sequences, and RPC functions need explicit least-privilege grants; do not assume platform default privileges are safe.
- Keep GitHub Actions permissions minimal, pin third-party actions to full commit SHAs, scope secrets to the exact step that needs them, and keep CI/deployment installs aligned with the committed lockfile; do not enable frozen installs until the stale lockfile has been regenerated and verified.

## Verification
Run from the repository root:
```bash
pnpm test
pnpm typecheck
pnpm build
```
