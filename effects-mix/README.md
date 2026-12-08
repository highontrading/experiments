# VIBE FX mix reels (mx01-mx05)

Five 15 s reels that reuse existing effects from all four backgrounds (dark studio, pink, red, purple).
Each effect is re-rendered at 1080x1920 in its own pack engine at the reel window it was authored for, with only that
effect active and the HUD driven by the new reel's timeline ("MIX.0N — nn / 10"). End card comes from the pack of the
last effect. Brian VO per effect name, catalog SFX, music bed, two-pass loudnorm to -14 LUFS / -1.5 dBTP.
@ideabro.studio watermark: small Plex Mono line, top-right under the counter, colour per background (wm/).

Needs the pack branches checked out under /home/user/src (red: project-thread-4nrdsr incl. effects-lab, pink: kpjbb6,
purple: iqta6i), base clips from the project uploads, MODNet in ~/.cache/vibe-editor. `bash prep_all.sh`, then
`python3 build.py mx01`. Outputs: /mnt/project-files/vibefx-mix/reels/.
