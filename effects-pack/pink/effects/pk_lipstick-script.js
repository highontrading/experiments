// Lipstick Script: a gold-cased claret lipstick writes "ciao" across the frame as if on a mirror, with waxy dragged texture.
FX.def("pk_lipstick-script", {
  name: "Lipstick Script", cat: "text",
  desc: "The frame turns to mirror glass and a gold-cased claret lipstick hand-writes 'ciao' across his chest in one waxy stroke, dragged streaks and broken edges included, dots the i, then a cloth wipe clears the glass.",
  use: "Greetings, sign-offs and flirty one-word hooks: beauty, fashion and any message that should feel personal and handwritten.",
  needs: [],
  params: { word: "ciao", shade: "ROUGE Nº 07 · CLARET" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, 0.4], ["pv-glass", 0.04, -22], ["swish", 0.14, -22, -0.3], ["swish", 0.42, -23, 0.2], ["pv-tick", 0.8, -18], ["pv-swipe", 1.0, -18]],
  setup(L) {
    const P = [[86, 212], [62, 190], [30, 196], [10, 232], [12, 280], [40, 306], [82, 302], [114, 276], [134, 236], [150, 192],
      [148, 244], [152, 290], [172, 306], [204, 292], [236, 248], [266, 204], [292, 194], [258, 188], [226, 214], [220, 264], [240, 302], [272, 298],
      [294, 258], [300, 198], [298, 262], [308, 302], [334, 302], [360, 270], [378, 230], [402, 196], [430, 192], [450, 222], [444, 276],
      [414, 304], [382, 292], [374, 250], [392, 212], [424, 198], [458, 206], [500, 196]];
    const dense = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 20; j++) { const t = j / 20, t2 = t * t, t3 = t2 * t;
        dense.push([0, 1].map(c => 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); }
    }
    dense.push(P[P.length - 1]);
    const SC = 1.5, OX = 168, OY = 560;
    const pts = []; let acc = 0, last = null, len = 0;
    dense.forEach(q => { const x = OX + q[0] * SC, y = OY + q[1] * SC;
      if (last) { const d = Math.hypot(x - last[0], y - last[1]); acc += d; len += d; if (acc < 2.5) { return; } acc = 0; }
      pts.push([x, y, len]); last = [x, y]; });
    // offscreen canvas for the word, and a streaky wax texture to knock back
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    const tex = document.createElement("canvas"); tex.width = 256; tex.height = 256;
    const tg = tex.getContext("2d"), r = rng(4242);
    for (let i = 0; i < 900; i++) { const x = r() * 256, y = r() * 256, w = 4 + r() * 22, h = 0.6 + r() * 1.6;
      tg.fillStyle = `rgba(0,0,0,${(0.25 + r() * 0.6).toFixed(2)})`; tg.save(); tg.translate(x, y); tg.rotate(-0.35 + r() * 0.2); tg.fillRect(-w / 2, -h / 2, w, h); tg.restore(); }
    // mirror sheen
    const glass = el("div", "abs", L.OV);
    glass.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(115deg,rgba(255,255,255,0) 20%,rgba(255,255,255,.14) 30%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 58%,rgba(255,255,255,.1) 64%,rgba(255,255,255,0) 70%);";
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:66px;top:1180px;font:500 20px/1.6 var(--mono);letter-spacing:.16em;color:var(--wine);white-space:nowrap;";
    const sh = this.params.shade.split(" · ");
    tag.innerHTML = `<div style="width:90px;height:1px;background:var(--gold);margin-bottom:14px"></div><span class="dot" style="width:9px;height:9px;margin-right:10px;vertical-align:2px;box-shadow:none"></span>${sh[0]}<br><span style="color:var(--muted)">${sh[1]}</span>`;
    return { pts, len, off, og: off.getContext("2d"), tex, glass, tag, dot: [OX + 151 * SC, OY + 146 * SC] };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.22, ioCubic);
    const g = s.og, pts = s.pts;
    g.clearRect(0, 0, 1080, 1920);
    const wp = clamp((lt - 0.12) / 0.62);
    const head = ioSine(wp) * s.len;
    let n = 0; while (n < pts.length && pts[n][2] <= head) n++;
    const W = 25;
    const stroke = (w, c, dx = 0, dy = 0, a = 1) => { if (n < 2) return; g.save(); g.globalAlpha = a; g.translate(dx, dy); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = w; g.strokeStyle = c; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); g.restore(); };
    stroke(W, "#6A1630");
    stroke(W * 0.7, "#86223F", -2, -2);
    stroke(W * 0.26, "#B04563", -5, -5, 0.5);                // waxy sheen ridge
    stroke(W * 0.12, "#5C1229", 5, 6, 0.6);                   // dragged edge
    // the i dot, dabbed after the word
    const dp = spring(lt - 0.8, 0.55, 22);
    if (lt > 0.8) { g.save(); g.fillStyle = "#74193A"; g.beginPath(); g.ellipse(s.dot[0], s.dot[1], 15 * dp, 12 * dp, -0.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(184,80,106,.6)"; g.beginPath(); g.ellipse(s.dot[0] - 4, s.dot[1] - 4, 6 * dp, 3.5 * dp, -0.4, 0, Math.PI * 2); g.fill(); g.restore(); }
    // dry wax texture: knock little streaks out of the stroke
    g.save(); g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.55; g.fillStyle = g.createPattern(s.tex, "repeat"); g.fillRect(140, 700, 820, 400); g.restore();
    // composite onto the front canvas; the exit is a cloth wipe left to right
    const c = L.cf;
    c.save();
    if (ex > 0) { const wx = lerp(80, 1000, ex); c.beginPath(); c.moveTo(wx + 140, 600); c.lineTo(1080, 600); c.lineTo(1080, 1200); c.lineTo(wx - 140, 1200); c.closePath(); c.clip(); }
    c.shadowColor = "rgba(110,26,49,.25)"; c.shadowBlur = 6; c.shadowOffsetY = 3;
    c.drawImage(s.off, 0, 0);
    c.restore();
    // lipstick bullet rides the stroke head
    const bin = k.inn(0.14, oCubic), bout = iCubic(clamp((lt - 0.84) / 0.2));
    if (bin > 0 && bout < 1) {
      let p = pts[Math.max(0, Math.min(pts.length - 1, n - 1))];
      let tx = p[0], ty = p[1];
      if (lt > 0.74) { const q = clamp((lt - 0.74) / 0.06); tx = lerp(p[0], s.dot[0], ioCubic(q)); ty = lerp(p[1], s.dot[1], ioCubic(q)) - Math.sin(q * Math.PI) * 40; }
      tx += (1 - bin) * 320 + bout * 460; ty += -(1 - bin) * 200 - bout * 160;
      c.save(); c.translate(tx, ty); c.rotate(Math.PI + 0.92); c.globalAlpha = Math.min(bin, 1 - bout);
      c.shadowColor = "rgba(110,26,49,.35)"; c.shadowBlur = 24; c.shadowOffsetX = 10; c.shadowOffsetY = 16;
      // bullet: slanted claret wax
      const bg = c.createLinearGradient(-20, 0, 20, 0); bg.addColorStop(0, "#5C1229"); bg.addColorStop(.4, "#A83558"); bg.addColorStop(1, "#6E1A31");
      c.fillStyle = bg; c.beginPath(); c.moveTo(-19, -6); c.lineTo(19, 10); c.lineTo(19, 70); c.lineTo(-19, 70); c.closePath(); c.fill();
      c.shadowColor = "transparent";
      // inner gold sleeve + outer case
      const gg = c.createLinearGradient(-26, 0, 26, 0); gg.addColorStop(0, "#8A5E2A"); gg.addColorStop(.35, "#F1D9A6"); gg.addColorStop(.6, "#C99B5B"); gg.addColorStop(1, "#8A5E2A");
      c.fillStyle = gg; c.fillRect(-23, 66, 46, 40);
      const cg = c.createLinearGradient(-28, 0, 28, 0); cg.addColorStop(0, "#3E0D1D"); cg.addColorStop(.35, "#8E2440"); cg.addColorStop(.55, "#B24A66"); cg.addColorStop(1, "#4A1024");
      c.fillStyle = cg; c.beginPath(); c.roundRect(-27, 104, 54, 150, 6); c.fill();
      c.fillStyle = gg; c.fillRect(-27, 104, 54, 8);
      c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-14, 116, 5, 130);
      c.restore();
    }
    // glass sheen + tag
    const ga = k.env(0.2, 0.22);
    s.glass.style.opacity = ga.toFixed(3);
    s.glass.style.transform = `translateX(${(-80 + 160 * ioSine(clamp(lt / k.d))).toFixed(1)}px)`;
    const ta = clamp((lt - 0.2) / 0.25);
    fx(s.tag, oCubic(ta) * (1 - ex), 0, `translateY(${((1 - oCubic(ta)) * 16).toFixed(1)}px)`);
  },
});
