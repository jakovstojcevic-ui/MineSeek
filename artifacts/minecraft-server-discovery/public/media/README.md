# MineSeek world media

This folder is reserved for original, approved Minecraft captures used by the cinematic homepage.

## Expected files

- `mineseek-world-poster.webp` — 16:9 establishing frame of the castle approach.
- `mineseek-world-scroll.mp4` — optional 20–45 second camera journey, encoded as H.264 MP4.

The app reads these paths through Vite environment variables. Keep the actual large video out of Git if it would make the repository or deployment unnecessarily heavy; use the project's approved media hosting and configure the public URL there instead.

## Selected free build source

**Medieval Fantasy Pack by RebirthBuilds**: https://www.planetminecraft.com/project/medieval-fantasy-pack-free-download/

The free 1.20+ pack contains 55+ medieval/fantasy schematic assets. The creator explicitly permits use in any project, including commercial use, provided the final work also includes the user's own original work. MineSeek must therefore build an original connected environment around these assets (terrain, castle approach, streets, interiors, and underground discovery hall), not simply publish the pack unchanged. We should voluntarily credit RebirthBuilds and link to the source.

The official download control redirected back to the project page in this session. No archive has been downloaded or added yet.

## Free complete-world lead (commercial use unconfirmed)

**Medieval Castle and Village by LostInMC**: https://www.planetminecraft.com/project/medieval-castle-and-village-free-map-download/

This is a free Java world with a hilltop castle, village, and interiors. The creator allows public-project use with credit, but the post does not explicitly confirm commercial website use. Do not use it in a monetized MineSeek release unless the creator confirms permission. The creator's post says it was made for Java 1.19.3 and newer-version compatibility is not guaranteed.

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
