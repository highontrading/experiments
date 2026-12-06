"""C02 stack + stamps: hook hit, the stack slides in, two stamp slams (BEFORE / AFTER), a tick per checklist item,
the stack slides out, CTA hit and the final stamp. opts.snd {"hit", "stamp", "slide", "tick"} may name sounds from the
style's own sfx kit (else synth)."""


def cues(mx, C, kit, syn):
    I, D, o = C["I"], C["D"], C.get("opts", {})
    snd = o.get("snd", {})

    def k(name, fallback, **kw):
        n = snd.get(name)
        return kit(n, **kw) if n else fallback

    mx.add_abs(k("hit", syn.thock()), 0.08, -11)
    mx.add_abs(syn.mallet(syn.note(74)), 0.4, -19)
    mx.add_abs(k("slide", syn.glide(260, 700, 0.6)), I - 0.72, -17)
    mx.add_abs(k("stamp", syn.thock(120, 60, 0.3)), I - 0.15, -9, 0.3)
    mx.add_abs(k("stamp", syn.thock(110, 55, 0.3), rate=1.08), I + 0.25, -9, -0.3)
    ct = o.get("change_times") or C.get("beats", [])[: len(C.get("texts", {}).get("changes", [1, 2, 3, 4]))]
    for j, t in enumerate(ct):
        mx.add_abs(k("tick", syn.click(), rate=1.0 + 0.05 * j), I + t + 0.02, -21, -0.6)
    mx.add_abs(k("slide", syn.glide(700, 260, 0.6), rate=0.9), I + D + 0.02, -17)
    mx.add_abs(k("hit", syn.thock(80, 45, 0.5)), I + D + 0.4, -12)
    for j, m in enumerate([62, 66, 69, 74]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.45 + 0.07 * j, -21, -0.3 + 0.2 * j)
    mx.add_abs(k("stamp", syn.thock(120, 60, 0.3), rate=0.95), I + D + 1.15, -9)
