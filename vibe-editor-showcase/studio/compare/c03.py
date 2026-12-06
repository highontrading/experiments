"""C03 slider wipe: hook hit, a grab + slide sound for every drag of the divider, CTA chord.
opts.snd {"hit", "grab", "swipe", "cta"} may name sounds from the style's own sfx kit (else synth)."""


def cues(mx, C, kit, syn):
    I, D, o = C["I"], C["D"], C.get("opts", {})
    snd = o.get("snd", {})

    def k(name, fallback, **kw):
        n = snd.get(name)
        return kit(n, **kw) if n else fallback

    mx.add_abs(k("hit", syn.thock()), 0.1, -11)
    mx.add_abs(syn.mallet(syn.note(76)), 0.4, -18)
    mx.add_abs(k("grab", syn.click(), rate=1.1), I - 0.95, -19)                 # handle peeks in
    rest = o.get("rest", 0)
    ev = [(I + 0.05, 0.85, 1000, rest)]
    for a, b, x, *_ in o.get("sweeps", []):
        ev += [(I + a, 0.5, rest, x), (I + b, 0.5, x, rest)]
    ev.append((I + D + 0.1, 0.75, rest, 1080))
    for j, (t0, d, f, to) in enumerate(ev):
        mx.add_abs(k("grab", syn.click()), t0 - 0.1, -16, 0.2)
        up = to > f
        mx.add_abs(k("swipe", syn.glide(260 if up else 700, 700 if up else 260, d)), t0, -19, -0.3 if up else 0.3)
    mx.add_abs(k("cta", syn.thock(80, 45, 0.5)), I + D + 0.55, -12)
    for j, m in enumerate([62, 66, 69, 74]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.6 + 0.07 * j, -20, -0.3 + 0.2 * j)
