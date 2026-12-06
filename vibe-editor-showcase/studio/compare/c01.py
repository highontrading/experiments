"""C01 side by side: intro hit on the hook, a lift as the tiles rise, an impact when the edit takes over, outro chord."""


def cues(mx, C, kit, syn):
    I, D, M = C["I"], C["D"], C["M"]
    mx.add_abs(syn.thock(), 0.1, -12)
    mx.add_abs(syn.mallet(syn.note(74)), 0.45, -16)
    mx.add_abs(syn.glide(300, 900, 0.7), I - 0.8, -24)
    mx.add_abs(syn.thock(80, 45, 0.5), I + D + 0.15, -12)
    for k, m in enumerate([62, 66, 69, 74]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.2 + 0.07 * k, -19, -0.3 + 0.2 * k)
