// Glass Vitrine: a museum glass hood drops over him and the chair, lands on the floor with a soft contact shadow,
// reflections glide across the panes and a gallery label slides in; then the hood lifts away.
FX.def("sc_glass-vitrine", {
  name: "Glass Vitrine", cat: "person",
  desc: "A museum glass vitrine drops over him and the walnut chair, lands on the floor with a soft contact shadow, slow reflections glide across the panes and a gallery wall label slides in beside him.",
  use: "Openers, 'collector's item' moments, fashion or product reels where the person should feel displayed like a precious exhibit.",
  needs: ["head"],
  params: { no: "EXHIBIT N° 01", title: "The Sitter", meta: "2026 · Walnut, linen, cotton" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, 0], ["pv-thump", 0.2, -12, 0], ["pv-glass", 0.24, -17, -0.2], ["pv-pop2", 0.36, -21, -0.4], ["pv-shimmer", 0.5, -23, 0.2], ["pv-reverse", 1.0, -20, 0]],
  setup(L) {
    const P = this.params;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:92px;top:470px;width:330px;padding:26px 28px 24px;background:linear-gradient(180deg,#FBFCFC,#EEF2F3);border-radius:6px;" +
      "box-shadow:0 22px 50px rgba(38,56,70,.24),0 4px 12px rgba(38,56,70,.14);color:var(--ink);transform-origin:0 0;";
    lab.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.62)"><span class="dot" style="width:9px;height:9px"></span>${P.no}</div>
      <div style="height:1px;background:rgba(18,24,32,.16);margin:18px 0 16px"></div>
      <div class="serif" style="font-size:64px;line-height:1;letter-spacing:-.01em">${P.title.split(" ")[0]} <i>${P.title.split(" ").slice(1).join(" ")}</i></div>
      <div style="font:600 21px var(--sans);color:rgba(18,24,32,.7);margin-top:14px;letter-spacing:.01em">${P.meta}</div>`;
    return { lab };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // drop (gravity) + a small settle bounce; lift on exit
    const FALL = 0.2;
    let off;
    if (lt < FALL) off = -1250 * (1 - iCubic(clamp(lt / FALL)));
    else off = -Math.abs(Math.sin((lt - FALL) * 22)) * 16 * Math.exp(-(lt - FALL) * 9);
    const ex = clamp((lt - (d - 0.22)) / 0.2);
    L.cut(true);
    off -= iCubic(ex) * 1350;
    const landed = lt >= FALL ? Math.exp(-(lt - FALL) * 12) : 0;
    L.cam({ y: landed * 7 * Math.sin((lt - FALL) * 40) * (lt >= FALL ? 1 : 0) });
    const vis0 = clamp(lt / 0.04) * (1 - clamp((ex - 0.8) / 0.2));
    // seat him fully inside the case: while it is down, the empty plate replaces the footage and the man + chair
    // cut-out is set 2.6 % smaller from his head, so the standing sandal lands above the front lip (y < 1598)
    const SQ = 0.026 * ioCubic(clamp((lt - 0.06) / 0.16)) * (1 - ioCubic(clamp((lt - (d - 0.24)) / 0.14)));
    if (SQ > 0.0005) {
      L.plate(true); L.video({ hide: true });
      // scale about (600, 520): the cut-out's own origin is its centre (540, 960)
      L.cut(true, { transform: `translate(${(SQ * 60).toFixed(2)}px,${(SQ * -440).toFixed(2)}px) scale(${(1 - SQ).toFixed(4)})` });
      const fy = (y) => 520 + (y - 520) * (1 - SQ), fxp = (x) => 600 + (x - 600) * (1 - SQ);
      const sb = L.cb; sb.save();
      [[300, 1608, 96, 13, .46], [432, 1578, 26, 7, .42], [640, 1580, 28, 7, .46], [828, 1508, 24, 6, .4], [566, 1472, 20, 5, .3], [600, 1560, 280, 44, .14]].forEach(([x, y, rx, ry, a]) => {
        const X = fxp(x), Y = fy(y), g = sb.createRadialGradient(X, Y, 1, X, Y, rx);
        g.addColorStop(0, `rgba(38,56,70,${a})`); g.addColorStop(1, "rgba(38,56,70,0)");
        sb.fillStyle = g; sb.save(); sb.translate(X, Y); sb.scale(1, ry / rx); sb.beginPath(); sb.arc(0, 0, rx, 0, 7); sb.fill(); sb.restore(); });
      sb.restore();
    }
    if (vis0 <= 0) { s.lab.style.display = "none"; return; }

    // geometry: front face F, back face B (perspective toward the camera's vanishing point)
    const FX0 = 96, FX1 = 912, FY0 = 418, FY1 = 1598, VX = 524, VY = 1190, SC = 0.87;
    const bx = (x) => VX + (x - VX) * SC, by = (y) => VY + (y - VY) * SC;
    const o = off;
    const Fc = [[FX0, FY0 + o], [FX1, FY0 + o], [FX1, FY1 + o], [FX0, FY1 + o]];
    const Bc = [[bx(FX0), by(FY0) + o * SC], [bx(FX1), by(FY0) + o * SC], [bx(FX1), by(FY1) + o * SC], [bx(FX0), by(FY1) + o * SC]];
    const c = L.cf, b = L.cb;

    // ---- contact shadow on the floor (only once near the floor)
    const near = clamp(1 - Math.abs(o) / 260);
    if (near > 0.01) {
      b.save(); b.globalAlpha = near * vis0;
      const g = b.createRadialGradient(VX, FY1 - 6, 10, VX, FY1 - 6, 470);
      g.addColorStop(0, "rgba(38,56,70,.30)"); g.addColorStop(.6, "rgba(38,56,70,.12)"); g.addColorStop(1, "rgba(38,56,70,0)");
      b.fillStyle = g; b.beginPath(); b.ellipse(VX + 20, FY1 - 8, 470, 34, 0, 0, Math.PI * 2); b.fill();
      b.restore();
    }
    // ---- back face + receding edges (behind him)
    b.save(); b.globalAlpha = vis0;
    const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    // back pane faint tint
    poly(b, Bc); b.fillStyle = "rgba(240,246,248,.10)"; b.fill();
    b.lineWidth = 2; b.strokeStyle = "rgba(255,255,255,.55)"; b.stroke();
    b.lineWidth = 1; b.strokeStyle = "rgba(39,50,60,.22)"; poly(b, Bc.map(p => [p[0] + 1.5, p[1] + 1.5])); b.stroke();
    // floor face of the hood (between back bottom and front bottom): faint glass reflection of the floor
    poly(b, [Bc[3], Bc[2], Fc[2], Fc[3]]);
    const gf = b.createLinearGradient(0, Bc[3][1], 0, Fc[3][1]); gf.addColorStop(0, "rgba(255,255,255,.0)"); gf.addColorStop(1, "rgba(255,255,255,.10)");
    b.fillStyle = gf; b.fill();
    // receding edges
    b.lineWidth = 2; b.strokeStyle = "rgba(255,255,255,.6)";
    for (let i = 0; i < 4; i++) { b.beginPath(); b.moveTo(Bc[i][0], Bc[i][1]); b.lineTo(Fc[i][0], Fc[i][1]); b.stroke(); }
    b.restore();

    // ---- front pane (in front of him)
    c.save(); c.globalAlpha = vis0;
    // top face seen from below: frosted strip
    poly(c, [Fc[0], Fc[1], Bc[1], Bc[0]]);
    const gt = c.createLinearGradient(0, Fc[0][1], 0, Bc[0][1]); gt.addColorStop(0, "rgba(250,252,252,.42)"); gt.addColorStop(1, "rgba(220,230,236,.18)");
    c.fillStyle = gt; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "rgba(255,255,255,.7)"; c.stroke();
    // front glass tint: brighter at the left (key light side)
    poly(c, Fc);
    const gp = c.createLinearGradient(FX0, 0, FX1, 0);
    gp.addColorStop(0, "rgba(255,255,255,.16)"); gp.addColorStop(.35, "rgba(255,255,255,.05)"); gp.addColorStop(1, "rgba(214,226,232,.08)");
    c.fillStyle = gp; c.fill();
    // reflections: two soft diagonal bands gliding left -> right, clipped to the pane
    c.save(); poly(c, Fc); c.clip();
    const rp = ioSine(clamp((lt - 0.16) / 0.95));
    [[0, 150, .30], [210, 60, .38], [330, 26, .30]].forEach(([dx, w, a]) => {
      const x = lerp(-420, 1180, rp) + dx;
      c.save(); c.translate(x, FY0 + o); c.transform(1, 0, -0.42, 1, 0, 0);
      const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g; c.fillRect(-w / 2, 0, w, FY1 - FY0); c.restore();
    });
    // a vertical specular line near the left edge
    const gl = c.createLinearGradient(FX0, 0, FX0 + 40, 0); gl.addColorStop(0, "rgba(255,255,255,.55)"); gl.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gl; c.fillRect(FX0, FY0 + o, 40, FY1 - FY0);
    c.restore();
    // pane edges: white hairline + graphite inner line (reads on the pale backdrop)
    poly(c, Fc); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke();
    poly(c, Fc.map((p, i) => [p[0] + (i === 0 || i === 3 ? 3 : -3), p[1] + (i < 2 ? 3 : -3)])); c.lineWidth = 1; c.strokeStyle = "rgba(39,50,60,.34)"; c.stroke();
    // metal rim: thin graphite cap at the top, base band at the floor
    const rim = (y, h, c = L.cf) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#3C4B57"); g.addColorStop(.45, "#1B232C"); g.addColorStop(1, "#27323C");
      c.fillStyle = g; c.fillRect(FX0 - 4, y, FX1 - FX0 + 8, h);
      c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(FX0 - 4, y, FX1 - FX0 + 8, 1.5); };
    rim(FY0 + o - 6, 12);
    c.restore();
    // plinth: the back/side base band sits behind him; the FRONT lip is drawn in front of the cut-out so his
    // standing sandal reads inside the case (a low glass-and-graphite lip with a cool contact shadow)
    b.save(); b.globalAlpha = vis0;
    const bb = (y0, y1, x0, x1, ctx) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#3C4B57"); g.addColorStop(.35, "#1B232C"); g.addColorStop(1, "#27323C");
      ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(x0, y0, x1 - x0, 1.5); };
    bb(Bc[3][1] - 12, Bc[3][1], Bc[3][0], Bc[2][0], b);
    b.restore();
    const c2 = L.cf; c2.save(); c2.globalAlpha = vis0;
    const yL = FY1 + o;
    // frosted lower band of the front pane (the foot sits behind it)
    const fg = c2.createLinearGradient(0, yL - 70, 0, yL - 12); fg.addColorStop(0, "rgba(240,246,248,0)"); fg.addColorStop(1, "rgba(240,246,248,.42)");
    c2.fillStyle = fg; c2.fillRect(FX0, yL - 70, FX1 - FX0, 58);
    // the lip: glass edge + graphite cap, with a soft cool shadow tight under it
    const sh = c2.createLinearGradient(0, yL - 4, 0, yL + 2); sh.addColorStop(0, "rgba(38,56,70,.32)"); sh.addColorStop(1, "rgba(38,56,70,0)");
    c2.fillStyle = sh; c2.fillRect(FX0 - 6, yL - 4, FX1 - FX0 + 12, 6);
    bb(yL - 14, yL - 2, FX0 - 6, FX1 + 6, c2);
    c2.fillStyle = "rgba(255,255,255,.55)"; c2.fillRect(FX0 - 6, yL - 2, FX1 - FX0 + 12, 1.5);
    c2.restore();

    // ---- gallery label
    const la = spring(lt - 0.32, 0.72, 15), lo = clamp((lt - (d - 0.26)) / 0.14);
    const lv = clamp(la * 1.4) * (1 - iCubic(lo));
    fx(s.lab, lv, (1 - clamp(la * 1.2)) * 6, `translate(${((1 - la) * -40 - iCubic(lo) * 30).toFixed(1)}px,${((1 - la) * 18).toFixed(1)}px)`);
    s.lab.style.display = lt > 0.3 ? "block" : "none";
  },
});
