// Gum Pop: a glossy rose bubblegum bubble puffs up from the left edge in three breaths, pops into shreds, and the word
// springs out of the burst.
FX.def("pk_gum-pop", {
  name: "Gum Pop", cat: "decor",
  desc: "A glossy rose bubblegum bubble puffs out from the side of frame in three breaths, wobbling as it stretches, then pops into flying shreds and the word springs out of the burst in claret italic.",
  use: "Playful punchlines, 'sweet' moments and cheeky reveals: a pop of fun that still looks like a campaign.",
  needs: [],
  params: { word: "Sweet" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.04, -22, -0.7], ["bubble", 0.2, -20, -0.7], ["bubble", 0.4, -21, -0.6], ["pv-pop2", 0.66, -12, -0.4], ["pv-thump", 0.7, -18], ["pv-shimmer", 0.76, -24, 0.2], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const P = this.params;
    const word = el("div", "abs", L.IF);
    word.style.cssText = "left:540px;top:900px;white-space:nowrap;font:italic 400 250px/1 var(--serif);color:var(--wine);letter-spacing:-.02em;" +
      "text-shadow:0 18px 40px rgba(110,26,49,.28);";
    word.innerHTML = `${P.word}<span style="color:var(--ember)">.</span>`;
    // fragments: deterministic directions, sizes and spins
    const r = rng(4242), frags = [];
    for (let i = 0; i < 16; i++) frags.push({ a: (i / 16) * Math.PI * 2 + (r() - .5) * 0.35, v: 420 + r() * 520, len: 30 + r() * 46, w: 12 + r() * 14,
      spin: (r() - .5) * 9, curl: (r() - .5) * 0.9 });
    return { word, frags };
  },
  frame(k, L, s) {
    const lt = k.lt, c = L.cf, POP = 0.66;
    const CY = 880;
    // three puffs, each an eased swell with a little elastic recoil
    const puff = (t0, d) => clamp((lt - t0) / d);
    const r0 = 250 * (0.34 * oBack(puff(0.0, 0.2), 2.2) + 0.33 * oBack(puff(0.22, 0.18), 2.2) + 0.33 * oBack(puff(0.42, 0.18), 2.2));
    if (lt < POP && r0 > 1) {
      const R = r0;
      // wobble: membrane rings after each puff
      const wob = [0, 0.22, 0.42].reduce((a, t0) => a + (lt > t0 ? Math.exp(-(lt - t0) * 9) * Math.sin((lt - t0) * 38) : 0), 0) * 0.045;
      const sx = 1 + wob, sy = 1 - wob;
      const cx = 12 + R * 0.7;
      c.save();
      // soft claret shadow on the wall
      c.filter = "blur(26px)";
      c.fillStyle = "rgba(110,26,49,.22)";
      c.beginPath(); c.ellipse(cx + 26, CY + 38, R * sx, R * sy * 0.96, 0, 0, Math.PI * 2); c.fill();
      c.filter = "none";
      c.translate(cx, CY); c.scale(sx, sy);
      // body: thin translucent gum, denser at the rim
      let g = c.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.05, 0, 0, R);
      g.addColorStop(0, "rgba(246,178,190,.90)");
      g.addColorStop(0.55, "rgba(226,128,148,.92)");
      g.addColorStop(0.88, "rgba(196,84,110,.96)");
      g.addColorStop(1, "rgba(160,56,84,.98)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();
      // stretch striations, very faint
      c.globalAlpha = 0.07; c.strokeStyle = "#FFF0F2"; c.lineWidth = 2;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, 0, R * (0.3 + i * 0.12), R * (0.86 - i * 0.04), 0.5, -0.9, 0.5); c.stroke(); }
      c.globalAlpha = 1;
      // rim light (bottom right) and big daylight specular (top left)
      c.strokeStyle = "rgba(255,236,238,.55)"; c.lineWidth = R * 0.045;
      c.beginPath(); c.arc(0, 0, R * 0.93, 0.15, 1.35); c.stroke();
      g = c.createRadialGradient(-R * 0.38, -R * 0.42, 0, -R * 0.38, -R * 0.42, R * 0.42);
      g.addColorStop(0, "rgba(255,250,246,.92)"); g.addColorStop(0.35, "rgba(255,246,240,.42)"); g.addColorStop(1, "rgba(255,246,240,0)");
      c.fillStyle = g; c.beginPath(); c.ellipse(-R * 0.38, -R * 0.42, R * 0.34, R * 0.24, -0.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(255,252,250,.95)";
      c.beginPath(); c.ellipse(-R * 0.48, -R * 0.5, R * 0.075, R * 0.045, -0.6, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(R * 0.42, R * 0.5, R * 0.05, R * 0.025, -0.7, 0, Math.PI * 2); c.globalAlpha = 0.6; c.fill();
      c.restore();
      c.globalAlpha = 1; c.filter = "none";
    }
    // the pop: a quick pressure ring and shreds of gum flying out with drag
    const pt = lt - POP;
    if (pt >= 0 && pt < 0.5) {
      const R = 250, cx = 12 + R * 0.7;
      c.save();
      const rp = oExpo(clamp(pt / 0.22));
      c.globalAlpha = (1 - rp) * 0.8; c.strokeStyle = "#FFF7F0"; c.lineWidth = 10 * (1 - rp) + 1;
      c.beginPath(); c.arc(cx, CY, R * (0.9 + 0.5 * rp), 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 1;
      for (const f of s.frags) {
        const dist = f.v * (1 - Math.exp(-pt * 7)) / 7 * 6.2;
        const px = cx + Math.cos(f.a) * (R * 0.92 + dist), py = CY + Math.sin(f.a) * (R * 0.92 + dist) + 260 * pt * pt;
        const life = 1 - clamp(pt / 0.42);
        if (life <= 0) continue;
        c.save(); c.translate(px, py); c.rotate(f.a + Math.PI / 2 + f.spin * pt);
        c.globalAlpha = clamp(life * 1.6);
        const Ls = f.len * (0.5 + 0.5 * life), Ws = f.w * (0.6 + 0.4 * life);
        const g = c.createLinearGradient(0, -Ws, 0, Ws);
        g.addColorStop(0, "#F2A9B7"); g.addColorStop(0.5, "#D86F88"); g.addColorStop(1, "#A9405C");
        c.fillStyle = g;
        c.beginPath(); c.moveTo(-Ls, 0);
        c.quadraticCurveTo(0, -Ws * (1 + f.curl), Ls, 0); c.quadraticCurveTo(0, Ws * (1 - f.curl), -Ls, 0); c.fill();
        c.restore();
      }
      c.restore();
      c.globalAlpha = 1;
    }
    // word springs out of the burst and settles centre-frame
    const ws = spring(lt - POP, 0.58, 15);
    const ex = k.out(0.18, iCubic);
    const x0 = 12 + 250 * 0.7;
    const wx = lerp(x0, 540, oQuint(clamp((lt - POP) / 0.3))), wy = 900 + ex * 60;
    const sc = Math.max(0.001, 0.25 + 0.75 * ws) * (1 - 0.1 * ex);
    s.word.style.display = lt >= POP ? "block" : "none";
    fx(s.word, clamp((lt - POP) / 0.05) * (1 - ex), ex * 10, `translate(${(wx - 540).toFixed(1)}px,${(wy - 900).toFixed(1)}px) translate(-50%,-50%) rotate(${((1 - ws) * -10).toFixed(2)}deg) scale(${sc.toFixed(4)})`);
  },
});
