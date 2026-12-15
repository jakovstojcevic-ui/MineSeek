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

## Important demo limitations

This is currently a frontend prototype, not a production server directory. Listings, online-player counts, votes, addresses, and community links are illustrative demo data. The submission form only saves to the submitting browser; it does not publish to a shared database or send a moderation request. There is no user account system, server-side validation, live Minecraft status query, or moderation/admin dashboard yet. Do not treat demo counts or addresses as real server data.

## Tech stack

- React + TypeScript
- Vite
- Wouter for client-side routes
- Tailwind CSS and custom styles
- pnpm workspace
- Vercel hosting
- Supabase project connected for planned backend (currently empty; schema draft not applied)

## Run locally

Requires Node.js 22+ and pnpm 10.26.1.

```bash
corepack enable
corepack prepare pnpm@10.26.1 --activate
pnpm install --no-frozen-lockfile
pnpm dev
```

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

## Backend schema draft

A first Supabase schema proposal is stored at [`supabase/migrations/20261215121000_initial_mineseek_schema.sql`](./supabase/migrations/20261215121000_initial_mineseek_schema.sql). It outlines profiles, server listings, moderation submissions, votes, indexes, and basic row-level security. It is intentionally **not applied** to the database yet; review the data model and authentication/moderation rules before running it. The schema alone does not make the app backend-connected.

## Planned product milestones

1. Review and apply the initial Supabase schema; define the secure moderation endpoint.
2. Replace local-only submissions with persistent server listings and moderation states.
3. Add accounts/ownership so server owners can edit their own listings.
4. Add safe server-address validation and optional real status checks.
5. Add automated browser tests for discovery, filters, profiles, and submission.
6. Add abuse reporting, admin moderation, privacy policy, and terms before opening public submissions at scale.

## License

MIT. See [`LICENSE`](./LICENSE).
