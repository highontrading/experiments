// Monogram Wall: a house monogram prints itself across the crimson paper behind him, stamp by stamp in a diagonal
// cascade: interlaced RN ciphers, quatrefoils and four-point stars in tone-on-tone oxblood, then a champagne foil glint.
FX.def("rd_monogram-wall", {
  name: "Monogram Wall", cat: "decor",
  desc: "A house monogram prints across the backdrop behind him in a diagonal cascade: interlaced RN ciphers, quatrefoils and stars in tone-on-tone oxblood, caught by a champagne foil glint.",
  use: "Brand moments, luxury drops and 'house style' beats: turns the plain studio wall into monogrammed couture paper.",
  needs: ["cut"],
  params: { letters: "RN" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-tick", 0.08, -23, -0.6], ["pv-tick2", 0.2, -23, -0.2], ["pv-tick", 0.32, -23, 0.2], ["pv-tick2", 0.44, -23, 0.6], ["pv-shimmer", 0.66, -18], ["pv-reverse", 1.28, -21]],
  setup(L) {
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ember);margin-bottom:16px"></div>Maison RN<br><span style="color:var(--muted)">Monogram · tone on tone</span>`;
    return { lab, sp: null };
  },
  frame(k, L, st) {
    L.cut(true);
    if (!st.sp) st.sp = rdMonoSprites();
    const S = st.sp, c = L.cb, lt = k.lt;
    // lattice: half-drop grid on the wall only (below the HUD, above the paper seam)
    const DX = 152, DY = 132, X0 = -10, Y0 = 400, SEAM = 1548;
    const items = [];
    for (let j = 0; j * DY + Y0 < SEAM + 40; j++) for (let i = 0; i * DX + X0 < 1120; i++) {
      const off = j % 2 ? DX / 2 : 0;
      items.push({ x: X0 + i * DX + off, y: Y0 + j * DY, t: (i + j) % 2 ? "B" : "A" });
      items.push({ x: X0 + i * DX + off + DX / 2, y: Y0 + j * DY + DY / 2, t: "C" });
    }
    const ex = clamp((lt - (k.d - 0.28)) / 0.28);
    const glint = clamp((lt - 0.62) / 0.6);
    c.save();
    // soft fade at the top edge so the print never fights the HUD, and stop at the seam
    c.beginPath(); c.rect(0, 360, 1080, SEAM - 360); c.clip();
    for (const it of items) {
      const d = (it.x / 1080) * 0.55 + ((it.y - Y0) / (SEAM - Y0)) * 0.45;   // diagonal order
      const t0 = 0.04 + d * 0.5;
      const p = clamp((lt - t0) / 0.14);
      if (p <= 0) continue;
      const e = oExpo(p);
      const out = clamp((ex - d * 0.5) / 0.5);
      const a = e * (1 - oCubic(out)) * clamp((it.y - 362) / 60);
      if (a <= 0.003) continue;
      const sc = (1.35 - 0.35 * e) * (1 - 0.15 * out);
      const spr = S[it.t];
      c.globalAlpha = a;
      const w = spr.ink.width * sc, h = spr.ink.height * sc;
      c.drawImage(spr.ink, it.x - w / 2, it.y - h / 2, w, h);
      // champagne foil catching a diagonal band of light
      const band = Math.exp(-Math.pow(((it.x + it.y * 0.6) / 2000 - lerp(-0.25, 1.25, ioSine(glint))) / 0.15, 2));
      if (band > 0.02 && glint > 0 && glint < 1) {
        c.globalAlpha = a * band * 0.8;
        c.drawImage(spr.foil, it.x - w / 2, it.y - h / 2, w, h);
      }
    }
    c.restore();
    c.globalAlpha = 1;
    const la = k.env(0.3, 0.24, oExpo) * clamp((lt - 0.3) / 0.2);
    fx(st.lab, la, 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
  },
});

// sprites, built once on first use (fonts are loaded by then): ink (tone-on-tone) and foil versions of each motif
function rdMonoSprites() {
  const mk = (w, h, draw) => {
    const out = {};
    [["ink", "rgba(34,4,9,.7)", "rgba(34,4,9,.7)"], ["foil", "#EBD7AA", "#E6CF9F"]].forEach(([n, c1, c2]) => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const g = cv.getContext("2d"); g.translate(w / 2, h / 2); draw(g, c1, c2); out[n] = cv; });
    return out;
  };
  const A = mk(110, 110, (g, c1, c2) => {
    // interlaced cipher: roman R over italic N, hairline ring
    g.strokeStyle = c2; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, 44, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(0, 0, 38, 0, Math.PI * 2); g.lineWidth = 0.9; g.stroke();
    g.fillStyle = c1; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "400 54px Serif"; g.fillText("N", 11, 5);
    g.font = "italic 400 58px Serif"; g.fillText("R", -11, -1);
  });
  const B = mk(84, 84, (g, c1) => {
    // quatrefoil with a pierced centre and a diamond heart
    g.fillStyle = c1;
    g.beginPath();
    for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; g.moveTo(Math.cos(an) * 14 + 13, Math.sin(an) * 14); g.arc(Math.cos(an) * 14, Math.sin(an) * 14, 13, 0, Math.PI * 2); }
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";
    g.beginPath(); g.moveTo(0, -5); g.lineTo(5, 0); g.lineTo(0, 5); g.lineTo(-5, 0); g.closePath(); g.fill();
  });
  const C = mk(40, 40, (g, c1) => {
    // four-point star
    g.fillStyle = c1; g.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 3.2 : 13, an = i * Math.PI / 4 - Math.PI / 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
    g.closePath(); g.fill();
  });
  return { A, B, C };
}
