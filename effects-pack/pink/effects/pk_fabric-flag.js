// Fabric Flag: a claret satin banner on a champagne-gold pole unfurls in front of him and ripples in the wind;
// the printed word bends with the cloth, satin sheen travels along the folds.
FX.def("pk_fabric-flag", {
  name: "Fabric Flag", cat: "text",
  desc: "A gold flagpole rises and a claret satin banner printed with a cream serif word unfurls across the shot, rippling in the wind with travelling satin highlights and soft claret shadows, then furls away.",
  use: "Manifesto words, slogans, brand names or a 'flag this' beat: any word that should feel like a statement.",
  needs: [],
  params: { word: "Soft", word2: "power", tag: "VIBE FX · SS27" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17, -0.4], ["swish", 0.1, -16, 0.2], ["pv-swipe", 0.42, -24, 0.4], ["swish", 0.98, -19, -0.2]],
  setup(L) {
    const fl = document.createElement("canvas"); fl.width = W; fl.height = 900;
    return { FW: 820, FH: 300, fl, flg: fl.getContext("2d"), P: this.params };
  },
  // the printed banner (built on first frame, once the fonts are loaded)
  build(s) {
    const P = s.P, FW = s.FW, FH = s.FH;
    const tex = document.createElement("canvas"); tex.width = FW; tex.height = FH;
    const g = tex.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 0, FH);
    bg.addColorStop(0, "#9A2A48"); bg.addColorStop(0.5, "#84213D"); bg.addColorStop(1, "#6A1830");
    g.fillStyle = bg; g.fillRect(0, 0, FW, FH);
    // woven satin: fine diagonal twill
    const r = rng(77);
    g.globalAlpha = 0.06; g.strokeStyle = "#FFF7F0"; g.lineWidth = 1;
    for (let x = -FH; x < FW; x += 5) { g.beginPath(); g.moveTo(x, FH); g.lineTo(x + FH * 0.5, 0); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,247,240,${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * FW, r() * FH, 1 + r() * 6, 1); }
    // gold hairline border + stitched hem
    g.strokeStyle = "rgba(226,193,138,.9)"; g.lineWidth = 2; g.strokeRect(22, 22, FW - 44, FH - 44);
    g.strokeStyle = "rgba(226,193,138,.45)"; g.lineWidth = 1; g.strokeRect(30, 30, FW - 60, FH - 60);
    g.setLineDash([7, 6]); g.strokeStyle = "rgba(255,247,240,.35)"; g.strokeRect(9, 9, FW - 18, FH - 18); g.setLineDash([]);
    // pole sleeve
    const sl = g.createLinearGradient(0, 0, 34, 0); sl.addColorStop(0, "#4A0E20"); sl.addColorStop(1, "rgba(74,14,32,0)");
    g.fillStyle = sl; g.fillRect(0, 0, 34, FH);
    // the word
    g.fillStyle = "#FFF7F0"; g.textBaseline = "alphabetic"; g.textAlign = "center";
    g.font = "400 150px Serif"; const w1 = g.measureText(P.word + " ").width;
    g.font = "italic 400 150px Serif"; const w2 = g.measureText(P.word2).width;
    const x0 = FW / 2 + 8 - (w1 + w2) / 2;
    g.textAlign = "left"; g.font = "400 150px Serif"; g.fillText(P.word + " ", x0, 196);
    g.font = "italic 400 150px Serif"; g.fillStyle = "#F3D9B0"; g.fillText(P.word2, x0 + w1, 196);
    g.font = "500 20px Mono"; g.fillStyle = "rgba(255,247,240,.78)"; g.textAlign = "center";
    g.fillText(P.tag.split("").join(String.fromCharCode(8202)), FW / 2 + 8, 252);
    g.fillStyle = "#FF5A1F"; g.beginPath(); g.arc(FW / 2 + 8, 66, 6, 0, 6.2832); g.fill();
    s.tex = tex;
  },
  frame(k, L, s) {
    if (!s.tex) this.build(s);
    const lt = k.lt, ex = k.out(0.24, iCubic);
    const rise = spring(lt, 0.72, 15), dropY = (1 - rise) * 760 + iCubic(clamp((lt - (k.d - 0.12)) / 0.12)) * 900;
    const unf = oCubic(clamp((lt - 0.06) / 0.42)) * (1 - ex);
    const g = s.flg, FW = s.FW, FH = s.FH, PX = 132, OY = 120;   // OY: flag top within the 900px buffer (world y 1000)
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, 900);
    if (unf > 0.004) {
      const tm = k.t * 7.5, STEP = 3;
      for (let x = 0; x < FW; x += STEP) {
        const u = x / FW, amp = (8 + 30 * Math.pow(u, 1.1)) * (1 + 1.6 * (1 - unf));
        const ph = x * 0.0125 - tm;
        const dy = amp * Math.sin(ph) + 14 * u * u;
        const sy = 1 - (0.05 + 0.05 * (1 - unf)) * u * (0.5 + 0.5 * Math.cos(ph * 1.3 + 0.6));
        const hs = FH * sy, y0 = OY + (FH - hs) / 2 + dy;
        const dx = PX + x * unf, dw = STEP * unf + 0.6;
        g.drawImage(s.tex, x, 0, STEP, FH, dx, y0, dw, hs);
        const l = Math.cos(ph - 0.9);
        const spec = Math.pow(Math.max(0, l), 7);
        if (l > 0) { g.fillStyle = `rgba(255,236,226,${(0.1 * l + 0.36 * spec).toFixed(3)})`; g.fillRect(dx, y0, dw, hs); }
        else { g.fillStyle = `rgba(42,8,18,${(-0.32 * l).toFixed(3)})`; g.fillRect(dx, y0, dw, hs); }
      }
    }
    // pole (in buffer coords): champagne gold rod + finial
    const pg = g.createLinearGradient(PX - 9, 0, PX + 9, 0);
    pg.addColorStop(0, "#8A6230"); pg.addColorStop(0.35, "#F1D9A6"); pg.addColorStop(0.6, "#C99A5A"); pg.addColorStop(1, "#7A5428");
    g.fillStyle = pg; g.fillRect(PX - 8, OY - 34, 16, 640);
    const fg = g.createRadialGradient(PX - 6, OY - 52, 2, PX, OY - 44, 20);
    fg.addColorStop(0, "#FFF2D6"); fg.addColorStop(0.45, "#D9AE6C"); fg.addColorStop(1, "#7A5428");
    g.fillStyle = fg; g.beginPath(); g.arc(PX, OY - 46, 17, 0, 6.2832); g.fill();
    // composite onto the front canvas with a claret-tinted cast shadow
    const c = L.cf;
    c.save();
    c.globalAlpha = clamp(lt / 0.08) * (1 - clamp((lt - (k.d - 0.06)) / 0.08));
    c.shadowColor = "rgba(110,26,49,.42)"; c.shadowBlur = 46; c.shadowOffsetX = 18; c.shadowOffsetY = 34;
    c.drawImage(s.fl, 0, 880 + dropY);
    c.restore();
    // base: contact shadow on the floor
    const fa = rise * (1 - ex);
    if (fa > 0.01) {
      c.save(); c.globalAlpha = fa;
      const eg = c.createRadialGradient(PX, 1612, 2, PX, 1612, 60);
      eg.addColorStop(0, "rgba(110,26,49,.35)"); eg.addColorStop(1, "rgba(110,26,49,0)");
      c.setTransform(1, 0, 0, 0.25, 0, 1612 * 0.75); c.fillStyle = eg; c.beginPath(); c.arc(PX, 1612, 60, 0, 6.2832); c.fill();
      c.restore();
    }
  },
});
