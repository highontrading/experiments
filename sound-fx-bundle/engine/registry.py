"""Catalog of every sound in the bundle. Sounds register themselves with @sound(...)."""
from dataclasses import dataclass, field

PACKS = [
    ("01", "whoosh", "Whooshes & Transitions", "Air, swish, fly-by, swipe and zoom moves for cuts and titles"),
    ("02", "impact", "Impacts & Hits", "Booms, punches, braams, slams and sub drops for big moments"),
    ("03", "riser", "Risers & Builds", "Risers, uplifters, downlifters, reverse swells and tape stops"),
    ("04", "glitch", "Glitch & Digital", "Glitches, data stutters, static, scans and power-ups"),
    ("05", "ui", "UI & Interface", "Clicks, taps, toggles, pops, notifications and confirmations"),
    ("06", "typing", "Typing & Text", "Keyboards, typewriters, text blips and word thumps"),
    ("07", "reward", "Money & Rewards", "Coins, registers, level-ups, points and jackpots"),
    ("08", "magic", "Magic & Shimmer", "Sparkles, chimes, wand swishes, reveals and teleports"),
    ("09", "meme", "Meme & Reaction", "Boings, scratches, buzzers, stings and comedy hits"),
    ("10", "foley", "Foley & Ambience", "Camera, paper, footsteps, rain, wind, fire, room tones and more"),
    ("11", "saas", "SaaS & UI Motion", "Glass taps, haptics, toggles, sliders, modals and blooms for premium product edits"),
    ("12", "pro", "Pro Motion & Brand Tags", "After Effects / Premiere-grade whooshes, glides, morphs, HUD sounds and sonic-logo tags"),
]
PACK = {p[1]: p for p in PACKS}


@dataclass
class Sound:
    pack: str
    name: str
    fn: object
    variants: int = 1
    desc: str = ""
    tags: list = field(default_factory=list)
    loop: bool = False
    peak_db: float = -1.0


REGISTRY: list = []


def sound(pack, name, variants=1, desc="", tags=(), loop=False, peak_db=-1.0):
    assert pack in PACK, pack

    def deco(fn):
        REGISTRY.append(Sound(pack, name, fn, variants, desc, list(tags), loop, peak_db))
        return fn

    return deco
