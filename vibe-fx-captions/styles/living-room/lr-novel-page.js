// Novel Page: a cream book page with a gutter shadow and running head; the line inks in as a justified paragraph.
VFX.style({
  id: "lr-novel-page", name: "Novel Page", bg: "living-room", family: "format",
  fonts: ["EB Garamond"],
  desc: "A cream novel page turns up into frame with gutter shadow and a small-caps running head, and the spoken line inks in as a justified paragraph.",
  use: "Storytime, reflective voiceovers and book lovers: when your words deserve to read like literature.",
  needs: [],
  render(c, S) {
    const out = LR.out(S);
    const PX = 120, PW = 840, size = 64, lh = size * 1.3;
    const F = (w) => U.font(size, "EB Garamond", w && w.emph ? 500 : 400, w && w.emph ? "italic" : "normal");
    // all words of the segment as one paragraph, first line indented
    const indent = 50, maxW = PW - 120;
    c.font = F(null); const sp0 = c.measureText(" ").width;
    const lines = []; let cur = [], x = indent;
    S.words.forEach(w => { c.font = F(w); const ww = c.measureText(w.w).width; if (cur.length && x + sp0 + ww > maxW) { lines.push(cur); cur = []; x = 0; } const xx = cur.length ? x + sp0 : x; cur.push({ ...w, x: xx, width: ww }); x = xx + ww; });
    if (cur.length) lines.push(cur);
    // justify all but the last line
    lines.forEach((ln, li) => { if (li === lines.length - 1 || ln.length < 2) return; const start = li === 0 ? indent : 0; const used = ln.reduce((n, w) => n + w.width, 0); const gap = (maxW - start - used) / (ln.length - 1); if (gap > sp0 * 2.2) return; let xx = start; ln.forEach(w => { w.x = xx; xx += w.width + gap; }); });
    const PH = Math.max(380, lines.length * lh + 210);
    const ap = U.outCubic(U.inv(0, 0.5, S.lt));
    const PY = 1460 - PH;
    c.save(); c.globalAlpha = out;
    // page turns up: skew from bottom
    c.translate(PX, PY + (1 - ap) * 500); c.transform(1, 0, -0.18 * (1 - ap), 1, 0, 0); c.rotate(-0.012);
    LR.shadow(c, 50, 0.55, 20);
    c.fillStyle = "#efe4cf"; c.fillRect(0, 0, PW, PH); LR.noShadow(c);
    LR.paper(c, 0, 0, PW, PH, "#f1e6d1", 0.2);
    // gutter shadow on the left edge + page stack on the right
    const g = c.createLinearGradient(0, 0, 90, 0); g.addColorStop(0, "rgba(90,60,30,0.35)"); g.addColorStop(1, "rgba(90,60,30,0)");
    c.fillStyle = g; c.fillRect(0, 0, 90, PH);
    for (let i = 1; i <= 3; i++) { c.fillStyle = `rgba(210,195,170,${0.9 - i * 0.2})`; c.fillRect(PW + i * 3 - 3, 4 * i, 3, PH - 8 * i); }
    // running head
    c.fillStyle = "rgba(60,45,30,0.7)"; c.font = U.font(22, "EB Garamond", 500); c.textAlign = "center";
    U.spaced(c, "THE LIVING ROOM", PW / 2, 70, 6, "center");
    c.fillStyle = "rgba(60,45,30,0.25)"; c.fillRect(PW / 2 - 30, 86, 60, 1);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    const ty = 150;
    lines.forEach((ln, li) => ln.forEach(w => {
      const k = U.inv(w.t0 - 0.06, w.t0 + 0.24, S.lt); if (k <= 0) return;
      c.globalAlpha = out * U.outCubic(k); c.font = F(w);
      c.fillStyle = w.emph ? "#8a3a1a" : "#2a2018";
      c.fillText(w.w, 60 + w.x, ty + li * lh);
    }));
    // fleuron
    c.globalAlpha = out * 0.6; c.fillStyle = "#8a3a1a"; c.font = U.font(30, "EB Garamond", 400); c.textAlign = "center";
    c.fillText("❦", PW / 2, PH - 40);
    c.restore();
  },
});
