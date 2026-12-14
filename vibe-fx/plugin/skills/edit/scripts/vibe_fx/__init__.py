"""VIBE FX: 722 premium effects in 7 colour packs, rendered on the creator's own footage.

Each effect is an HTML/canvas page (web/effects/<id>.js + its pack's theme in web/themes/<pack>.css), rendered frame
by frame in a headless browser on top of the creator's footage and laid over the edit by the render graph.
The engine talks to this package through:

    vibe_fx.available()            -> (ok, reason)
    vibe_fx.catalog()              -> {id: {name, cat, pack, desc, use, needs, params, dur}}
    vibe_fx.prepare(...)           -> list of FxClip (frames on disk + window + sounds), see bridge.prepare
    vibe_fx.palette.match(video)   -> colour packs ranked for this footage + a matched accent
    vibe_fx.director               -> shot check, templates, meaning-based picking, the anti-slop review
"""
from . import bridge, director, palette  # noqa: F401
from .bridge import FX_DEFAULT_DUR, FxClip, available, catalog, prepare, web_root  # noqa: F401

__version__ = "2.0.0"
