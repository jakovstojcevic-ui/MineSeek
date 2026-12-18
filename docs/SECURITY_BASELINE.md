# MineSeek Security Baseline

Last reviewed: 2026-12-18

This is a practical project checklist, not a penetration-test report or a security certification.

## Implemented in the repository

- GitHub Actions workflows declare minimal permissions.
- Third-party GitHub Actions are pinned to full commit SHAs.
- Checkout does not persist its GitHub token in the worktree.
- Snyk's token is available only to the Snyk scan step, not dependency installation or other build steps.
- CI, Snyk, and Vercel currently use `pnpm install --no-frozen-lockfile` because the committed lockfile is stale relative to the app manifest. This is a reproducibility/supply-chain hygiene gap; regenerate and commit the lockfile, then switch all environments to `--frozen-lockfile` before release.
- Dependabot checks package and GitHub Actions updates weekly.
- Vercel sends HSTS, nosniff, anti-framing, strict referrer, and restrictive permissions headers.
- CodeQL and Snyk scans are configured.

## Verified in Supabase

- RLS is enabled on `profiles`, `servers`, `server_submissions`, and `server_votes`.
- Anonymous access is limited to reading published server listings.
- Authenticated users can read their own submissions/votes and insert submissions/votes subject to ownership checks.
- Authenticated browser clients do not have UPDATE or DELETE privileges on these tables.
- The latest hardening migration (`20261217203653`) removed `TRUNCATE`, `TRIGGER`, `REFERENCES`, and `MAINTAIN` from `anon`, `authenticated`, and `service_role` on existing public tables.
- Effective privileges were queried after the migration. Required SELECT/INSERT access remained; the removed privileges were false for all three roles.
- The vote-count trigger function is SECURITY DEFINER with a fixed empty search path and EXECUTE revoked from browser roles.
- **Vote authorization was tightened on 2026-12-18:** the `Users vote as themselves` INSERT policy now requires both `voter_id = auth.uid()` and that the referenced server currently has `status = 'published'`. The existing unique constraint on `(server_id, voter_id)` still enforces one vote per account per server. The migration is `20261218104448_restrict_votes_to_published_servers.sql`.
- The status API accepts only syntactically public hosts, uses a fixed HTTPS status-provider origin, encodes the target, enforces a timeout, and caches responses briefly. It does not directly connect to arbitrary user-supplied hosts.

## GitHub branch protection

- A repository ruleset named **Protect main** was created and verified as **Active**, targeting `main`.
- It requires pull requests, all configured required status checks, and conversation resolution; force pushes and deletion are blocked.
- The bypass list is empty.
- Required status checks: `Typecheck and production build`, `Analyze JavaScript and TypeScript`, and `Snyk dependency vulnerability scan`.
- Required approvals are set to 0 because this is currently a solo project. This does not bypass the required PR or status checks.

## Remaining Supabase configuration

- Supabase reports **Leaked Password Protection Disabled**. MineSeek currently uses email magic links, not password authentication. Enable leaked-password protection before adding password sign-in.
- The connected Supabase tools do not expose the project's Auth CAPTCHA and per-endpoint rate-limit settings for inspection. Before a public launch, manually review **Authentication → Bot and Abuse Protection** and **Authentication → Rate Limits**. Consider enabling CAPTCHA/Turnstile for sign-in and signup, and verify OTP/magic-link quotas and expiry. Supabase Auth provides platform-level rate limits, but these settings have not been independently verified here.
- The database's platform-owned `supabase_admin` role has broad default privileges for newly created objects in `public`. An attempt to alter those defaults was rejected by the platform role boundary. Therefore every future public table, sequence, and RPC/function migration must explicitly enable RLS where applicable and revoke/grant exact privileges. Do not assume a new public object is secure merely because existing tables are.
- No moderation dashboard or trusted approval endpoint exists. Never allow a browser client to publish, approve, reject, or suspend listings.
- Public live-status requests do not yet have application-level per-IP rate limiting; add a trusted rate-limit store before a larger public launch.
- Voting is one-per-account, not one-per-human; stronger anti-abuse controls may be needed if vote manipulation becomes a real issue.
- Never put a Supabase service-role/secret key in browser code, `VITE_*` variables, commits, or chat.

## Release checklist

- [ ] Regenerate and commit `pnpm-lock.yaml`, then enforce frozen installs.
- [x] `main` branch protection ruleset is active and verified.
- [ ] Required CI, CodeQL, and Snyk checks are green on the latest PR commit.
- [ ] No unresolved high/critical dependency or CodeQL findings.
- [ ] Supabase RLS and effective grants are rechecked after schema changes.
- [ ] Review Auth CAPTCHA and rate-limit settings before public launch.
- [ ] Production deployment is intentionally approved and verified separately from preview.
