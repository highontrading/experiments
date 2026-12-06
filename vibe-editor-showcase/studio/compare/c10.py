"""C10 quote-post: a soft thock as the card lands, a tick when the toggle appears, a click on every Before/After
flip, a bright pluck as the edit takes over (hero), a warm chord under the CTA post."""


def cues(mx, C, kit, syn):
    I, D = C["I"], C["D"]
    flips = (C.get("opts") or {}).get("flips") or [[0, 1.4]]
    mx.add_abs(syn.thock(90, 50, 0.4), 0.18, -13)
    mx.add_abs(syn.bubble(380, 900, 0.09), 0.27, -20)
    mx.add_abs(syn.click(1.1), 0.72, -18, 0.4)
    mx.add_abs(syn.glide(320, 760, 0.5), 0.6, -25)
    mx.add_abs(syn.bubble(500, 1200, 0.08), 1.02, -21, 0.4)
    for a, b in flips:
        for x in (a, b):
            if 0.01 < x < D:
                mx.add_abs(syn.switch(), I + x - 0.03, -15, 0.35)
                mx.add_abs(syn.glide(500, 1100, 0.2), I + x - 0.08, -26)
    mx.add_abs(syn.thock(80, 45, 0.5), I + D + 0.25, -12)
    for k, m in enumerate([60, 64, 67, 72]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.3 + 0.07 * k, -19, -0.3 + 0.2 * k)
    mx.add_abs(syn.click(1.0), I + D + 0.78, -18)
