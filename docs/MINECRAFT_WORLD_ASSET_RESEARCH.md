# MineSeek — Minecraft world asset research

Research date: 2026-12-22  
Target use: an original, scroll-scrubbed Minecraft camera journey for the MineSeek homepage.

## Preferred candidate: SIPOVER CASTLE TOWN

- Creator: Qu1nten.
- Official project page: https://www.planetminecraft.com/project/sipover-castle-town-download/
- Asset type: complete Java world download.
- Current compatibility: the creator's update log says the world was updated for Minecraft 26.3 on 2026-12-18.
- Described contents: a large medieval town, castle, interiors, and connected paths.
- Published use terms: the creator permits use in the user's own creations and commercial use (including Marketplace/commissions) when mixed with the user's own artwork. The original files/assets may not be republished or redistributed. The result must be appropriately transformed; a project consisting only of the creator's assets is not sufficiently transformed.
- Fit: better spatial continuity than a standalone castle schematic because the source is described as a whole town/world with interiors. It may still need an original underground hall, terrain changes, MineSeek-specific architecture, and original capture/editing to satisfy the transformation requirement and the intended scroll narrative.
- Credit: the creator says credit is not required for use in own creations. MineSeek should nevertheless voluntarily credit Qu1nten and link to the original page.
- Retrieval check (2026-12-22): the official project page and creator's use terms are readable. The page exposes the normal official download-mirror route, but following that route through the available browser/download clients redirects back to the project page instead of returning the ZIP. A direct download attempt also failed. No archive has been downloaded, inspected, or added to the repository. No mirror limits or access controls were bypassed.
- Required next validation: obtain the ZIP through the normal official route, inspect the actual world, verify version/build layout, and confirm with the creator that a hosted website camera capture with a MineSeek interface overlay satisfies the transformation condition. Do not redistribute the source world or its files.

## Previous candidate: Relicht Castle

- Creator: Baitman777; the page also credits Team of Legends of Esper.
- Official page: https://www.planetminecraft.com/project/vanilla-relicht-castle-no-interior/
- Asset type: WorldEdit schematic, not a complete world.
- Creator comment permits use in a commercial project, prohibits selling the schematic, and requests attribution.
- The build has no interior, so courtyard, hall, and underground discovery hall would need to be created separately in an original world.
- The official download was temporarily unavailable/rate-limited during research on 2026-12-22. No schematic has been downloaded.
- Required attribution: “Relicht Castle by Baitman777” and the source page URL.

## Other researched leads

- LostInMC, Medieval Castle and Village: https://www.planetminecraft.com/project/medieval-castle-and-village-free-map-download/ — free world; creator allows public-project use with credit. Commercial website terms are not explicit enough to rely on without confirmation.
- TryzzMC, Medieval / Fantasy Castle Ruins: https://www.planetminecraft.com/project/medieval-castle-ruins/ — free Java world, but the stated terms are non-commercial unless discussed with the creator.
- TryzzMC, Fantasy Castle — Survival Spawn: https://www.planetminecraft.com/project/fantasy-castle-survival-spawn/ — free world; stated terms are non-commercial unless discussed with the creator.
- Qu1nten's project is currently the best lead because the stated terms expressly contemplate commercial use when combined with original artwork, subject to the transformation and no-redistribution conditions.

## Original capture plan

The final media must be recorded by MineSeek in-game, not copied from another creator's trailer or screenshots:

1. Establishing view of the castle and surrounding landscape.
2. Slow approach to the gate.
3. Courtyard reveal and entrance.
4. Main hall traversal.
5. Descend into an original MineSeek underground discovery hall.
6. Keep the lower scene readable so the existing server directory UI can sit naturally within it.

Use authentic Minecraft capture, natural lighting, restrained shaders, and one consistent camera direction. A still poster is an acceptable fallback but does not replace true camera travel. Avoid HUD, chat, player names, and recording controls.

## Rights safeguards

- A creator's permission to download a world is not automatically permission to republish that world.
- Permission to make gameplay videos does not automatically grant rights to reuse someone else's recorded video or screenshots.
- Do not hotlink or rehost third-party screenshots/trailers as MineSeek production media without explicit permission.
- Keep a source, date, permission summary, and credit record for each asset.
- Re-check Mojang's current guidelines before publishing: https://www.minecraft.net/en-us/usage-guidelines
- Keep the Mojang/Microsoft non-affiliation notice visible on MineSeek.

## Current state

The MineSeek feature branch supports an optional poster and scroll-scrubbed MP4 via Vite environment variables, but no real world file, poster, or video has been integrated. The CSS castle is still a placeholder. Qu1nten's official mirror route currently loops back to the project page in the available retrieval clients; no download was bypassed. Next step is to obtain and inspect the world through the normal official download route, then make an original transformed MineSeek scene and capture it.
