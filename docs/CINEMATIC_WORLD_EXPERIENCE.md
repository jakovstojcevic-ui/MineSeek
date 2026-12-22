# MineSeek — Cinematic World Experience

Status: approved visual direction; implementation plan  
Branch: `feat/cinematic-world-scroll`

## Product direction

MineSeek is a Minecraft server discovery platform presented as one continuous, explorable Minecraft environment. The page should feel like a camera journey through a real Minecraft world, not a conventional landing page with stacked rounded cards.

Visual target:
- Realistic Minecraft shaders and authentic in-game capture.
- Monumental but believable castle architecture, natural terrain, forests, caves, and an Ancient City-inspired deep underground.
- Natural daylight, atmospheric distance, moving clouds/water/foliage, subtle particles, and occasional ambient mobs.
- Restrained dark UI overlay, crisp typography, square or subtly rounded geometry; avoid generic AI-looking card layouts, excessive glass, neon colors, and fantasy illustration aesthetics.
- No mandatory torch mascot or decorative logo prop.

## Scroll narrative

1. **Castle approach / hero** — full-bleed scene fills the viewport. The castle is visible immediately. Minimal navigation and a concise discovery message sit over the footage.
2. **Upper towers** — scroll advances the camera down the same environment. Towers, roofs, walls, and distant landscape move at different depths.
3. **Courtyard and entrance** — camera reaches the castle grounds and main gate. Ambient life (for example chickens, villagers, leaves, birds if present in the captured scene) gives the world motion.
4. **Interior / descent** — transition through the gate and halls into underground architecture. The transition may use a second connected shot if a single continuous capture is impractical, but must preserve camera direction, lighting, and spatial continuity.
5. **Underground discovery hall** — the primary server discovery interface appears as part of the environment. Search and filters remain easy to find and usable; server listings use large rectangular image-led panels with concise metadata.
6. **Caves / ancient depths** — additional server categories, recently added listings, and curated worlds appear as the environment darkens and opens into caves / ancient underground spaces.
7. **Footer / exit** — clear navigation, submission link, and legal links; do not hide essential controls in the visual journey.

## Motion and interaction

- Scroll is the primary camera control. Use a scroll timeline with a small number of carefully art-directed scene beats.
- The preferred final asset is a real, high-quality Minecraft capture. A single high-resolution still can also work if it has enough depth for restrained parallax and ambient animation; do not imply that a flat still creates true 3D camera travel.
- Add lightweight parallax layers only where they improve depth; do not fake a 3D world from a pile of unrelated images.
- Ambient loops (clouds, water, leaves, particles, mobs) should be subtle and must not distract from server discovery.
- Optional pointer-driven camera yaw is a later enhancement, capped to a small angle and disabled on touch devices / reduced-motion settings. It must not compete with scroll.
- Do not require a heavy interactive 3D scene for the first milestone. A true real-time 3D camera can be evaluated after the video-led experience is proven.

## Technical approach

Current app: React 19 + TypeScript + Vite + Tailwind CSS in a pnpm workspace. Framer Motion is already installed. Keep the existing Wouter routes, auth, Supabase integration, directory filters, server profiles, and submission flow intact.

Recommended first implementation:
- Create a dedicated cinematic homepage component and keep directory/profile/submit routes separate.
- Use Framer Motion's scroll progress / transforms for UI and lightweight parallax where suitable; use a native `<video>` element for a supplied, licensed scene capture.
- Use lazy loading for below-the-fold media, poster images, and responsive video sources.
- Provide a static poster / simplified scene on mobile, low-power devices, and `prefers-reduced-motion`.
- Pause video when the page is hidden or the hero is far outside the viewport; respect data-saving preferences where possible.
- Keep text contrast, keyboard focus, semantic headings, and navigation accessible over footage.
- The underground discovery hall includes a working search handoff to the existing directory; the query is carried into the directory search.
- Include Mojang's required non-affiliation disclaimer prominently wherever Minecraft assets are used. Re-check the current [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines) before publishing; the guidelines distinguish your own gameplay capture from another creator's footage and place additional limits on commercial use.
- Do not add Three.js, GSAP, or another large dependency until there is a measured need.

## Authentic asset requirements

Do not hotlink arbitrary search-engine image results. Final world imagery should be authentic Minecraft capture or artwork explicitly approved for MineSeek; AI-generated concept art may be used for exploration only, not presented as authentic in-game footage.

Required source assets:
- One wide, high-resolution castle establishing shot (hero poster).
- A continuous camera-move video, ideally 20–45 seconds, captured in Minecraft with realistic shaders; or a set of connected clips with matching camera path and lighting.
- Optional short ambient loops / separate layers only if they are authentic captures from the same world.
- Server card images should come from the server owners or explicitly licensed builder screenshots.

For every asset, record the creator/source, permission or license, and any attribution requirement. Do not publish a third-party screenshot or video until its reuse rights are clear.

## Cinematic media integration

The homepage now supports an approved still image and an optional scroll-scrubbed Minecraft video without requiring a code change for each asset revision.

Configure these Vite environment variables in the app environment:

```bash
VITE_MINESEEK_WORLD_POSTER=/media/mineseek-world-poster.webp
VITE_MINESEEK_WORLD_VIDEO=/media/mineseek-world-scroll.mp4
```

Place the corresponding files in `artifacts/minecraft-server-discovery/public/media/` so they are served from `/media/`. The poster can be used on its own: it receives restrained parallax and ambient CSS motion. When a video is configured, scroll progress seeks through the clip while lightweight cloud, haze, and particle layers continue moving. If the video cannot load, the poster or CSS scene remains as a fallback. Reduced-motion preferences disable video scrubbing.

The video should be a single, stable camera journey with a clear establishing view and a continuous descent. Aim for a well-compressed 20–45 second 16:9 master; create mobile crops only if the framing requires them. Do not add a remote third-party URL as an asset source unless its reuse rights and delivery reliability are confirmed.

## Performance and quality gates

- Keep the main video compressed and responsive; avoid loading multiple full-resolution videos at once.
- Provide a poster and image fallback; never leave an empty or black hero if video cannot play.
- Test desktop, tablet, and mobile, including touch scrolling.
- Test keyboard navigation and reduced motion.
- Verify that search, filters, server profiles, sign-in, and server submission still work.
- Run `pnpm typecheck` and `pnpm build` from the repository root.
- Do not deploy manually; review through a feature branch / pull request.

## Current prototype status

The current branch contains a scroll-driven scene scaffold with a castle approach, courtyard, interior hall, and underground chapter. It now also accepts an optional poster image and a scroll-scrubbed video through Vite environment variables. Ambient clouds, haze, and particles continue as lightweight overlays; if no approved media is configured, the CSS-built scene remains visible. No final Minecraft poster or video is committed yet, so the current art is still a structural placeholder and must not be mistaken for finished in-game imagery. The discovery panel remains inside the scrolling scene; existing server records, voting, and status behavior are reused rather than fabricated. A functional search field now passes the query into the existing directory, and the footer carries a visible Mojang/Microsoft non-affiliation disclaimer.

## First implementation sequence

1. Refine the full-bleed hero and scroll narrative shell with accessible fallbacks.
2. Integrate approved real Minecraft capture assets.
3. Add scroll-synchronized camera movement and seamless scene transitions.
4. Place the existing server discovery interface into the underground discovery section.
5. Add restrained ambient motion and optional pointer yaw only after performance testing.
6. Finish responsive behavior and the existing 17-point polish checklist.


## Early world / footage candidates

These are research leads, not approved production assets:

- **LostInMC — Medieval Castle and Village**: the creator's post offers a free world and says the world/buildings may be used in public projects with creator credit. The map includes a castle, transformed village, and interiors, making it a useful candidate for a custom camera capture. Confirm the creator's current terms before any commercial use, and credit the original creator. Source: https://www.patreon.com/LostInMC/posts/medieval-castle-128063245
- **Stonehill Castle cinematic by Lost Land Media / FALL Studios**: useful as a visual reference for vanilla textures with BSL/Complementary shaders and Replay Mod camera work. No permission to reuse the video itself has been established; do not download, crop, embed, or republish it as MineSeek footage without permission. Source: https://minecraft.mgn.tv/stonehill-castle-minecraft-cinematic-trailer
- **Minecraft Usage Guidelines**: Mojang permits creators to make and share their own gameplay videos and screenshots under its stated conditions. This does not grant permission to reuse another creator's footage. Source: https://www.minecraft.net/en-us/usage-guidelines

Preferred next asset route: test the LostInMC world as a candidate environment, then record an original MineSeek camera path if the creator's terms and capture quality fit the project. If commercial use is planned later, get explicit confirmation first.

## Selected Minecraft build candidate — Relicht Castle

- Source: https://www.planetminecraft.com/project/vanilla-relicht-castle-no-interior/
- Creator: Baitman777; the page also credits the Team of Legends of Esper.
- Asset type: WorldEdit schematic, not a complete world save.
- Visual fit: a very large vanilla medieval/fantasy castle exterior, suitable as the exterior landmark for the camera approach and courtyard.
- Interior limitation: the published version has no interior. The courtyard-to-hall-to-underground transition must be built separately in an original MineSeek world, then the schematic placed into that same world.
- Creator permission: a comment by Baitman777 explicitly allows use in a commercial project, but says the schematic itself must not be sold. The creator asks to be credited as the originator.
- Required attribution: "Relicht Castle by Baitman777" with the original page URL above. Do not rehost or sell the schematic.
- Download status (2026-12-22): Planet Minecraft's official download page was reached, but returned "Download Unavailable" because the file had been downloaded multiple times recently. Do not bypass this limit. No schematic has been added to the repository yet.

### Secondary candidate — Medieval Castle and Village (LostInMC)

- Source: https://www.patreon.com/LostInMC/posts/medieval-castle-128063245
- Free Java world download with a hilltop castle, transformed village, detailed interiors and extra props.
- Creator permits use of the world/buildings in public projects with credit.
- Commercial website use is not explicitly settled by the post; do not use it in a monetized/commercial release without written confirmation.

### Additional candidate — 5+ Epic Medieval Build (LionCheater)

- Source: https://www.planetminecraft.com/project/minecraft-5-epic-medieval-build/
- Creator explicitly says the downloadable map may be used commercially.
- Contains five medieval buildings rather than one connected castle environment.
- Its download page was also temporarily rate-limited during research.

**Implementation decision:** Relicht Castle is the preferred exterior landmark. Build the courtyard, interior hall and underground discovery hall as original MineSeek construction in the same world, then record a fresh camera capture. Do not copy or rehost third-party creator videos or screenshots.
