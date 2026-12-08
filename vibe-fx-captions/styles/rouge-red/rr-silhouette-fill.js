// Silhouette Fill: the speaker becomes a black silhouette packed with the spoken word, repeated row after row.
VFX.style({
  id: "rr-silhouette-fill", name: "Silhouette Fill", bg: "rouge-red", family: "person",
  fonts: ["Anton"],
  desc: "The speaker's body turns into an ink-black silhouette filled edge to edge with the word being spoken, repeated in drifting rows of cream condensed caps.",
  use: "Identity and mindset reels: 'you are what you repeat'; one strong word per beat.",
  needs: ["cut"],
  render(c, S) {
    const K = RR.C, lt = S.lt;
    if (!S.matte) return;
    const act = U.activeIdx(S.words, lt + 0.02);
    const on = U.outCubic(U.inv(0.05, 0.35, lt)) * (1 - U.inCubic(S.outP));
    const L = U.layer("rr-silfill"), g = L.c;
    g.fillStyle = K.ink; g.fillRect(0, 0, S.W, S.H);
    if (act >= 0) {
      const w = S.words[act];
      const tx = w.w.toUpperCase().replace(/[,.;:!?]$/, "");
      const size = 118; g.font = U.font(size, "Anton", 400);
      const cap = RR.cap(g), rowH = cap + 16, tw = g.measureText(tx).width + 34;
      const k = U.outCubic(U.inv(w.t0 - 0.03, w.t0 + 0.2, lt));
      g.textBaseline = "alphabetic";
      const top = S.body.y0 - 40;
      for (let r = 0, y = top; y < S.H + rowH; r++, y += rowH) {
        const dir = r % 2 ? 1 : -1;
        const off = ((lt * 70 * dir + r * 97) % tw + tw) % tw;
        // rows reveal from the centre row outwards
        const rowK = U.clamp(k * 3 - Math.abs(r - 4) * 0.2);
        g.globalAlpha = rowK * (r % 2 ? 0.55 : 1);
        g.fillStyle = r % 3 === 1 ? K.blood : K.cream;
        for (let x = -tw + off; x < S.W; x += tw) g.fillText(tx, x, y + cap);
      }
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = "destination-in"; g.drawImage(S.matte, 0, 0);
    c.save(); c.globalAlpha = on; c.drawImage(L.cv, 0, 0); c.restore();
    // keep the head readable: put the real head back on top, faded in from the neck
    const hy = S.head.y1 + 10;
    const H2 = U.layer("rr-silhead"), h = H2.c;
    h.drawImage(S.personCanvas, 0, 0);
    h.globalCompositeOperation = "destination-in";
    const gr = h.createLinearGradient(0, hy - 30, 0, hy + 20); gr.addColorStop(0, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)");
    h.fillStyle = gr; h.fillRect(0, 0, S.W, S.H);
    c.drawImage(H2.cv, 0, 0);
  },
});
