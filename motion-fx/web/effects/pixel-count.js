// Pixel Count: a big money figure types itself digit by digit, each digit shedding outline pixel squares that bubble
// up and drift away; a small label tucks under it; to leave, every character scatters into the air.
FX.def("pixel-count", {
  name: "Pixel Count", cat: "data",
  desc: "A big figure types itself out digit by digit with the currency sign in the accent, every new digit shedding a little cloud of outlined pixel squares that bubble up and drift away; a small label sets underneath, then every character scatters into the air with a spin.",
  use: "Money, revenue, follower or price claims ('$1,000,000 business'): a playful, modern way to land a big figure.",
  needs: [],
  params: { value: "$1,000,000", label: "business", accent: "F0164B", theme: "light", font: "grotesk" },
  pre: 0.02, post: 0.12, dur: 3.6,
  sfx: [["mfx-blip", 0.04, -16, -0.3], ["mfx-blip-hi", 0.12, -18, -0.25], ["mfx-blip", 0.2, -18, -0.15], ["mfx-blip-hi", 0.28, -18, -0.1],
        ["mfx-blip", 0.36, -18, 0], ["mfx-blip-hi", 0.44, -18, 0.05], ["mfx-blip", 0.52, -18, 0.1], ["mfx-blip-hi", 0.6, -18, 0.15],
        ["mfx-blip", 0.68, -18, 0.2], ["mfx-blip-hi", 0.76, -17, 0.25], ["mfx-sub-kick", 0.86, -16, 0], ["mfx-key", 0.9, -20, 0.1],
        ["mfx-scatter", 3.12, -14, 0]],
  setup(L) {
    const A = "#" + this.params.accent, ink = this.params.theme === "light" ? "#0E0F12" : "#F4F5F7";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const row = el("div", "abs", root);
    const px = this.params.font === "pixel";
    row.style.cssText = `white-space:pre;font-family:${px ? "var(--pixel)" : "var(--grot)"};font-weight:${px ? 600 : 600};font-size:${px ? 190 : 150}px;letter-spacing:${px ? "-.03em" : "-.05em"};line-height:1;color:${ink}`;
    const chars = splitChars(row, String(this.params.value));
    chars.forEach(c => { if (/[$€£¥₹]/.test(c.textContent)) { c.style.color = A; c.style.fontWeight = 700; } });
    const lab = el("div", "abs", root);
    lab.style.cssText = `white-space:pre;font-family:var(--sans);font-weight:700;font-size:46px;letter-spacing:-.02em;color:${ink}`;
    const lchars = splitChars(lab, String(this.params.label));
    const sq = el("div", "abs", root); sq.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const r = rng(13), squares = [];
    chars.forEach((c, i) => { for (let j = 0; j < 4; j++) { const b = el("div", "abs", sq);
      squares.push({ b, i, dx: (r() - .3) * 90, dy: -60 - r() * 180, sz: 22 + r() * 26, dl: r() * 0.08, life: 0.45 + r() * 0.35, rot: (r() - .5) * 40 }); } });
    const scat = chars.concat(lchars).map(() => ({ a: r() * Math.PI * 2, d: 260 + r() * 520, rot: (r() - .5) * 360, dl: r() * 0.1 }));
    return { root, row, chars, lab, lchars, squares, scat, A, ink, w: null };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const cy = this.params.y ?? (k.head[1] - 60), rate = 0.08;
    if (!s.w) { s.w = s.chars.map(c => c.offsetWidth); s.rw = s.row.offsetWidth; s.lw = s.lab.offsetWidth; }
    const x0 = 540 - s.rw / 2;
    s.row.style.left = `${x0}px`; s.row.style.top = `${cy - 75}px`;
    s.lab.style.left = `${540 - s.lw / 2 + 40}px`; s.lab.style.top = `${cy + 78}px`;
    const ex = (i) => seg(k.t, k.t1 - 0.42 + s.scat[i].dl, k.t1 - 0.1 + s.scat[i].dl);
    const fly = (c, i, a) => { const e = ex(i), q = s.scat[i];
      if (e > 0) { const ee = iCubic(e); c.style.transform = `translate(${(Math.cos(q.a) * q.d * ee).toFixed(1)}px, ${(Math.sin(q.a) * q.d * ee - 80 * ee).toFixed(1)}px) rotate(${(q.rot * ee).toFixed(1)}deg) scale(${(1 - 0.5 * ee).toFixed(3)})`;
        c.style.opacity = (a * (1 - e)).toFixed(3); mblur(c, ee * 14, ee * 10); return; }
      c.style.opacity = a.toFixed(3); };
    let x = x0; const lx = s.w.map(w => { const a = x; x += w; return a; });
    s.chars.forEach((c, i) => {
      const a = seg(k.lt, 0.04 + i * rate, 0.1 + i * rate);
      c.style.transform = `translateY(${((1 - oBack(a, 2.2)) * 30).toFixed(1)}px) scale(${(0.6 + 0.4 * oBack(a, 2)).toFixed(3)})`;
      c.style.filter = "none";
      fly(c, i, a);
    });
    const n = s.chars.length;
    s.lchars.forEach((c, i) => { const a = seg(k.lt, 0.9 + i * 0.03, 0.98 + i * 0.03);
      c.style.transform = `translateY(${((1 - oCubic(a)) * 20).toFixed(1)}px)`; c.style.filter = "none"; fly(c, n + i, a); });
    // outline pixel squares bubble off each new digit
    s.squares.forEach((q) => {
      const u = (k.lt - (0.06 + q.i * rate + q.dl)) / q.life;
      if (u <= 0 || u >= 1 || /[ ,.]/.test(s.chars[q.i].textContent)) { q.b.style.display = "none"; return; }
      const e = oCubic(u), cx = lx[q.i] + s.w[q.i] / 2;
      q.b.style.cssText = `display:block;left:${(cx + q.dx * e - q.sz / 2).toFixed(1)}px;top:${(cy - 40 + q.dy * e).toFixed(1)}px;width:${q.sz.toFixed(0)}px;height:${q.sz.toFixed(0)}px;
        border:4px solid ${q.i % 3 ? s.A : rgba(s.A, .6)};border-radius:7px;transform:rotate(${(q.rot * e).toFixed(1)}deg) scale(${(0.4 + 0.6 * oBack(clamp(u * 3), 2)).toFixed(3)});opacity:${(1 - Math.pow(u, 2)).toFixed(3)}`;
    });
  },
});
