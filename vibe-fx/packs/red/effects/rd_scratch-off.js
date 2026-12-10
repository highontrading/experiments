// Scratch Off: a lacquered scratch card lands; a gold coin scratches the champagne foil away in quick strokes, shedding flakes, to reveal the word.
FX.def("rd_scratch-off", {
  name: "Scratch Off", cat: "ui",
  desc: "A black-lacquer scratch card lands below him and a gold coin scratches its brushed champagne foil away in fast zig-zag strokes, shedding foil flakes, until the last of the foil dissolves on an ivory serif reveal.",
  use: "Giveaways, prizes, surprise reveals and 'you won' beats, or to unveil a date, a discount or a winner.",
  needs: [],
  params: { word: "Front row.", sub: "Seat A1 · Show AW 27", top: "Rouge Noir · Nº 10", hint: "Scratch to reveal" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -17], ["pv-shimmer", 0.12, -22], ["pv-swipe", 0.3, -21, -0.3], ["paper", 0.42, -20, 0.1], ["pv-swipe", 0.56, -21, 0.2], ["paper", 0.7, -20, 0.3], ["pv-swipe", 0.84, -21, 0.4], ["pv-chime", 1.12, -17], ["pv-whoosh", 1.38, -22]],
  setup(L) {
    const P = this.params;
    const X = 140, Y = 1108, W = 800, H = 400, FX0 = 56, FY0 = 92, FW = 688, FH = 236;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${X}px;top:${Y}px;width:${W}px;height:${H}px;border-radius:28px;
      background:linear-gradient(160deg,#2A080D 0%,#140507 55%,#0B0708 100%);box-shadow:var(--shadow),inset 0 0 0 1px rgba(201,164,106,.45),inset 0 1px 0 rgba(242,237,227,.08);transform-origin:50% 100%;`;
    card.innerHTML = `
      <div style="position:absolute;left:${FX0}px;right:${FX0}px;top:36px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.28em;text-transform:uppercase">
        <span style="color:rgba(242,237,227,.7)">${P.top}</span><span class="hint" style="color:rgba(242,237,227,.5)">${P.hint}</span></div>
      <div style="position:absolute;left:${FX0}px;top:${FY0}px;width:${FW}px;height:${FH}px;border-radius:14px;background:linear-gradient(180deg,#FBF8F1,#EFE9DC);overflow:hidden;box-shadow:inset 0 2px 8px rgba(11,7,8,.25)">
        <div class="wd" style="position:absolute;left:0;width:${FW}px;top:34px;text-align:center;font:400 124px/1 var(--serif);letter-spacing:-.02em;color:#0B0708;white-space:nowrap"><i>${P.word}</i></div>
        <div style="position:absolute;left:0;width:${FW}px;top:176px;text-align:center;font:600 20px var(--mono);letter-spacing:.3em;color:#6E101B;text-transform:uppercase">${P.sub}</div></div>
      <div style="position:absolute;left:${FX0}px;right:${FX0}px;bottom:30px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(242,237,227,.4)">
        <span>Nº 0027 / 0500</span><span>Void if removed</span></div>`;
    const cv = el("canvas", "", card); cv.width = FW * 2; cv.height = FH * 2;
    cv.style.cssText = `position:absolute;left:${FX0}px;top:${FY0}px;width:${FW}px;height:${FH}px;border-radius:14px;`;
    // brushed foil texture, built once
    const tex = document.createElement("canvas"); tex.width = FW * 2; tex.height = FH * 2;
    const t = tex.getContext("2d"), r = rng(907);
    const gr = t.createLinearGradient(0, 0, FW * 2, FH * 2);
    gr.addColorStop(0, "#B88F55"); gr.addColorStop(0.3, "#E6CF9F"); gr.addColorStop(0.5, "#F5E8C8"); gr.addColorStop(0.72, "#D2B07A"); gr.addColorStop(1, "#A9824C");
    t.fillStyle = gr; t.fillRect(0, 0, FW * 2, FH * 2);
    for (let i = 0; i < 1400; i++) { const y = r() * FH * 2, x = r() * FW * 2, l = 40 + r() * 160;
      t.strokeStyle = r() > 0.5 ? `rgba(255,248,228,${(0.05 + r() * 0.1).toFixed(3)})` : `rgba(90,60,20,${(0.04 + r() * 0.08).toFixed(3)})`;
      t.lineWidth = 1 + r() * 1.5; t.beginPath(); t.moveTo(x, y); t.lineTo(x + l, y + (r() - 0.5) * 3); t.stroke(); }
    // faint engraved diamond pattern + legend
    t.strokeStyle = "rgba(110,78,37,.16)"; t.lineWidth = 2;
    for (let x = -FH * 2; x < FW * 2 + FH * 2; x += 56) { t.beginPath(); t.moveTo(x, 0); t.lineTo(x + FH * 2, FH * 2); t.stroke(); t.beginPath(); t.moveTo(x, FH * 2); t.lineTo(x + FH * 2, 0); t.stroke(); }
    const coin = el("div", "abs", L.OV);
    coin.style.cssText = `left:0;top:0;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;
      background:radial-gradient(circle at 36% 30%,#FBEFD0 0%,#E6CF9F 30%,#C9A46A 62%,#7A5729 100%);
      box-shadow:0 18px 30px rgba(20,0,4,.55),inset 0 0 0 5px rgba(122,87,41,.55),inset 0 0 0 7px rgba(251,239,208,.5);`;
    coin.innerHTML = `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 46px var(--serif);color:rgba(90,60,20,.75)"><i>R</i></div>`;
    // scratch path: zig-zag strokes across the foil, in foil coordinates
    const pts = [], n = 9;
    for (let i = 0; i <= n; i++) pts.push([30 + (FW - 60) * i / n, i % 2 ? FH - 26 : 26]);
    const segs = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
    return { card, cv, g: cv.getContext("2d"), tex, coin, pts, segs, tot, X, Y, FX0, FY0, FW, FH, hint: card.querySelector(".hint"), wd: card.querySelector(".wd") };
  },
  frame(k, L, s) {
    const lt = k.lt, { g, FW, FH, pts, segs, tot } = s;
    const a = spring(lt, 0.7, 14), ex = k.out(0.2, iCubic);
    const cardY = (1 - a) * 150 + ex * 60;
    fx(s.card, Math.min(clamp(lt / 0.1), 1 - ex), (1 - clamp(lt / 0.16)) * 8 + ex * 8,
      `translateY(${cardY.toFixed(1)}px) scale(${(0.95 + 0.05 * a).toFixed(4)})`);
    // progress along the scratch path
    const S0 = 0.3, S1 = 1.06;
    const u = ioSine(clamp((lt - S0) / (S1 - S0)));
    const at = (uu) => { let d = uu * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) {
      const q = clamp(d / segs[i]); return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; } d -= segs[i]; } };
    // foil
    g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.clearRect(0, 0, FW, FH);
    const dis = clamp((lt - 1.04) / 0.18);            // the last of the foil dissolves
    g.globalAlpha = 1 - oCubic(dis);
    g.drawImage(s.tex, 0, 0, FW, FH);
    // sheen sweep on arrival
    const sh = clamp((lt - 0.08) / 0.34);
    if (sh > 0 && sh < 1) { const sx = lerp(-200, FW + 200, ioCubic(sh)); const sg = g.createLinearGradient(sx - 90, 0, sx + 90, FH);
      sg.addColorStop(0, "rgba(255,250,235,0)"); sg.addColorStop(0.5, "rgba(255,250,235,.55)"); sg.addColorStop(1, "rgba(255,250,235,0)");
      g.fillStyle = sg; g.fillRect(0, 0, FW, FH); }
    g.font = "600 20px Mono"; g.fillStyle = "rgba(110,78,37,.55)"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("S C R A T C H   H E R E", FW / 2, FH / 2);
    g.globalAlpha = 1;
    if (u > 0) {
      g.globalCompositeOperation = "destination-out";
      g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 92; g.strokeStyle = "#000";
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      let d = u * tot;
      for (let i = 0; i < segs.length && d > 0; i++) { const q = Math.min(1, d / segs[i]);
        g.lineTo(lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)); d -= segs[i]; }
      g.stroke();
      // ragged edges
      const r = rng(311), steps = Math.floor(u * 140);
      for (let i = 0; i <= steps; i++) { const [x, y] = at(i / 140); const o1 = (r() - 0.5) * 70, o2 = (r() - 0.5) * 70;
        g.beginPath(); g.arc(x + o1, y + o2, 10 + r() * 16, 0, Math.PI * 2); g.fill(); }
      g.globalCompositeOperation = "source-over";
    }
    // coin rides the path (enters from the right, exits down-right)
    const cin = oCubic(clamp((lt - 0.12) / 0.2)), cout = iCubic(clamp((lt - S1) / 0.2));
    const [px, py] = at(Math.max(u, 0));
    const wx = s.X + s.FX0 + px, wy = s.Y + s.FY0 + py + cardY;
    const cx = lerp(1040, wx, cin) + cout * 260, cy = lerp(1300, wy, cin) + cout * 300;
    fx(s.coin, Math.min(cin, 1 - cout) * (1 - ex), 0, `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) rotate(${(-28 + lt * 60).toFixed(1)}deg) scaleY(0.92)`);
    // foil flakes falling from the coin
    const fg = L.cf;
    const r2 = rng(53);
    for (let i = 0; i < 36; i++) {
      const te = S0 + (S1 - S0) * (i / 36) + r2() * 0.02, age = lt - te;
      const fu = ioSine(clamp((te - S0) / (S1 - S0)));
      const vx = (r2() - 0.3) * 160, rot = r2() * 6, sz = 4 + r2() * 6, shade = r2();
      if (age <= 0 || age > 0.45) continue;
      const [fx0, fy0] = at(fu);
      const x = s.X + s.FX0 + fx0 + vx * age, y = s.Y + s.FY0 + fy0 + cardY + 40 * age + 1300 * age * age;
      fg.save(); fg.translate(x, y); fg.rotate(rot + age * 12); fg.globalAlpha = (1 - age / 0.45);
      fg.fillStyle = shade > 0.5 ? "#E6CF9F" : "#B88F55"; fg.fillRect(-sz / 2, -sz / 3, sz, sz * 0.66); fg.restore();
    }
    // hint fades as the scratching starts; the word gets a small lift on reveal
    s.hint.style.opacity = (0.5 * (1 - clamp((lt - 0.3) / 0.2))).toFixed(3);
    const rv = clamp((lt - 1.06) / 0.24);
    s.wd.style.transform = `scale(${(1 + 0.04 * Math.sin(rv * Math.PI)).toFixed(4)})`;
  },
});
