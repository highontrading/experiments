"""C09 picture-in-picture: a soft pop for the hook note, a marker squeak for the underline, a lift as the raw clip
shrinks into its window, a tiny pop + pen squeak for every callout, a warm chord and a circle squeak on the CTA."""
import re


def _at(v, M):
    if isinstance(v, (int, float)):
        return float(v)
    m = re.fullmatch(r"\s*([A-Z0-9]+)\s*([+-]\s*[0-9.]+)?\s*", v)
    return M.get(m.group(1), 0.0) + (float(m.group(2).replace(" ", "")) if m.group(2) else 0.0)


def cues(mx, C, kit, syn):
    I, D, M = C["I"], C["D"], C["M"]
    mx.add_abs(syn.thock(), 0.1, -13)
    mx.add_abs(kit("pv-pop", rate=1.1), 0.12, -16)
    mx.add_abs(syn.glide(700, 1300, 0.35), 0.88, -27, 0.2)
    mx.add_abs(syn.glide(260, 760, 0.6), I - 0.6, -24)
    mx.add_abs(syn.click(0.8), I - 0.02, -20)
    for k, c in enumerate((C.get("opts") or {}).get("callouts", [])):
        t = I + _at(c["at"], M)
        mx.add_abs(kit("pv-pop2", rate=1.0 + 0.04 * (k % 4)), t, -21, 0.3 if k % 2 else -0.3)
        mx.add_abs(syn.glide(900, 1500, 0.18), t + 0.15, -30, 0.3 if k % 2 else -0.3)
    mx.add_abs(syn.thock(80, 45, 0.5), I + D + 0.1, -13)
    for k, m in enumerate([62, 66, 69, 74]):
        mx.add_abs(syn.mallet(syn.note(m)), I + D + 0.35 + 0.08 * k, -19, -0.3 + 0.2 * k)
    mx.add_abs(syn.glide(600, 1200, 0.5), I + D + 1.0, -27)
