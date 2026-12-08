// Pearl Type: a script word written in strung pearls; a champagne silk thread draws the word, then pearls slide along it into place.
FX.def("pk_pearl-type", {
  name: "Pearl Type", cat: "text",
  desc: "A champagne silk thread writes a word in flowing script across his legs, then lustrous blush-white pearls led by one coral bead slide along it from a gold clasp and settle into place, a lustre sweep rolling over the strand.",
  use: "Soft, luxurious one-word statements (love, muse, darling): jewellery, gifting, romance and bridal content.",
  needs: [],
  params: { word: "love" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -20], ["pv-typing", 0.12, -26], ["pv-glass", 0.3, -24, -0.3], ["pv-glass", 0.5, -24, 0.3], ["pv-chime", 0.72, -19, 0.4], ["pv-reverse", 0.98, -22]],
  setup(L) {
    // monoline script "love" (baseline y = 0, x-height -100)
    const D = `M 0 -10 C 40 -30 92 -120 92 -182 C 92 -232 50 -232 50 -180 C 50 -110 58 -20 88 -4 C 110 6 130 -10 142 -42
      C 148 -74 156 -98 180 -100 C 212 -102 226 -62 216 -30 C 206 0 168 6 156 -24 C 148 -50 160 -92 182 -98 C 200 -102 220 -96 238 -94
      C 250 -86 256 -24 272 -4 C 286 8 298 -56 308 -90 C 316 -70 330 -58 348 -56
      C 382 -50 404 -76 394 -96 C 384 -112 350 -102 346 -62 C 342 -22 360 2 390 0 C 412 -2 428 -14 446 -30`;
    const S = 1.72, OX = 156, OY = 1452;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    p.setAttribute("d", D); svg.appendChild(p); document.body.appendChild(svg);
    const len0 = p.getTotalLength(), LEN = len0 * S, STEP = 2;
    const pts = [];
    for (let s = 0; s <= LEN + STEP; s += STEP) { const q = p.getPointAtLength(Math.min(len0, s / S)); pts.push([OX + q.x * S, OY + q.y * S]); }
    svg.remove();
    // pearl sprites (pearl + claret contact shadow), drawn once
    const R = 15, SZ = 56;
    const mk = (ember) => { const c = document.createElement("canvas"); c.width = c.height = SZ; const g = c.getContext("2d");
      g.filter = "blur(3px)"; g.fillStyle = "rgba(110,26,49,.38)"; g.beginPath(); g.ellipse(SZ / 2 + 3, SZ / 2 + 6, R * 0.95, R * 0.8, 0, 0, 7); g.fill(); g.filter = "none";
      const gr = g.createRadialGradient(SZ / 2 - 5, SZ / 2 - 6, 1, SZ / 2, SZ / 2, R);
      if (ember) { gr.addColorStop(0, "#FFC2A3"); gr.addColorStop(0.35, "#FF7A45"); gr.addColorStop(0.8, "#FF5A1F"); gr.addColorStop(1, "#B9381A"); }
      else { gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(0.25, "#FFF8F4"); gr.addColorStop(0.62, "#EEDAD6"); gr.addColorStop(0.86, "#CFA9AE"); gr.addColorStop(1, "#A97D88"); }
      g.fillStyle = gr; g.beginPath(); g.arc(SZ / 2, SZ / 2, R, 0, 7); g.fill();
      // iridescent rim + reflected blush from below
      const ir = g.createLinearGradient(0, SZ / 2 - R, 0, SZ / 2 + R);
      ir.addColorStop(0, "rgba(255,255,255,0)"); ir.addColorStop(0.75, "rgba(255,255,255,0)"); ir.addColorStop(1, ember ? "rgba(255,200,160,.5)" : "rgba(246,190,200,.55)");
      g.fillStyle = ir; g.beginPath(); g.arc(SZ / 2, SZ / 2, R, 0, 7); g.fill();
      g.strokeStyle = ember ? "rgba(120,30,10,.35)" : "rgba(110,26,49,.28)"; g.lineWidth = 1; g.beginPath(); g.arc(SZ / 2, SZ / 2, R - 0.5, 0, 7); g.stroke();
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(SZ / 2 - 5, SZ / 2 - 6, 4.2, 2.8, -0.6, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(SZ / 2 + 5, SZ / 2 + 7, 2, 0, 7); g.fill();
      return c; };
    const pearl = mk(false), coral = mk(true);
    const SP = 30.5;
    const N = Math.floor((LEN - 40) / SP);
    // gold clasp at the start
    const clasp = el("div", "abs", L.IF);
    clasp.style.cssText = `left:${pts[0][0] - 22}px;top:${pts[0][1] - 22}px;width:44px;height:44px;`;
    clasp.innerHTML = `<svg width="44" height="44" viewBox="0 0 44 44"><defs><linearGradient id="pt-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E3B8"/><stop offset=".5" stop-color="#B8894A"/><stop offset="1" stop-color="#E2C18A"/></linearGradient></defs>
      <circle cx="22" cy="22" r="13" fill="none" stroke="url(#pt-g)" stroke-width="6"/><circle cx="22" cy="22" r="13" fill="none" stroke="rgba(110,26,49,.35)" stroke-width="1"/></svg>`;
    return { pts, LEN, STEP, pearl, coral, SZ, SP, N, clasp };
  },
  frame(k, L, s) {
    const lt = k.lt, g = L.cf;
    const ex = k.out(0.2, iCubic);
    const at = (d) => s.pts[clamp(Math.round(d / s.STEP), 0, s.pts.length - 1)];
    const lift = ex * -40;
    g.save();
    g.globalAlpha = 1 - ex;
    if (ex > 0.01) g.filter = `blur(${(ex * 6).toFixed(2)}px)`;
    g.translate(0, lift);
    // thread writes the word
    const th = s.LEN * ioCubic(clamp((lt - 0.02) / 0.4));
    if (th > 2) {
      g.beginPath(); const n = Math.floor(th / s.STEP);
      for (let j = 0; j <= n; j++) { const q = s.pts[j]; if (j) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
      g.strokeStyle = "rgba(110,26,49,.22)"; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
      g.save(); g.translate(2, 4); g.stroke(); g.restore();
      g.strokeStyle = "#C9A063"; g.lineWidth = 2.4; g.stroke();
    }
    // the pearl train: led by the coral bead, fed from the clasp, decelerating into place
    const hp = clamp((lt - 0.14) / 0.62);
    const Hd = (s.N - 1) * s.SP * oCubic(hp) + 18 * clamp((lt - 0.1) / 0.06) - 30 * (1 - clamp((lt - 0.1) / 0.06));
    const sweep = (lt - 0.7) / 0.42;               // lustre sweep along the strand during the hold
    for (let i = 0; i < s.N; i++) {
      const d = Hd - (s.N - 1 - i) * s.SP;
      if (d < 0) continue;
      const q = at(d);
      const em = clamp(d / 36);                       // emerging from the clasp
      const sc = 0.4 + 0.6 * oBack(em, 2);
      const img = i === s.N - 1 ? s.coral : s.pearl;
      const sz = s.SZ * sc;
      g.drawImage(img, q[0] - sz / 2, q[1] - sz / 2, sz, sz);
      // lustre: a brief bright bloom as the sweep passes this pearl
      const u = sweep - i / s.N;
      if (u > -0.12 && u < 0.12) { const a = 1 - Math.abs(u) / 0.12;
        g.globalCompositeOperation = "lighter"; const pa = g.globalAlpha; g.globalAlpha = pa * a * 0.55;
        const rg = g.createRadialGradient(q[0] - 3, q[1] - 4, 0, q[0], q[1], 16);
        rg.addColorStop(0, "rgba(255,240,230,1)"); rg.addColorStop(1, "rgba(255,240,230,0)");
        g.fillStyle = rg; g.beginPath(); g.arc(q[0], q[1], 16, 0, 7); g.fill();
        g.globalAlpha = pa; g.globalCompositeOperation = "source-over"; }
    }
    g.restore();
    g.filter = "none"; g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    const ca = spring(lt, 0.6, 18);
    fx(s.clasp, clamp(lt / 0.06) * (1 - ex), ex * 6, `translateY(${lift.toFixed(1)}px) scale(${ca.toFixed(3)})`);
  },
});
