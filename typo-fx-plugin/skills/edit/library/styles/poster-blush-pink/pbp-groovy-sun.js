// Groovy Sunburst: a 70s poster. Butter-and-cherry sunburst rays fan out behind the speaker, the
// first words arc over his head like a rainbow and the rest bulge below in layered outline type.
VFX.style({
  id: "pbp-groovy-sun", name: "Groovy Sunburst", bg: "blush-pink", family: "layout", collection: "poster",
  fonts: ["Sigmar", "Inter"],
  desc: "A 70s poster: cherry, butter and cream sunburst rays fan out behind the speaker, the opening words arc over his head like a rainbow and the rest bulge in below with stacked retro outlines.",
  use: "Feel-good, nostalgic and summer content, or any upbeat hook.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const F = s => U.font(s, "Sigmar", 400);
    const n0 = Math.min(3, Math.max(1, Math.round(S.words.length / 4)));
    const arcW = S.words.slice(0, n0), rest = S.words.slice(n0);
    const lay = P.cache(`gsun-lay|${P.key(S)}`, () => P.layout(c, rest.length ? rest : arcW, { font: F, upper: true, strip: true, maxW: 960, maxH: 700, max: 190, min: 50, lh: 1.12, gap: 0.3, top: 760, valign: "middle" }));
    const hx = S.head.cx, hy = S.head.cy + 60;
    // sunburst rays behind him
    const ra = U.outCubic(U.inv(0, 0.6, lt));
    c.save(); c.globalAlpha = out * ra; c.translate(hx, hy); c.rotate(S.t * 0.05);
    const rays = 18, cols = ["#ffd45e", "#f7a3b6", "#e2223e", "#fff1dc"];
    for (let i = 0; i < rays; i++) {
      const a0 = i / rays * Math.PI * 2, a1 = a0 + Math.PI / rays;
      c.fillStyle = cols[i % 4]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1500 * ra, a0, a1); c.closePath(); c.fill();
    }
    c.globalCompositeOperation = "multiply"; const rg = c.createRadialGradient(0, 0, 50, 0, 0, 1300); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(1, "rgba(220,170,170,1)"); c.fillStyle = rg; c.fillRect(-1500, -1500, 3000, 3000);
    c.restore();
    // keep the studio light on the rays
    c.save(); c.globalAlpha = 0.25 * out; c.globalCompositeOperation = "soft-light"; c.drawImage(S.footage, 0, 0); c.restore();
    S.person(c);
    // layered retro type: cream face, cherry stroke, chocolate drop
    const groovy = (txt, size, x, y, rot, sx, k) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx * k, k); c.font = F(size); c.textAlign = "center"; c.lineJoin = "round";
      c.globalAlpha = out * U.clamp(k * 2);
      c.fillStyle = C.choc; c.strokeStyle = C.choc; c.lineWidth = size * 0.2; c.strokeText(txt, size * 0.06, size * 0.08); c.fillText(txt, size * 0.06, size * 0.08);
      c.strokeStyle = C.cherry; c.lineWidth = size * 0.2; c.strokeText(txt, 0, 0);
      c.strokeStyle = "#ffd45e"; c.lineWidth = size * 0.09; c.strokeText(txt, 0, 0);
      c.fillStyle = "#fff4e4"; c.fillText(txt, 0, 0);
      c.restore();
    };
    // rainbow arc over the head
    const arcTxt = arcW.map(w => P.bare(w.w).toUpperCase() || w.w).join(" ");
    const R = 470, asz = Math.min(130, (Math.PI * 0.75 * R) / Math.max(4, arcTxt.length * 0.82));
    c.font = F(asz);
    let tot = 0; const cw = [...arcTxt].map(ch => { const v = c.measureText(ch).width; tot += v; return v; });
    let acc = -tot / 2; const acx = 540, acy = Math.max(S.head.y0 + R - 10, 330 + R + asz * 0.75);
    [...arcTxt].forEach((ch, j) => {
      const wi = Math.min(arcW.length - 1, arcTxt.slice(0, j).split(" ").length - 1);
      const k = U.outBack(P.k(arcW[wi], lt, 0.3), 2);
      const a = (acc + cw[j] / 2) / R - Math.PI / 2; acc += cw[j];
      if (k > 0 && ch !== " ") groovy(ch, asz, acx + Math.cos(a) * R, acy + Math.sin(a) * R, a + Math.PI / 2, 1, k);
    });
    // bulging lines below
    if (rest.length) lay.items.forEach((w, i) => {
      const k = U.outBack(P.k(w, lt, 0.3), 2); if (k <= 0) return;
      const ln = lay.lines[w.line], u = (w.x + w.width / 2 - 540) / 540;
      groovy(w.txt, w.size, w.x + w.width / 2, w.y + (1 - u * u) * 18 * (w.line % 2 ? -1 : 1), u * 0.08, 1 + 0.06 * (1 - u * u), k);
    });
    P.grain(c, S, 0.08);
  },
});
