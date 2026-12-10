// Gold Leaf: a pane of glass slides over the shot and sign-painter lettering is gilded onto it flake by flake (reverse
// gilding: crinkled 23k leaf, espresso outline and drop shade); a bright highlight then rakes across the gold.
FX.def("cs_gold-leaf", {
  name: "Gold Leaf", cat: "text",
  desc: "A pane of glass slides over the shot and old-school sign-painter lettering is gilded onto it flake by flake: crinkled 23-carat leaf with an espresso outline and drop shade, then a bright window highlight rakes across the reverse gilding.",
  use: "Shop-front names, studio and brand titles, premium openers or closers, anything that should feel hand-crafted and established.",
  needs: [],
  params: { word: "Studio", top: "EST. 2026", sub: "COFFEE · PIANO · PAINT" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -16], ["pv-swipe", 0.02, -21], ["pv-shimmer", 0.16, -19], ["paper", 0.2, -24], ["pv-glow", 0.58, -20], ["pv-chime", 0.62, -20, 0.3], ["pv-reverse", 1.08, -22]],
  setup(L) {
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;";
    const pane = el("div", "abs", root);
    pane.style.cssText = "left:40px;top:1150px;width:1000px;height:380px;border-radius:6px;overflow:hidden;" +
      "background:linear-gradient(115deg,rgba(255,244,226,.10) 0%,rgba(255,244,226,.02) 30%,rgba(255,244,226,0) 55%,rgba(255,244,226,.08) 70%,rgba(255,244,226,0) 80%),rgba(30,20,12,.28);" +
      "backdrop-filter:blur(1.5px) saturate(.9) brightness(.82);-webkit-backdrop-filter:blur(1.5px) saturate(.9) brightness(.82);" +
      "box-shadow:inset 0 0 0 1px rgba(255,244,226,.35), inset 3px 0 0 rgba(255,244,226,.08), inset -2px 0 0 rgba(255,244,226,.45), 0 30px 60px rgba(20,10,4,.35);";
    const cv = el("canvas", "", root); cv.width = 1080; cv.height = 1920;
    return { root, pane, cv, g: cv.getContext("2d"), tex: null };
  },
  build(s) {
    const P = this.params, W = 1000, H = 400;
    const T = document.createElement("canvas"); T.width = W; T.height = H; const t = T.getContext("2d");
    const M = document.createElement("canvas"); M.width = W; M.height = H; const m = M.getContext("2d");
    // text mask
    m.fillStyle = "#000"; m.textAlign = "center"; m.textBaseline = "alphabetic";
    m.font = "italic 400 236px Serif"; m.fillText(P.word, W / 2, 262); s.wordR = W / 2 + m.measureText(P.word).width / 2;
    const M2 = document.createElement("canvas"); M2.width = W; M2.height = H; const m2 = M2.getContext("2d");
    m2.fillStyle = "#000"; m2.textAlign = "center";
    if (m2.letterSpacing !== undefined) m2.letterSpacing = "10px";
    m2.font = "500 30px Mono"; m2.fillText(P.top, W / 2, 62);
    m2.font = "500 28px Mono"; m2.fillText(P.sub, W / 2, 338);
    m.drawImage(M2, 0, 0);
    // gold leaf: crinkled facets with varying brightness
    const r = rng(23);
    const base = t.createLinearGradient(0, 0, W, H);
    base.addColorStop(0, "#8A5E24"); base.addColorStop(0.3, "#F6DC9E"); base.addColorStop(0.45, "#B9883E"); base.addColorStop(0.62, "#FFF1CC"); base.addColorStop(0.8, "#C99A4C"); base.addColorStop(1, "#7A5220");
    t.fillStyle = base; t.fillRect(0, 0, W, H);
    const vg = t.createLinearGradient(0, 80, 0, 290);
    vg.addColorStop(0, "rgba(255,246,220,.28)"); vg.addColorStop(0.55, "rgba(255,246,220,0)"); vg.addColorStop(1, "rgba(70,40,10,.35)");
    t.fillStyle = vg; t.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) {
      const x = r() * W, y = r() * H, sz = 6 + r() * 22, v = r();
      t.fillStyle = v < 0.5 ? `rgba(110,70,20,${(0.08 + r() * 0.18).toFixed(2)})` : `rgba(255,240,200,${(0.08 + r() * 0.22).toFixed(2)})`;
      t.beginPath(); t.moveTo(x, y); t.lineTo(x + sz * (r() - .2), y + sz * (r() - .5)); t.lineTo(x + sz * (r() - .5), y + sz * r()); t.fill();
    }
    // leaf seams (square sheets)
    t.strokeStyle = "rgba(120,80,25,.35)"; t.lineWidth = 1.2;
    for (let x = 80; x < W; x += 82) { t.beginPath(); t.moveTo(x + r() * 4, 0); t.lineTo(x + r() * 4, H); t.stroke(); }
    t.globalCompositeOperation = "destination-in"; t.drawImage(M, 0, 0); t.globalCompositeOperation = "source-over";
    // outline + drop shade (shade falls down-left, away from the window)
    const O = document.createElement("canvas"); O.width = W; O.height = H; const o = O.getContext("2d");
    const ring = (dx, dy, rad, col, src = M) => { const tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H; const q = tmp.getContext("2d");
      for (let a = 0; a < 16; a++) q.drawImage(src, dx + Math.cos(a / 16 * 6.283) * rad, dy + Math.sin(a / 16 * 6.283) * rad);
      q.globalCompositeOperation = "source-in"; q.fillStyle = col; q.fillRect(0, 0, W, H); return tmp; };
    // big word: full outline + deep drop shade; small lines: fine outline + short shade
    const big = document.createElement("canvas"); big.width = W; big.height = H; const bq = big.getContext("2d");
    bq.drawImage(M, 0, 0); bq.globalCompositeOperation = "destination-out"; bq.drawImage(M2, 0, 0);
    for (let k = 7; k >= 1; k--) o.drawImage(ring(-k, k, 4, "#1E140C", big), 0, 0);
    o.drawImage(ring(0, 0, 4, "#2A1C10", big), 0, 0);
    for (let k = 3; k >= 1; k--) o.drawImage(ring(-k, k, 1.2, "#1E140C", M2), 0, 0);
    o.drawImage(ring(0, 0, 1.4, "#2A1C10", M2), 0, 0);
    s.tex = T; s.mask = M; s.outl = O;
    // flakes: 20 px tiles revealed left -> right with jitter
    s.tiles = [];
    for (let y = 0; y < H; y += 20) for (let x = 0; x < W; x += 20) s.tiles.push([x, y, 0.16 + (x / W) * 0.36 + r() * 0.1]);
    s.G = document.createElement("canvas"); s.G.width = W; s.G.height = H;
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const live = lt < d + 0.08; vis(s.root, live);
    if (!live) return;
    if (!s.tex) this.build(s);
    const PX = 40, PY = 1140;
    const sp = oExpo(clamp(lt / 0.24)), out = ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    const dx = (1 - sp) * 1100 - out * 1100;
    s.pane.style.transform = `translateX(${dx.toFixed(1)}px)`;
    s.pane.style.opacity = (1 - out * 0.3).toFixed(3);
    // outline paints in first (quick brush), then the leaf flakes on
    const ol = clamp((lt - 0.08) / 0.22);
    g.save(); g.translate(PX + dx, PY);
    g.globalAlpha = 1;
    g.save(); g.beginPath(); g.rect(0, 0, 1000 * oCubic(ol), 400); g.clip(); g.drawImage(s.outl, 0, 0); g.restore();
    const G = s.G.getContext("2d"); G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = "source-over"; G.clearRect(0, 0, 1000, 400);
    for (const [x, y, t0] of s.tiles) {
      const a = clamp((lt - t0) / 0.08); if (a <= 0) continue;
      const sc = 0.6 + 0.4 * oBack(a, 2);
      G.globalAlpha = a;
      G.drawImage(s.tex, x, y, 20, 20, x + 10 - 10 * sc, y + 10 - 10 * sc, 20 * sc + 0.6, 20 * sc + 0.6);
    }
    G.globalAlpha = 1;
    // raking highlight across the gilding (window side first)
    const gp = ioCubic(clamp((lt - 0.56) / 0.4));
    if (gp > 0 && gp < 1) {
      G.globalCompositeOperation = "source-atop";
      const gx = lerp(1150, -200, gp);
      const hl = G.createLinearGradient(gx - 120, 0, gx + 120, 0);
      hl.addColorStop(0, "rgba(255,250,235,0)"); hl.addColorStop(0.45, "rgba(255,250,235,.55)"); hl.addColorStop(0.5, "rgba(255,255,250,.95)"); hl.addColorStop(0.55, "rgba(255,250,235,.55)"); hl.addColorStop(1, "rgba(255,250,235,0)");
      G.save(); G.translate(gx, 200); G.transform(1, 0, -0.45, 1, 0, 0); G.translate(-gx, -200);
      G.fillStyle = hl; G.fillRect(gx - 140, 0, 280, 400); G.restore();
      G.globalCompositeOperation = "source-over";
    }
    g.drawImage(s.G, 0, 0);
    // vermilion pinstripe dot between the small lines (the one accent)
    const da = clamp((lt - 0.5) / 0.1);
    if (da > 0) { g.fillStyle = "#E4572E"; g.globalAlpha = da; g.beginPath(); g.arc(s.wordR + 14, 250, 11 * oBack(da), 0, 7); g.fill(); g.globalAlpha = 1; }
    g.restore();
    // halation bloom on the glint
    if (gp > 0.05 && gp < 0.95) {
      const gx = PX + dx + lerp(1150, -200, gp) - 90;
      const b = g.createRadialGradient(gx, PY + 180, 0, gx, PY + 180, 220);
      b.addColorStop(0, `rgba(255,190,120,${(0.22 * Math.sin(Math.PI * gp)).toFixed(3)})`); b.addColorStop(1, "rgba(255,160,90,0)");
      g.globalCompositeOperation = "screen"; g.fillStyle = b; g.fillRect(gx - 220, PY - 40, 440, 440); g.globalCompositeOperation = "source-over";
    }
    s.cv.style.opacity = (1 - out).toFixed(3);
  },
});
