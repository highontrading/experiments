// Long Exposure: the shutter opens in bulb mode; his moving hand paints a long-exposure light trail and the
// movement smears into after-images, then the shutter closes.
FX.def("pu_long-exposure", {
  name: "Long Exposure", cat: "camera",
  desc: "The shutter opens on bulb: as he raises his hand the motion smears into after-images and his hand paints a glowing light trail across the frame, then the shutter snaps shut.",
  use: "Any gesture or hand move you want to underline: points, reveals, 'look at this', or simply to make movement feel cinematic.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -16, -0.2], ["pv-riser", 0.08, -25, -0.3], ["pv-shimmer", 0.44, -18, -0.35], ["pv-glow", 0.6, -21, -0.3], ["shutter", 1.02, -15, 0]],
  setup(L) {
    const ghosts = [];
    for (let j = 9; j >= 1; j--) { const d = el("div", "person", L.IF); d.dataset.j = j; d.style.mixBlendMode = "lighten"; d.style.clipPath = "inset(575px 0 0 0)"; ghosts.push(d); }
    // camera readout
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = "left:110px;top:1418px;width:860px;height:104px;border-radius:999px;display:flex;align-items:center;gap:0;padding:0 18px 0 22px;" +
      "background:rgba(22,16,52,.58);border:1px solid var(--hair);backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2);" +
      "box-shadow:0 26px 70px rgba(8,4,28,.55), inset 0 1px 0 rgba(255,255,255,.08);";
    const cell = (html, w) => `<div style="width:${w}px;display:flex;align-items:center;justify-content:center;gap:12px;font:500 22px var(--mono);letter-spacing:.16em;color:rgba(245,241,250,.62)">${html}</div>`;
    const sep = `<div style="width:1px;height:42px;background:var(--hair)"></div>`;
    pill.innerHTML =
      `<svg class="iris" width="62" height="62" viewBox="-31 -31 62 62" style="flex:none">
        <circle r="28" fill="none" stroke="rgba(245,241,250,.5)" stroke-width="2"/>
        <g class="bl" fill="rgba(245,241,250,.86)"></g></svg>` +
      cell(`<span style="width:12px;height:12px;border-radius:50%;background:var(--ivory);box-shadow:0 0 14px rgba(245,241,250,.8)" class="rec"></span><b style="color:var(--ivory);font-weight:700">BULB</b>`, 200) + sep +
      cell(`ƒ/8`, 120) + sep + cell(`ISO 50`, 150) + sep +
      `<div class="tm" style="flex:1;text-align:right;padding-right:16px;font:400 62px var(--serif);color:var(--ivory);letter-spacing:-.01em;line-height:1"></div>`;
    const blades = pill.querySelector(".bl");
    for (let i = 0; i < 6; i++) { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); blades.appendChild(p); }
    return { ghosts, pill, blades: [...blades.children], tm: pill.querySelector(".tm"), rec: pill.querySelector(".rec") };
  },
  frame(k, L, s) {
    // speed-ramped footage so the hand raise lands inside the exposure
    const KF = [[0, 29], [0.28, 50], [0.42, 55], [0.78, 63], [1.3, 71]];
    const ftAt = (lt) => { lt = Math.max(0, lt); for (let i = 1; i < KF.length; i++) if (lt <= KF[i][0] || i === KF.length - 1) {
      const [a, fa] = KF[i - 1], [b, fb] = KF[i]; return lerp(fa, fb, clamp((lt - a) / (b - a))); } };
    // hand path (screen-left hand), keyed to footage frames
    const HK = [[26, 355, 1188], [45, 400, 1140], [52, 418, 1100], [55, 430, 1050], [57, 450, 930], [58, 460, 860], [59, 462, 790],
      [60, 470, 672], [62, 472, 612], [66, 471, 592], [70, 480, 606], [75, 481, 604]];
    const hand = (f) => { for (let i = 1; i < HK.length; i++) if (f <= HK[i][0] || i === HK.length - 1) {
      const a = HK[i - 1], b = HK[i], u = clamp((f - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; } };
    const out = k.out(0.18, iCubic);
    const fnow = ftAt(k.lt);
    L.foot(Math.round(fnow));
    const open = k.inn(0.12, oCubic);                  // shutter opens
    const shut = clamp((k.lt - (k.d - 0.16)) / 0.16);  // shutter closes
    // stopped-down, slightly darker exposure so the light reads
    const dk = open * (1 - out);
    L.video({ filter: `brightness(${(1 - 0.2 * dk).toFixed(3)}) contrast(${(1 + 0.06 * dk).toFixed(3)})` });
    L.cam({ s: 1 + 0.03 * ioSine(clamp(k.lt / k.d)) * (1 - out) });
    // after-images: earlier moments of the same exposure, kept only where brighter (lighten)
    s.ghosts.forEach(d => {
      const j = +d.dataset.j, lt2 = k.lt - j * 0.05;
      const on = lt2 > 0.02 && dk > 0.01;
      vis(d, on); if (!on) return;
      L.person(d, Math.round(ftAt(lt2)));
      d.style.opacity = (dk * 0.55 * Math.pow(1 - j / 10, 1.3)).toFixed(3);
      d.style.filter = `brightness(${(1.05).toFixed(2)}) blur(${(0.6 + j * 0.35).toFixed(2)}px)`;
    });
    // light trail
    const c = L.cf;
    const tStart = 0.06, N = 64;
    const pts = [];
    for (let i = 0; i <= N; i++) { const lt2 = lerp(tStart, Math.max(tStart, k.lt), i / N); pts.push(hand(ftAt(lt2))); }
    const fade = (1 - out) * open;
    if (k.lt > tStart + 0.02 && fade > 0.01) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round"; c.lineJoin = "round";
      const path = (dx = 0, dy = 0) => { c.beginPath(); c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
        for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0] + dx, pts[i][1] + dy, mx + dx, my + dy); }
        c.lineTo(pts[pts.length - 1][0] + dx, pts[pts.length - 1][1] + dy); };
      const [sx, sy] = pts[0], [ex_, ey_] = pts[pts.length - 1];
      const grad = (r, g, b, a) => { const G = c.createLinearGradient(sx, sy, ex_, ey_ + 1e-3);
        G.addColorStop(0, `rgba(${r},${g},${b},${0.12 * a})`); G.addColorStop(0.55, `rgba(${r},${g},${b},${0.6 * a})`); G.addColorStop(1, `rgba(${r},${g},${b},${a})`); return G; };
      // wide lilac bloom
      c.filter = "blur(22px)"; c.strokeStyle = `rgba(185,168,242,${0.55 * fade})`; c.lineWidth = 70; path(); c.stroke();
      // saffron glow + warm core: the one warm accent
      c.filter = "blur(8px)"; c.strokeStyle = grad(255, 181, 71, 0.75 * fade); c.lineWidth = 26; path(); c.stroke();
      c.filter = "blur(1.5px)"; c.strokeStyle = grad(255, 236, 200, fade); c.lineWidth = 7; path(); c.stroke();
      // a fine pearl companion strand, slightly offset (second LED on the hand)
      c.filter = "blur(1px)"; c.strokeStyle = grad(245, 241, 250, 0.8 * fade); c.lineWidth = 2.5; path(-16, 10); c.stroke();
      // bright head at the hand
      const [hx, hy] = pts[pts.length - 1];
      c.filter = "blur(10px)"; c.fillStyle = `rgba(255,214,150,${0.8 * fade})`; c.beginPath(); c.arc(hx, hy, 26, 0, 7); c.fill();
      c.filter = "none"; c.fillStyle = `rgba(255,250,240,${fade})`; c.beginPath(); c.arc(hx, hy, 6, 0, 7); c.fill();
      // sparse sparks shed along the path (deterministic)
      const r = rng(41);
      for (let i = 0; i < 26; i++) {
        const u = r(), idx = Math.floor(u * (pts.length - 1)), p = pts[idx], age = 1 - u;
        const ox = (r() - .5) * 46, oy = (r() - .5) * 46, rad = 1.2 + r() * 2.2;
        c.fillStyle = `rgba(245,241,250,${(0.25 + 0.6 * r()) * fade * (0.4 + 0.6 * age)})`;
        c.beginPath(); c.arc(p[0] + ox, p[1] + oy, rad, 0, 7); c.fill();
      }
      c.restore();
    }
    // readout pill
    const pe = k.env(0.22, 0.18, oExpo, iCubic);
    fx(s.pill, pe, (1 - pe) * 8, `translateY(${((1 - pe) * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * pe).toFixed(3)})`);
    const exp = Math.max(0, Math.min(k.lt, k.d - 0.16) - 0.04);
    txt(s.tm, `${exp.toFixed(2)}″`);
    s.rec.style.opacity = (0.45 + 0.55 * (Math.floor(k.lt * 6) % 2 ? 0.4 : 1)).toFixed(2);
    // iris blades: open then close
    const ap = open * (1 - oCubic(shut));
    s.blades.forEach((p, i) => {
      const a = i * Math.PI / 3, rr = 7 + 17 * ap, r0 = 28;
      const x1 = Math.cos(a) * r0, y1 = Math.sin(a) * r0, x2 = Math.cos(a + 1.2) * rr, y2 = Math.sin(a + 1.2) * rr,
        x3 = Math.cos(a + Math.PI / 3) * r0, y3 = Math.sin(a + Math.PI / 3) * r0;
      p.setAttribute("d", `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A28,28 0 0,0 ${x1.toFixed(1)},${y1.toFixed(1)}Z`);
      p.setAttribute("opacity", (0.35 + 0.5 * (1 - ap)).toFixed(2));
    });
  },
});
