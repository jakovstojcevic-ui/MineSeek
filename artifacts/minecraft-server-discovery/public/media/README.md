# MineSeek world media

This folder is reserved for original, approved Minecraft captures used by the cinematic homepage.

## Expected files

- `mineseek-world-poster.webp` — 16:9 establishing frame of the castle approach.
- `mineseek-world-scroll.mp4` — optional 20–45 second camera journey, encoded as H.264 MP4.

The app reads these paths through Vite environment variables. Keep the actual large video out of Git if it would make the repository or deployment unnecessarily heavy; use the project's approved media hosting and configure the public URL there instead.

## Selected free world

**Medieval Castle and Village by LostInMC**  
Planet Minecraft: https://www.planetminecraft.com/project/medieval-castle-and-village-free-map-download/  
Free download post: https://www.patreon.com/LostInMC/posts/medieval-castle-128063245

The creator says the world is free and permits use in own public projects when credited. It includes a hilltop castle, transformed village, interiors, dock, and water mill. Credit: `Medieval Castle and Village by LostInMC` with the Planet Minecraft source link.

**Important:** the creator's post says the map was made in Java Edition 1.19.3 and warns that newer-version compatibility is not guaranteed. The post does not explicitly confirm commercial website use. Use for development/testing and non-commercial capture for now; obtain explicit commercial permission before monetizing MineSeek or using it in a commercial release.

The official download link on Planet Minecraft redirects back to the project page. The creator's Patreon post exposes the free ZIP attachment, but the available retrieval client could not download it. No archive has been downloaded or added yet.

## Capture direction

Record in the same Minecraft world for every shot. Aim for realistic in-game visuals, natural lighting, restrained shaders, and a single slow camera path:

1. Establish the castle and surrounding landscape in a wide view.
2. Travel toward the hilltop castle.
3. Pass through the village and reveal the entrance.
4. Continue through castle interiors.
5. Descend into an original MineSeek underground discovery hall; leave clear negative space where the server discovery interface appears.

Keep camera speed steady, avoid fast turns, HUD elements, chat, player names, and visible recording controls. Frame important architecture near the center so footage can be cropped on mobile. Use a high-quality poster from the opening frame.

For scroll scrubbing, encode the video with frequent keyframes (roughly every 1 second) and test seeking on mobile. Provide a poster even when video is enabled.

## Rights and attribution

Credit LostInMC and link the original source page. Do not claim the build as MineSeek's original work. Confirm commercial website use with the creator before monetizing MineSeek. Keep source, date, permission summary, and required attribution in project notes. A free download does not automatically grant every possible commercial right.
