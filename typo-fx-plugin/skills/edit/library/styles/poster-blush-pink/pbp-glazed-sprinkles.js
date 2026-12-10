// Glazed Sprinkles: chunky golden dough letters get a pour of strawberry glaze that runs down in
// drips, then rainbow sprinkles rain onto the icing.
VFX.style({
  id: "pbp-glazed-sprinkles", name: "Glazed Sprinkles", bg: "blush-pink", family: "material", collection: "poster",
  fonts: ["Lilita One", "Caveat", "Inter"],
  desc: "Each word bakes in as a chunky golden doughnut letter, then glossy strawberry glaze pours over its top and drips down before rainbow sprinkles land on it.",
  use: "Food, treats, bakery and 'sweet deal' content, or any playful announcement.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Lilita One", 400);
    const lay = P.cache(`gs-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 990, maxH: 860, max: 250, min: 60, lh: 0.98, gap: 0.18, top: 600, valign: "middle", scale: w => w.emph ? 1.12 : 1 }));
    const SPR = ["#ff4f8b", "#ffe17d", "#9fe3c6", "#c6aef2", "#ffffff", "#ff9a3c", "#5cc8ff"];
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.06; if (t <= 0) return;
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.14));
      const key = `gs|${w.txt}|${w.size}|${w.emph}`;
      const dough = P.lit(key + "d", mk, { blur: Math.round(w.size * 0.08), depth: w.size * 0.12, base: [222, 160, 92], deep: [240, 196, 130], amb: 0.5, dif: 0.6, spec: 0.12, shin: 10, spec2: 0.05, rim: [140, 80, 40], rimK: 0.8 });
      // glaze mask: the letter above a drippy line
      const gl = P.cache(key + "gm", () => {
        const cv = P.canvas(mk.w, mk.h), g = cv.getContext("2d");
        g.drawImage(mk.cv, 0, 0); g.globalCompositeOperation = "destination-in";
        g.fillStyle = "#fff"; g.beginPath();
        const top = -mk.oy - w.size * 0.75, base = top + w.size * 0.42;
        g.moveTo(0, 0);
        for (let x = 0; x <= mk.w; x += 4) {
          const d = Math.pow(Math.max(0, Math.sin(x * 0.045 + i * 2) * 0.5 + Math.sin(x * 0.11 + i) * 0.5), 6) * w.size * 0.42;
          g.lineTo(x, base + d + Math.sin(x * 0.03) * w.size * 0.04);
        }
        g.lineTo(mk.w, 0); g.closePath(); g.fill();
        return { cv, ox: mk.ox, oy: mk.oy, w: mk.w, h: mk.h };
      });
      const glaze = P.lit(key + "g", gl, { blur: Math.round(w.size * 0.04), depth: w.size * 0.2, base: w.emph ? [250, 250, 245] : [255, 120, 170], deep: w.emph ? [255, 255, 255] : [255, 150, 190], amb: 0.62, dif: 0.45, spec: 1.2, shin: 80, spec2: 0.3, shin2: 8, rim: w.emph ? [220, 200, 210] : [200, 40, 100], rimK: 0.7 });
      const spr = P.cache(key + "s", () => {
        const d = gl.cv.getContext("2d").getImageData(0, 0, gl.w, gl.h).data, pts = [];
        for (let j = 0; j < 900 && pts.length < w.width / 9; j++) {
          const x = U.hash(j * 1.7 + i) * gl.w, y = U.hash(j * 3.1 + i * 2) * gl.h;
          if (d[(Math.floor(y) * gl.w + Math.floor(x)) * 4 + 3] > 200) pts.push([x, y, U.hash(j * 5.3) * Math.PI, SPR[j % SPR.length], U.hash(j * 7.7)]);
        }
        return pts;
      });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.06), "rgb(110,40,40)");
      const k = U.outBack(U.clamp(t / 0.25), 1.6), pv = [w.width / 2, -w.size * 0.36];
      c.save();
      c.globalAlpha = out * 0.38; P.blit(c, sh, w.x + 6, w.y + 14, k, 0, pv[0], pv[1]);
      c.globalAlpha = out; P.blit(c, dough, w.x, w.y, k, 0, pv[0], pv[1]);
      // glaze pours from the top
      const gp = U.outCubic(U.clamp((t - 0.12) / 0.45));
      if (gp > 0) {
        c.save(); c.beginPath(); c.rect(w.x - w.size, w.y - w.size * 1.2, w.width + w.size * 2, w.size * 0.3 + w.size * 1.3 * gp); c.clip();
        P.blit(c, glaze, w.x, w.y, k, 0, pv[0], pv[1]); c.restore();
      }
      // sprinkles land
      c.translate(w.x, w.y);
      for (const s of spr) {
        const st = U.clamp((t - 0.45 - s[4] * 0.25) / 0.15); if (st <= 0) continue;
        c.save(); c.translate(s[0] + mk.ox, s[1] + mk.oy - (1 - st) * 40); c.rotate(s[2]);
        c.fillStyle = "rgba(90,30,40,0.25)"; U.rr(c, -w.size * 0.04 + 1.5, -w.size * 0.011 + 2, w.size * 0.08, w.size * 0.022, w.size * 0.011); c.fill();
        c.fillStyle = s[3]; U.rr(c, -w.size * 0.04, -w.size * 0.011, w.size * 0.08, w.size * 0.022, w.size * 0.011); c.fill();
        c.restore();
      }
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.choc; c.font = U.font(50, "Caveat", 700); c.textAlign = "left";
    c.save(); c.translate(80, lay.top - 20); c.rotate(-0.06); c.fillText("fresh out the oven ♡", 0, 0); c.restore();
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
