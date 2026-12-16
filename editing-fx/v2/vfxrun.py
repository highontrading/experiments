"""Run the VIBE FX engine with a per-frame matte cache.

The engine runs its AI matte model on every cut-out frame of every render. For 200 styles over 4 clips that
is the same ~170 frames per clip matted again and again (≈4 min per reel). This wrapper keeps the raw
model output per (clip, cut, reframe, frame, size) under $VFX_MATTE_CACHE and reuses it; the grade, effects
and everything else are still rendered per style. It patches the running process only, the plugin files
are not touched.

    VFX_MATTE_CACHE=/home/user/vfx-ws/matte/<key> python3 vfxrun.py render <job> --edit plan.json
"""
import inspect
import os
import sys

ENGINE = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-fx/skills/edit/scripts"
sys.path.insert(0, ENGINE)

from vibe_fx import bridge  # noqa: E402

CACHE = os.environ.get("VFX_MATTE_CACHE")


def _cmask(sess, iname, rgb, prev, short, i):
    import cv2
    import numpy as np
    h, w = rgb.shape[:2]
    path = os.path.join(CACHE, f"{short}_{w}x{h}_{i:05d}.npy")
    m = None
    if os.path.exists(path):
        try:
            m = np.load(path).astype(np.float32)
        except Exception:
            m = None
    if m is None:
        lng = int(round(short * max(h, w) / min(h, w) / 32)) * 32
        mw, mh = (short, lng) if h >= w else (lng, short)
        x = cv2.resize(rgb, (mw, mh), interpolation=cv2.INTER_AREA).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
        tmp = path + f".{os.getpid()}.tmp.npy"
        np.save(tmp, m.astype(np.float16))
        os.replace(tmp, path)
    if prev is not None:
        m = 0.7 * m + 0.3 * prev
    al = cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC)
    al = np.clip((al - 0.10) / 0.75, 0, 1)
    al = cv2.GaussianBlur(al, (3, 3), 0)
    return m, al


class _LazySess:
    """Load the matte model only if a frame is missing from the cache."""
    def __init__(self):
        self.s = None

    def run(self, out, feed):
        if self.s is None:
            self.s, self.name = _orig_modnet()
        return self.s.run(out, {self.name: next(iter(feed.values()))})


def _lazy_modnet():
    return _LazySess(), "input"


if CACHE:
    os.makedirs(CACHE, exist_ok=True)
    src = inspect.getsource(bridge._footage)
    a = "_, al = _mask(sess, iname, rgb, None, 256)"
    b = "m, al = _mask(sess, iname, rgb, prev if prev_i == i - 1 else None, short)"
    assert a in src and b in src, "engine changed: matte cache disabled"
    src = src.replace(a, "_, al = _cmask(sess, iname, rgb, None, 256, i)").replace(
        b, "m, al = _cmask(sess, iname, rgb, prev if prev_i == i - 1 else None, short, i)")
    src = src.replace("sess, iname = _modnet()", "sess, iname = _lazy_modnet()")
    bridge._cmask = _cmask
    _orig_modnet = bridge._modnet
    bridge._lazy_modnet = _lazy_modnet
    exec(compile(src, bridge.__file__, "exec"), bridge.__dict__)


# Seven creative-studio effects read their per-use params from `k.params` (the frame context), but the runtime
# hands them over as `this.params` (frame() is called on the merged definition), so their text never changed.
# Serve those files with the lookup pointed at `this.params`; nothing else changes.
_fix = inspect.getsource(bridge._Handler.do_GET)
_hook = "            data = f.read()"
assert _hook in _fix, "engine changed: params fix disabled"
_fix = _fix.replace(_hook, _hook + "\n        if ext == '.js' and b'k.params' in data and '/effects/' in p.replace(os.sep, '/'):\n"
                    "            data = data.replace(b'k.params', b'this.params')\n"
                    "        if ext == '.js' and '/effects/' in p.replace(os.sep, '/'):\n"
                    "            for _o, _n in _DETEXT.get(os.path.basename(p)[:-3], ()):\n"
                    "                data = data.replace(_o.encode(), _n.encode())")
# A few effects print sample-brand copy that no param reaches; serve them with neutral wording instead.
bridge._DETEXT = {
    "pu_code-editor": [(">subject.vibe</span>", ">scene.edit</span>")],
    "pu_lock-screen": [("<span>VIBE</span>", "<span>LTE</span>"),
                       ('d="M5 6 L14 23 L23 6"', 'd="M14 4 L16.4 11.6 L24 14 L16.4 16.4 L14 24 L11.6 16.4 L4 14 L11.6 11.6 Z"')],
    "banknote": [('"ONE *Hundred* VIBES"', '"ONE *Hundred* EDITS"'), ('"RESERVE OF VIBE"', '"RESERVE OF STYLE"'),
                 ('"J. Vibe"', '"J. Edits"')],
    "blow-away": [("VIBE FX · VOL.01 · FIN", "EDITING FX · VOL.01 · FIN")],
    "card-flip": [('"400 300px Serif", "Vibe"', '"400 300px Serif", "Edit"'), ('"VIBE FX"', '"EDIT FX"')],
    "cs_tape-measure": [('">Vibe</div>', '">Edit</div>')],
    "follower-counter": [("vibe.fx", "the.edit")],
    "ls_library-card": [("Lamp Hour Library", "Reading Room Library"), ("<span>VIBE FX</span>", "<span>EDITING FX</span>")],
    "ls_radio-tuner": [('">Lamp Hour</div>', '">Slow FM</div>')],
    "pk_business-card": [("MAISON · MMXXVI", "ATELIER · MMXXVI")],
    "pk_champagne": [('fill="#6E1A31">Blush</text>', 'fill="#6E1A31">Brut</text>')],
    "pk_crossword": [("<span>THE BLUSH TIMES</span>", "<span>THE DAILY EDIT</span>")],
    "pk_halftone-portrait": [('"BLUSH 02 · PLATE A"', '"POP 02 · PLATE A"')],
    "pk_letter-tiles": [('">VIBE FX</div>', '">EDITING FX</div>')],
    "pk_perfume-campaign": [('letter-spacing="2">VIBE</text>', 'letter-spacing="2">EDIT</text>')],
    "pk_pop-up-card": [('color:#E2C18A">BLUSH</div>', 'color:#E2C18A">EDITION</div>')],
    "pk_postage-stamp": [("VIBE FX · Nº 04 · 2026", "EDITING FX · Nº 04 · 2026"),
                         ("Mr. V. Effects<br>04 rue du Blush<br>", "The Editor<br>04 Marina Walk<br>"),
                         ("75003 Paris", "Dubai")],
    "pk_sewing-pattern": [("Oversized<br>Tee", "Signature<br>Cut")],
    "polaroid": [("VIBE FX · 600", "INSTANT · 600")],
    "prompt-bar": [("VIBE&nbsp;·&nbsp;AI DIRECTOR", "AI&nbsp;·&nbsp;DIRECTOR")],
    "pu_blueprint": [('"VIBE FX", "", tb', '"EDITING FX", "", tb')],
    "pu_fold": [("VIBE FX · VOL.05", "EDITING FX · VOL.05")],
    "rd_cameo": [("Nº 07 · Rouge Noir", "Nº 07 · Portrait")],
    "rd_barcode-scan": [("Rouge Noir — Atelier", "Wardrobe — Look file"), ("Oversized<br><i>Tee</i>", "Linen<br><i>Shirt</i>")],
    "marker-highlight": [(">VIBE FX<", ">EDITING FX<")],
    "rd_boarding-pass": [("Rouge <i>Air</i>", "Marina <i>Air</i>")],
    "pk_bobblehead": [("NO. 07 / 100 · BLUSH", "NO. 07 / 100 · LIMITED")],
    "pu_constellation": [("<i>Homo</i> Stilus", "<i>The</i> Edit")],
}
_ns = {}
exec(compile("class _X:\n" + _fix, bridge.__file__, "exec"), bridge.__dict__, _ns)
bridge._Handler.do_GET = _ns["_X"].do_GET

from vibe_engine.cli import main  # noqa: E402

if __name__ == "__main__":
    sys.argv[0] = os.path.join(ENGINE, "vibe.py")
    main()
