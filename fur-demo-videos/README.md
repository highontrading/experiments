# Foundation for Universal Responsibility of His Holiness the Dalai Lama — Demo Films

Three demo films made for **furhhdl.org**. Every frame is drawn in code in the Foundation's own colours and type. There is no stock footage and no AI-generated likeness of His Holiness.

| # | File | Format | Length | Purpose |
|---|------|--------|--------|---------|
| 1 | `FUR_01_Universal-Responsibility_16x9.mp4` | 1920×1080 · 30 fps | 1:26 | Flagship brand film: origin, mission, programmes |
| 2 | `FUR_02_Gurukul_16x9.mp4` | 1920×1080 · 30 fps | 0:59 | Programme film / Gurukul call for applications |
| 3 | `FUR_03_Interfaith-Confluence_9x16.mp4` | 1080×1920 · 30 fps | 0:28 | Instagram / Reels / Shorts quote reel |

Audio: English narration (ElevenLabs), original instrumental score, and a synthesised Tibetan singing bowl on key moments. Mixed to −16 LUFS for web and social.

---

## Research basis (from furhhdl.org)

- **Founded** November 1990 with the funds from His Holiness's **1989 Nobel Peace Prize**. He is the Foundation's **Chairman**.
- **Nature:** "a not-for-profit, non-sectarian, non-denominational organization."
- **Offices:** India Habitat Centre, New Delhi (executive office) and Thekchen Choeling, McLeod Ganj, Dharamsala (registered office).
- **Core quote (The Foundation page):** "Universal responsibility is the real key to human survival." — H.H. the XIV Dalai Lama
- **Focus areas:** Universal Human Values · Peaceful Coexistence & Non-violence · Interfaith Harmony · Women's Rights & Gender Justice · Environment · Science & Buddhism · Tibet's civilisational heritage (the Nalanda tradition).
- **Programmes featured:**
  - **Gurukul:** 30 years of Indian university students in Dharamshala.
  - **WISCOMP** (Women in Security, Conflict Management and Peace): since 1999.
  - **Dalai Lama Studies & Nalanda Studies Fellowships**, and **Dalai Lama Chairs** at Indian universities.
  - **Films of the Spirit:** monthly with the India International Centre since 2018.
  - **Interfaith Confluence.**
- **Brand:** saffron gold `#EDBA1C`, deep maroon `#45111C`, olive green `#3C7241`, warm cream `#FDF0E9`. Typeface Libre Baskerville, paired here with Cormorant Garamond for display. Tone: reverent, secular, interfaith.

## Visual language

- **Butter lamp → sunrise:** one flame in the dark becomes dawn over the Himalaya (film 1).
- **Prayer flags** in the traditional five colours, moving in the wind (films 1 & 2).
- **Mandala** line art drawn on behind the values; **Nalanda arches** for the fellowships; **ripples** for WISCOMP's peace network; a **projector beam** for Films of the Spirit.
- **Guru ⇄ Chela** swap places in the Gurukul film. This mirrors the site's idea that "the roles have been reversed".
- **Five streams of light** meeting in one flame: the *confluence* of faiths (film 3).
- **Sign-off:** བཀྲ་ཤིས་བདེ་ལེགས། (*Tashi Delek*) at the end of the Gurukul film.

## Scripts

### 1 · Universal Responsibility (voice: warm British male)
> In 1989, His Holiness the Dalai Lama was awarded the Nobel Peace Prize.
> Its funds became the seed of something lasting.
> In November 1990, the Foundation for Universal Responsibility was born.
> Built on one conviction: *"Universal responsibility is the real key to human survival."*
> Non-sectarian. Non-denominational. Rooted in the wisdom of India and Tibet.
> Nurturing non-violence and coexistence, harmony between faiths, justice for women, care for our precious earth, and conversations between science and Buddhism.
> For thirty years, Gurukul has brought young Indians to Dharamshala to learn from Tibet's living heritage.
> Since 1999, WISCOMP has championed women's leadership in peacebuilding across South Asia.
> Fellowships and university chairs carry forward the study of his life, and the Nalanda tradition.
> And every month, Films of the Spirit opens a window onto compassion.
> Because, as His Holiness reminds us, individuals can make a difference.
> The Foundation for Universal Responsibility of His Holiness the Dalai Lama.

### 2 · Gurukul (voice: soft British female)
> His Holiness the Dalai Lama often speaks of Indians as the gurus, and Tibetans as their chelas.
> Gurukul asks: what might we learn in return?
> For thirty years, the Foundation has invited university students from across India to Dharamshala, for an immersive journey into Tibet's civilisational heritage.
> Live among monasteries and nunneries. Study Buddhist philosophy, and practise meditation. Learn thangka painting, wood carving, and Tibetan cuisine. Experience Tibetan opera and folk dance. Discover traditional Tibetan medicine and astrology. And see how democracy and education live on, in exile.
> A gateway to discover an inner universe.
> Gurukul. By the Foundation for Universal Responsibility.

### 3 · Interfaith Confluence (voice: warm British male)
> *"I always believe that it is much better to have a variety of religions, a variety of philosophies, rather than one single religion or philosophy."*
> *"Each religion has certain unique ideas or techniques, and learning about them can only enrich one's own faith."*
> Interfaith Confluence. The Foundation for Universal Responsibility.

*Note:* the site's wording of the second quote is "unique ideas or technique". The narration says "techniques", and the on-screen text matches the narration.

## Before public release — please confirm with the Foundation

1. **Logo use:** the end cards use the official logo from furhhdl.org.
2. **Facts:** the figures (30 years of Gurukul, WISCOMP since 1999, Films of the Spirit since 2018) are taken from the site as of December 2026.
3. **Voice:** the narration is AI-generated (ElevenLabs stock voices). Swap in a human narrator or a Foundation voice if they prefer.
4. **Gurukul call to action:** points to `furhhdl.org/gurukul`.

## Re-rendering

`source/` contains the complete renderer: HTML canvas scenes, rendered frame by frame with Playwright and encoded with ffmpeg.

```bash
cd source
node render.js v1.html v1_silent.mp4 1920 1080   # v2.html likewise; v3.html at 1080 1920
python3 mix.py v1                                 # needs the narration/music files in ../audio
```

Edit text, timing or colours in `v1.html`, `v2.html` and `v3.html`. Narration timing is in `timeline.json`.
