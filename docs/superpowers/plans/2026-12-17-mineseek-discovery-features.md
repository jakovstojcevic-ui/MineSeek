# MineSeek Discovery Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add compare, recently viewed, profile sharing, richer server profiles, and a truthful launcher-aware join flow to MineSeek.

**Architecture:** Keep the existing React/Wouter app and localStorage persistence. Extract pure storage/URL helpers into a small module, then wire those helpers into the directory, profile, and compare routes. Keep all data local to the visitor's browser.

**Tech Stack:** React 19, TypeScript, Wouter, Tailwind CSS, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-17-mineseek-discovery-features-design.md`

## Global Constraints
- Java and Bedrock listings have distinct connection behavior; Bedrock uses a documented deep link only when explicitly selected.
- Never claim player counts or votes are live.
- Compare maximum is three servers; recent history maximum is six.
- No browser-only claim of launching Java Edition or TLauncher.
- Respect reduced-motion and keyboard focus.
- Preserve the torch / End portal identity and dark glass visual language.

## Review Focus
- Malformed localStorage values must not crash app initialization.
- Duplicate compare/recent IDs must not appear.
- Compare cannot exceed three selections.
- Profile share must fall back when Web Share API is unavailable.
- Java join must not send users to an unsupported URI scheme.

---

### Task 1: Pure feature helpers and tests

**Files:**
- Create: `artifacts/minecraft-server-discovery/src/server-features.js`
- Create: `artifacts/minecraft-server-discovery/src/server-features.d.ts`
- Create: `artifacts/minecraft-server-discovery/src/server-features.test.js`
- Modify: `artifacts/minecraft-server-discovery/package.json`

- [x] Write tests for ID parsing, compare cap/toggle, recent ordering/cap, and Java address formatting.
- [x] Add a `test` script using `node --test src/server-features.test.js`.
- [x] Implement the minimal pure helper functions and declarations.
- [x] Run the test command and record the result.

### Task 2: Compare and recently viewed

**Files:**
- Modify: `artifacts/minecraft-server-discovery/src/App.tsx`

- [x] Wire compare and recent IDs to localStorage through the helper module.
- [x] Add compare controls to server cards and a persistent selection bar.
- [x] Add the `/compare` route with a three-server comparison view.
- [x] Record profile visits and show a recently viewed section on the home page.
- [x] Run the package typecheck and build.

### Task 3: Share and profile / join improvements

**Files:**
- Modify: `artifacts/minecraft-server-discovery/src/App.tsx`
- Modify: `artifacts/minecraft-server-discovery/src/index.css`

- [x] Add share actions using Web Share API and clipboard fallback.
- [x] Improve profile layout with clear server details, tags, address, community, and comparison action.
- [x] Add a Java join panel that copies the address and explains the supported manual connection steps.
- [x] Add a Bedrock deep-link helper only if the listing is explicitly marked Bedrock; otherwise keep the current Java behavior.
- [x] Run package typecheck and build.

### Task 4: Cinematic polish and verification

**Files:**
- Modify: `artifacts/minecraft-server-discovery/src/index.css`
- Modify: `artifacts/minecraft-server-discovery/src/App.tsx` (only if needed)

- [x] Refine image framing, dark overlays, subtle motion, and gallery presentation while preserving current image attributions.
- [x] Confirm reduced-motion behavior and mobile layouts.
- [x] Run tests, typecheck, and production build (6 tests pass; typecheck and Vite build pass).
- [ ] Inspect a fresh Vercel preview; blocked for now by the team's daily Vercel deployment API quota.
