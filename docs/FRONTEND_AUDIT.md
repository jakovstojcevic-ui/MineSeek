# MineSeek — Current Frontend Audit

**Reviewed:** 2026-12-16  
**Source:** main branch, app under artifacts/minecraft-server-discovery  
**Purpose:** Record what exists before visual redesign. This is a static source review; no local build, browser session, screenshot, or live backend test was run.

## Executive summary

MineSeek already has a coherent first visual identity: forest green, warm brass, parchment surfaces, editorial serif headings, and a field-guide metaphor. The redesign should evolve this foundation rather than discard it blindly.

The main weakness is not simply color or polish. The current experience mixes an editorial discovery concept with demo-only behavior and placeholder data. A redesign must make discovery more useful while making the demo limitations unmistakable.

## What is already working

- Four clear routes exist: home, server directory, server profile, and server submission.
- The visual vocabulary is reasonably consistent: forest/green, warm amber, parchment, Fraunces/DM Sans/DM Mono.
- Server cards have recognizable destination imagery, mode/version labels, address copy, and community links.
- The directory already has client-side search, mode/version filters, and sorting.
- The submission form has required fields, length constraints, and visible validation feedback.
- Several elements already have accessible labels, semantic landmarks, and test IDs.
- The app uses existing React, TypeScript, Vite, Tailwind, Wouter, and Lucide dependencies; Framer Motion is already in the dependency catalog.

## Important product and UX findings

### P0 — Demo data must not look like live server data

The starter dataset contains fictional .example addresses and sample names, descriptions, regions, online counts, capacities, votes, and Discord links. The UI does disclose demo status in some places, but the cards and detail pages still display player counts and vote totals in a way that can be mistaken for real metrics.

**Recommendation**
- Keep sample content only in an explicitly labelled demo environment.
- Use one consistent, highly visible "Illustrative demo data" treatment wherever sample metrics appear.
- For the public-facing visual concept, prefer removing player counts and vote rankings until real data exists.
- Do not use sample counts to sort by "popular" or "online" in a way that resembles real rankings.
- Do not use fictional external links as if they were real communities.

### P0 — Submission currently creates a browser-local demo entry

The form saves to localStorage, and the success page says the world is "on the map". The data is not sent to Supabase or shared with other visitors.

**Recommendation**
- Keep the page explicitly in demo mode and change success language to say the entry was saved in this browser only.
- Make the future production flow a pending submission requiring moderation.
- Never imply a server is publicly listed until the trusted moderation workflow exists.

### P1 — Directory controls need a stronger discovery model

The current directory has search, mode, version, and sort controls. It sorts by sample votes or sample online counts, but region exists in the data model and is not included in the primary filter set.

**Recommendation**
- Prioritize search, game mode, version, and region (if region is useful and data is reliable).
- Replace "popular/online" sorting with honest options until production metrics exist, such as alphabetical or recently added (only when real timestamps exist).
- Show active filters, clear-all, result count, and a useful no-results state.
- Keep filters easy to reach on mobile; avoid a desktop-only sidebar pattern.

### P1 — Server records need clearer trust and completeness metadata

The record type currently contains name, tagline, description, banner, IP, version, modes, online, capacity, votes, Discord, region, and featured. It does not show a clear verification state, submission date, last-updated date, or data source.

**Recommendation**
- Design explicit states such as "Community submitted", "Demo listing", and later "Verified connection" only if the product has a real verification process.
- Add last-updated/source metadata when backend data supports it.
- Treat missing values as missing; do not fill gaps with invented data.

### P1 — Imagery repeats across multiple server listings

The starter dataset imports only three banner assets and reuses them across eight sample listings. This reduces the feeling that each server is a distinct destination.

**Recommendation**
- Create an art direction and image selection guide.
- Give each featured listing a unique, relevant image where licensing/ownership permits.
- Use deliberate crops and consistent overlays; avoid unrelated AI-generated scenes implying real servers.

### P2 — Brand and layout refinement

The existing visual system has a useful foundation but could become more distinctive:
- The home page hero is atmospheric, but the primary discovery action is one click away rather than immediately available.
- The home page has benefits and featured cards, but needs a clearer "start exploring" interaction.
- The page mixes deep green hero/header surfaces with pale parchment sections; this contrast is promising and should be refined, not removed.
- The compass icon and "server atlas" wording are a start, but the wordmark and brand symbol need a more ownable design.
- The current card footer contains several competing actions and dense metadata. Prioritize one primary action and one secondary action.

## Technical and implementation notes

- The app routes are defined in src/App.tsx using Wouter.
- Server sample data and the ServerRecord type live in src/servers.ts.
- Demo submissions and votes use browser localStorage.
- The submit form restricts addresses to a fictional .example suffix and Discord URLs to discord.example; this is appropriate only for the current demo, not a production submission flow.
- The submit form generates slugs with a random suffix and selects a banner randomly. A production workflow needs stable IDs/slugs and controlled image handling.
- The app's package scripts currently expose dev, typecheck, build, and serve; no dedicated lint or Playwright test script was confirmed in the package manifest.
- index.html has basic title, description, Open Graph, and Twitter metadata. It should later receive a deliberate social preview image and route-aware metadata if useful.
- This review did not execute TypeScript, build, browser, accessibility, or security tests.

## Recommended redesign priorities

1. **Discovery first:** put a real search/discovery entry point high on the home page.
2. **Distinctive brand:** refine the Lantern Atlas idea with a more ownable mark, strong type hierarchy, and art-directed world imagery.
3. **Better server cards:** fewer competing footer controls, stronger information hierarchy, unique imagery, and honest status labels.
4. **Useful directory:** mode/version/region filters, active chips, clear-all, transparent sorting, and complete empty states.
5. **Trustworthy profiles:** clear address copy, community links, server details, and explicit source/status metadata.
6. **Honest submission:** simple form, clear demo/local-only explanation now, moderation expectations for the future.
7. **Quality:** responsive layouts, keyboard/focus states, reduced motion, image performance, and browser tests.

## Recommended implementation boundaries

- First pass: visual design and interaction improvements only.
- Do not combine the visual redesign with Supabase integration, authentication, RLS changes, moderation, or server-status infrastructure.
- Preserve the existing route structure and data contracts unless a documented design requirement justifies a small refactor.
- Create a feature branch, review the diff, run pnpm typecheck and pnpm build, and capture route screenshots before requesting a merge.
