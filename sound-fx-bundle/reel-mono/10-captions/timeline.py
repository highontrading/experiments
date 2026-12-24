"""CLOSED CAPTIONS: a short film with no footage. A dark room, then a cinema, drawn only by what you hear."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

EVENTS = [
    (0.3, "foley-rain", -5, "rain", S, {"max_len": 8.0}), (2.4, "foley-clock-ticking", 2, "clock", S, {"max_len": 2.6}),
    (4.7, "foley-phone-vibrate", 0, "phone", S), (6.4, "foley-footsteps", 3, "steps", S), (9.1, "foley-door-knock", 2, "knock", S),
    (10.5, "saas-lock-click", 2, "lock", S), (11.6, "whoosh-wind-transition", -2, "wind", None), (12.7, "foley-page-flip-01", 1, "page", S),
    (13.7, "foley-light-switch", 4, "on", S), (14.35, "foley-vinyl-crackle", 2, "vinyl", S, {"max_len": 1.5}), (15.9, "foley-light-switch", 4, "off", S, HIDE),
    (16.5, "foley-film-projector", -2, "proj", S, {"max_len": 4.0}), (20.4, "foley-film-projector", -8, "proj2", S, {"max_len": 4.0, "hide_label": True}),
    (17.5, "typing-text-blip-01", 0, "c3", S, HIDE), (18.4, "typing-text-blip-01", 0, "c2", S, HIDE), (19.3, "typing-text-blip-02", 0, "c1", S, HIDE),
    (20.2, "foley-ocean-waves", 3, "sea", S, {"max_len": 4.4}), (23.0, "impact-trailer-braam-02", -4, "braam", S, {"max_len": 2.4}),
    (25.4, "riser-tape-stop-01", -2, "stop", S), (27.0, "meme-crickets", 0, "crick", S, {"max_len": 2.6}),
    (29.9, "foley-applause", 0, "clap", S, {"max_len": 4.6}),
]

if __name__ == "__main__":
    reel(__file__, "NO FOOTAGE. JUST SOUND", EVENTS, "pro-brand-tag-cinematic", bar="cc")
