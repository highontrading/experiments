"""C05 comment reply: a soft pop as the comment sticker lands, a note on the hook, key taps for the prompt, a swoosh
as the sticker docks and the reply video rises, a small blip for each side comment, a pop + chord for the outro."""


def cues(mx, C, kit, syn):
    I, D = C["I"], C["D"]
    mx.add_abs(syn.bubble(380, 900, 0.14), 0.05, -14)
    mx.add_abs(syn.mallet(syn.note(79)), 0.58, -17)
    for k in range(10):
        mx.add_abs(syn.key(), 0.95 + k * 0.075, -26)
    mx.add_abs(syn.glide(320, 880, 0.7), I - 0.75, -24)
    mx.add_abs(syn.thock(95, 55, 0.35), I - 0.05, -17)
    n = len(C.get("texts", {}).get("side_comments", []))
    if n:
        per = (D - 4) / n
        for i in range(n):
            mx.add_abs(syn.bubble(600 + 60 * i, 1300, 0.08), I + 2 + i * per, -26, -0.5)
    mx.add_abs(syn.glide(860, 320, 0.6), I + D - 0.05, -26)
    mx.add_abs(syn.thock(80, 45, 0.5), I + D + 0.15, -13)
    mx.add_abs(syn.bubble(420, 1000, 0.12), I + D + 0.45, -16)
    for k, m in enumerate([67, 71, 74, 79]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.25 + 0.08 * k, -19, -0.3 + 0.2 * k)
