"""C07 card flip: a soft swish on every spin, a bright tick + shimmer when the card lands on the edit (on the beat),
an intro thock for the hook, a chord when the card lands on the CTA face."""


def flips(C, o):
    gap, out, last = o.get("gap", 2.4), [], -9
    for b in sorted(C.get("beats") or []):
        if b >= 2.0 and b <= C["D"] - 1.0 and b - last >= gap:
            out.append(b)
            last = b
    return out


def cues(mx, C, kit, syn):
    I, D, o = C["I"], C["D"], C.get("opts") or {}
    RL, FD = o.get("rawLen", 0.85), 0.36
    mx.add_abs(syn.thock(), 0.05, -13)
    mx.add_abs(syn.mallet(syn.note(76)), 0.36, -17)
    mx.add_abs(syn.glide(260, 700, 0.4), I - FD, -22)
    mx.add_abs(syn.crystal(2400, 0.06), I, -20)
    for b in flips(C, o):
        mx.add_abs(syn.glide(700, 300, 0.35), I + b - RL - FD, -24, -0.3)
        mx.add_abs(syn.glide(260, 760, 0.35), I + b - FD, -23, 0.3)
        mx.add_abs(syn.crystal(2600, 0.05), I + b - 0.01, -21)
    mx.add_abs(syn.glide(300, 900, 0.5), I + D + 0.12, -20)
    for k, m in enumerate([62, 66, 69, 74]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.62 + 0.06 * k, -18, -0.3 + 0.2 * k)
