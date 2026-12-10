// Quilted: puffy fabric letters, padded and top-stitched, are sewn onto the studio backdrop one by one; linen
// weave, a dashed stitch line inside each edge and soft fabric shadows. The key word is butter-yellow cotton.
VFX.style({
  id: "pcs-quilted", name: "Quilted Letters", bg: "chair-studio", family: "material", collection: "poster",
  fonts: ["Bagel Fat One", "Inter"],
  desc: "Puffy padded fabric letters with linen weave and a dashed top-stitch line are sewn onto the backdrop one by one, the key word in butter-yellow cotton.",
  use: "Cosy, handmade and human lines; craft, home and lifestyle content.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const fontAt = (w, s) => U.font(s, "Bagel Fat One", 400);
    const words = S.words.map(w => ({ ...w, w: w.w.toLowerCase() }));
    const zones = PCS.zonesAround(S, { top: 320, bandEnd: hd.y0 + hd.h * 0.08, colEnd: 1040, x0: 62, x1: 1018, gap: 26, bandAlign: "center", right: true });
    const B = PCS.memo("quilt|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, words, zones, fontAt, { lhK: 1.04, gapK: 0.22, heroK: 1.35, max: 170, capK: 0.82, isHero: w => w.emph }));
    const weave = PCS.memo("weave", () => { const cv = PCS.canvas(8, 8), x = cv.getContext("2d"); x.fillStyle = "#808080"; x.fillRect(0, 0, 8, 8);
      x.fillStyle = "#9a9a9a"; x.fillRect(0, 0, 8, 2); x.fillRect(0, 4, 8, 1); x.fillStyle = "#6c6c6c"; x.fillRect(0, 0, 2, 8); x.fillRect(5, 0, 1, 8); return cv; });
    const cols = [[226, 233, 238], [44, 54, 64], [226, 233, 238], [138, 90, 60]];
    B.lines.forEach(ln => ln.words.forEach(w => {
      const p = U.inv(w.t0 - 0.06, w.t0 + 0.4, S.lt); if (p <= 0) return;
      const e = U.outBack(p, 1.8);
      const T = PCS.textCanvas(w.w, fontAt(w, ln.size), { pad: 18 });
      const col = w.emph ? [244, 214, 117] : [52, 66, 82];
      const art = PCS.memo("quiltart|" + w.w + "|" + Math.round(ln.size) + "|" + col, () => {
        const base = PCS.relief(S, "quilt|" + w.w + "|" + Math.round(ln.size) + "|" + col, T.cv, { bevel: Math.max(8, ln.size * 0.1), profile: "pillow", depth: 1.1, color: col, amb: 0.58, diff: 0.5, light: [-0.45, -0.65, 0.6], ao: 0.12 });
        const cv = PCS.canvas(T.w, T.h), x = cv.getContext("2d"); x.drawImage(base, 0, 0);
        // linen weave
        x.globalCompositeOperation = "overlay"; x.globalAlpha = 0.55; x.fillStyle = x.createPattern(weave, "repeat"); x.fillRect(0, 0, T.w, T.h);
        x.globalCompositeOperation = "destination-in"; x.globalAlpha = 1; x.drawImage(T.cv, 0, 0);
        // top-stitch: dashed ring just inside the edge
        const st = PCS.canvas(T.w, T.h), sx = st.getContext("2d");
        sx.font = fontAt(w, ln.size); sx.textBaseline = "alphabetic"; sx.lineJoin = "round";
        sx.setLineDash([Math.max(7, ln.size * 0.06), Math.max(6, ln.size * 0.05)]); sx.lineWidth = Math.max(10, ln.size * 0.1); sx.strokeStyle = "#000";
        sx.strokeText(w.w, T.ox, T.base);
        sx.setLineDash([]); sx.globalCompositeOperation = "destination-out"; sx.lineWidth = Math.max(6, ln.size * 0.065); sx.strokeText(w.w, T.ox, T.base);
        sx.globalCompositeOperation = "destination-in"; sx.drawImage(T.cv, 0, 0);
        sx.globalCompositeOperation = "source-in"; sx.fillStyle = w.emph ? "rgba(140,95,20,0.8)" : "rgba(225,232,238,0.8)"; sx.fillRect(0, 0, T.w, T.h);
        x.globalCompositeOperation = "source-over"; x.drawImage(st, 0, 0);
        return cv;
      });
      const X = w.x - T.ox, Y = ln.y - T.base;
      const rot = U.rnd(w.i * 5.7, -0.035, 0.035);
      c.save(); c.globalAlpha = ex * U.clamp(p * 2);
      c.translate(X + T.w / 2, Y + T.h / 2); c.rotate(rot); c.scale(e, e);
      c.save(); c.globalAlpha *= 0.45; c.filter = "blur(6px)"; c.drawImage(PCS.tint("qsh|" + w.w + Math.round(ln.size), T.cv, "#1a2733"), -T.w / 2 + 6, -T.h / 2 + 10); c.restore();
      c.drawImage(art, -T.w / 2, -T.h / 2);
      c.restore();
    }));
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
