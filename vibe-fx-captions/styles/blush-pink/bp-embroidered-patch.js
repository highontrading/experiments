// Embroidered Patch: a cream twill patch with a merrowed raspberry border; the words are
// satin-stitched in, stitch by stitch, with a running-stitch outline.
VFX.style({
  id: "bp-embroidered-patch", name: "Embroidered Patch", bg: "blush-pink", family: "material",
  fonts: ["Pacifico"],
  desc: "A cream twill patch with a whipped raspberry border appears on the chest and every word is satin-stitched into it, thread by thread.",
  use: "Merch, brand names, handmade and craft content, or anything 'stitched into' your identity.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 15 });
    const pg = U.pageAt(pages, lt);
    const F = s => U.font(s, "Pacifico", 400);
    const txt = pg.words.map(w => w.w).join(" ");
    const fs = U.fit(c, txt, 700, 104, F, 50);
    c.font = F(fs);
    const tw = c.measureText(txt).width;
    const pw = Math.max(420, tw + 130), ph = fs * 1.9, px = 540 - pw / 2, py = 820 - ph / 2;
    const pin = U.outBack(U.inv(pg.t0 - 0.1, pg.t0 + 0.2, lt), 1.6);
    const tex = BP.memo("twill", () => {
      const cv = document.createElement("canvas"); cv.width = 32; cv.height = 32; const x = cv.getContext("2d");
      x.fillStyle = "#f6ead9"; x.fillRect(0, 0, 32, 32); x.strokeStyle = "rgba(160,120,90,0.18)"; x.lineWidth = 1.5;
      for (let k = -32; k < 64; k += 5) { x.beginPath(); x.moveTo(k, 32); x.lineTo(k + 32, 0); x.stroke(); }
      return cv;
    });
    const satin = BP.memo("satinThread", () => {
      const cv = document.createElement("canvas"); cv.width = 12; cv.height = 12; const x = cv.getContext("2d");
      x.fillStyle = "#b0124f"; x.fillRect(0, 0, 12, 12);
      x.strokeStyle = "#e0447c"; x.lineWidth = 2.2;
      for (let k = -12; k < 24; k += 4) { x.beginPath(); x.moveTo(k, 12); x.lineTo(k + 6, 0); x.stroke(); }
      return cv;
    });
    c.save(); c.globalAlpha = out;
    c.translate(540, 820); c.rotate(-0.035); c.scale(pin, pin); c.translate(-540, -820);
    // patch body
    c.save(); c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 24; c.shadowOffsetY = 10;
    U.rr(c, px, py, pw, ph, ph / 2); c.fillStyle = c.createPattern(tex, "repeat"); c.fill(); c.restore();
    // merrow border: dense whip stitches round the edge
    U.rr(c, px + 9, py + 9, pw - 18, ph - 18, ph / 2 - 9);
    c.lineWidth = 20; c.strokeStyle = C.rasp; c.stroke();
    c.save(); c.setLineDash([2, 3]); c.lineWidth = 20; c.strokeStyle = "rgba(255,170,200,0.45)"; c.stroke(); c.restore();
    U.rr(c, px + 26, py + 26, pw - 52, ph - 52, ph / 2 - 26);
    c.setLineDash([9, 7]); c.lineWidth = 2.5; c.strokeStyle = "rgba(194,24,91,0.55)"; c.stroke(); c.setLineDash([]);
    // satin-stitched words
    c.font = F(fs); c.textBaseline = "middle";
    let x = 540 - tw / 2;
    const sp = c.measureText(" ").width;
    const satinPat = c.createPattern(satin, "repeat");
    for (const w of pg.words) {
      const ww = c.measureText(w.w).width;
      const dt = lt - w.t0 + 0.05;
      if (dt > 0) {
        const k = U.clamp(dt / Math.max(0.25, w.w.length * 0.05));
        const steps = Math.floor(k * 14) / 14;                 // stitch-by-stitch, quantised
        c.save();
        c.beginPath(); c.rect(x - 20, py, (ww + 40) * steps, ph); c.clip();
        c.shadowColor = "rgba(74,16,38,0.45)"; c.shadowBlur = 2; c.shadowOffsetY = 2.5;
        c.fillStyle = w.emph ? "#4a1026" : satinPat; c.fillText(w.w, x, 828);
        c.shadowColor = "transparent";
        c.setLineDash([5, 4]); c.lineWidth = 1.6; c.strokeStyle = "rgba(255,225,235,0.75)"; c.strokeText(w.w, x, 828);
        c.restore();
        // needle
        if (k < 1) { c.strokeStyle = "#9aa"; c.lineWidth = 3; const nx = x + ww * steps; c.beginPath(); c.moveTo(nx, 790); c.lineTo(nx + 40, 720); c.stroke(); }
      }
      x += ww + sp;
    }
    c.restore();
  },
});
