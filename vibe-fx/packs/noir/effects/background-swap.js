// Background Swap: the room behind him is swapped through three generated backdrops (warm studio sweep, night city
// bokeh, ivory paper) with angled light-edge wipes; he stays cut out in front, then the real set wipes back.
FX.def("background-swap", {
  name: "Background Swap", cat: "person",
  desc: "Angled light-edge wipes swap the room behind them through a warm studio sweep, an out-of-focus night city and ivory paper, while they stay perfectly cut out in front, then the real set wipes back.",
  use: "Location jokes, 'wherever you are' lines, lookbooks or before/after beats: any time the setting should change but the speaker shouldn't.",
  needs: ["cut"],
  pre: 0.02, post: 0.08,
  sfx: [["pv-whip", 0.0, -17, -0.4], ["pv-whip", 0.36, -18, 0], ["pv-glass", 0.42, -22], ["pv-whip", 0.7, -18, 0.4], ["paper", 0.76, -20], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const mkc = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
    const grain = (g, amt, seed) => { const im = g.getImageData(0, 0, 1080, 1920), d = im.data, r = rng(seed);
      for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0); };
    // A: warm studio sweep
    const A = mkc(); { const g = A.getContext("2d");
      let gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#15110F"); gr.addColorStop(0.62, "#2A211C"); gr.addColorStop(0.72, "#3A2E26"); gr.addColorStop(1, "#120F0D");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      gr = g.createRadialGradient(540, 760, 0, 540, 760, 820); gr.addColorStop(0, "rgba(255,186,130,.42)"); gr.addColorStop(0.45, "rgba(255,140,80,.14)"); gr.addColorStop(1, "rgba(255,120,60,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      g.save(); g.translate(540, 1660); g.scale(1, 0.28); gr = g.createRadialGradient(0, 0, 0, 0, 0, 620); gr.addColorStop(0, "rgba(255,210,170,.22)"); gr.addColorStop(1, "rgba(255,210,170,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 620, 0, Math.PI * 2); g.fill(); g.restore();
      gr = g.createRadialGradient(540, 900, 500, 540, 900, 1300); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.6)");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); grain(g, 10, 7); }
    // B: night city, shot wide open (blurred skyline + bokeh)
    const B = mkc(); { const t = mkc(), g = t.getContext("2d"), r = rng(99);
      let gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#05070C"); gr.addColorStop(0.5, "#0D1220"); gr.addColorStop(0.66, "#2A2224"); gr.addColorStop(0.75, "#0A0C12"); gr.addColorStop(1, "#050608");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      for (let i = 0; i < 26; i++) { const w = 60 + r() * 130, x = -40 + r() * 1120, top = 760 + r() * 520, depth = r();
        g.fillStyle = depth > 0.5 ? "#0B0E16" : "#111522"; g.fillRect(x, top, w, 1920 - top);
        for (let y = top + 14; y < 1440; y += 22) for (let xx = x + 8; xx < x + w - 8; xx += 18) if (r() < 0.32) {
          g.fillStyle = r() < 0.75 ? `rgba(255,${190 + r() * 40 | 0},${120 + r() * 50 | 0},${0.5 + r() * 0.5})` : "rgba(242,237,227,.8)"; g.fillRect(xx, y, 7, 9); } }
      gr = g.createLinearGradient(0, 1380, 0, 1920); gr.addColorStop(0, "rgba(5,6,8,0)"); gr.addColorStop(0.3, "rgba(5,6,8,.85)"); gr.addColorStop(1, "#040506");
      g.fillStyle = gr; g.fillRect(0, 1380, 1080, 540);
      const gB = B.getContext("2d"); gB.filter = "blur(7px)"; gB.drawImage(t, -20, -20, 1120, 1960); gB.filter = "none";
      for (let i = 0; i < 34; i++) { const x = r() * 1080, y = 560 + r() * 900, rad = 18 + r() * 58, a = 0.1 + r() * 0.26;
        const col = r() < 0.7 ? [255, 176, 110] : r() < 0.5 ? [242, 237, 227] : [255, 90, 31];
        const bg = gB.createRadialGradient(x, y, 0, x, y, rad); bg.addColorStop(0, `rgba(${col},${a * 0.7})`); bg.addColorStop(0.82, `rgba(${col},${a})`); bg.addColorStop(1, `rgba(${col},0)`);
        gB.fillStyle = bg; gB.beginPath(); gB.arc(x, y, rad, 0, Math.PI * 2); gB.fill(); }
      gr = gB.createRadialGradient(540, 900, 450, 540, 900, 1300); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.55)");
      gB.fillStyle = gr; gB.fillRect(0, 0, 1080, 1920); grain(gB, 9, 13); }
    // C: ivory paper sweep
    const C = mkc(); { const g = C.getContext("2d"), r = rng(5);
      let gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#E4DDD0"); gr.addColorStop(0.64, "#EFE9DE"); gr.addColorStop(0.74, "#E2DACB"); gr.addColorStop(1, "#D8CFBF");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      g.lineWidth = 1;
      for (let i = 0; i < 1400; i++) { const x = r() * 1080, y = r() * 1920, l = 4 + r() * 16, a = r() * Math.PI;
        g.strokeStyle = `rgba(${r() < 0.5 ? "120,100,80" : "255,255,255"},${0.05 + r() * 0.07})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      gr = g.createRadialGradient(560, 760, 300, 540, 900, 1250); gr.addColorStop(0, "rgba(255,250,240,.25)"); gr.addColorStop(1, "rgba(80,60,40,.32)");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      // light falls off toward the top of the sweep (also keeps the reel title legible)
      gr = g.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, "rgba(28,22,16,.78)"); gr.addColorStop(0.55, "rgba(40,32,24,.35)"); gr.addColorStop(1, "rgba(40,32,24,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 560); grain(g, 6, 21); }
    const layers = [A, B, C].map(c => { c.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;"; const d = el("div", "abs", L.IB);
      d.style.cssText = "left:0;top:0;width:1080px;height:1920px;"; d.appendChild(c); return d; });
    // soft cast shadow of him on the paper
    const shadow = el("div", "person", L.IB);
    // the light edge riding each wipe
    const edge = el("div", "abs", L.OV);
    edge.style.cssText = "left:-2px;top:-140px;width:4px;height:2200px;background:linear-gradient(180deg,transparent,rgba(242,237,227,.95) 20%,rgba(242,237,227,.95) 80%,transparent);box-shadow:0 0 24px 6px rgba(242,237,227,.35);transform-origin:50% 50%;";
    // label
    const lab = el("div", "abs pill", L.OV);
    lab.style.cssText += ";left:90px;top:1468px;padding:14px 24px;gap:16px;font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);background:rgba(10,10,11,.5);";
    lab.innerHTML = `<span class="dot" style="width:9px;height:9px"></span><span class="n">01 / 03</span><span style="color:var(--faint)">·</span>
      <span style="display:inline-block;height:26px;overflow:hidden;vertical-align:top"><span class="roll" style="display:flex;flex-direction:column;line-height:26px">
      <span>STUDIO SWEEP</span><span>NIGHT CITY</span><span>IVORY PAPER</span><span>THE SET</span></span></span>`;
    return { layers, shadow, edge, lab, n: lab.querySelector(".n"), roll: lab.querySelector(".roll") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    L.cut(true);
    // wipe schedule: [start, duration] for A in, B in, C in, set back
    const W4 = [[0.0, 0.2], [0.36, 0.2], [0.7, 0.2], [1.0, 0.2]];
    const eases = [oCubic, ioCubic, ioCubic, iCubic];
    const P = W4.map(([a, d], i) => eases[i](clamp((lt - a) / d)));
    const SK = 130;                                   // horizontal skew of the wipe line (top leads)
    const X = (p) => lerp(-SK - 40, 1080 + SK + 40, p);
    const left = (x) => `polygon(-300px -10px, ${(x + SK).toFixed(1)}px -10px, ${(x - SK).toFixed(1)}px 1930px, -300px 1930px)`;
    const right = (x) => `polygon(${(x + SK).toFixed(1)}px -10px, 1400px -10px, 1400px 1930px, ${(x - SK).toFixed(1)}px 1930px)`;
    const last = P[3];
    s.layers.forEach((d, i) => {
      const pin = P[i], pnext = i < 2 ? P[i + 1] : 0;
      const on = pin > 0 && pnext < 1 && last < 1;
      vis(d, on); if (!on) return;
      // a layer is visible left of its own wipe-in line; it is covered by the next layer anyway
      let clip = pin < 1 ? left(X(pin)) : "none";
      if (i === 2 && last > 0) clip = right(X(last));
      d.style.clipPath = clip;
      // slow parallax drift so the backdrop feels like a place, not a still
      d.firstChild.style.transform = `scale(${(1.04 - 0.03 * clamp((lt - W4[i][0]) / 0.8)).toFixed(4)})`;
    });
    // shadow only on the paper
    const shOn = P[2] > 0 && last < 1;
    vis(s.shadow, shOn);
    if (shOn) { L.person(s.shadow); s.shadow.style.clipPath = last > 0 ? right(X(last)) : P[2] < 1 ? left(X(P[2])) : "none";
      s.shadow.style.filter = "brightness(0) blur(16px)"; s.shadow.style.opacity = "0.3";
      s.shadow.style.transformOrigin = "540px 1920px"; s.shadow.style.transform = "translate(46px,10px) skewX(-6deg)"; }
    // light edge on the active wipe
    let ex = null; W4.forEach(([a, d], i) => { if (P[i] > 0 && P[i] < 1) ex = X(P[i]); });
    vis(s.edge, ex !== null);
    if (ex !== null) s.edge.style.transform = `translateX(${ex.toFixed(1)}px) rotate(${(Math.atan2(2 * SK, 1920) * 180 / Math.PI).toFixed(3)}deg)`;
    // label rolls to the current backdrop name
    const idx = P[0] * 0 + P[1] + P[2] + P[3];
    s.roll.style.transform = `translateY(${(-26 * idx).toFixed(2)}px)`;
    txt(s.n, `0${Math.min(3, 1 + Math.round(P[1] + P[2]))} / 03`);
    const la = Math.min(k.inn(0.24, oExpo), 1 - k.out(0.14));
    fx(s.lab, la, 0, `translateY(${((1 - k.inn(0.3, oExpo)) * 30).toFixed(1)}px)`);
  },
});
