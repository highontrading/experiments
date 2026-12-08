// Sequin Flip: each word is a panel of tiny reversible sequins; a hand-swipe wave flips them from
// silver-pink to cherry and gold, and they keep glinting in the studio light.
VFX.style({
  id: "pbp-sequin-flip", name: "Sequin Flip", bg: "blush-pink", family: "reveal", collection: "poster",
  fonts: ["Archivo Black", "Inter"],
  desc: "Words are written in thousands of tiny reversible sequins: a swipe wave flips each word from pale silver to cherry and gold as it is spoken, and the discs keep glinting in the light.",
  use: "Party, nightlife, celebrations and glam reveals.",
  needs: [],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Archivo Black", 400);
    const lay = P.cache(`sq-lay|${P.key(S)}`, () => P.layout(c, S.words, { font: F, upper: true, strip: true, maxW: 1000, maxH: 880, max: 240, min: 60, lh: 0.95, gap: 0.2, top: 600, valign: "middle", scale: w => w.emph ? 1.1 : 1 }));
    // sequin sprites: 3 colours x 4 tilt states
    const sprite = P.cache("sq-spr", () => {
      const R = 16, cv = P.canvas(R * 2 * 4, R * 2 * 4), g = cv.getContext("2d");
      const cols = [["#fff6f8", "#e9c9d2", "#b48d9a"], ["#ff5a7a", "#d3112e", "#6e0414"], ["#fff1b0", "#e7b53e", "#8a5f12"], ["#ffd0e2", "#f08fb2", "#9a3c62"]];
      cols.forEach((cl, ci) => { for (let s = 0; s < 4; s++) {
        const x = s * R * 2 + R, y = ci * R * 2 + R, a = s * 1.4;
        const gr = g.createLinearGradient(x + Math.cos(a) * R, y + Math.sin(a) * R, x - Math.cos(a) * R, y - Math.sin(a) * R);
        gr.addColorStop(0, cl[0]); gr.addColorStop(0.5, cl[1]); gr.addColorStop(1, cl[2]);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, R * 0.92, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(x, y, R * 0.14, 0, Math.PI * 2); g.fill();
      } });
      return { cv, R };
    });
    const sp = sprite, d = sp.R * 2;
    lay.items.forEach((w, i) => {
      const t = lt - w.t0 + 0.06; if (t <= -0.3) return;
      const mk = P.mask(w.txt, F(w.size), 4);
      const r = Math.max(5, Math.round(w.size * 0.042));
      const pts = P.cache(`sq|${w.txt}|${w.size}`, () => {
        const md = mk.cv.getContext("2d").getImageData(0, 0, mk.w, mk.h).data, out = [];
        for (let y = r, row = 0; y < mk.h; y += r * 1.7, row++) for (let x = r + (row % 2) * r; x < mk.w; x += r * 2) {
          if (md[(Math.floor(y) * mk.w + Math.floor(x)) * 4 + 3] > 110) out.push([x + mk.ox, y + mk.oy, U.hash(x * 0.37 + y * 1.13)]);
        }
        return out;
      });
      const appear = U.clamp((t + 0.3) / 0.2);
      const col = w.emph ? 2 : 1;
      c.save(); c.globalAlpha = out * appear;
      // backing shadow
      c.fillStyle = "rgba(90,20,40,0.22)";
      for (const p of pts) { c.fillRect(w.x + p[0] - r * 0.5 + 3, w.y + p[1] - r * 0.5 + 5, r, r); }
      for (const p of pts) {
        const sweep = (p[0] - mk.ox) / Math.max(1, w.width);
        const f = U.clamp((t - sweep * 0.3) / 0.12);              // 0 silver .. 1 flipped
        const flipW = Math.abs(Math.cos(f * Math.PI));            // disc edge-on mid flip
        const ci = f < 0.5 ? (w.emph ? 3 : 0) : col;
        const tilt = Math.floor((p[2] * 4 + S.t * 1.5 + p[0] * 0.004) % 4);
        const x = w.x + p[0], y = w.y + p[1];
        c.drawImage(sp.cv, tilt * d, ci * d, d, d, x - r * 1.05, y - r * 1.05 * Math.max(0.15, flipW), r * 2.1, r * 2.1 * Math.max(0.15, flipW));
      }
      // glints
      for (let j = 0; j < 3; j++) {
        const p = pts[Math.floor(U.hash(j * 9.1 + i + Math.floor(S.t * 3)) * pts.length)]; if (!p) continue;
        const g = Math.sin((S.t * 3 % 1) * Math.PI);
        P.sparkle(c, w.x + p[0], w.y + p[1], r * 3.2 * g, "rgba(255,255,255,0.95)", 0.4);
      }
      c.restore();
    });
    const a = U.outCubic(U.inv(0.2, 0.6, lt)) * out;
    c.globalAlpha = a;
    P.meta(c, "✦ HAND-SEWN REVERSIBLE SEQUINS ✦", 540, lay.top - 24, 20, C.ink, "center", 5);
    c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
