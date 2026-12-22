# MineSeek — Minecraft world asset research

Research date: 2026-12-22  
Selected map: **Medieval Castle and Village by LostInMC**  
Source: https://www.planetminecraft.com/project/medieval-castle-and-village-free-map-download/  
Free download post: https://www.patreon.com/LostInMC/posts/medieval-castle-128063245

## Selected world: Medieval Castle and Village

- Creator: LostInMC.
- Asset type: complete Minecraft Java world ZIP.
- Contents: medieval castle on a hilltop, fully transformed village, interiors, plus bonus props including a dock and water mill.
- Free status: creator explicitly says the map is free, even though the download attachment is hosted on Patreon.
- Public-use permission: creator says the world/buildings may be used freely in own projects if the original creator is credited when used publicly. The creator also approved another user's use as a server lobby and market in a public comment.
- Commercial-use caution: the published wording does not explicitly settle commercial website use. MineSeek should not rely on this map in a monetized/commercial release until commercial permission is confirmed directly with the creator. For now, selected for development/testing and non-commercial capture only.
- Version: creator built it in Java Edition 1.19.3 and warns that blocks/buildings may not work properly in other versions. Inspect and test before capture; do not assume compatibility with newer versions.
- Credit to include: `Medieval Castle and Village by LostInMC` linking to the Planet Minecraft source page.
- Download: the user supplied the creator's free ZIP attachment on 2026-12-22. The archive opens successfully and was extracted for local inspection; the source world itself is not copied into the MineSeek repository.

## Verified archive inspection (2026-12-22)

- Archive: valid ZIP, approximately 51.3 MB compressed and 65.1 MB uncompressed; 258 files.
- `level.dat` identifies the world as `MAP Medieval Castle and Village` and reports DataVersion `3218` (Java 1.19.3 format).
- World spawn recorded in `level.dat`: X=461, Y=68, Z=-165.
- The archive includes the Overworld, Nether, and End region/entity/POI data, plus a 64×64 `icon.png` preview. The icon is a distant view of the castle on a wooded hill; it is only a tiny world icon, not suitable as production hero media.
- The map is structurally readable, but the actual world has not yet been rendered or captured in a Minecraft client. Do not treat the icon or any derived terrain diagnostic as finished in-game footage.
- This environment does not currently have a Minecraft client/renderer available, so no authentic MP4 capture has been produced. The next production step is to open this exact world in Java 1.19.3 (or a carefully tested compatible client), inspect the castle/village route, and record original footage. The archive remains a local user-provided asset; do not commit or redistribute it.

## Original capture plan

The final media must be recorded by MineSeek in-game, not copied from the creator's trailer or screenshots:

1. Establishing view of the castle and surrounding landscape.
2. Slow approach to the hilltop castle.
3. Travel through the village and reveal the entrance.
4. Continue through castle interiors.
5. Build an original underground MineSeek discovery hall connected to the environment.
6. Keep the lower scene readable so the existing server directory UI can sit naturally within it.

Use authentic Minecraft capture, natural lighting, restrained shaders, and one consistent camera direction. A still poster is an acceptable fallback but does not replace true camera travel. Avoid HUD, chat, player names, and recording controls.

## Rights safeguards

- Credit LostInMC and link the original source for public use.
- Do not claim the build as MineSeek's original work.
- Confirm commercial website use with the creator before monetizing MineSeek or using the map in a commercial release.
- Keep a source, date, permission summary, and required attribution in project notes.
- Re-check Mojang's current guidelines before publishing: https://www.minecraft.net/en-us/usage-guidelines
- Keep the Mojang/Microsoft non-affiliation notice visible on MineSeek.

## Previous candidates not selected

- SIPOVER CASTLE TOWN by Qu1nten: https://www.planetminecraft.com/project/sipover-castle-town-download/ — commercial use is allowed only with original transformation, but official download route redirected back to the project page.
- RebirthBuilds Medieval Fantasy Pack: https://www.planetminecraft.com/project/medieval-fantasy-pack-free-download/ — free schematic asset pack, not a complete world; not selected because the user chose the complete LostInMC world.
- Relicht Castle by Baitman777: https://www.planetminecraft.com/project/vanilla-relicht-castle-no-interior/ — schematic, no interior; not selected.

## Current state

The MineSeek feature branch supports an optional poster and scroll-scrubbed MP4 via Vite environment variables. The user-provided LostInMC archive has now been downloaded and structurally inspected locally, but no real in-game poster or video has been integrated. The CSS castle is still a placeholder. The next step is in-game inspection and original capture; commercial website use still needs direct creator confirmation.