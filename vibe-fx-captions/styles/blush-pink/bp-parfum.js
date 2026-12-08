// Parfum: a fragrance-campaign lock-up. Didone capitals track in from wide spacing and soft
// focus, the key word is signed across them in raspberry script, framed by gold hairlines.
VFX.style({
  id: "bp-parfum", name: "Parfum", bg: "blush-pink", family: "layout",
  fonts: ["Bodoni Moda", "Pinyon Script"],
  desc: "Like a fragrance campaign: high-contrast Didone capitals glide together from wide tracking and soft focus while the key word is signed across them in raspberry script.",
  use: "Luxury launches, fashion and beauty statements, slow and seductive delivery.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 15 });
    const pg = U.pageAt(pages, lt);
    const cy = 700;
    const caps = pg.words.filter(w => !w.emph);
    const script = pg.words.filter(w => w.emph);
    const capFont = s => U.font(s, "Bodoni Moda", 600);
    const capsTxt = caps.map(w => w.w.toUpperCase()).join(" ");
    const sp0 = 10;
    let fs = 124; c.font = capFont(fs);
    while (fs > 40 && c.measureText(capsTxt).width + sp0 * capsTxt.length > 900) { fs -= 2; c.font = capFont(fs); }
    // gold hairlines
    const la = U.outCubic(U.inv(pg.t0 - 0.1, pg.t0 + 0.5, lt));
    c.save(); c.globalAlpha = out;
    const gl = c.createLinearGradient(140, 0, 940, 0);
    gl.addColorStop(0, "rgba(160,120,40,0)"); gl.addColorStop(0.5, "#9c7426"); gl.addColorStop(1, "rgba(160,120,40,0)");
    c.fillStyle = gl;
    const hw = 380 * la;
    c.fillRect(540 - hw, cy - fs * 1.15, hw * 2, 3); c.fillRect(540 - hw, cy + fs * 0.55, hw * 2, 3);
    c.beginPath(); c.arc(540, cy - fs * 1.15 + 1, 4 * la, 0, Math.PI * 2); c.fillStyle = "#b38a3a"; c.fill();
    c.restore();
    // caps: each word tracks in from wide spacing + blur
    c.font = capFont(fs); c.textBaseline = "alphabetic";
    let total = 0; const sizes = caps.map(w => { const s = w.w.toUpperCase(); const ww = c.measureText(s).width + sp0 * s.length; total += ww; return ww; });
    const spaceW = c.measureText(" ").width + sp0;
    total += spaceW * Math.max(0, caps.length - 1);
    let x = 540 - total / 2;
    caps.forEach((w, k) => {
      const s = w.w.toUpperCase();
      const a = U.outCubic(U.inv(w.t0 - 0.06, w.t0 + 0.45, lt));
      if (a > 0) {
        const extra = (1 - a) * 22;
        c.save(); c.globalAlpha = out * a;
        if (a < 0.98) c.filter = `blur(${(1 - a) * 8}px)`;
        c.fillStyle = C.berry; c.shadowColor = "rgba(255,244,246,0.9)"; c.shadowBlur = 20;
        let xx = x + sizes[k] / 2 - (sizes[k] + extra * s.length) / 2;
        for (const ch of s) { c.fillText(ch, xx, cy); xx += c.measureText(ch).width + sp0 + extra; }
        c.restore();
      }
      x += sizes[k] + spaceW;
    });
    // script key word(s) across the caps
    if (script.length) {
      const sTxt = script.map(w => w.w).join(" ");
      const sf = s => U.font(s, "Pinyon Script", 400);
      const ss = U.fit(c, sTxt, 860, 210, sf, 60);
      c.font = sf(ss);
      const tw = c.measureText(sTxt).width;
      const w0 = script[0];
      const k = U.inOut(U.inv(w0.t0 - 0.05, w0.t0 + 0.55, lt));
      if (k > 0) {
        c.save(); c.globalAlpha = out;
        c.beginPath(); c.rect(540 - tw / 2 - 40, cy - 300, (tw + 80) * k, 600); c.clip();
        c.translate(540, cy + fs * 0.25); c.rotate(-0.06);
        c.shadowColor = "rgba(255,240,245,1)"; c.shadowBlur = 22;
        c.fillStyle = C.rasp; c.fillText(sTxt, -tw / 2, caps.length ? fs * 0.35 + ss * 0.42 : 0);
        c.restore();
      }
    }
  },
});
