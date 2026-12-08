"""VIBE FX: the premium effect pack of Vibe Editor Pro.

122 cinematic effects written as HTML/canvas pages (web/), rendered frame by frame in a headless browser on top
of the creator's own footage and laid over the edit by the render graph. The Vibe Editor engine only talks to
this package through:

    vibe_fx.available()            -> (ok, reason)
    vibe_fx.catalog()              -> {id: {name, cat, desc, use, needs, params, dur}}
    vibe_fx.prepare(...)           -> list of FxClip (frames on disk + window + sounds), see bridge.prepare

The standard edition ships without this folder; `fx` events then warn and are skipped.
"""
from .bridge import FX_DEFAULT_DUR, FxClip, available, catalog, prepare, web_root  # noqa: F401

__version__ = "1.0.0"
