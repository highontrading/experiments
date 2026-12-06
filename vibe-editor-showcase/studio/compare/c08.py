"""C08 magazine: a shutter as the cover lands, soft ticks for the cover lines, a paper page turn into the spread and
again to the back cover, a warm chord under the CTA."""


def cues(mx, C, kit, syn):
    I, D = C["I"], C["D"]
    mx.add_abs(syn.shutter(), 0.04, -13)
    mx.add_abs(syn.thock(70, 45, 0.5), 0.08, -15)
    for k in range(3):
        mx.add_abs(syn.click(0.7), 0.45 + 0.12 * k, -24, -0.3)
    mx.add_abs(syn.mallet(syn.note(76)), 0.62, -19)
    page = kit("pv-swipe", lp=5000, hp=300)
    mx.add_abs(page, I - 0.62, -15, -0.2)
    mx.add_abs(syn.click(0.5), I - 0.05, -22)
    mx.add_abs(page, I + D + 0.05, -15, 0.2)
    mx.add_abs(syn.thock(80, 45, 0.5), I + D + 0.3, -13)
    for k, m in enumerate([60, 64, 67, 72]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.35 + 0.08 * k, -19, -0.3 + 0.2 * k)
