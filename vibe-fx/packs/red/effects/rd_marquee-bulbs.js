// Marquee Bulbs: a lacquered theatre marquee rises in; its border bulbs start chasing and a bulb-lit word switches on letter by letter.
FX.def("rd_marquee-bulbs", {
  name: "Marquee Bulbs", cat: "text",
  desc: "A black-lacquer theatre marquee with a gold rim rises into frame, its border bulbs start to chase and a word built from hundreds of warm bulbs flickers on left to right, spilling a soft glow onto the crimson wall.",
  use: "Premieres, launches, 'now showing' and showtime beats: big-night energy for a name, a drop or a date.",
  needs: [],
  params: { word: "ENCORE", top: "Now showing", bottom: "One night only · 20h00" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-thump", 0.12, -16], ["pv-tick", 0.16, -21, -0.5], ["pv-tick2", 0.26, -21, -0.2], ["pv-tick", 0.36, -21, 0.2], ["pv-tick2", 0.46, -21, 0.5], ["pv-shimmer", 0.5, -18], ["pv-glow", 0.62, -20], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const BX = 92, BY = 1128, BW = 896, BH = 336;
    const spill = el("div", "abs", L.IB);
    spill.style.cssText = `left:${BX - 160}px;top:${BY - 220}px;width:${BW + 320}px;height:${BH + 440}px;border-radius:50%;background:radial-gradient(closest-side, rgba(255,226,170,.30), rgba(230,207,159,.10) 55%, rgba(230,207,159,0));`;
    const board = el("div", "abs", L.OV);
    board.style.cssText = `left:${BX}px;top:${BY}px;width:${BW}px;height:${BH}px;border-radius:22px;
      background:linear-gradient(180deg,#1C0609 0%,#0E0405 60%,#0B0708 100%);
      box-shadow:0 40px 90px rgba(20,0,4,.6),0 10px 24px rgba(20,0,4,.45),inset 0 0 0 2px #8C6A3C,inset 0 0 0 4px #0B0708,inset 0 0 0 5px rgba(201,164,106,.55),inset 0 1px 0 6px rgba(242,237,227,.04);`;
    const cv = el("canvas", "", board); cv.width = BW * 2; cv.height = BH * 2;
    cv.style.cssText = `position:absolute;left:0;top:0;width:${BW}px;height:${BH}px;`;
    const glow = el("canvas", "", board); glow.width = BW; glow.height = BH;
    glow.style.cssText = `position:absolute;left:0;top:0;width:${BW}px;height:${BH}px;mix-blend-mode:screen;`;
    const top = el("div", "abs", board);
    top.style.cssText = `left:0;width:${BW}px;top:44px;text-align:center;font:500 20px var(--mono);letter-spacing:.5em;color:rgba(242,237,227,.7);text-transform:uppercase;`;
    top.textContent = P.top;
    const bot = el("div", "abs", board);
    bot.style.cssText = `left:0;width:${BW}px;top:${BH - 66}px;text-align:center;font:500 20px var(--mono);letter-spacing:.36em;color:rgba(242,237,227,.6);text-transform:uppercase;`;
    bot.textContent = P.bottom;
    return { board, cv, g: cv.getContext("2d"), glow, gg: glow.getContext("2d"), spill, top, bot, BW, BH, pts: null };
  },
  build(s) {
    // sample the word into bulb positions (lazily: fonts are loaded by the first frame)
    const P = this.params, { BW, BH } = s;
    const c = document.createElement("canvas"); c.width = BW; c.height = BH;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "400 184px Condensed"; g.letterSpacing = "22px";
    g.fillText(P.word, BW / 2 + 11, BH / 2 + 6);
    const d = g.getImageData(0, 0, BW, BH).data, pts = [], S = 10;
    const r = rng(77);
    for (let y = 84; y < BH - 76; y += S) for (let x = 40; x < BW - 40; x += S) {
      const ox = (Math.floor(y / S) % 2) * S * 0.5;
      const px = Math.round(x + ox), py = y;
      if (px >= BW) continue;
      if (d[(py * BW + px) * 4 + 3] > 140) pts.push({ x: px, y: py, j: r() });
    }
    const xs = pts.map(p => p.x); s.x0 = Math.min(...xs); s.x1 = Math.max(...xs);
    // border bulbs
    const bor = [], m = 22, sp = 34;
    const per = [[m, m, BW - m, m], [BW - m, m, BW - m, BH - m], [BW - m, BH - m, m, BH - m], [m, BH - m, m, m]];
    per.forEach(([ax, ay, bx, by]) => { const L2 = Math.hypot(bx - ax, by - ay), n = Math.round(L2 / sp);
      for (let i = 0; i < n; i++) bor.push({ x: ax + (bx - ax) * i / n, y: ay + (by - ay) * i / n }); });
    s.pts = pts; s.bor = bor;
  },
  frame(k, L, s) {
    if (!s.pts) this.build(s);
    const { g, gg, BW, BH } = s, lt = k.lt;
    const ex = k.out(0.22, iCubic);
    const a = spring(lt, 0.72, 15);
    fx(s.board, Math.min(clamp(lt / 0.1), 1 - k.out(0.12, iCubic)), (1 - clamp(lt / 0.14)) * 8,
      `translateY(${((1 - a) * 160 + ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * a).toFixed(4)})`);
    // power: off in a fast reverse chase at the exit
    const offAt = (u) => k.d - 0.24 + (1 - u) * 0.12;
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, BW, BH);
    const bulb = (x, y, r, b) => {
      // socket
      g.fillStyle = "rgba(242,237,227,.08)"; g.beginPath(); g.arc(x, y, r + 1.6, 0, Math.PI * 2); g.fill();
      if (b <= 0.01) { g.fillStyle = "rgba(60,30,22,.9)"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); return; }
      const hg = g.createRadialGradient(x, y, 0, x, y, r * 3.4);
      hg.addColorStop(0, `rgba(255,236,196,${(0.55 * b).toFixed(3)})`); hg.addColorStop(1, "rgba(230,207,159,0)");
      g.fillStyle = hg; g.beginPath(); g.arc(x, y, r * 3.4, 0, Math.PI * 2); g.fill();
      const cg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
      cg.addColorStop(0, `rgba(255,252,240,${b.toFixed(3)})`); cg.addColorStop(1, `rgba(236,206,150,${(0.85 * b).toFixed(3)})`);
      g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    g.globalCompositeOperation = "source-over";
    // border: lights around the frame, then chases (every third bulb bright)
    const nb = s.bor.length, chase = Math.floor(lt * 18);
    s.bor.forEach((p, i) => {
      const on = clamp((lt - 0.1 - (i / nb) * 0.2) / 0.04), u = p.x / BW;
      const off = lt > offAt(u) ? 0 : 1;
      const lvl = ((i + chase) % 3 === 0) ? 1 : 0.38;
      bulb(p.x, p.y, 5, on * lvl * off);
    });
    // word bulbs: flicker on left to right
    const W0 = s.x0, W1 = s.x1;
    s.pts.forEach(p => {
      const u = (p.x - W0) / (W1 - W0);
      const t0 = 0.18 + u * 0.36 + p.j * 0.04;
      const q = clamp((lt - t0) / 0.07);
      let b = q <= 0 ? 0 : q < 1 ? (Math.sin(q * 26 + p.j * 6) > -0.2 ? q * 1.1 : q * 0.25) : 1;
      // a slow shimmer while lit
      if (q >= 1) b = 0.86 + 0.14 * Math.sin(lt * 9 + p.x * 0.05 + p.j * 4);
      if (lt > offAt(u)) b = 0;
      bulb(p.x, p.y, 3.5, Math.min(1, b));
    });
    // bloom
    gg.clearRect(0, 0, BW, BH); gg.filter = "blur(9px)"; gg.globalAlpha = 0.9; gg.drawImage(s.cv, 0, 0, BW, BH); gg.filter = "none"; gg.globalAlpha = 1;
    // labels + light spill on the wall
    const la = clamp((lt - 0.3) / 0.25);
    fx(s.top, oCubic(la), 0); fx(s.bot, oCubic(clamp((lt - 0.4) / 0.25)), 0);
    const lit = clamp((lt - 0.2) / 0.4) * (1 - clamp((lt - (k.d - 0.24)) / 0.14));
    fx(s.spill, lit * (0.9 + 0.1 * Math.sin(lt * 9)), 0, `translateY(${((1 - a) * 160).toFixed(1)}px)`);
  },
});
