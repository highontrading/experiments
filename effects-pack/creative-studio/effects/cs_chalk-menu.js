// Chalk Menu: a café A-frame chalkboard slides in beside him and a word is hand-chalked onto it, letter by letter,
// with dusty strokes and a few falling specks, finished by a small doodled underline flourish.
FX.def("cs_chalk-menu", {
  name: "Chalk Menu", cat: "text",
  desc: "A café A-frame chalkboard slides in beside him on the floor and a word is hand-chalked onto it stroke by stroke, dusty and slightly uneven, with a small header, a hand-drawn underline flourish and chalk dust drifting off the board.",
  use: "Menus, specials, daily rituals, prices or a single warm word: anything café, handmade or 'today's special'.",
  needs: [],
  params: { header: "TODAY'S SPECIAL", word: "Slow mornings", price: "free" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.3], ["pv-thump", 0.16, -18, -0.3], ["paper", 0.24, -18, -0.3], ["pv-swipe", 0.34, -26, -0.3], ["paper", 0.5, -19, -0.3], ["pv-swipe", 0.72, -24, -0.3]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:66px;top:1080px;width:520px;height:500px;transform-origin:50% 100%;";
    wrap.innerHTML = `<svg width="520" height="500" viewBox="0 0 520 500" style="position:absolute;left:0;top:0;overflow:visible">
      <defs><linearGradient id="csCmWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a22"/><stop offset=".6" stop-color="#8a5c36"/><stop offset="1" stop-color="#b9875a"/></linearGradient>
      <filter id="csCmSh"><feGaussianBlur stdDeviation="10"/></filter></defs>
      <ellipse cx="250" cy="494" rx="250" ry="14" fill="rgba(18,10,4,.55)" filter="url(#csCmSh)"/>
      <path d="M40 496 L70 8 L90 8 L64 496 Z" fill="url(#csCmWood)"/><path d="M456 496 L430 8 L450 8 L480 496 Z" fill="url(#csCmWood)"/>
      <rect x="60" y="0" width="400" height="22" rx="4" fill="url(#csCmWood)"/>
    </svg>`;
    const board = el("div", "abs", wrap);
    board.style.cssText = "left:66px;top:22px;width:388px;height:400px;border:12px solid #7a5230;border-right-color:#a8794a;border-bottom-color:#5e3d22;background:radial-gradient(120% 90% at 80% 15%,#3a3a33,#262622 60%,#1e1e1b);box-shadow:inset 0 0 40px rgba(0,0,0,.6);overflow:hidden;";
    const sm = document.createElement("canvas"); sm.width = 364; sm.height = 376; const sg = sm.getContext("2d"), r = rng(12);
    for (let i = 0; i < 40; i++) { sg.strokeStyle = `rgba(230,225,210,${(0.012 + r() * 0.02).toFixed(3)})`; sg.lineWidth = 10 + r() * 30; sg.beginPath(); const x = r() * 364, y = r() * 376; sg.moveTo(x, y); sg.quadraticCurveTo(x + 60, y - 30, x + 140 * r(), y + 20); sg.stroke(); }
    const smudge = el("div", "abs", board); smudge.style.cssText = `inset:0;background:url(${sm.toDataURL()});`;
    const cv = el("canvas", "", board); cv.width = 364; cv.height = 376;
    // chalk texture for strokes (pattern with holes)
    const pc = document.createElement("canvas"); pc.width = pc.height = 64; const pg = pc.getContext("2d"), r2 = rng(99);
    pg.fillStyle = "#EDE8DC"; pg.fillRect(0, 0, 64, 64); for (let i = 0; i < 260; i++) { pg.clearRect(r2() * 64, r2() * 64, 0.8 + r2() * 0.8, 0.8 + r2() * 0.8); } for (let i = 0; i < 300; i++) { pg.fillStyle = `rgba(200,195,180,${(r2() * 0.5).toFixed(2)})`; pg.fillRect(r2() * 64, r2() * 64, 1, 1); }
    return { wrap, cv, g: cv.getContext("2d"), pc, ready: false };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params, g = s.g;
    if (!s.ready) {
      // pre-render the text layers once fonts are ready
      const mk = () => { const c = document.createElement("canvas"); c.width = 364; c.height = 376; return c; };
      const pat = g.createPattern(s.pc, "repeat");
      const words = P.word.split(" ");
      s.L1 = mk(); let x = s.L1.getContext("2d"); x.font = "500 21px Mono"; x.letterSpacing = "5px"; x.textAlign = "center"; x.fillStyle = "rgba(237,232,220,.85)"; x.fillText(P.header, 182, 56);
      x.globalAlpha = .7; x.fillRect(110, 72, 144, 2); x.globalAlpha = 1;
      s.L2 = mk(); x = s.L2.getContext("2d"); x.textAlign = "center"; x.fillStyle = pat; x.shadowColor = "rgba(237,232,220,.35)"; x.shadowBlur = 3; x.font = "400 92px Hand";
      words.forEach((w, i) => x.fillText(w, 182, 170 + i * 90));
      s.L3 = mk(); x = s.L3.getContext("2d"); x.strokeStyle = pat; x.lineWidth = 6; x.lineCap = "round";
      x.beginPath(); x.moveTo(60, 300); x.bezierCurveTo(140, 318, 220, 284, 300, 300); x.bezierCurveTo(320, 304, 300, 322, 286, 312); x.stroke();
      s.L4 = mk(); x = s.L4.getContext("2d"); x.font = "400 44px Hand"; x.textAlign = "right"; x.fillStyle = "#E4572E"; x.fillText(P.price, 330, 356);
      x.strokeStyle = "#E4572E"; x.lineWidth = 3; x.beginPath(); x.ellipse(298, 342, 54, 26, -0.08, 0, 6); x.stroke();
      s.ready = true;
    }
    const bi = spring(lt, 0.62, 13), bo = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    vis(s.wrap, lt >= 0 && bo < 1);
    if (lt < 0 || bo >= 1) return;
    s.wrap.style.transform = `translateX(${((1 - Math.min(bi, 1.05)) * -620 - bo * 640).toFixed(1)}px) rotate(${((1 - Math.min(bi, 1)) * -4 + Math.sin(lt * 9) * 0.3 * (1 - Math.min(1, bi))).toFixed(2)}deg)`;
    g.clearRect(0, 0, 364, 376);
    const wipe = (c, p, x0, x1) => { if (p <= 0) return; g.save(); g.beginPath(); g.rect(0, 0, x0 + (x1 - x0) * p, 376); g.clip(); g.drawImage(c, 0, 0); g.restore(); };
    wipe(s.L1, clamp((lt - 0.14) / 0.12), 30, 364);
    // the word in two lines, chalked left->right
    const p2 = clamp((lt - 0.24) / 0.46);
    const a = clamp(p2 * 2), b = clamp(p2 * 2 - 1);
    g.save(); g.beginPath(); g.rect(0, 0, 40 + 290 * ioSine(a), 196); g.rect(0, 196, b > 0 ? 40 + 290 * ioSine(b) : 0, 110); g.clip(); g.drawImage(s.L2, 0, 0); g.restore();
    wipe(s.L3, oCubic(clamp((lt - 0.7) / 0.14)), 55, 330);
    wipe(s.L4, clamp((lt - 0.8) / 0.1), 230, 360);
    // falling chalk dust near the writing tip
    const tipX = b > 0 ? 40 + 290 * ioSine(b) : 40 + 290 * ioSine(a), tipY = b > 0 ? 250 : 150;
    if (p2 > 0) for (let i = 0; i < 14; i++) { const r = rng(i * 13 + 5), age = (lt * 3 + r()) % 1;
      g.fillStyle = `rgba(237,232,220,${((1 - age) * 0.5 * (1 - bo)).toFixed(3)})`; g.fillRect(tipX - 20 + r() * 40, tipY + age * 90, 1.5, 1.5); }
  },
});
