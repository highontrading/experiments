// Rug Unroll: a woven flat-weave rug rolls in and unrolls across the studio floor in perspective, under the chair
// legs and his sandal, with fringe, weave texture and a soft contact shadow; then it rolls back up and away.
FX.def("sc_rug-unroll", {
  name: "Rug Unroll", cat: "decor",
  desc: "A woven oatmeal flat-weave rug with graphite borders and walnut stripes rolls in and unrolls across the studio floor in true perspective, sliding under the chair legs and his sandal with fringe and a soft contact shadow, then rolls back up and away.",
  use: "Interiors, home and lifestyle content, 'setting the scene', or any moment where the set should feel styled and lived-in.",
  needs: ["cut"],
  params: { tag: "Flat-weave wool · 200 × 300" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -21, -0.4], ["paper", 0.08, -18, -0.2], ["pv-thump", 0.5, -19, 0.3], ["pv-pop3", 0.56, -23, 0], ["pv-reverse", 0.82, -20, 0.2], ["paper", 0.86, -21, 0]],
  setup(L) {
    const P = this.params;
    // flat rug texture
    const T = document.createElement("canvas"); T.width = 1000; T.height = 240;
    const g = T.getContext("2d"), r = rng(77);
    g.fillStyle = "#DEDAD0"; g.fillRect(0, 0, 1000, 240);
    // weave: fine vertical warp + horizontal weft noise
    for (let x = 0; x < 1000; x += 3) { g.fillStyle = `rgba(90,80,64,${(0.04 + r() * 0.05).toFixed(3)})`; g.fillRect(x, 0, 1, 240); }
    for (let y = 0; y < 240; y += 2) { g.fillStyle = `rgba(255,255,255,${(r() * 0.12).toFixed(3)})`; g.fillRect(0, y, 1000, 1); }
    // borders (long sides) + end bands
    g.fillStyle = "#27323C"; g.fillRect(0, 0, 1000, 22); g.fillRect(0, 218, 1000, 22);
    g.fillStyle = "#E6E1D6"; g.fillRect(0, 28, 1000, 3); g.fillRect(0, 209, 1000, 3);
    const band = (x) => { g.fillStyle = "#27323C"; g.fillRect(x, 0, 18, 240); g.fillStyle = "#6E4126"; g.fillRect(x + 30, 0, 10, 240); g.fillRect(x + 48, 0, 4, 240); };
    band(40); g.save(); g.translate(1000, 0); g.scale(-1, 1); band(40); g.restore();
    // field: a calm repeating chevron in steel
    g.strokeStyle = "rgba(60,75,87,.38)"; g.lineWidth = 3;
    for (let x = 140; x < 860; x += 48) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 24, 120); g.lineTo(x, 180); g.stroke(); }
    // one copper stripe through the middle
    g.fillStyle = "#B8703F"; g.fillRect(0, 118, 1000, 4);
    // re-apply weave over colours
    for (let x = 0; x < 1000; x += 3) { g.fillStyle = `rgba(0,0,0,${(r() * 0.05).toFixed(3)})`; g.fillRect(x, 0, 1, 240); }
    const tag = el("div", "pill abs", L.OV);
    tag.style.cssText += "left:72px;top:392px;padding:12px 22px;gap:12px;";
    tag.innerHTML = `<i style="width:28px;height:18px;border-radius:4px;background:repeating-linear-gradient(90deg,#27323C 0 3px,#E6E1D6 3px 7px);display:block;box-shadow:inset 0 0 0 1px rgba(18,24,32,.2)"></i><span style="font:500 21px var(--mono);letter-spacing:.14em;color:var(--ink)">${P.tag.toUpperCase()}</span>`;
    return { T, tag };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    // unroll progress U (0..1 across the rug's length), roll entry offset
    const uin = ioCubic(clamp((lt - 0.08) / 0.46)), uout = ioCubic(clamp((lt - (d - 0.36)) / 0.26));
    const U = uin * (1 - uout);
    const slideIn = 1 - oCubic(clamp(lt / 0.12)), slideOut = iCubic(clamp((lt - (d - 0.12)) / 0.12));
    const off = -260 * slideIn - 90 * slideOut;
    const vis0 = 1 - slideOut;
    const YF = 1428, YN = 1594;
    const xl = (v) => lerp(312, 196, v) + off, xr = (v) => lerp(900, 956, v) + off;
    const yv = (v) => lerp(YF, YN, Math.pow(v, 1.15));   // far rows compress (perspective)
    const c = L.cb;
    c.save(); c.globalAlpha = vis0;
    // contact shadow (soft, slightly bigger than the rug, offset away from the key light)
    if (U > 0.01) {
      c.save(); c.filter = "blur(6px)"; c.fillStyle = "rgba(38,56,70,.26)";
      c.beginPath(); c.moveTo(xl(0) + 4, YF + 4); c.lineTo(lerp(xl(0), xr(0), U) + 6, YF + 4); c.lineTo(lerp(xl(1), xr(1), U) + 8, YN + 6); c.lineTo(xl(1) + 4, YN + 6); c.closePath(); c.fill();
      c.restore();
    }
    // rug rows in perspective
    const ROWS = 166;
    for (let i = 0; i < ROWS; i++) {
      const v0 = i / ROWS, v1 = (i + 1) / ROWS;
      const y0 = yv(v0), y1 = yv(v1);
      const L0 = xl(v0), R0 = xr(v0), wx = (R0 - L0) * U;
      if (wx < 1) continue;
      c.drawImage(s.T, 0, v0 * 240, 1000 * U, Math.max(1, (v1 - v0) * 240), L0, y0, wx, y1 - y0 + 0.6);
    }
    // shading: light from screen-left, slight falloff to the right + darker near the camera edge
    if (U > 0.01) {
      c.save();
      c.beginPath(); c.moveTo(xl(0), YF); c.lineTo(lerp(xl(0), xr(0), U), YF); c.lineTo(lerp(xl(1), xr(1), U), YN); c.lineTo(xl(1), YN); c.closePath(); c.clip();
      const gs = c.createLinearGradient(260, 0, 960, 0); gs.addColorStop(0, "rgba(255,255,255,.04)"); gs.addColorStop(1, "rgba(38,56,70,.2)");
      c.fillStyle = gs; c.fillRect(200, YF, 800, YN - YF);
      // depth: the far half sits in the cove's softer, cooler light
      const gd = c.createLinearGradient(0, YF, 0, YN); gd.addColorStop(0, "rgba(120,140,152,.22)"); gd.addColorStop(1, "rgba(120,140,152,0)");
      c.fillStyle = gd; c.fillRect(200, YF, 800, YN - YF);
      c.restore();
      // fringe on the left end
      c.strokeStyle = "rgba(214,206,190,.95)"; c.lineWidth = 1.6;
      for (let i = 0; i <= 26; i++) { const v = i / 26, x = xl(v), y = yv(v); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 1.5); c.stroke(); }
      if (U > 0.98) for (let i = 0; i <= 26; i++) { const v = i / 26, x = xr(v), y = yv(v); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + 1.5); c.stroke(); }
    }
    // the roll itself: a cylinder lying along the rug's width at the unroll front
    if (U < 0.985) {
      const R = lerp(32, 12, U);
      const xa = lerp(xl(0), xr(0), U), xb = lerp(xl(1), xr(1), U);
      const ang = Math.atan2(YN - YF, xb - xa);
      const nx = -Math.sin(ang), ny = Math.cos(ang);    // normal (pointing right/down)
      c.save();
      // roll shadow
      c.filter = "blur(5px)"; c.strokeStyle = "rgba(38,56,70,.35)"; c.lineWidth = R * 2; c.lineCap = "round";
      c.beginPath(); c.moveTo(xa + 10, YF - R * 0.2 + 6); c.lineTo(xb + 12, YN - R * 0.2 + 8); c.stroke(); c.filter = "none";
      const gx = c.createLinearGradient(xa - nx * R, YF - R - ny * R, xa + nx * R, YF - R + ny * R);
      gx.addColorStop(0, "#F1ECE2"); gx.addColorStop(.45, "#D8D1C2"); gx.addColorStop(.85, "#9C9381"); gx.addColorStop(1, "#7A7262");
      c.strokeStyle = gx; c.lineWidth = R * 2;
      c.beginPath(); c.moveTo(xa, YF - R * 0.8); c.lineTo(xb, YN - R * 0.8); c.stroke();
      // border bands visible on the roll ends + spiral at the near end
      c.lineCap = "butt"; c.strokeStyle = "#27323C"; c.lineWidth = R * 2;
      const seg = (f0, f1) => { c.beginPath(); c.moveTo(lerp(xa, xb, f0), lerp(YF, YN, f0) - R * 0.8); c.lineTo(lerp(xa, xb, f1), lerp(YF, YN, f1) - R * 0.8); c.stroke(); };
      seg(0, 0.09); seg(0.91, 1);
      c.fillStyle = "#CFC7B6"; c.beginPath(); c.ellipse(xb, YN - R * 0.8, R * 0.45, R, ang, 0, 7); c.fill();
      c.strokeStyle = "rgba(60,52,40,.5)"; c.lineWidth = 1.2;
      for (let q = 1; q <= 3; q++) { c.beginPath(); c.ellipse(xb, YN - R * 0.8, R * 0.45 * q / 3.4, R * q / 3.4, ang, 0, 7); c.stroke(); }
      c.restore();
    }
    c.restore();
    const ta = clamp((lt - 0.4) / 0.2) * (1 - clamp((lt - (d - 0.3)) / 0.12));
    fx(s.tag, oCubic(ta), (1 - ta) * 5, `translateY(${((1 - oCubic(ta)) * 14).toFixed(1)}px)`);
  },
});
