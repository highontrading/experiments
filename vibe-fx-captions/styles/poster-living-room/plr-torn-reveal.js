// Torn Reveal: a printed poster covers the room and is torn open around him; the line is printed big on the paper above.
VFX.style({
  id: "plr-torn-reveal", name: "Torn Reveal", bg: "living-room", collection: "poster", family: "person",
  fonts: ["Archivo Black", "Instrument Serif", "Courier Prime"],
  desc: "A cream poster is pasted over the whole room and ripped open in his exact silhouette, with a white fibrous torn edge and a shadow falling onto him, while the line prints across the paper above his head in heavy black type.",
  use: "Big reveals, 'breaking through' moments, launches and announcements.",
  needs: ["cut"],
  assets: PLR.A("paper.jpg", "crumple.jpg", "wear.png", "grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("tr" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 4, fill: true, maxW: 940, maxH: 560, maxSize: 200, lh: 0.94, gap: 0.2,
      txt: w => w.emph ? P.bare(w.w).toLowerCase() : w.w.toUpperCase(),
      font: (s, w) => w.emph ? U.font(s * 1.15, "Instrument Serif", 400, "italic") : U.font(s, "Archivo Black", 400),
    }));
    // poster paper
    const Pp = U.layer("plr-tr"); const g = Pp.c;
    g.fillStyle = "#eee3cb"; g.fillRect(0, 0, 1080, 1920);
    const pt = P.img(S, "paper.jpg"), cr = P.img(S, "crumple.jpg");
    if (pt) { g.globalCompositeOperation = "multiply"; g.fillStyle = P.pat(g, pt, 1.4); g.fillRect(0, 0, 1080, 1920); }
    if (cr) { g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.35; g.fillStyle = P.pat(g, cr, 1.6); g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1; }
    g.globalCompositeOperation = "source-over";
    // printed type
    const top = 300;
    let k = 0;
    L.lines.forEach(ln => {
      const lx = 540 - ln.width / 2;
      ln.items.forEach(it => {
        const w = it.w; k++;
        const p = P.show(w, S.lt, 0.16); if (p <= 0) return;
        g.save(); g.globalAlpha = U.clamp(p * 2); g.font = it.f; g.fillStyle = w.emph ? "#d8432a" : "#191512";
        g.globalCompositeOperation = "multiply"; g.fillText(it.t, lx + it.x, top + ln.y); g.restore();
      });
    });
    g.fillStyle = "#191512"; g.font = U.font(20, "Courier Prime", 700); g.letterSpacing = "5px";
    g.save(); g.translate(1040, 1500); g.rotate(-Math.PI / 2); g.fillText("POSTED NO BILLS · LIVING ROOM · 07", 0, 0); g.restore(); g.letterSpacing = "0px";
    // tear masks at half resolution: dilate the matte with a wobbly ring of offsets
    const m = S.matte;
    const tear = U.inv(0.0, 0.55, S.lt);
    if (m && tear > 0) {
      const mk = (key, r) => {
        const M = U.layer(key, 540, 960); const q = M.c;
        for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2 + U.hash(i + r) * 0.3, rr = r * (0.35 + 1.3 * U.hash(i * 3.1 + r)); q.drawImage(m, Math.cos(an) * rr / 2, Math.sin(an) * rr / 2, 540, 960); }
        q.drawImage(m, 0, 0, 540, 960);
        return M.cv;
      };
      const big = mk("plr-tr-b", 50), small = mk("plr-tr-s", 24);
      // tint the big mask white -> the torn fibrous rim on the paper
      const R = U.layer("plr-tr-r", 540, 960).c; R.drawImage(big, 0, 0); R.globalCompositeOperation = "source-in"; R.fillStyle = "#faf6ec"; R.fillRect(0, 0, 540, 960);
      const wr = P.img(S, "wear.png"); if (wr) P.erode(R, wr, 0.9, 0.6, 0, 0);
      // tear opens downward from his head
      const cy = S.head.y0 - 40, reach = cy + (1980 - cy) * U.outCubic(tear);
      g.save(); g.beginPath(); g.rect(0, 0, 1080, reach); g.clip();
      g.drawImage(R.canvas, 0, 0, 1080, 1920);
      g.globalCompositeOperation = "destination-out"; g.drawImage(small, 0, 0, 1080, 1920);
      g.restore();
    }
    c.save(); c.globalAlpha = out;
    P.shadow(c, 26, 0.6, 10, 4); c.drawImage(Pp.cv, 0, 0); P.noShadow(c);
    c.restore();
    P.grain(c, S, 0.09);
  },
});
