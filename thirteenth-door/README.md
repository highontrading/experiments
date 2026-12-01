# THE THIRTEENTH DOOR — series bible

An original serialized horror IP for vertical Shorts. 13 episodes, one door each. Every frame is
drawn in code (same engine as `../emu-war-cartoon`). Narration by ElevenLabs.

> *"Every night at three a.m., something in our house started hammering.
> And every morning... there was one more door."*

**Tagline:** There are thirteen doors. Never open the last one.

## The setup
1931. The Hollis family buys a farmhouse for almost nothing. Every night at 3 a.m. something
hammers inside the walls, and every morning there is a new door that wasn't there before.
Narrated by **June**, looking back as an adult on the year she was ten.

## Cast
| | |
|---|---|
| **June (10)** | braids, freckles, nightgown, a red diary. Brave, curious, our eyes. |
| **Walter (Dad)** | tall, round glasses, bushy moustache, suspenders. Laughs too loud; measures everything. |
| **Edith (Mom)** | bun with a grey streak, blood-red shawl. Quiet. Knows more than she says. |
| **Pip (6)** | cowlick, big ears, striped pyjamas, a one-eyed teddy. Talks to things nobody else sees. |
| **The Carpenter** | heard every night, barely seen until late in the series. Built the house in 1871. |

## The mystery questions
1. Where do the doors come from? → answered by Door 3
2. What happened to the families before them? → Doors 3–8
3. Who is the Carpenter? → Door 9
4. What is the thirteenth door for? → Door 13

## Episodes (one storytelling device each, every episode ends on a cliffhanger)
| Door | Device | What happens | Ends on |
|---|---|---|---|
| 1 | June's diary | Hammering at 3 a.m.; a handleless door grows in the hall. The wallpaper runs behind its frame. Something looks back through the keyhole and knocks. | She opens it. A wooden block with a **J** rolls out. |
| 2 | Dad's blueprints | Behind it: a dusty 1890s child's bedroom. The knock came from its wardrobe. | The room is *outside* the house's walls. |
| 3 | Newspaper clippings | Every family here left or vanished after 13 nights. | An 1890s family photo with a girl who looks exactly like June. |
| 4 | The Rules (typed list in a wall) | "1. Count the doors every morning. 2. Never open a new door alone. 3. If the hammering stops before dawn, hide." | "13. Whatever you do, never—" (torn) |
| 5 | Pip's crayon drawings | Pip has been visiting "the nice man" behind Door 5. | His drawing shows the man standing behind Mom. |
| 6 | The sheriff's report | Dad walks into Door 6 and the door vanishes. | The sheriff counts five doors. The family counts six. |
| 7 | Wax-cylinder recording | Dad's voice from inside the walls: an endless corridor of doors. | "June... don't trust your mother. She's been here before." |
| 8 | Mom's confession letter | The girl in the photo was Mom's mother. Mom grew up here and escaped. | "I'm opening Door 8 tonight to bring your father back." |
| 9 | The Carpenter's journal (woodcut) | 1871: a carpenter lost his family and built rooms to keep them forever. | "Twelve rooms for the ones I keep. The thirteenth for the one who opens it." |
| 10 | Real-time POV | June and Pip alone as the hammering comes closer. | The hammering stops before dawn... a hand grabs Pip. |
| 11 | Montage through the doors | June runs through Doors 1–11, finding Dad, Mom, and the families before. | Door 12: the Carpenter finishing a door with **June's name** on it. |
| 12 | Dialogue face-off | June figures out the torn rule: the house keeps whoever opens Door 13 *alone*. | Door 13 is in her bedroom. Pip's bed is empty. A knock. |
| 13 | Every device at once | She doesn't open it alone. The house burns. | In the car: Mom, Dad, Pip, me... five in the mirror. "Last night, I heard hammering." |

## Series grammar
- On-screen counter **DOOR n/13**, 2 s "previously" recap from Door 2, a cold-open hook,
  one hidden pause-to-find clue per episode, the **three knocks** at start and end, a comment
  question on the end card, and **one red caption word** per episode.
- **Palette (locked):** bone `#E8DCC0`, ink `#1E1510`, candle amber `#C98A2E`, dried blood
  `#7E2A20`, mould green `#4F6B4A`.
- **Look:** hand-inked cut-outs, hard-edged pools of candlelight in deep darkness, a painted
  backdrop layer, characters on twos, film-burn dips between scenes, a 2-frame stutter and a
  red flash on the scare. Horror is implied, never gory.

## Door 1 — "The Keyhole" (status: rendered)
- **Narration:** ElevenLabs `eleven_v4_turbo`, voice "Lily", speed 0.92, 447 characters
  (about 224 credits). Whisper-verified (78/78 words).
- **Timing:** VO 35.4 s with 9 dread beats (9.8 s) → 56 s including the door opening and the end card.
- **Hidden clues:** a pale face in the attic window (2 frames, farmhouse shot), the stern man's
  portrait in the hall (the Carpenter), the dried-blood smear on the door, the block with a **J**.
- **Sound:** synthesised placeholder (three knocks, a ticking clock, hammering in the walls,
  heartbeat, a string sting, door creaks, a warped music-box lullaby). Swap in ElevenLabs Music/SFX
  when credits reset.

```bash
./make.sh stills   # build/contact_sheet.jpg
./make.sh          # -> out/door01_the_keyhole.mp4
```
