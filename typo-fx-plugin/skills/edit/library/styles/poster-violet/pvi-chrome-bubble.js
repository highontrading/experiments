// Chrome Bubble: inflated balloon-chrome letters with a real reflection of the violet studio
// (sky, dark horizon, pink floor bounce, two softboxes), springing up as each word is spoken.
VFX.style({
  id: "pvi-chrome-bubble", name: "Chrome Bubble", bg: "violet", collection: "poster", family: "material",
  fonts: ["Bagel Fat One", "Space Grotesk"],
  desc: "Every word inflates like a mirror-chrome balloon that reflects the violet studio, its softboxes and a pink floor bounce, stacking into a glossy Y2K poster over his legs with a contact shadow on the floor.",
  use: "Hype lines, launches and drops: anything that should feel shiny, loud and collectible.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const out = PVI.out(S);
    const F = s => U.font(s, "Bagel Fat One", 400);
    const G = PVI.stack(c, S.words, { id: "chb", font: F, maxW: 950, maxH: 620, maxSize: 250, lh: 0.9, cy: 1150, gap: 0.2, ls: 0.01, capH: 0.72, upper: true });
    const env = PVI.chromeEnv(), envP = PVI.chromeEnv([255, 80, 170]), envA = PVI.chromeEnv([210, 255, 40]);
    const L = [-0.45, -0.7, 0.55], Ln = Math.hypot(...L);
    const bmp = (w) => {
      const size = w.size, pad = Math.round(size * 0.12);
      return PVI.cache("pvi-chb|" + w.t + "|" + Math.round(size) + "|" + w.emph, w.width + pad * 2, size * 1.05 + pad * 2, (cc, cv) => {
        const m = document.createElement("canvas"); m.width = cv.width; m.height = cv.height;
        const mc = m.getContext("2d"); mc.font = F(size); mc.letterSpacing = (0.01 * size) + "px";
        mc.lineJoin = "round"; mc.lineWidth = size * 0.07; mc.strokeStyle = "#000";
        mc.fillText(w.t, pad, pad + size * 0.86); mc.strokeText(w.t, pad, pad + size * 0.86);
        const E = w.emph ? (w.i % 2 ? envA : envP) : env;
        const sh = PVI.inflate(m, size * 0.3, (nx, ny, nz, hh, x) => {
          const col = E(nx, ny, nz, x);
          const rx = 2 * nz * nx, ry = 2 * nz * ny, rz = 2 * nz * nz - 1;
          const sp = Math.pow(Math.max(0, (rx * L[0] + ry * L[1] + rz * L[2]) / Ln), 60) * 255;
          const rim = Math.pow(1 - nz, 3) * 60;
          return [Math.min(255, col[0] + sp + rim), Math.min(255, col[1] + sp + rim * 0.6), Math.min(255, col[2] + sp + rim)];
        }, 1.15);
        cc.drawImage(sh, 0, 0);
      });
    };
    // contact shadow on the floor under the stack
    const floorY = S.map(540, 1560)[1];
    const landed = G.all.filter(w => S.lt > w.t0).length / G.all.length;
    if (landed > 0) {
      c.save(); c.globalAlpha = 0.5 * out * U.clamp(landed * 2);
      const gr = c.createRadialGradient(540, floorY, 10, 540, floorY, 460);
      gr.addColorStop(0, "rgba(8,2,24,0.8)"); gr.addColorStop(1, "rgba(8,2,24,0)");
      c.fillStyle = gr; c.setTransform(1, 0, 0, 0.18, 0, floorY * 0.82); c.fillRect(0, floorY - 470, 1080, 940);
      c.restore();
    }
    G.all.forEach((w, i) => {
      const lt = S.lt - (w.t0 - 0.06);
      if (lt <= 0) return;
      const sp = U.spring(lt, 15, 0.38), cv = bmp(w), pad = Math.round(w.size * 0.12);
      const x = w.x - pad, y = w.base - w.size * 0.86 - pad;
      c.save(); c.globalAlpha = out * U.clamp(lt * 8);
      c.translate(x + cv.width / 2, y + cv.height * 0.6);
      c.rotate((1 - U.clamp(sp)) * (i % 2 ? 0.12 : -0.12) + Math.sin(S.t * 1.3 + i) * 0.008);
      c.scale(U.lerp(0.35, 1, sp), U.lerp(0.25, 1, sp) * (1 + 0.012 * Math.sin(S.t * 2 + i)));
      c.shadowColor = "rgba(10,3,36,0.55)"; c.shadowBlur = 26; c.shadowOffsetY = 16;
      c.drawImage(cv, -cv.width / 2, -cv.height * 0.6);
      c.restore();
    });
    PVI.grain(c, S, 0.08);
  },
});
