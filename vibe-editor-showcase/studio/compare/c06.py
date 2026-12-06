"""C06 NLE editor: UI clicks as the panels build, keys for the typed prompt, a send blip, a soft lift into
playback, export ticks + a chord on the CTA."""


def cues(mx, C, kit, syn):
    I, D = C["I"], C["D"]
    for k in range(6):
        mx.add_abs(syn.click(1.2), 0.05 + k * 0.07, -22, -0.4 + 0.16 * k)
    mx.add_abs(syn.thock(90, 50, 0.4), 0.42, -15)
    n = 16
    for k in range(n):
        mx.add_abs(syn.key(), 0.35 + k * (I - 0.95) / n, -22, 0.35)
    mx.add_abs(syn.bubble(), I - 0.55, -15, 0.35)
    mx.add_abs(syn.glide(380, 1100, 0.5), I - 0.25, -23)
    mx.add_abs(syn.switch(), I + D + 0.1, -16)
    for k in range(6):
        mx.add_abs(syn.click(0.8), I + D + 0.2 + k * 0.1, -24)
    for k, m in enumerate([60, 64, 67, 72]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.65 + 0.06 * k, -18, -0.3 + 0.2 * k)
