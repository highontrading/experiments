// Dimension Lines: architectural dimensioning draws itself around him: dashed extension lines, slashed ticks, values that
// count up in the gaps (height in champagne), plus a drawing title block, then everything retracts.
FX.def("rd_dimension-lines", {
  name: "Dimension Lines", cat: "data",
  desc: "Architectural dimension lines draw themselves around him: dashed extension lines, slashed ticks and values that count up, height, shoulder span and head, with a drawing title block.",
  use: "Fits, sizing, 'built different' or design-process beats: anything that treats the look like a drawing.",
  needs: ["head"],
  params: { height: 184, span: 58, head: 24, unit: "cm" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -18, -0.5], ["pv-tick", 0.12, -22, -0.5], ["pv-tick2", 0.2, -22, 0.2], ["pv-tick", 0.3, -23, 0.5], ["pv-pop", 0.5, -21, -0.5], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const tb = el("div", "abs", L.OV);
    tb.style.cssText = "left:700px;top:392px;width:308px;border:1px solid rgba(242,237,227,.55);font:500 18px/1 var(--mono);letter-spacing:.2em;color:var(--ivory);text-transform:uppercase;";
    tb.innerHTML = `<div style="padding:12px 14px;border-bottom:1px solid rgba(242,237,227,.35);display:flex;justify-content:space-between"><span>Elevation A</span><span style="color:var(--muted)">Front</span></div>
      <div style="display:flex"><div style="flex:1;padding:12px 14px;border-right:1px solid rgba(242,237,227,.35)"><span style="color:var(--muted)">Scale</span><br><br>1:10</div>
      <div style="flex:1;padding:12px 14px"><span style="color:var(--muted)">Dwg</span><br><br>RN-06</div></div>`;
    return { tb };
  },
  frame(k, L, s) {
    const c = L.cf, lt = k.lt;
    const [hx, ht, hw, hc] = k.head;
    const ex = k.out(0.2, iCubic);
    const live = 1 - ex;
    const IV = "rgba(242,237,227,", CH = "#E6CF9F";
    c.save();
    c.shadowColor = "rgba(20,0,4,.65)"; c.shadowBlur = 5; c.shadowOffsetY = 1;
    const tick = (x, y, a, col) => { c.strokeStyle = col; c.lineWidth = 2.4; c.globalAlpha = a;
      c.beginPath(); c.moveTo(x - 9, y + 9); c.lineTo(x + 9, y - 9); c.stroke(); c.globalAlpha = 1; };
    const ext = (x0, y0, x1, y1, p) => { c.setLineDash([6, 7]); c.lineWidth = 1.2; c.strokeStyle = IV + (0.6 * live) + ")";
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); c.stroke(); c.setLineDash([]); };
    // a dimension: line from A to B along an axis, drawn out from the middle, with a gap for the label
    const dim = (ax, ay, bx, by, p, gap, col) => {
      const mx = (ax + bx) / 2, my = (ay + by) / 2, len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      const half = len / 2 * p;
      c.strokeStyle = col; c.lineWidth = 2; c.globalAlpha = live;
      c.beginPath();
      if (half > gap / 2) {
        c.moveTo(mx - ux * half, my - uy * half); c.lineTo(mx - ux * gap / 2, my - uy * gap / 2);
        c.moveTo(mx + ux * gap / 2, my + uy * gap / 2); c.lineTo(mx + ux * half, my + uy * half);
      }
      c.stroke(); c.globalAlpha = 1;
      if (p > 0.98) { tick(ax, ay, live, col); tick(bx, by, live, col); }
    };
    const label = (txt0, x, y, rot, p, size, col, italic) => {
      if (p <= 0) return;
      c.save(); c.translate(x, y); c.rotate(rot);
      c.globalAlpha = oCubic(clamp(p * 2)) * live;
      c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = italic ? `italic 400 ${size}px Serif` : `500 ${size}px Mono`;
      c.fillText(txt0, 0, (1 - oCubic(clamp(p * 2))) * 10);
      c.restore();
    };
    // 1. height (champagne, the hero value)
    const top = ht, bot = 1898, X = 150;
    const e1 = oQuint(clamp(lt / 0.22)), p1 = oExpo(clamp((lt - 0.06) / 0.4));
    ext(hx - hw - 10, top, X - 22, top, e1);
    ext(390, bot, X - 22, bot, e1);
    dim(X, top, X, bot, p1, 200, CH);
    const hv = Math.round(184 * oCubic(clamp((lt - 0.08) / 0.5)));
    label(`${hv} cm`, X, (top + bot) / 2, -Math.PI / 2, clamp((lt - 0.1) / 0.3), 54, CH, true);
    // 2. shoulder span, below the hands, ivory
    const Y = 1482, xl = 282, xr = 862;
    const e2 = oQuint(clamp((lt - 0.1) / 0.22)), p2 = oExpo(clamp((lt - 0.14) / 0.38));
    ext(xl, 958, xl, Y + 22, e2); ext(xr, 940, xr, Y + 22, e2);
    dim(xl, Y, xr, Y, p2, 150, IV + "1)");
    const sv = Math.round(58 * oCubic(clamp((lt - 0.16) / 0.45)));
    label(`${sv} cm`, (xl + xr) / 2, Y, 0, clamp((lt - 0.18) / 0.3), 40, "#F2EDE3", true);
    // 3. head, small, to the right of the face
    const HX = hx - hw - 84;
    const e3 = oQuint(clamp((lt - 0.2) / 0.2)), p3 = oExpo(clamp((lt - 0.24) / 0.32));
    ext(hx - hw * 0.75, hc, HX - 18, hc, e3);
    dim(HX, top, HX, hc, p3, 0, IV + ".9)");
    label(`${Math.round(24 * oCubic(clamp((lt - 0.26) / 0.4)))}`, HX - 30, (top + hc) / 2, -Math.PI / 2, clamp((lt - 0.28) / 0.3), 24, "rgba(242,237,227,.9)", false);
    // small datum dot at the crown
    const dp = spring(lt - 0.3, 0.5, 16);
    if (dp > 0) { c.globalAlpha = live; c.fillStyle = CH; c.beginPath(); c.arc(hx, top, 6 * Math.max(0, dp), 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
    c.restore();
    const ta = k.env(0.3, 0.2, oExpo) * clamp((lt - 0.16) / 0.2);
    fx(s.tb, ta, 0, `translateY(${((1 - ta) * -14).toFixed(1)}px)`);
    // a slow, steady push like a drafting camera
    L.cam({ s: 1 + 0.015 * ioSine(k.p) });
  },
});
