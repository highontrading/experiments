// Radar Ping: a huge half-radar opens from the floor behind him; the sweep arm crosses the wall, finds him
// dead centre and drops a champagne blip on his chest with a contact readout.
FX.def("rd_radar-ping", {
  name: "Radar Ping", cat: "data",
  desc: "A giant ivory half-radar unfolds on the wall behind him from a point on the floor; the sweep arm crosses the room, finds him on the centre bearing and drops a pinging champagne blip with a contact readout.",
  use: "'Found you', targeting, discovery and 'on my radar' lines, or any beat where someone is singled out of the crowd.",
  needs: ["cut", "head"],
  params: { label: "Contact 01", brg: "000°", rng: "6.8 M" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-shimmer", 0.06, -22], ["pv-swipe", 0.2, -24, -0.4], ["pv-chime", 0.53, -15], ["pv-tick2", 0.62, -22, 0.4], ["pv-reverse", 1.02, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:708px;top:440px;padding:16px 22px 16px 20px;border-radius:16px;background:rgba(24,6,9,.62);border:1px solid rgba(242,237,227,.16);" +
      "backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 18px 40px rgba(20,0,4,.45);font:500 20px/1.65 var(--mono);letter-spacing:.16em;color:var(--muted);text-transform:uppercase;white-space:nowrap;";
    card.innerHTML = `<div style="color:var(--ivory);font-weight:700;letter-spacing:.2em"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:12px;vertical-align:2px"></span>${P.label}</div><div>BRG ${P.brg}</div><div>RNG ${P.rng}</div>`;
    return { card };
  },
  frame(k, L, s) {
    const lt = k.lt, ctx = L.cb, cf = L.cf;
    L.cut(true);
    const OX = 540, OY = 1562;     // the scope's horizon sits on the paper seam
    const env = k.env(0.3, 0.18, oCubic, iCubic);
    const ex = k.out(0.18, iCubic);
    L.video({ filter: `brightness(${(1 - 0.16 * env).toFixed(3)})` });
    const D = Math.PI / 180;
    // ---- scope (behind him)
    const radii = [240, 480, 720, 960, 1200];
    ctx.save();
    ctx.lineCap = "round";
    radii.forEach((R0, i) => {
      const g = oExpo(clamp((lt - i * 0.04) / 0.42));
      const R = R0 * (0.6 + 0.4 * g) * (1 - 0.04 * ex);
      ctx.globalAlpha = (i === radii.length - 2 ? 0.55 : 0.3) * clamp(g * 1.5) * (1 - ex);
      ctx.strokeStyle = "#F2EDE3"; ctx.lineWidth = i === radii.length - 2 ? 2 : 1.5;
      ctx.beginPath(); ctx.arc(OX, OY, R, Math.PI, 2 * Math.PI); ctx.stroke();
    });
    // spokes + bearing ticks on the outer ring
    const ga = oExpo(clamp((lt - 0.05) / 0.45));
    ctx.globalAlpha = 0.2 * ga * (1 - ex); ctx.lineWidth = 1.2;
    for (let b = 0; b <= 180; b += 30) {
      const a = (180 + b) * D;
      ctx.beginPath(); ctx.moveTo(OX + Math.cos(a) * 40, OY + Math.sin(a) * 40);
      ctx.lineTo(OX + Math.cos(a) * 1300 * ga, OY + Math.sin(a) * 1200 * ga); ctx.stroke();
    }
    ctx.globalAlpha = 0.5 * ga * (1 - ex); ctx.lineWidth = 1.5;
    for (let b = 0; b <= 180; b += 5) {
      const a = (180 + b) * D, l = b % 30 === 0 ? 30 : 13, R = 960;
      ctx.beginPath(); ctx.moveTo(OX + Math.cos(a) * R, OY + Math.sin(a) * R);
      ctx.lineTo(OX + Math.cos(a) * (R - l), OY + Math.sin(a) * (R - l)); ctx.stroke();
    }
    // bearing labels inside the 1040 ring
    ctx.globalAlpha = 0.62 * ga * (1 - ex);
    ctx.fillStyle = "#F2EDE3"; ctx.font = "500 20px Mono"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    [30, 60, 120, 150].forEach(b => {
      const a = (180 + b) * D, R = 905;
      const lab = String(Math.abs(b - 90)).padStart(3, "0") + "°";
      ctx.fillText(lab, OX + Math.cos(a) * R, OY + Math.sin(a) * R);
    });
    // range labels along the left of the scope, just above the floor line
    ctx.globalAlpha = 0.5 * ga * (1 - ex); ctx.textAlign = "left";
    [[240, "2 M"], [480, "4 M"], [720, "6 M"]].forEach(([R, t]) => {
      const a = (180 + 12) * D; ctx.fillText(t, OX + Math.cos(a) * R + 10, OY + Math.sin(a) * R - 14);
    });
    // ---- sweep arm + phosphor trail
    const u = clamp((lt - 0.08) / 0.92);
    const sw = 180 - 180 * ioSine(u);              // bearing of the arm, 180 (left) -> 0 (right)
    const armA = -sw * D;                          // canvas angle
    const R1 = 1200;
    const sa = clamp((lt - 0.08) / 0.08) * (1 - clamp((u - 0.9) / 0.1)) * (1 - ex);
    if (sa > 0.001) {
      // phosphor trail: thin sectors fading away behind the arm
      ctx.fillStyle = "#F2EDE3";
      for (let j = 0; j < 24; j++) {           // nested sectors (no seams): alpha accumulates toward the arm
        const a0 = Math.max(-Math.PI, armA - (j + 1) * 2.4 * D);
        ctx.globalAlpha = sa * 0.034;
        ctx.beginPath(); ctx.moveTo(OX, OY); ctx.arc(OX, OY, R1, a0, armA); ctx.closePath(); ctx.fill();
        if (a0 <= -Math.PI) break;
      }
      ctx.strokeStyle = "#F2EDE3"; ctx.lineWidth = 3; ctx.globalAlpha = 0.9 * sa;
      ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(OX + Math.cos(armA) * R1, OY + Math.sin(armA) * R1); ctx.stroke();
    }
    // ambient returns on the wall: faint dots that light when the arm passes, then decay
    [[150, 700], [128, 1180], [52, 930], [24, 600]].forEach(([b, R]) => {
      const passed = (180 - sw) - (180 - b);       // degrees since the arm passed this bearing
      if (passed < 0) return;
      const a = clamp(1 - passed / 70) * (1 - ex);
      const ang = -b * D;
      ctx.globalAlpha = 0.85 * a; ctx.fillStyle = "#F2EDE3";
      ctx.beginPath(); ctx.arc(OX + Math.cos(ang) * R, OY + Math.sin(ang) * R, 5, 0, 7); ctx.fill();
    });
    // origin marker
    ctx.globalAlpha = 0.8 * ga * (1 - ex); ctx.strokeStyle = "#F2EDE3"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(OX, OY, 12, 0, 7); ctx.stroke();
    ctx.restore();

    // ---- the contact (in front of him)
    const hx = k.head[0], ty = k.head[3] + 200;
    // detection: he lights up for a beat as the arm crosses him
    const det = Math.sin(clamp((lt - 0.5) / 0.3) * Math.PI);
    L.cut(true, { filter: `brightness(${(1 + 0.22 * det).toFixed(3)})` });
    if (lt >= 0.53) {
      cf.save();
      const pin = spring(lt - 0.53, 0.5, 22);
      // ping rings
      [0, 0.16].forEach(dl => {
        const q = clamp((lt - 0.53 - dl) / 0.45);
        if (q <= 0 || q >= 1) return;
        cf.globalAlpha = (1 - q) * 0.9 * (1 - ex); cf.strokeStyle = "#E6CF9F"; cf.lineWidth = 2.5 * (1 - q) + 1;
        cf.beginPath(); cf.arc(hx, ty, 18 + oCubic(q) * 150, 0, 7); cf.stroke();
      });
      // blip: glow + core + hairline ring
      const ba = (1 - ex);
      const glow = cf.createRadialGradient(hx, ty, 0, hx, ty, 46);
      glow.addColorStop(0, "rgba(230,207,159,.55)"); glow.addColorStop(1, "rgba(230,207,159,0)");
      cf.globalAlpha = ba * clamp(pin); cf.fillStyle = glow; cf.beginPath(); cf.arc(hx, ty, 46, 0, 7); cf.fill();
      cf.globalAlpha = ba; cf.fillStyle = "#E6CF9F";
      cf.beginPath(); cf.arc(hx, ty, 11 * pin, 0, 7); cf.fill();
      cf.strokeStyle = "#0B0708"; cf.lineWidth = 2; cf.globalAlpha = ba * 0.6; cf.stroke();
      cf.globalAlpha = ba * 0.9; cf.strokeStyle = "#F2EDE3"; cf.lineWidth = 1.5;
      cf.beginPath(); cf.arc(hx, ty, 26 * pin, 0, 7); cf.stroke();
      // elbow leader to the readout card
      const lp = oCubic(clamp((lt - 0.58) / 0.2));
      const x1 = hx + 30, x2 = 696, y2 = k.head[1] + 146;
      cf.globalAlpha = 0.75 * ba; cf.strokeStyle = "#F2EDE3"; cf.lineWidth = 1.5;
      cf.beginPath(); cf.moveTo(x1, ty);
      const seg1 = x2 - x1, seg2 = ty - y2, tot = seg1 + seg2, dl = lp * tot;
      if (dl <= seg1) cf.lineTo(x1 + dl, ty); else { cf.lineTo(x2, ty); cf.lineTo(x2, ty - (dl - seg1)); }
      cf.stroke();
      cf.restore();
    }
    const ca = oExpo(clamp((lt - 0.66) / 0.3)) * (1 - ex);
    fx(s.card, ca, (1 - ca) * 6, `translateX(${((1 - ca) * 24).toFixed(1)}px)`);
    s.card.style.top = (k.head[1] + 80) + "px";
  },
});
