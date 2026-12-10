// Lollipop Swirl: fat italic letters filled with a twisting two-tone candy spiral that keeps
// turning inside the glossy sugar shell, like giant lollipops.
VFX.style({
  id: "pbp-lollipop-swirl", name: "Lollipop Swirl", bg: "blush-pink", family: "kinetic", collection: "poster",
  fonts: ["Shrikhand", "Inter"],
  desc: "Words pop in as fat italic letters filled with a twisting candy-cane spiral that keeps slowly turning inside a glossy hard-candy shell.",
  use: "Fun, sweet, hypnotic hooks and anything playful that needs constant motion.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Shrikhand", 400);
    const lay = P.cache(`ls-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 990, maxH: 880, max: 240, min: 60, lh: 1.02, gap: 0.2, top: 590, valign: "middle", scale: w => w.emph ? 1.15 : 1 }));
    const PAIRS = [["#d3112e", "#fff3e8"], ["#ff5fa8", "#ffffff"], ["#3fb98a", "#f4fff8"], ["#8d6ad8", "#fbf6ff"], ["#ffb62e", "#fffbe9"]];
    const T = U.layer("pbp-ls", 1080, 700), tc = T.c;
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.05; if (t <= 0) return;
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.14));
      const key = `ls|${w.txt}|${w.size}`;
      const shade = P.lit(key, mk, { blur: Math.round(w.size * 0.06), depth: w.size * 0.18, base: [255, 255, 255], amb: 0.62, dif: 0.5, spec: 0, spec2: 0, rim: [110, 50, 80], rimK: 0.7 });
      const spec = P.lit(key + "s", mk, { blur: Math.round(w.size * 0.06), depth: w.size * 0.18, base: [0, 0, 0], amb: 0, dif: 0, spec: 1.3, shin: 90, spec2: 0.35, shin2: 10 });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.05), "rgb(100,20,50)");
      const pr = w.emph ? PAIRS[0] : PAIRS[(i + 1 + S.seed) % PAIRS.length];
      // spiral fill into the temp layer
      const W = mk.w, H = mk.h; tc.clearRect(0, 0, W + 2, H + 2);
      const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2, ang = S.t * 1.4 * (i % 2 ? 1 : -1);
      tc.fillStyle = pr[1]; tc.fillRect(0, 0, W, H);
      const ring = 15, arms = 6;
      for (let r = R; r > 0; r -= ring) {
        const g = tc.createConicGradient(ang + r * 0.018, cx, cy);
        for (let a = 0; a < arms; a++) { g.addColorStop(a / arms, pr[0]); g.addColorStop((a + 0.5) / arms - 0.001, pr[0]); g.addColorStop((a + 0.5) / arms, pr[1]); g.addColorStop((a + 1) / arms - 0.001, pr[1]); }
        tc.fillStyle = g; tc.beginPath(); tc.arc(cx, cy, r, 0, Math.PI * 2); tc.fill();
      }
      tc.globalCompositeOperation = "multiply"; tc.drawImage(shade.cv, 0, 0);
      tc.globalCompositeOperation = "destination-in"; tc.drawImage(mk.cv, 0, 0);
      tc.globalCompositeOperation = "screen"; tc.drawImage(spec.cv, 0, 0);
      tc.globalAlpha = 1; tc.globalCompositeOperation = "destination-in"; tc.drawImage(mk.cv, 0, 0);
      tc.globalCompositeOperation = "source-over";
      const k = U.outBack(U.clamp(t / 0.32), 2.2), rot = (1 - U.clamp(t / 0.32)) * -0.6;
      const pv = [w.width / 2, -w.size * 0.35];
      c.save(); c.globalAlpha = out * 0.35; P.blit(c, sh, w.x + 6, w.y + 14, k, rot, pv[0], pv[1]);
      c.globalAlpha = out;
      c.translate(w.x + pv[0], w.y + pv[1]); c.rotate(rot); c.scale(k, k);
      c.drawImage(T.cv, 0, 0, W, H, mk.ox - pv[0], mk.oy - pv[1], W, H);
      c.restore();
    });
    P.grain(c, S, 0.05);
  },
});
