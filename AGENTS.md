# MineSeek — instructions for AI coding agents

## Project source of truth
- The GitHub repository is the source of truth for implementation details.
- Read `README.md`, `docs/DEVELOPMENT_ROADMAP.md`, and relevant source files before making changes.
- MineSeek is a React + TypeScript + Vite application in a pnpm workspace. The app package is `artifacts/minecraft-server-discovery`.
- Use the existing design system and dependencies. Avoid unrelated rewrites or adding packages without a clear reason.

## Working style
- Explain plans and important decisions in plain Croatian.
- Make small, reviewable changes. State which files will change before broad work.
- Preserve existing work. Inspect `git status` and the diff before editing; never discard user changes.
- Work on a feature branch. Do not push directly to `main` when a branch/PR workflow is available.
- Do not claim a test, build, scan, or deployment passed unless it was actually run and its result was checked.

## Product truth
- The current website is a public demo, not yet a production server directory.
- Sample listings, player counts, votes, and browser-local submissions are demo data.
- Supabase schema and RLS migrations are already applied, but the frontend is not yet connected to Supabase.
- Do not describe demo data as live or real. Do not open public submissions until authentication, trusted moderation, and abuse controls are implemented.

## Security boundaries
- Never commit, print, or expose API tokens, passwords, private keys, or service-role credentials.
- Browser code may use only the Supabase publishable/anon key with appropriate RLS. Never put the service-role key in frontend code or `VITE_*` variables.
- Keep server publication/moderation actions on a trusted server-side path. Do not let a client set listing status to published.
- Ask the project owner before destructive migrations, deleting data, changing authentication/RLS permissions, adding paid services, or deploying manually to production.
- Validate and constrain user-supplied URLs/addresses. Do not introduce a server-status checker that can make arbitrary internal network requests (SSRF).

## Verification
Run from the repository root:
```bash
pnpm typecheck
pnpm build
```
The repository currently has these verification scripts. Do not assume lint or Playwright tests exist until checked.
