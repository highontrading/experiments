// Cherry On Top: a chocolate italic serif line where the key word turns cherry red and a pair of
// glossy stemmed cherries drops onto it and bounces.
VFX.style({
  id: "pbp-cherry-top", name: "Cherry On Top", bg: "blush-pink", family: "emphasis", collection: "poster",
  fonts: ["Fraunces", "Inter"],
  desc: "A rich chocolate italic serif line builds word by word; the key word blushes cherry red and a pair of glossy stemmed cherries drops onto it, bouncing to rest on top.",
  use: "The one point you want remembered: a bonus, a punchline, the best part.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = (s, w) => U.font(s, "Fraunces", w && w.emph ? 900 : 700, "italic");
    const lay = P.cache(`ct-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 960, maxH: 820, max: 200, min: 56, lh: 1.08, gap: 0.22, top: 640, valign: "middle", scale: w => w.emph ? 1.4 : 1 }));
    let em = lay.items.filter(w => w.emph); if (!em.length) em = [lay.items[lay.items.length - 1]];
    lay.items.forEach((w, i) => {
      const k = U.outCubic(P.k(w, lt, 0.3)); if (k <= 0) return;
      const isE = em.includes(w);
      c.save(); c.globalAlpha = out * k; c.font = F(w.size, w); c.textBaseline = "alphabetic";
      c.translate(0, (1 - k) * 26);
      c.fillStyle = "rgba(90,20,30,0.18)"; c.fillText(w.txt, w.x + 4, w.y + 7);
      if (isE) { const g = c.createLinearGradient(0, w.y - w.size * 0.8, 0, w.y); g.addColorStop(0, "#ff3a55"); g.addColorStop(1, "#a3051f"); c.fillStyle = g; }
      else c.fillStyle = C.choc;
      c.fillText(w.txt, w.x, w.y);
      c.restore();
    });
    // cherries
    em.forEach((w, j) => {
      const t = lt - w.t0 - 0.15; if (t <= 0) return;
      const fall = U.clamp(t / 0.3);
      const bx = w.x + w.width * 0.78, by = w.y - w.size * 0.78;
      const land = t - 0.3, y = fall < 1 ? by - 700 * (1 - fall * fall) : by - Math.abs(Math.sin(land * 10)) * 50 * Math.exp(-land * 6);
      const r = w.size * 0.2;
      c.save(); c.globalAlpha = out;
      // contact shadow on the word
      c.fillStyle = `rgba(80,0,20,${0.3 * fall})`; c.beginPath(); c.ellipse(bx, by + r * 0.9, r * 1.6, r * 0.3, 0, 0, Math.PI * 2); c.fill();
      c.translate(bx, y);
      const ch = (x, yy) => {
        const g = c.createRadialGradient(x - r * 0.35, yy - r * 0.4, r * 0.1, x, yy, r * 1.05);
        g.addColorStop(0, "#ff6a7c"); g.addColorStop(0.45, "#d3112e"); g.addColorStop(1, "#5c0010");
        c.fillStyle = g; c.beginPath(); c.arc(x, yy, r, 0, Math.PI * 2); c.fill();
        c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.ellipse(x - r * 0.38, yy - r * 0.42, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(x + r * 0.4, yy + r * 0.35, r * 0.15, r * 0.08, -0.6, 0, Math.PI * 2); c.fill();
      };
      c.strokeStyle = "#5b7a2a"; c.lineWidth = r * 0.12; c.lineCap = "round";
      c.beginPath(); c.moveTo(-r * 0.9, -r * 0.7); c.quadraticCurveTo(-r * 0.6, -r * 2.2, r * 0.2, -r * 2.8); c.stroke();
      c.beginPath(); c.moveTo(r * 0.9, -r * 0.6); c.quadraticCurveTo(r * 0.7, -r * 2.0, r * 0.2, -r * 2.8); c.stroke();
      c.fillStyle = "#6f9a33"; c.beginPath(); c.ellipse(r * 0.75, -r * 2.75, r * 0.6, r * 0.24, -0.4, 0, Math.PI * 2); c.fill();
      ch(-r * 0.9, 0); ch(r * 0.9, r * 0.1);
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "SERVED WITH A CHERRY ON TOP", 540, lay.top - 24, 20, C.cherryD, "center", 5);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
