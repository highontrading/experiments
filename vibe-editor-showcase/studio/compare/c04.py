"""C04 two phones: soft hit + note on the hook, a rising glide as the phones swing up, a landing thock, tiny like-pops
on the beats (hearts), a thock + rising chord for the CTA."""


def cues(mx, C, kit, syn):
    I, D = C["I"], C["D"]
    mx.add_abs(syn.thock(), 0.1, -13)
    mx.add_abs(syn.mallet(syn.note(76)), 0.42, -17)
    mx.add_abs(syn.glide(260, 820, 0.8), 0.55, -25)
    mx.add_abs(syn.thock(90, 50, 0.4), I - 0.05, -16)
    for k, b in enumerate(C.get("beats", [])):
        mx.add_abs(syn.bubble(500 + 40 * (k % 4), 1100, 0.1), I + b + 0.03, -26, 0.45)
    mx.add_abs(syn.glide(800, 300, 0.7), I + D - 0.1, -26)
    mx.add_abs(syn.thock(80, 45, 0.5), I + D + 0.35, -12)
    for k, m in enumerate([64, 68, 71, 76]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.42 + 0.08 * k, -19, -0.3 + 0.2 * k)
