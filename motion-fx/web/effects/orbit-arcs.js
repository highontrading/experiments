// Orbit Arcs: a heavy accent word lands while three C-shaped arcs of light swirl around it on tilted orbits,
// passing in front of it and behind it, then spin away.
FX.def("orbit-arcs", {
  name: "Orbit Arcs", cat: "decor",
  desc: "A heavy accent word lands under a small lead-in while three C-shaped arcs, one ink, one white, one in the accent, swirl around it on tilted orbits at different speeds, sweeping in front of the letters and tucking behind them, before they spin off and the word drops away.",
  use: "One word that is the plan or the point ('Next', 'Now', 'Focus'): adds momentum and depth around a single word.",
  needs: [],
  params: { lead: "what I'll test", word: "Next", accent: "FFB300", theme: "light" },
  pre: 0.04, post: 0.12, dur: 2.4,
  sfx: [["mfx-whoosh", 0.0, -16, -0.3], ["mfx-sub-kick", 0.14, -13, 0], ["mfx-pop", 0.16, -16, 0], ["mfx-swish", 0.35, -18, 0.3],
        ["mfx-swish", 0.75, -19, -0.3], ["mfx-shimmer", 0.5, -23, 0], ["mfx-whoosh", 1.95, -17, 0.3]],
  setup(L) {
    const A = "#" + this.params.accent, NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const back = MK.svg(root);
    const lead = el("div", "abs", root, this.params.lead);
    lead.style.cssText = `left:0;width:1080px;text-align:center;font-family:var(--sans);font-weight:600;font-size:44px;letter-spacing:-.02em;color:${this.params.theme === "light" ? "#0E0F12" : "#F4F5F7"}`;
    const word = el("div", "abs", root, this.params.word);
    word.style.cssText = `left:0;width:1080px;text-align:center;font-family:var(--sans);font-weight:900;font-size:220px;letter-spacing:-.05em;line-height:1;color:${A}`;
    const front = MK.svg(root);
    const COL = [this.params.theme === "light" ? "#0B0C0F" : "#FFFFFF", this.params.theme === "light" ? "#C9CDD3" : "#7D8590", A];
    const arcs = COL.map((c, i) => { const mk = (sv) => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke", c);
      p.setAttribute("stroke-linecap", "round"); sv.appendChild(p); return p; }; return { b: mk(back), f: mk(front), c }; });
    return { root, lead, word, arcs, A };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const t = k.lt, cy = k.head[1] + 20, out = seg(k.t, k.t1 - 0.36, k.t1);
    const land = spring(t - 0.1, 0.45, 15);
    s.word.style.top = `${cy - 110}px`;
    s.word.style.transform = `scale(${Math.max(0, land).toFixed(4)}) translateY(${(iCubic(out) * 300).toFixed(1)}px)`;
    s.word.style.opacity = (clamp((t - 0.1) / 0.04) * (1 - out)).toFixed(3);
    s.word.style.filter = glow(s.A, 0.3);
    mblur(s.word, 0, iCubic(out) * 18, glow(s.A, 0.3));
    s.lead.style.top = `${cy - 250}px`;
    s.lead.style.opacity = (oCubic(seg(t, 0.25, 0.45)) * (1 - out)).toFixed(3);
    // arcs: ellipse orbits (rx, ry, tilt), each an arc ~200 deg long; points with sin(theta) > 0 are in front of the word
    const P = [[400, 120, -14, 2.3, 22, 0], [360, 150, 10, -1.7, 14, 1.4], [440, 95, -4, 3.1, 9, 2.6]];
    s.arcs.forEach((a, i) => {
      const [rx, ry, tilt, spd, w, ph] = P[i];
      const grow = oCubic(seg(t, 0.12 + i * 0.08, 0.6 + i * 0.08)), shrink = iCubic(seg(k.t, k.t1 - 0.4 + i * 0.04, k.t1 - 0.06));
      const len = (200 * grow * (1 - shrink)) * Math.PI / 180, th0 = ph + t * spd + shrink * 4;
      const tr = tilt * Math.PI / 180, R = 1 + 0.25 * shrink;
      let df = "", db = "", lastF = null;
      const N = 60;
      for (let j = 0; j <= N; j++) { const th = th0 + len * (j / N);
        const ex = Math.cos(th) * rx * R, ey = Math.sin(th) * ry * R;
        const x = 540 + ex * Math.cos(tr) - ey * Math.sin(tr), y = cy + ex * Math.sin(tr) + ey * Math.cos(tr);
        const fr = Math.sin(th) > 0;
        const seg_ = `${x.toFixed(1)} ${y.toFixed(1)}`;
        if (fr) { df += (lastF === true ? " L " : " M ") + seg_; } else { db += (lastF === false ? " L " : " M ") + seg_; }
        lastF = fr; }
      [a.f, a.b].forEach((p, q) => { p.setAttribute("d", q ? db : df); p.setAttribute("stroke-width", (w * (1 - 0.5 * shrink)).toFixed(1));
        p.style.opacity = (len > 0.01 ? 1 : 0); p.style.filter = a.c === s.A ? `drop-shadow(0 0 12px ${rgba(s.A, .8)})` : "none"; });
    });
  },
});
