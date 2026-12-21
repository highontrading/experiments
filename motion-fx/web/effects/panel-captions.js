// Panel Captions: a tall near-black panel opens behind the speaker with pixel dots blinking at its corners; huge
// pixel words land in it one per beat, each booting in with a stepped scanline reveal and leaving through a white
// block wipe, so the sentence plays out word by word behind them.
FX.def("panel-captions", {
  name: "Panel Captions", cat: "text",
  desc: "A tall near-black panel opens behind the speaker, white pixel dots blinking at its corners; huge pixel words land in it one per beat, each booting in with a stepped scanline reveal and wiped away by a white pixel block, so the line plays out word by word behind them.",
  use: "A punchy question or statement said word by word ('Why waste hours on work'), on coloured studio sets.",
  needs: ["cut"],
  params: { words: ["Why", "waste", "hours", "on", "work"], beat: 0.52, behind: true },
  pre: 0.04, post: 0.1, dur: 3.4,
  sfx: [["mfx-swipe", 0.0, -18, 0], ["mfx-thock", 0.22, -15, 0], ["mfx-blip", 0.3, -18, -0.2],
        ["mfx-blip-hi", 0.82, -18, 0.1], ["mfx-tick", 0.78, -18, 0], ["mfx-blip", 1.34, -18, -0.1], ["mfx-tick", 1.3, -18, 0],
        ["mfx-blip-hi", 1.86, -18, 0.15], ["mfx-tick", 1.82, -18, 0], ["mfx-blip", 2.38, -17, 0], ["mfx-tick", 2.34, -18, 0],
        ["mfx-sub-kick", 2.38, -17, 0], ["mfx-scatter", 3.05, -20, 0]],
  setup(L) {
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const panel = el("div", "abs", root);
    panel.style.cssText = "width:760px;height:1240px;border-radius:18px;overflow:hidden;background:linear-gradient(180deg, #120709, #050304 55%, #0B0405);box-shadow:0 40px 120px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.05)";
    const dash = el("div", "abs", panel); dash.style.cssText = "left:350px;top:64px;width:60px;height:8px;background:#fff";
    const dots = [0, 1, 2, 3].map(() => { const d = el("div", "abs", panel); d.style.cssText = "width:14px;height:14px;background:#fff"; return d; });
    const words = this.params.words.map(w => { const d = el("div", "abs", panel, w);
      d.style.cssText = "left:0;width:760px;text-align:center;white-space:pre;font-family:var(--pixel);font-weight:500;font-size:250px;letter-spacing:-.04em;line-height:1;color:#fff"; return d; });
    const blk = el("div", "abs", panel); blk.style.cssText = "background:#fff";
    return { root, panel, dash, dots, words, blk };
  },
  frame(k, L, s) {
    MK.behind(L, this);
    const t = k.lt, p = this.params, [cx, top] = k.head, n = s.words.length;
    const out = seg(k.t, k.t1 - 0.32, k.t1);
    const px = cx - 380, py = top - 360;
    // panel opens from a horizontal line, stepped (pixel feel), closes the same way
    const op = t < 0.24 ? Math.ceil(oCubic(seg(t, 0, 0.24)) * 8) / 8 : 1, cl = Math.ceil(iCubic(out) * 8) / 8;
    s.panel.style.left = `${px.toFixed(1)}px`; s.panel.style.top = `${py.toFixed(1)}px`;
    const sy = op * (1 - cl); s.panel.style.display = sy > 0.02 ? "block" : "none";   // no hairline while shut
    s.panel.style.transform = `scaleY(${sy.toFixed(4)})`;
    s.dash.style.opacity = seg(t, 0.2, 0.3).toFixed(3);
    const DP = [[70, 300], [676, 300], [70, 760], [676, 760]];
    s.dots.forEach((d, i) => { d.style.left = DP[i][0] + "px"; d.style.top = DP[i][1] + "px";
      d.style.opacity = (t > 0.25 + i * 0.05 ? ((Math.floor(k.F / 6 + i * 2) % 5) ? 1 : 0.25) : 0).toFixed(2); });
    // every word fits inside the corner dots. Measured with the panel forced visible: frames render in parallel pages,
    // and a page whose first frame had the panel shut would measure 0 and keep the word at full size (flicker).
    if (!s.fit) { const pd = s.panel.style.display; s.panel.style.display = "block";
      s.fit = s.words.map(w => { const wd = w.style.display; w.style.display = "inline-block"; w.style.width = "auto";
        const ww = w.getBoundingClientRect().width; w.style.width = "760px"; w.style.display = wd; return Math.min(1, 560 / Math.max(1, ww)); });
      s.panel.style.display = pd; }
    // words, one per beat: stepped scanline boot-in, white block wipe out
    const t0 = 0.28, B = p.beat, wy = top - py - 240;   // words sit just above the head, the head overlapping their foot
    s.words.forEach((w, i) => {
      const a = t - (t0 + i * B), last = i === n - 1;
      const show = a >= 0 && (last || a < B);
      w.style.display = show ? "block" : "none"; if (!show) return;
      w.style.top = `${wy}px`;
      const boot = Math.ceil(clamp(a / 0.1) * 6) / 6;                       // 6 scanline steps
      w.style.clipPath = `inset(0 0 ${((1 - boot) * 100).toFixed(1)}% 0)`;
      w.style.transform = `translateX(${(boot < 1 ? (Math.floor(k.F) % 2 ? 6 : -6) : 0)}px) scale(${s.fit[i].toFixed(4)})`; w.style.transformOrigin = "50% 100%";
    });
    // the wipe block: grows over the outgoing word in the last 0.1 s of each beat, then shrinks off the new one
    let bv = 0, bi = -1;
    for (let i = 0; i < n - 1; i++) { const a = t - (t0 + (i + 1) * B); if (a > -0.08 && a < 0.08) { bv = 1 - Math.abs(a) / 0.08; bi = i; } }
    if (bi >= 0) { const sz = 60 + 220 * bv, x = 380 - sz / 2 + (bi % 2 ? 120 : -120) * (1 - bv);
      s.blk.style.cssText = `display:block;left:${x.toFixed(0)}px;top:${(wy + 125 - sz / 2).toFixed(0)}px;width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px;background:#fff`;
    } else s.blk.style.display = "none";
  },
});
