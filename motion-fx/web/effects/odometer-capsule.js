// Odometer Capsule: a row of big digits slides through a clear glass capsule one step at a time; the digit inside
// lights up in the accent, its neighbours fall away into blur; a caption types underneath.
FX.def("odometer-capsule", {
  name: "Odometer Capsule", cat: "data",
  desc: "A clear glass capsule springs open and a row of huge digits steps through it like a dial, motion-blurred on each step: the number inside glows in the accent while its neighbours fade into soft grey blur, then it locks with a bounce and a caption types underneath.",
  use: "Small counts with weight ('3 times a year', 'step 2 of 5', 'day 4'): a number the viewer should feel tick over.",
  needs: [],
  params: { from: 1, to: 3, caption: "times a year", accent: "2F9BFF" },
  pre: 0.04, post: 0.12, dur: 2.6,
  sfx: [["mfx-glass", 0.0, -14, 0], ["mfx-swipe", 0.02, -20, 0], ["mfx-tick", 0.42, -12, -0.2], ["mfx-ping-1", 0.46, -22, -0.2],
        ["mfx-tick", 0.78, -12, 0], ["mfx-ping-2", 0.82, -22, 0], ["mfx-lock", 1.14, -12, 0.15], ["mfx-ping-4", 1.17, -18, 0.15],
        ["mfx-key", 1.32, -19, 0.1], ["mfx-key-2", 1.44, -19, 0.1], ["mfx-key", 1.56, -19, 0.1], ["mfx-swish", 2.25, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent, p = this.params;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const halo = el("div", "abs", root);
    halo.style.cssText = `width:520px;height:620px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(A, .32)}, transparent);mix-blend-mode:screen`;
    const row = el("div", "abs", root);
    const lo = Math.min(p.from, p.to) - 2, hi = Math.max(p.from, p.to) + 2;
    const digs = [];
    for (let v = lo; v <= hi; v++) { const d = el("div", "abs", row, v < 0 ? "" : String(v));
      d.style.cssText = `width:200px;text-align:center;font-family:var(--grot);font-weight:500;font-size:190px;line-height:1;top:0`; digs.push({ d, v }); }
    const cap = el("div", "abs", root);
    cap.style.cssText = `width:196px;height:300px;border-radius:98px;border:3px solid rgba(255,255,255,.82);
      background:linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,.02) 40%, rgba(255,255,255,.07));
      box-shadow:inset 0 0 26px rgba(255,255,255,.18), inset 0 2px 0 rgba(255,255,255,.6), 0 30px 70px rgba(0,0,0,.45);backdrop-filter:blur(2px)`;
    const shine = el("div", "abs", cap);
    shine.style.cssText = "left:12px;top:30px;width:14px;height:90px;border-radius:10px;background:linear-gradient(180deg, rgba(255,255,255,.42), transparent);filter:blur(3px)";
    const tick = el("div", "abs", root); tick.style.cssText = "width:3px;height:44px;border-radius:2px;background:rgba(255,255,255,.75)";
    const caption = el("div", "abs", root);
    caption.style.cssText = "width:1080px;left:0;text-align:center;font-family:var(--sans);font-weight:500;font-size:58px;letter-spacing:-.02em;color:#F4F5F7;white-space:pre";
    const cchars = splitChars(caption, p.caption);
    return { root, halo, row, digs, cap, tick, caption, cchars, A };
  },
  frame(k, L, s) {
    const p = this.params, cy = k.head[3] - 40, out = k.out(0.32, iCubic);
    const steps = Math.abs(p.to - p.from), dir = Math.sign(p.to - p.from) || 1;
    // value: one spring step every 0.36 s after the capsule opens
    let v = p.from, vel = 0;
    for (let i = 0; i < steps; i++) { const t = k.lt - 0.34 - i * 0.36; const sp = spring(t, 0.55, 17);
      v += dir * clamp(sp, 0, 1.2); vel += dir * (spring(t + 1 / 30, 0.55, 17) - sp) * 30; }
    const SP = 236, x0 = 540 - 100;
    s.row.style.left = "0px"; s.row.style.top = `${cy - 95}px`;
    s.digs.forEach(({ d, v: dv }) => {
      const off = (dv - v) * SP, dist = Math.abs(dv - v);
      d.style.left = `${(x0 + off).toFixed(1)}px`;
      const inside = clamp(1 - dist * 1.6);
      d.style.color = mixHex("#8E939C", lighten(s.A, 0.15), inside);
      d.style.opacity = (clamp(1.25 - dist * 0.42) * oCubic(seg(k.lt, 0.08, 0.3)) * (1 - out)).toFixed(3);
      const fx_ = inside > 0.5 ? ` ${glow(s.A, inside * 0.9)}` : "";
      mblur(d, Math.min(Math.abs(vel) * 1.6, 22) + (1 - inside) * 5 + out * 10, 0, fx_);
      d.style.transform = `scale(${(0.86 + 0.14 * inside).toFixed(4)})`;
    });
    // capsule: springs open (scale from a sliver), squashes slightly on each lock
    const o = spring(k.lt, 0.5, 14), lockP = seg(k.lt, 1.1, 1.4);
    const sq = 1 + 0.06 * Math.sin(lockP * Math.PI) * (1 - lockP);
    s.cap.style.left = `${540 - 98}px`; s.cap.style.top = `${cy - 150}px`;
    s.cap.style.transform = `scale(${(o * sq).toFixed(4)}, ${(Math.min(o, 1.05) / sq).toFixed(4)})`;
    s.cap.style.opacity = (clamp(k.lt / 0.08) * (1 - out)).toFixed(3);
    s.halo.style.left = `${540 - 260}px`; s.halo.style.top = `${cy - 310}px`;
    s.halo.style.opacity = (oCubic(seg(k.lt, 0.3, 1.2)) * (1 - out)).toFixed(3);
    s.tick.style.left = "538.5px"; s.tick.style.top = `${cy - 230}px`;
    s.tick.style.opacity = (0.8 * oCubic(seg(k.lt, 0.15, 0.4)) * (1 - out)).toFixed(3);
    s.tick.style.transform = `scaleY(${oExpo(seg(k.lt, 0.15, 0.45)).toFixed(3)})`;
    // caption types (fixed rate)
    s.caption.style.top = `${cy + 190}px`;
    s.cchars.forEach((c, i) => { const a = seg(k.lt, 1.28 + i * 0.035, 1.36 + i * 0.035);
      c.style.opacity = (a * (1 - out)).toFixed(3); c.style.transform = `translateY(${((1 - oCubic(a)) * 18).toFixed(1)}px)`;
      c.style.filter = a < 1 ? `blur(${((1 - a) * 4).toFixed(1)}px)` : "none"; });
  },
});
