// Piped Icing: the line is piped in chocolate buttercream script, ridged like a star nozzle, with
// a piping bag travelling along the word being spoken; the key word is piped in strawberry cream.
VFX.style({
  id: "pbp-piped-icing", name: "Piped Icing", bg: "blush-pink", family: "reveal", collection: "poster",
  fonts: ["Pacifico", "Inter"],
  desc: "A piping bag writes each word in ridged chocolate buttercream script as it is spoken, the key word squeezed out in strawberry cream, finished with a few sugar pearls.",
  use: "Birthdays, bakery, food and sweet personal messages.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Pacifico", 400);
    const lay = P.cache(`pi-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, maxW: 980, maxH: 880, max: 230, min: 60, lh: 1.0, gap: 0.22, top: 590, valign: "middle", scale: w => w.emph ? 1.15 : 1 }));
    let bag = null;
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.05; if (t <= 0) return;
      const dur = Math.max(0.25, Math.min(0.5, w.t1 - w.t0 + 0.1));
      const p = U.clamp(t / dur);
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.16), { stroke: Math.round(w.size * 0.025) });
      const key = `pi|${w.txt}|${w.size}|${w.emph}`;
      const base = w.emph ? [255, 136, 176] : [112, 58, 36];
      const lit = P.lit(key, mk, { blur: Math.round(w.size * 0.035), depth: w.size * 0.14, ridges: { freq: 0.5 * 100 / w.size, amp: 0.45, dir: [0.7, -0.7], warp: 3 },
        base, deep: w.emph ? [255, 170, 200] : [140, 80, 50], amb: 0.5, dif: 0.6, spec: w.emph ? 0.5 : 0.85, shin: w.emph ? 20 : 45, spec2: 0.2, shin2: 6, rim: base.map(v => v * 0.5), rimK: 0.7 });
      const sh = P.shadow(key, mk, Math.round(w.size * 0.04), "rgb(90,20,40)");
      const x0 = w.x + mk.ox, xe = x0 + mk.w * p;
      c.save(); c.beginPath(); c.rect(x0 - 10, w.y - w.size * 2, xe - x0 + 10, w.size * 4); c.clip();
      c.globalAlpha = out * 0.4; c.drawImage(sh.cv, w.x + sh.ox + 5, w.y + sh.oy + 9);
      c.globalAlpha = out; c.drawImage(lit.cv, w.x + lit.ox, w.y + lit.oy);
      c.restore();
      if (p < 1) bag = { x: xe, y: w.y - w.size * (0.3 + 0.25 * Math.sin(p * 18)), s: w.size, emph: w.emph };
      // sugar pearls on finished words
      if (p >= 1 && (w.emph || i % 3 === 0)) for (let j = 0; j < 3; j++) {
        const k = U.outBack(U.clamp((t - dur - j * 0.06) / 0.18), 3); if (k <= 0) continue;
        const x = w.x + w.width * (0.2 + 0.3 * j) , y = w.y - w.size * (0.95 + 0.1 * U.hash(i + j)), r = w.size * 0.045 * k;
        const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(0.6, "#f6e2e8"); g.addColorStop(1, "#c79aa8");
        c.globalAlpha = out; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      }
    });
    if (bag) { // piping bag: a frosted cone with a metal star tip
      const { x, y } = bag, s = bag.s * 0.6, L = s * 1.5;
      c.save(); c.globalAlpha = out; c.translate(x, y); c.rotate(-0.55);
      c.fillStyle = "rgba(90,20,40,0.18)"; c.beginPath(); c.moveTo(14, 16); c.lineTo(-L * 0.35 + 14, -L + 16); c.lineTo(L * 0.35 + 14, -L + 16); c.closePath(); c.fill();
      const gr = c.createLinearGradient(-L * 0.35, 0, L * 0.35, 0); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(0.5, "rgba(255,240,246,0.95)"); gr.addColorStop(1, "rgba(230,200,214,0.85)");
      c.fillStyle = gr; c.beginPath(); c.moveTo(0, -s * 0.12); c.lineTo(-L * 0.35, -L); c.quadraticCurveTo(0, -L * 1.12, L * 0.35, -L); c.closePath(); c.fill();
      c.fillStyle = bag.emph ? "rgba(255,136,176,0.55)" : "rgba(112,58,36,0.55)"; c.beginPath(); c.moveTo(0, -s * 0.15); c.lineTo(-L * 0.2, -L * 0.6); c.lineTo(L * 0.2, -L * 0.6); c.closePath(); c.fill();
      const mg = c.createLinearGradient(-s * 0.1, 0, s * 0.1, 0); mg.addColorStop(0, "#9a9aa4"); mg.addColorStop(0.5, "#f4f4f8"); mg.addColorStop(1, "#7c7c88");
      c.fillStyle = mg; c.beginPath(); c.moveTo(-s * 0.03, 0); c.lineTo(-s * 0.1, -s * 0.2); c.lineTo(s * 0.1, -s * 0.2); c.lineTo(s * 0.03, 0); c.closePath(); c.fill();
      c.restore();
    }
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "PIPED FRESH  ·  NOZZLE 1M", 540, 1490, 20, C.choc, "center", 5);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
