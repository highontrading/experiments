// Brush Stroke: one loaded dry-brush stroke of claret paint sweeps across the wall behind his legs; a cream serif word is
// revealed by the same bristle front, in front of him.
FX.def("pk_brush-stroke", {
  name: "Brush Stroke", cat: "text",
  desc: "A single loaded dry-brush stroke of claret paint sweeps across the set behind his legs, with real bristle streaks and dry broken edges, and a cream serif word is revealed by the same ragged front before the paint lifts away.",
  use: "Taglines, moods and one-word themes: the hand-made, editorial alternative to a lower third.",
  needs: ["cut"],
  params: { word: "effortless", label: "Nº 04 · CLARET" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.02, -15, -0.5], ["paper", 0.05, -20, -0.3], ["swish", 0.12, -22, 0.3], ["pv-tick2", 0.4, -24], ["pv-reverse", 0.98, -23, 0.3]],
  setup(L) {
    const P = this.params;
    // ---- paint the stroke once into an offscreen canvas (deterministic)
    const SW = 1080, SH = 420, cy0 = 210;
    const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH;
    const g = cv.getContext("2d"), r = rng(4242);
    const X0 = 36, X1 = 1046, HALF = 118;
    const mid = (x) => cy0 + 16 * Math.sin((x - X0) / (X1 - X0) * Math.PI) - (x - X0) * 0.05;
    const thick = (x) => { const u = (x - X0) / (X1 - X0); return HALF * (0.86 + 0.18 * Math.sin(u * Math.PI) - 0.22 * Math.max(0, u - 0.75) / 0.25); };
    const cols = ["#8E2440", "#7A1F38", "#6E1A31", "#9B2A48", "#84213C", "#A33350"];
    // body: a soft solid core so the stroke reads as paint, not hair
    g.fillStyle = "#83213B";
    g.beginPath();
    for (let x = X0 + 40; x <= X1 - 140; x += 8) { const e = Math.min(1, (x - X0 - 40) / 50); g.lineTo(x, mid(x) - thick(x) * 0.78 * Math.sqrt(e)); }
    for (let x = X1 - 140; x >= X0 + 40; x -= 8) { const e = Math.min(1, (x - X0 - 40) / 50); g.lineTo(x, mid(x) + thick(x) * 0.74 * Math.sqrt(e)); }
    g.closePath(); g.filter = "blur(6px)"; g.globalAlpha = .9; g.fill(); g.filter = "none"; g.globalAlpha = 1;
    // bristles
    const NB = 170;
    for (let b = 0; b < NB; b++) {
      const v = (b / (NB - 1)) * 2 - 1 + (r() - .5) * 0.012;
      const edge = Math.abs(v);
      const xs = X0 + 10 + (1 - Math.sqrt(1 - Math.min(.99, edge * edge))) * 60 + r() * 26, xe = X1 - r() * 90 - edge * edge * 150 - (edge > .85 ? r() * 260 : 0);
      const w = 2 + r() * 5.5 * (1 - edge * .5), col = cols[Math.floor(r() * cols.length)];
      const ph1 = r() * 6.28, ph2 = r() * 6.28, f1 = 0.004 + r() * 0.01, f2 = 0.02 + r() * 0.03;
      const dryStart = 0.45 + r() * 0.35;
      g.strokeStyle = col; g.lineCap = "round";
      let px = xs, py = mid(xs) + v * thick(xs);
      for (let x = xs + 6; x <= xe; x += 6) {
        const u = (x - X0) / (X1 - X0);
        const y = mid(x) + v * thick(x) + Math.sin(x * f1 + ph1) * 2.4 + Math.sin(x * 0.011 + v * 3) * 3;
        const n = 0.5 + 0.5 * Math.sin(x * f2 + ph2) * Math.sin(x * f1 * 2.3 + ph1);
        const dry = clamp((u - dryStart) / (1 - dryStart)) * (0.6 + edge * 0.6);
        const a = (1 - edge * 0.35) * (n > dry * 0.9 ? 1 : 0.0) * (0.75 + 0.25 * r());
        if (a > 0.02) { g.globalAlpha = a; g.lineWidth = w * (1 - 0.4 * dry); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); }
        px = x; py = y;
      }
    }
    // wet highlights: a few lighter streaks catching the light
    for (let i = 0; i < 14; i++) {
      const v = (r() - .5) * 1.3, xs = X0 + 60 + r() * 300, xe = xs + 200 + r() * 420;
      g.globalAlpha = 0.18 + r() * 0.14; g.strokeStyle = "#E58A9C"; g.lineWidth = 1.5 + r() * 1.5; g.beginPath();
      for (let x = xs; x <= xe; x += 8) g.lineTo(x, mid(x) + v * thick(x) - 4);
      g.stroke();
    }
    g.globalAlpha = 1;
    // ragged front offsets per row (bristles lead and lag)
    const fr = rng(77), front = []; for (let y = 0; y <= SH; y += 6) front.push((fr() - .5) * 70 + Math.sin(y * 0.05) * 18);
    // ---- the word and label in front of him
    const wd = el("div", "abs", L.IF);
    wd.style.cssText = `left:0;top:${1106 + cy0 - 120}px;width:1080px;height:240px;display:flex;align-items:center;justify-content:center;font:italic 400 176px/1 var(--serif);color:#FFF7F0;letter-spacing:-.01em;white-space:nowrap;text-shadow:0 6px 24px rgba(60,10,24,.25);`;
    wd.innerHTML = `${P.word}<span style="color:#FF5A1F;font-style:normal">.</span>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:96px;top:1486px;font:500 21px var(--mono);letter-spacing:.24em;color:var(--wine);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:46px;height:1.5px;background:var(--wine);vertical-align:6px;margin-right:16px"></span>${P.label}`;
    return { cv, front, SW, SH, Y: 1106, wd, lab, X0, X1 };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, g = L.cb;
    // the brush travels left -> right, fast start, eased landing
    const pin = ioCubic(clamp((lt - 0.02) / 0.42));
    const fx0 = lerp(s.X0 - 80, s.X1 + 90, pin);
    // exit: the paint lifts from the start toward the end
    const po = k.out(0.22, ioCubic);
    const bx0 = lerp(s.X0 - 120, s.X1 + 120, po);
    if (pin > 0 && bx0 < s.X1 + 100) {
      g.save();
      g.beginPath();
      const n = s.front.length;
      g.moveTo(bx0 - 60, s.Y);
      for (let i = 0; i < n; i++) g.lineTo(fx0 + s.front[i], s.Y + i * 6);
      for (let i = n - 1; i >= 0; i--) g.lineTo(bx0 - s.front[i] * 0.8, s.Y + i * 6);
      g.closePath(); g.clip();
      g.globalAlpha = 1 - po * 0.3;
      g.drawImage(s.cv, 0, s.Y);
      g.restore();
    }
    // word: revealed by the same front, a beat behind the bristles
    const wf = clamp((fx0 - 200) / 800);
    const wcl = 100 - wf * 100;
    s.wd.style.clipPath = `inset(-20px ${wcl.toFixed(2)}% -20px 0)`;
    const wout = k.out(0.18, iCubic);
    const settle = oCubic(clamp((lt - 0.2) / 0.6));
    fx(s.wd, 1 - wout, wout * 10, `translateY(${(-wout * 40 + (1 - settle) * 10).toFixed(1)}px) scale(${(0.985 + 0.015 * settle + 0.02 * ioSine(clamp((lt - 0.5) / 0.6))).toFixed(4)})`);
    // label
    const la = k.env(0.3, 0.16, oExpo);
    const ld = clamp((lt - 0.3) / 0.3);
    fx(s.lab, oCubic(ld) * (1 - k.out(0.16)), (1 - oCubic(ld)) * 4, `translateX(${((1 - oExpo(ld)) * -24).toFixed(1)}px)`);
    void la;
    // slow push through the hold, back to rest on exit
    const hold = ioSine(clamp(lt / k.d));
    L.cam({ s: 1 + 0.03 * hold * (1 - k.out(0.24, ioCubic)), ox: 540, oy: 1300 });
  },
});
