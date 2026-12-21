# SOUND FX

250 premium, code-designed sound effects for **your** videos, inside Claude. Give Claude a video, say what you want
(or let it pick), and get it back with the sounds placed on your cuts and moments, mixed to Instagram loudness.

## Install (2 minutes)

1. Open the **Claude desktop app** → **Customize → Plugins → Add → Upload plugin** → choose `sound-fx-plugin-v<version>.zip`.
2. Start a new task, share the folder with your videos, and type **`/sound-fx:doctor`** once to check ffmpeg is there
   (Claude helps you install it if it isn't).

## Use it

> add a whoosh on every cut and a coin when I say the price at 0:12
>
> make this sound cinematic: riser into the reveal, big boom at 0:08
>
> playful sounds for my cooking reel, not too many

Claude reads the video's cuts and pauses, shows you the plan as a short list, renders a 15-second preview, takes your
notes ("less whoosh", "bigger hit"), then writes `<your video> (sfx).mp4` next to the original. The picture is never
re-encoded.

## Commands

| type | what it does |
|---|---|
| `/sound-fx:add` | put sounds on a video (also batch: "do every video in this folder") |
| `/sound-fx:browse` | browse the 250 sounds, find one by name or idea, get suggestions for a video |
| `/sound-fx:doctor` | fix any problem |

Listen to every sound in **Sound Library.html** (in the plugin's `skills/add/library` folder, or the download pack).

## What you need

A Mac, Windows or Linux computer with Python 3 and ffmpeg, and a paid Claude plan. Everything runs on your computer;
your videos are never uploaded. Optional: your own ElevenLabs key for generating custom one-off sounds for your videos.

Sounds: original, designed and rendered in code, royalty-free for use in your productions (see LICENSE.txt).
