# MineSeek Discovery Features — Design

## Intent
Make MineSeek feel like a premium cinematic Minecraft server directory while helping visitors shortlist servers and reach their server details quickly.

## Goals
- Let visitors compare up to three server listings at once.
- Keep a device-local history of recently viewed server profiles.
- Let visitors share a stable URL to a server profile.
- Improve server profiles with clearer metadata, address actions, and a useful join flow.
- Improve cinematic presentation without replacing the existing torch / End portal identity.

## Non-goals
- No public account system, cross-device sync, database, or real-time server ping in this change.
- No claim that sample player counts or votes are live.
- No arbitrary browser control of installed Java launchers.

## Join behavior and constraints
- Java Edition: copy the address and show concise instructions to join through Multiplayer / Direct Connection. Java Quick Play exists as a game launch argument, but a normal website cannot reliably pass it to an already installed third-party launcher. A future MineSeek desktop companion can register a custom URI protocol and invoke the selected launcher.
- Bedrock Edition: a documented `minecraft://?addExternalServer=...` deep link may add a server on supported devices. Treat it as best-effort and provide a copy-address fallback. Do not promise universal support.

## State and privacy
- Compare selections, recent views, and saved servers remain in localStorage on the current browser/device.
- Compare is capped at three entries; recent history is capped at six.
- Removing browser storage clears these local-only preferences.

## UX direction
- Dark, cinematic, high-contrast, restrained glass UI.
- Preserve the existing torch and End portal hero.
- Use real screenshots with attribution where applicable; generated artwork is original voxel-inspired art, not official Mojang assets.
- Respect reduced-motion preferences and keep all controls keyboard accessible.

## Approaches considered
1. Add a backend and user accounts now — rejected because the current preview has no backend and this would expand scope substantially.
2. Keep the current local-first architecture and add browser-local features — selected because it fits the current app and can be tested without inventing server infrastructure.
3. Pretend a web URI can launch any Java launcher — rejected because no universal Java launcher URI exists.

## Builder decisions
- Reuse the existing React, Wouter, localStorage, and Tailwind/CSS patterns.
- Add a dedicated compare route and a reusable compare selection bar.
- Record recent profile views from the profile route.
- Use Web Share API with clipboard fallback.
- For Java, use copy-and-instructions; reserve true one-click Java joining for a future installed MineSeek Launcher.
