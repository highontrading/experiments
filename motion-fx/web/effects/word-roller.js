// Word Roller: a big pixel question mark drops in over a lead-in line, and beneath it a vertical list of words rolls
// upward one step at a time, the word under the accent marker sharp and dark, the others fading into blur.
FX.def("word-roller", {
  name: "Word Roller", cat: "text",
  desc: "A big pixel question mark drops in over a small lead-in line, and beneath it a vertical list of words rolls upward one step at a time like a dial: the word beside the accent marker is sharp and heavy, the ones above and below fade into soft blur.",
  use: "Asking which one it is ('does anyone understand its value / difference / advantage'), lists, options, synonyms.",
  needs: [],
  params: { lead: "does anyone understand its", words: ["value", "difference", "advantage", "uniqueness"], step: 0.38, accent: "E4FF3A", theme: "light" },
  pre: 0.04, post: 0.1, dur: 2.4,
  sfx: [["mfx-thock", 0.0, -16, 0], ["mfx-pop", 0.08, -18, 0], ["mfx-key", 0.2, -22, 0], ["mfx-tick", 0.62, -14, 0], ["mfx-ping-1", 0.64, -22, 0],
        ["mfx-tick", 1.0, -14, 0], ["mfx-ping-2", 1.02, -22, 0], ["mfx-tick", 1.38, -14, 0], ["mfx-ping-4", 1.4, -19, 0], ["mfx-swish", 2.1, -20, 0]],
  setup(L) {
    const p = this.params, A = "#" + p.accent, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const q = el("div", "abs", root, "?"); q.style.cssText = `width:1080px;left:0;text-align:center;font-family:var(--pixel);font-weight:600;font-size:260px;line-height:1;color:${rgba(ink, .85)}`;
    const lead = el("div", "abs", root, p.lead); lead.style.cssText = `width:1080px;left:0;text-align:center;white-space:pre;font-family:var(--sans);font-weight:500;font-size:40px;letter-spacing:-.02em;color:${rgba(ink, .7)}`;
    const list = el("div", "abs", root); list.style.cssText = "left:0;top:0;width:1080px";
    const items = p.words.map(w => { const d = el("div", "abs", list, w); d.style.cssText = `white-space:pre;font-family:var(--sans);font-size:76px;letter-spacing:-.035em;line-height:1;color:${ink}`; return d; });
    const mk = el("div", "abs", root); mk.innerHTML = `<svg width="36" height="44" viewBox="0 0 18 22"><path d="M2 2 L16 11 L2 20 Z" fill="${A}" stroke="${darken(A, .35)}" stroke-width="1"/></svg>`;
    return { root, q, lead, items, mk, A, ink };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const p = this.params, t = k.lt, [cx, top] = k.head, out = iCubic(seg(k.t, k.t1 - 0.3, k.t1));
    const y0 = top - 600, x0 = cx - 180;
    const qd = spring(t, 0.5, 13);
    s.q.style.top = `${(y0 - (1 - qd) * 200).toFixed(1)}px`; s.q.style.opacity = (clamp(t / 0.06) * (1 - out)).toFixed(3);
    const la = oCubic(seg(t, 0.15, 0.4)); s.lead.style.top = `${(y0 + 270).toFixed(1)}px`; s.lead.style.opacity = (la * (1 - out)).toFixed(3);
    // the dial: one spring step per `step` seconds from 0.6 s
    let v = 0; for (let i = 1; i < p.words.length; i++) v += clamp(spring(t - 0.6 - (i - 1) * p.step, 0.6, 18), 0, 1.1);
    const ly = y0 + 420, LH = 86;
    s.items.forEach((d, i) => { const dv = i - v, ad = Math.abs(dv);
      d.style.left = `${(x0 + 60).toFixed(1)}px`; d.style.top = `${(ly + dv * LH).toFixed(1)}px`;
      d.style.fontWeight = ad < 0.5 ? 700 : 500;
      d.style.opacity = ((dv < 0 ? clamp(1 + dv * 0.85) : clamp(1 - dv * 0.45)) * oCubic(seg(t, 0.35 + i * 0.04, 0.6 + i * 0.04)) * (1 - out)).toFixed(3);
      mblur(d, 0, Math.min(ad * 3.5, 9));
      d.style.transform = `scale(${(1 - Math.min(ad, 2) * 0.12).toFixed(3)})`; d.style.transformOrigin = "0 50%"; });
    const mb = spring(t - 0.4, 0.45, 15);
    s.mk.style.left = `${(x0 + 4).toFixed(1)}px`; s.mk.style.top = `${(ly + 18).toFixed(1)}px`;
    s.mk.style.transform = `scale(${Math.max(0, mb).toFixed(3)}) translateX(${(Math.sin(t * 7) * 4).toFixed(1)}px)`;
    s.mk.style.opacity = (1 - out).toFixed(3);
  },
});
