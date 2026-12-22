# MineSeek world media

This folder is reserved for original, approved Minecraft captures used by the cinematic homepage.

## Expected files

- `mineseek-world-poster.webp` — 16:9 establishing frame of the castle approach.
- `mineseek-world-scroll.mp4` — optional 20–45 second camera journey, encoded as H.264 MP4.

The app reads these paths through Vite environment variables. Keep the actual large video out of Git if it would make the repository or deployment unnecessarily heavy; use the project's approved media hosting and configure the public URL there instead.

## Selected build candidate

The strongest newly researched candidate is **SIPOVER CASTLE TOWN by Qu1nten**: https://www.planetminecraft.com/project/sipover-castle-town-download/

The creator describes it as a complete world containing a large medieval town, castle, interiors, and paths. The published terms allow use in your own creations and commercial use (including Marketplace/commissions) when mixed with your own artwork. They prohibit redistributing the original files/assets and require that the result be appropriately transformed; a project consisting only of the creator's assets is not permitted. This makes it a promising base for a genuinely transformed MineSeek environment, not a map to re-upload unchanged.

The official download link was opened from the Planet Minecraft page, but the download could not be retrieved in this session. No world file has been downloaded or added to this repository. Before production use, retain a copy of the creator's terms and confirm whether a website camera capture with a MineSeek UI overlay meets their transformation condition. The page says credit is not required for use in own creations, but we should still include a voluntary credit.

Suggested credit: `Castle town build by Qu1nten` with the original page URL.

## Previous candidate — Relicht Castle

**Relicht Castle by Baitman777**: https://www.planetminecraft.com/project/vanilla-relicht-castle-no-interior/. The creator's comment explicitly allows use in a commercial project, prohibits selling the schematic itself, and asks for attribution. It is a WorldEdit schematic, not a complete world, and has no interior. The official download was temporarily unavailable/rate-limited during research on 2026-12-22, so no file has been added.

Required credit: `Relicht Castle by Baitman777` plus the original source page URL.

## Capture direction

Record in the same Minecraft world for every shot. Aim for realistic in-game visuals, natural lighting, restrained shaders, and a single slow camera path:

1. Establish the castle and surrounding landscape in a wide view.
2. Travel toward the outer gate without a sudden camera cut.
3. Pass into the courtyard and reveal the entrance.
4. Continue through the main hall.
5. Descend into the underground discovery hall; leave clear negative space where the server discovery interface appears.

Keep the camera speed steady, avoid fast turns, HUD elements, chat, player names, and visible recording controls. Frame the important architecture near the center so the footage can be cropped on mobile. Use a high-quality poster from the opening frame.

For scroll scrubbing, encode the video with frequent keyframes (roughly every 1 second) and test seeking on mobile. Provide a poster even when video is enabled.

## Rights and attribution

Use a world you built yourself, or one whose creator has explicitly allowed this use. Keep the creator name, source URL, license/permission, and required attribution in the project notes. A free download or permission to use a build in videos does not automatically grant permission to republish footage on a website or use it commercially.
