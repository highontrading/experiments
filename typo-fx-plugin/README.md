# Typo FX

418 motion typography styles for talking-head reels, packaged as a Claude plugin.
Drop in a raw video, and Claude puts typography on it that moves with your words.

## Install

1. Claude desktop app → **Customize → Plugins → Add → Upload plugin** → choose `typo-fx-pro.zip` (or `typo-fx-free.zip`).
2. Start a task, share a folder for your videos and type **`/typo-fx:setup`**. Claude installs the engine (one time, a few minutes), creates your **Typo FX** folder and saves your brand.

Needs ffmpeg, Node.js 18+ and Python 3.9+ on the computer (setup tells you if one is missing).

## Make a reel

1. Put a raw video in **Typo FX → inbox**.
2. Tell Claude: *"`/typo-fx:edit` my latest video, bold finance look, text behind me on the hook"*.
3. Claude transcribes it, picks a style for every line and shows you a **storyboard**.
4. Give notes like you would to an editor: *"line 3 less busy"*, *"make the hook bigger"*.
5. Say **render**. The finished 1080x1920 reel with your original audio lands in **output**.

## Commands

| type | what it does |
|---|---|
| `/typo-fx:setup` | First-time install + your brand |
| `/typo-fx:edit` | Put typography on a video |
| `/typo-fx:effects` | Browse the 418 styles and 21 looks, see previews |
| `/typo-fx:style` | Match a reference reel, save your own look, or build a new style |

## What's inside

- **218 caption styles**: premium subtitle typography that runs with your speech.
- **200 poster styles**: big typographic posters that build as you talk, often behind you.
- Six families: warm editorial, Swiss minimal, soft beauty, bold cinema, neon tech, and **Kinetic**: big, smooth, mixed-size lockups with motion-blur entrances, focus pulls and text behind you, made for real talking-head footage, including see-through tinted and clear glass letters, inverse overlaps and captions that weave in front of and behind you.
- **21 looks** (Glass & Inverse, Kinetic Smooth, Kinetic Hype, Finance Bold, Podcast Clean, Beauty Luxe, Tech Neon, Street Poster, …).
- AI cut-out for text behind you, word-by-word sync from speech recognition, storyboard before render.

Free edition: 34 styles (including 4 Kinetic captions) and the two starter looks. Pro: everything.

## For the maintainer

```
skills/edit/engine/      renderer (engine.js, util.js, render.js, fonts)
skills/edit/library/     styles/<folder>/<id>.js, assets (fonts, textures), catalog.json, presets.json
skills/edit/scripts/typofx.py   the CLI every skill drives
tools/build_catalog.py   rebuild catalog.json (tags, tiers, previews) after adding styles
tools/package.py         build dist/typo-fx-free.zip and dist/typo-fx-pro.zip
```

Adding styles: drop the `.js` files into `skills/edit/library/styles/<folder>/`, then

```
node skills/edit/engine/render.js meta --out /tmp/meta.json
python3 tools/build_catalog.py /tmp/meta.json <path to vibe-fx-captions/site/catalog.json>
python3 tools/package.py
```

Tags (mood, niche, energy, moments) are rule-based from each style's description; put corrections in `tools/tag_overrides.json` as `{"style-id": {"niche": [...]}}`.
