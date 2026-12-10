// Gilded Frame: an ornate gilded picture frame drops onto the wall behind him, bounces once on its wire and settles; a specular glint runs round the gold.
FX.def("rd_gilded-frame", {
  name: "Gilded Frame", cat: "frame",
  desc: "A heavy, ornate gilded picture frame with carved corner scrolls and a bead moulding drops onto the red wall behind him, swings once on its wire and settles, turning him into the portrait while a glint travels along the gold.",
  use: "Portrait moments, 'masterpiece' outfits, art and heritage themes: frame the person as the work of art.",
  needs: ["cut"],
  params: { title: "Portrait of a Man in Red", meta: "Oil on linen · 2026" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.2, -10], ["pv-glass", 0.22, -21], ["pv-shimmer", 0.42, -20], ["pv-swipe", 1.0, -22]],
  setup(L) {
    const P = this.params;
    // frame geometry (outer box); the person stands in front of it, so it lives in IB behind the cut-out
    const X = 128, Y = 452, FW = 824, FH = 1060, T = 64;  // outer size and moulding width
    const NS = "http://www.w3.org/2000/svg";
    const scroll = `<g class="sc">
        <path d="M0 0 C 46 0 84 10 96 34 C 104 52 92 70 74 68 C 58 66 56 46 70 44" />
        <path d="M0 0 C 0 46 10 84 34 96 C 52 104 70 92 68 74 C 66 58 46 56 44 70" />
        <path d="M18 18 C 40 26 52 40 56 58" />
        <circle cx="70" cy="56" r="5"/><circle cx="56" cy="70" r="5"/>
        <path d="M24 24 l12 -22 l10 20 z M24 24 l-22 12 l20 10 z" class="leaf"/></g>`;
    const beads = (x0, y0, x1, y1, n) => { let s = ""; for (let i = 0; i <= n; i++) { const t = i / n; s += `<circle cx="${(x0 + (x1 - x0) * t).toFixed(1)}" cy="${(y0 + (y1 - y0) * t).toFixed(1)}" r="3.2"/>`; } return s; };
    const ix = T, iy = T, iw = FW - 2 * T, ih = FH - 2 * T;
    const bi = 12;   // bead inset from the sight edge
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = `left:${X}px;top:${Y}px;width:${FW}px;height:${FH}px;transform-origin:50% -60px;`;
    wrap.innerHTML = `
      <div class="cast" style="position:absolute;left:-6px;top:10px;width:${FW + 12}px;height:${FH + 12}px;background:rgba(20,0,4,.6);filter:blur(26px);transform:translate(16px,26px)"></div>
      <div style="position:absolute;left:${T - 4}px;top:${T - 4}px;width:${iw + 8}px;height:${ih + 8}px;background:radial-gradient(90% 70% at 50% 40%,rgba(20,0,4,0) 40%,rgba(20,0,4,.42) 100%);box-shadow:inset 0 10px 22px rgba(20,0,4,.6)"></div>
      <svg xmlns="${NS}" width="${FW}" height="${FH}" viewBox="0 0 ${FW} ${FH}" style="position:absolute;left:0;top:0;overflow:visible">
        <defs>
          <linearGradient id="gfA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F2DDAA"/><stop offset=".18" stop-color="#C9A46A"/><stop offset=".42" stop-color="#7E5A2A"/>
            <stop offset=".62" stop-color="#E2C68E"/><stop offset=".82" stop-color="#9C7740"/><stop offset="1" stop-color="#5E4220"/></linearGradient>
          <linearGradient id="gfB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#8A6634"/><stop offset=".5" stop-color="#E9D29E"/><stop offset="1" stop-color="#8A6634"/></linearGradient>
          <linearGradient id="gfC" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#6E4E24"/><stop offset=".5" stop-color="#C9A46A"/><stop offset="1" stop-color="#F0D9A6"/></linearGradient>
          <linearGradient id="gfS" x1="-1" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop offset="0" stop-color="#FFF6DE" stop-opacity="0"/><stop offset=".47" stop-color="#FFF6DE" stop-opacity="0"/>
            <stop offset=".5" stop-color="#FFF8E6" stop-opacity=".95"/><stop offset=".53" stop-color="#FFF6DE" stop-opacity="0"/>
            <stop offset="1" stop-color="#FFF6DE" stop-opacity="0"/></linearGradient>
        </defs>
        <!-- moulding body: outer ogee, wide cove, inner fillet -->
        <path fill-rule="evenodd" fill="url(#gfA)" d="M0 0 H${FW} V${FH} H0 Z M${ix} ${iy} V${iy + ih} H${ix + iw} V${iy} Z"/>
        <path fill="none" stroke="#5E4220" stroke-width="2" d="M1 1 H${FW - 1} V${FH - 1} H1 Z"/>
        <path fill="none" stroke="#F6E6BE" stroke-width="1.5" opacity=".8" d="M6 6 H${FW - 6} V${FH - 6} H6 Z"/>
        <path fill="none" stroke="url(#gfB)" stroke-width="10" d="M22 22 H${FW - 22} V${FH - 22} H22 Z" opacity=".9"/>
        <path fill="none" stroke="#5E4220" stroke-width="1.5" opacity=".7" d="M28 28 H${FW - 28} V${FH - 28} H28 Z"/>
        <path fill="none" stroke="url(#gfC)" stroke-width="16" d="M${T - 14} ${T - 14} H${FW - T + 14} V${FH - T + 14} H${T - 14} Z"/>
        <path fill="none" stroke="#4A3218" stroke-width="3" d="M${ix} ${iy} H${ix + iw} V${iy + ih} H${ix} Z"/>
        <path fill="none" stroke="#F1DDAE" stroke-width="1.5" d="M${ix - 4} ${iy - 4} H${ix + iw + 4} V${iy + ih + 4} H${ix - 4} Z"/>
        <g fill="#F0DCAA" stroke="#6B4C24" stroke-width=".8">
          ${beads(ix - bi, iy - bi, ix + iw + bi, iy - bi, 58)}${beads(ix - bi, iy + ih + bi, ix + iw + bi, iy + ih + bi, 58)}
          ${beads(ix - bi, iy - bi, ix - bi, iy + ih + bi, 76)}${beads(ix + iw + bi, iy - bi, ix + iw + bi, iy + ih + bi, 76)}</g>
        <!-- corner blocks with carved rosettes -->
        ${[[0, 0], [FW - 76, 0], [0, FH - 76], [FW - 76, FH - 76]].map(([cx, cy]) => `<g transform="translate(${cx} ${cy})">
          <rect x="0" y="0" width="76" height="76" fill="url(#gfA)" stroke="#5E4220" stroke-width="1.5"/>
          <rect x="5" y="5" width="66" height="66" fill="none" stroke="#F6E6BE" stroke-width="1.2" opacity=".8"/>
          <g transform="translate(38 38)" stroke="#5E4220" stroke-width="1">
            ${[0, 45, 90, 135].map(r => `<ellipse rx="7" ry="22" fill="url(#gfB)" transform="rotate(${r})"/>`).join("")}
            <circle r="9" fill="#F3E1B2"/><circle r="4" fill="#8A6634" stroke="none"/></g></g>`).join("")}
        <!-- specular sweep -->
        <path class="spec" fill-rule="evenodd" fill="url(#gfS)" d="M0 0 H${FW} V${FH} H0 Z M${ix} ${iy} V${iy + ih} H${ix + iw} V${iy} Z"/>
      </svg>`;
    // wire + hook above
    const wire = el("div", "abs", L.IB);
    wire.innerHTML = `<svg width="400" height="90" viewBox="0 0 400 90" style="position:absolute;left:-200px;top:-90px;overflow:visible">
      <path d="M40 90 L200 22 L360 90" fill="none" stroke="rgba(242,237,227,.55)" stroke-width="1.5"/>
      <circle cx="200" cy="22" r="6" fill="#C9A46A"/></svg>`;
    // museum caption at bottom-left of the frame, on the wall
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = `left:72px;top:${Y + FH + 34}px;white-space:nowrap;`;
    cap.innerHTML = `<div style="font:italic 400 40px/1 var(--serif);color:var(--ivory)">${P.title}</div>
      <div style="margin-top:12px;font:500 20px/1 var(--mono);letter-spacing:.22em;text-transform:uppercase;color:var(--muted)">${P.meta}</div>`;
    return { wrap, wire, cap, spec: wrap.querySelector(".spec"), specG: wrap.querySelector("#gfS"), X, Y, FW, FH };
  },
  frame(k, L, s) {
    L.cut(true);
    const LAND = 0.2;
    const fall = clamp(k.lt / LAND);
    const ex = k.out(0.22, iCubic);
    // drop with gravity; after landing it bounces on its wire and swings, damped
    const bounce = k.lt > LAND ? Math.exp(-8 * (k.lt - LAND)) * Math.sin((k.lt - LAND) * 22) * 16 : 0;
    const swing = k.lt > LAND ? Math.exp(-5 * (k.lt - LAND)) * Math.sin((k.lt - LAND) * 13 + 0.6) * 1.6 : 0;
    const y = -1500 * (1 - fall * fall) - bounce - ex * 1400 * 0;
    const scl = 1 + 0.04 * ex;
    fx(s.wrap, (k.lt < 0 ? 0 : 1) * (1 - ex), (fall < 1 ? (1 - fall) * 4 : 0) + ex * 10,
      `translateY(${y.toFixed(1)}px) rotate(${(swing + (1 - fall) * -2.5).toFixed(3)}deg) scale(${scl.toFixed(4)})`);
    // wire hook (only once landed)
    const wa = clamp((k.lt - LAND) / 0.1) * (1 - ex);
    fx(s.wire, wa * 0.9, 0, `translate(${(s.X + s.FW / 2).toFixed(1)}px,${(s.Y + y).toFixed(1)}px) rotate(${swing.toFixed(3)}deg)`);
    // glint runs across the gold during the hold
    const gp = ioCubic(clamp((k.lt - 0.4) / 0.55));
    s.specG.setAttribute("gradientTransform", `translate(${lerp(-0.2, 1.4, gp).toFixed(3)} ${lerp(-0.2, 1.0, gp).toFixed(3)})`);
    s.spec.setAttribute("opacity", (Math.sin(gp * Math.PI) * 0.9).toFixed(3));
    // the impact is felt: a tiny camera bump, settled by 0.5 s
    const hit = k.lt > LAND ? Math.exp(-12 * (k.lt - LAND)) * Math.sin((k.lt - LAND) * 30) : 0;
    L.cam({ y: hit * 6, s: 1 + 0.004 * hit });
    // the wall outside the frame dims a touch so the gold reads
    const dim = k.env(0.25, 0.25);
    L.video({ filter: `brightness(${(1 - 0.08 * dim).toFixed(3)})` });
    L.cut(true, { filter: `brightness(${(1 / (1 - 0.08 * dim)).toFixed(3)})` });
    const cd = clamp((k.lt - 0.3) / 0.35);
    fx(s.cap, Math.min(oCubic(cd), 1 - k.out(0.2, iCubic)), (1 - oCubic(cd)) * 4, `translateY(${((1 - oExpo(cd)) * 22).toFixed(1)}px)`);
  },
});
