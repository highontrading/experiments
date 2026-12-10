// Bubble Graffiti: a pastel graffiti piece is sprayed onto the studio wall behind the speaker:
// puffy bubble letters with mint outlines, chocolate 3D drop, white highlights, overspray and drips.
VFX.style({
  id: "pbp-bubble-graffiti", name: "Bubble Graffiti", bg: "blush-pink", family: "reveal", collection: "poster",
  fonts: ["Rubik Bubbles", "Permanent Marker", "Inter"],
  desc: "Each word is sprayed onto the wall behind the speaker as a puffy pastel graffiti piece: bubblegum fill, mint outline, chocolate 3D drop, white shine marks, soft overspray and little paint drips.",
  use: "Street, music, youth culture and loud, fun announcements.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Rubik Bubbles", 400);
    const o = { font: F, upper: true, strip: true, max: 230, min: 50, lh: 0.95, gap: 0.12 };
    const cl = Math.round(U.clamp(S.body.x0 - 70, 150, 300) / 30) * 30, cr = Math.round(U.clamp(1010 - S.body.x1, 150, 300) / 30) * 30;
    const lay = P.cache(`bg-lay|${P.key(S)}|${cl}|${cr}`, () => {
      // a big piece across the top, then throw-ups in the two wall columns beside him
      const n = S.words.length;
      let na = Math.min(n, Math.max(1, Math.ceil(n * 0.35)));
      const A = P.layout(c, S.words.slice(0, na), { ...o, top: 290, maxH: 320, maxW: 1010, maxLines: 2, valign: "middle" });
      const rest = S.words.slice(na), half = Math.ceil(rest.length / 2);
      const col = { ...o, max: 150, maxH: 820, top: 640, valign: "top", lh: 1.0 };
      const L = rest.length ? P.layout(c, rest.slice(0, half), { ...col, maxW: cl, cx: 60 + cl / 2 }) : null;
      const R = rest.length > half ? P.layout(c, rest.slice(half), { ...col, maxW: cr, cx: 1020 - cr / 2 }) : null;
      return { items: A.items.concat(L ? L.items : [], R ? R.items : []) };
    });
    const sprayIn = (w, i) => {
      const t = lt - w.t0 + 0.05; if (t <= 0) return;
      const p = U.clamp(t / 0.32);
      const mk = P.mask(w.txt, F(w.size), Math.round(w.size * 0.3));
      const key = `bg|${w.txt}|${w.size}`;
      const ol = P.dilate(key, mk, Math.max(4, Math.round(w.size * 0.06)), "#7fd9b4");
      const sh = P.shadow(key + "o", ol, Math.round(w.size * 0.09), "rgba(255,110,170,1)");
      const fillCol = w.emph ? "#ffd45e" : ["#ff7ab8", "#c7a8ff", "#ff9e7a"][i % 3];
      const body = P.cache(key + "|" + fillCol, () => {
        const cv = P.canvas(mk.w, mk.h), g = cv.getContext("2d");
        g.drawImage(mk.cv, 0, 0); g.globalCompositeOperation = "source-in";
        const gr = g.createLinearGradient(0, 0, 0, mk.h); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, fillCol); gr.addColorStop(1, P.mix(fillCol, "#8a1f4f", 0.3)); g.fillStyle = gr; g.fillRect(0, 0, mk.w, mk.h);
        // shine dashes
        g.globalCompositeOperation = "source-atop"; g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineCap = "round"; g.lineWidth = Math.max(3, w.size * 0.035);
        for (let x = mk.w * 0.1; x < mk.w * 0.9; x += w.size * 0.55) { g.beginPath(); g.moveTo(x, mk.h * 0.3); g.lineTo(x + w.size * 0.12, mk.h * 0.27); g.stroke(); }
        return { cv, ox: mk.ox, oy: mk.oy };
      });
      const x0 = w.x + ol.ox;
      c.save(); c.beginPath(); c.rect(x0 - 40, w.y - w.size * 1.6, (ol.w + 80) * p, w.size * 3); c.clip();
      c.globalAlpha = out * 0.55; c.drawImage(sh.cv, w.x + sh.ox, w.y + sh.oy);               // pink overspray glow
      c.globalAlpha = out;
      c.save(); c.globalCompositeOperation = "source-over"; c.filter = "brightness(0.35) sepia(1) saturate(2) hue-rotate(-20deg)";
      c.drawImage(ol.cv, w.x + ol.ox + w.size * 0.07, w.y + ol.oy + w.size * 0.09); c.restore();   // chocolate 3D drop
      c.drawImage(ol.cv, w.x + ol.ox, w.y + ol.oy);
      c.drawImage(body.cv, w.x + body.ox, w.y + body.oy);
      // drips from the outline
      c.fillStyle = "#7fd9b4";
      for (let j = 0; j < 3; j++) { const dx = w.x + w.width * (0.2 + 0.3 * j + 0.1 * U.hash(i + j)), L = w.size * 0.25 * U.hash(i * 3 + j) * U.clamp((t - 0.3) / 1.2); if (L > 1) { c.fillRect(dx - 2.5, w.y + w.size * 0.05, 5, L); c.beginPath(); c.arc(dx, w.y + w.size * 0.05 + L, 4, 0, Math.PI * 2); c.fill(); } }
      c.restore();
    };
    lay.items.forEach((w, i) => sprayIn(w, i));
    S.person(c);
    const a = U.outCubic(U.inv(0.3, 0.8, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.choc; c.font = U.font(38, "Permanent Marker", 400); c.save(); c.translate(70, 1490); c.rotate(-0.05); c.fillText("— sprayed live", 0, 0); c.restore(); c.globalAlpha = 1;
    P.grain(c, S, 0.06);
  },
});
