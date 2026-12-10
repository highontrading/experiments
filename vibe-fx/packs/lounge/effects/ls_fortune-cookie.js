// Fortune Cookie: a golden fortune cookie drops in front of him, cracks open with crumbs, and a printed slip slides out with the line.
FX.def("ls_fortune-cookie", {
  name: "Fortune Cookie", cat: "text",
  desc: "A golden fortune cookie drops in front of him and cracks in two with a scatter of crumbs, and a letterpressed paper slip slides out between the halves carrying the line and a row of lucky numbers.",
  use: "Predictions, tips, 'here's your sign' or one-line wisdom, and any punchline that should feel like a little reveal.",
  needs: [],
  params: { line: "Your best idea is already <i>in the room.</i>", lucky: "07 · 12 · 24 · 31" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop3", 0.0, -19], ["pv-thump", 0.1, -20], ["snap", 0.3, -15], ["paper", 0.34, -18], ["pv-chime", 0.56, -22], ["pv-whip", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const half = (side) => {
      const d = el("div", "abs", root);
      d.style.cssText = `left:${side < 0 ? 390 : 540}px;top:1270px;width:150px;height:170px;transform-origin:${side < 0 ? "150px 130px" : "0px 130px"};
        filter:drop-shadow(0 22px 22px rgba(20,10,3,.5)) drop-shadow(0 4px 6px rgba(20,10,3,.35));`;
      const sx = side < 0 ? "" : "transform:scaleX(-1);transform-origin:75px 0;";
      d.innerHTML = `<svg width="150" height="170" viewBox="0 0 150 170" style="${sx}">
        <defs><radialGradient id="ls_fc_g${side}" cx="70" cy="70" r="110" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#F2C47E"/><stop offset=".55" stop-color="#D99A4E"/><stop offset="1" stop-color="#9C5C24"/></radialGradient>
          <pattern id="ls_fc_p${side}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".9" fill="rgba(120,64,20,.35)"/><circle cx="6.5" cy="7" r=".6" fill="rgba(255,230,180,.35)"/></pattern></defs>
        <path d="M150,34 C108,4 26,14 12,78 C2,128 44,166 96,160 C120,156 140,146 150,134 Z" fill="url(#ls_fc_g${side})"/>
        <path d="M150,34 C108,4 26,14 12,78 C2,128 44,166 96,160 C120,156 140,146 150,134 Z" fill="url(#ls_fc_p${side})"/>
        <path d="M150,52 C110,52 66,74 62,100 C60,120 96,128 150,118" fill="none" stroke="rgba(255,226,170,.75)" stroke-width="5" stroke-linecap="round"/>
        <path d="M150,60 C116,62 78,80 74,100 C72,114 104,120 150,112" fill="rgba(120,62,20,.45)"/>
        <path d="M150,34 C108,4 26,14 12,78" fill="none" stroke="rgba(255,236,196,.55)" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
      return d;
    };
    const slipW = 780;
    const slipClip = el("div", "abs", root);
    slipClip.style.cssText = `left:${540 - slipW / 2}px;top:1130px;width:${slipW}px;height:150px;overflow:visible;`;
    const slip = el("div", "abs", slipClip);
    slip.style.cssText = `left:0;top:0;width:${slipW}px;height:150px;border-radius:3px;color:#2B2219;
      background:linear-gradient(180deg,#FBF6EA,#F3EAD6);box-shadow:0 26px 50px rgba(20,10,3,.5),0 6px 12px rgba(20,10,3,.3);
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;`;
    slip.innerHTML = `<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(120,90,60,.035) 0 2px,transparent 2px 5px);border-radius:3px"></div>
      <div style="font:400 46px/1.05 var(--serif);letter-spacing:-.005em;white-space:nowrap">${P.line}</div>
      <div style="display:flex;align-items:center;gap:14px;font:500 20px/1 var(--mono);letter-spacing:.22em;color:rgba(43,34,25,.62)">
        <span style="width:9px;height:9px;border-radius:50%;background:#FF9A3C"></span>LUCKY&nbsp;&nbsp;${P.lucky}</div>`;
    const L1 = half(-1), R1 = half(1);
    return { root, L1, R1, slipClip, slip, slipW };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = L.cf;
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    // cookie drops in with a little bounce
    const dr = spring(lt, 0.5, 17);
    const dropY = (1 - dr) * -140;
    const crack = lt - 0.3, cp = crack > 0 ? oBack(clamp(crack / 0.2), 1.6) : 0;
    const wob = crack < 0 ? Math.sin(lt * 40) * 2 * clamp((lt - 0.18) / 0.1) : 0;
    const ang = -10 + 36 * cp + 30 * exE, sep = -24 + 94 * cp + 40 * exE;
    const op = clamp(dr * 2) * (1 - exE);
    fx(s.L1, op, 0, `translate(${(-sep).toFixed(1)}px,${(dropY + exE * 160).toFixed(1)}px) rotate(${(-ang + wob).toFixed(2)}deg)`);
    fx(s.R1, op, 0, `translate(${sep.toFixed(1)}px,${(dropY + exE * 160).toFixed(1)}px) rotate(${(ang - wob).toFixed(2)}deg)`);
    // slip slides out from between the halves and rises above them
    const sp = oExpo(clamp((lt - 0.34) / 0.36));
    const w = lerp(16, s.slipW, sp);
    s.slip.style.clipPath = `inset(0 ${((s.slipW - w) / 2).toFixed(1)}px round 3px)`;
    const sy = lerp(205, 0, oQuint(clamp((lt - 0.34) / 0.3)));
    fx(s.slipClip, clamp((lt - 0.33) / 0.05) * (1 - clamp(ex * 1.6)), ex * 6,
      `translateY(${(sy - exE * 60).toFixed(1)}px) rotate(${(-1.2 * sp + 0.6).toFixed(2)}deg) scale(${(0.9 + 0.1 * sp).toFixed(3)})`);
    // crumbs
    if (crack > 0 && crack < 0.55) { const r = rng(53);
      for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.6, v = 180 + r() * 380, u = crack;
        const x = 540 + Math.cos(a) * v * u, y = 1395 + dropY + Math.sin(a) * v * u + 0.5 * 2400 * u * u, rad = 1.5 + r() * 3.5;
        g.fillStyle = `rgba(${200 + r() * 40 | 0},${130 + r() * 40 | 0},${60 + r() * 20 | 0},${(1 - u / 0.55).toFixed(3)})`;
        g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, a, 0, Math.PI * 2); g.fill(); } }
  },
});
