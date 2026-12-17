# MineSeek Security Baseline

Last reviewed: 2026-12-17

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
- The status API accepts only syntactically public hosts, uses a fixed HTTPS status-provider origin, encodes the target, enforces a timeout, and caches responses briefly. It does not directly connect to arbitrary user-supplied hosts.

## Required manual GitHub setting: protect `main`

The connected GitHub integration can read repository rulesets (none were returned) but cannot read or change classic branch-protection settings. The GitHub UI also indicated that `main` is unprotected. Before merging this PR, open:

**Repository → Settings → Branches → Add branch protection rule**

Set branch name pattern to `main`, then enable:

1. Require a pull request before merging.
2. Require status checks to pass before merging:
   - `Typecheck and production build`
   - `Analyze JavaScript and TypeScript`
   - `Snyk dependency vulnerability scan`
3. Require conversation resolution.
4. Do not allow force pushes.
5. Do not allow deletions.
6. Include administrators / do not allow bypassing the rules.

For a solo project, required approvals can remain at 0; the PR requirement and required checks still block direct unreviewed changes. If another trusted reviewer is available, require one approval.

After saving, verify that GitHub shows `main` as protected and that a test PR cannot merge until all required checks pass. Do not enable a required status check until it has appeared at least once on a PR.

## Remaining Supabase configuration

- Supabase reports **Leaked Password Protection Disabled**. MineSeek currently uses email magic links, not password authentication. Enable leaked-password protection before adding password sign-in.
- The database's platform-owned `supabase_admin` role has broad default privileges for newly created objects in `public`. An attempt to alter those defaults was rejected by the platform role boundary. Therefore every future public table, sequence, and RPC/function migration must explicitly enable RLS where applicable and revoke/grant exact privileges. Do not assume a new public object is secure merely because existing tables are.
- No moderation dashboard or trusted approval endpoint exists. Never allow a browser client to publish, approve, reject, or suspend listings.
- Public live-status requests do not yet have application-level per-IP rate limiting; add a trusted rate-limit store before a larger public launch.
- Never put a Supabase service-role/secret key in browser code, `VITE_*` variables, commits, or chat.

## Release checklist

- [ ] Regenerate and commit `pnpm-lock.yaml`, then enforce frozen installs.
- [ ] `main` branch protection is enabled and verified.
- [ ] Required CI, CodeQL, and Snyk checks are green.
- [ ] No unresolved high/critical dependency or CodeQL findings.
- [ ] Supabase RLS and effective grants are rechecked after schema changes.
- [ ] Production deployment is intentionally approved and verified separately from preview.
