// Crown Drop: a hairline champagne-gold crown falls from above, seats itself on his head with a soft bounce, and a foil glint runs across it.
FX.def("rd_crown-drop", {
  name: "Crown Drop", cat: "decor",
  desc: "A hand-drawn line crown in champagne gold drops from above and seats itself on his head with a weighty little bounce, a hairline ring pulses out at the landing and a foil glint flashes off the centre point.",
  use: "Winners, 'main character' moments, launches and anything that deserves a coronation: a playful flex that still looks expensive.",
  needs: ["cut", "head"],
  params: { caption: "Regalia|Nº 01 · 18K line" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-thump", 0.2, -13], ["pv-chime", 0.24, -17], ["pv-shimmer", 0.46, -20], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const NS = "http://www.w3.org/2000/svg";
    // crown geometry in local px: band centred on 0, base at y = 0, points rise to y ≈ -96
    const RX = 74, RY = 13, BH = 16;
    const front = [[-RX, -BH], [-RX - 4, -62], [-52, -34], [-38, -80], [-17, -38], [0, -98], [17, -38], [38, -80], [52, -34], [RX + 4, -62], [RX, -BH]];
    const back = [[-RX + 8, -BH - 8], [-56, -54], [-30, -30], [-14, -66], [0, -34], [14, -66], [30, -30], [56, -54], [RX - 8, -BH - 8]];
    const P2 = (pts) => "M" + pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L");
    const gold = (id) => `<defs>
        <linearGradient id="${id}g" x1="0" y1="-100" x2="0" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#F6E9C8"/><stop offset=".45" stop-color="#E6CF9F"/><stop offset="1" stop-color="#A9834F"/></linearGradient>
        <linearGradient id="${id}s" x1="-140" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#FFF8E8" stop-opacity="0"/><stop offset=".46" stop-color="#FFF8E8" stop-opacity="0"/>
          <stop offset=".5" stop-color="#FFFBF2" stop-opacity="1"/><stop offset=".54" stop-color="#FFF8E8" stop-opacity="0"/>
          <stop offset="1" stop-color="#FFF8E8" stop-opacity="0"/></linearGradient></defs>`;
    const mkSvg = (parent, id, inner) => { const w = el("div", "abs", parent);
      w.innerHTML = `<svg xmlns="${NS}" width="260" height="160" viewBox="-130 -120 260 160" style="position:absolute;left:-130px;top:-120px;overflow:visible">${gold(id)}${inner}</svg>`;
      return w; };
    // back half (behind his head): the far arc of the band and the far points, darker
    const backW = mkSvg(L.IB, "cdb", `<g fill="none" stroke="url(#cdbg)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" opacity=".62">
        <path d="M${-RX} ${-BH} A ${RX} ${RY} 0 0 1 ${RX} ${-BH}"/><path d="M${-RX} 0 A ${RX} ${RY} 0 0 1 ${RX} 0"/>
        <path d="${P2(back)}"/></g>`);
    // front half: band (two arcs), the five points, pearls, centre jewel, glint sweep
    const pearls = [[-RX - 4, -62], [-38, -80], [0, -98], [38, -80], [RX + 4, -62]];
    const frontW = mkSvg(L.IF, "cdf", `<g fill="none" stroke-linejoin="round" stroke-linecap="round">
        <g stroke="url(#cdfg)" stroke-width="3.4">
          <path d="M${-RX} ${-BH} A ${RX} ${RY} 0 0 0 ${RX} ${-BH}"/><path d="M${-RX} 0 A ${RX} ${RY} 0 0 0 ${RX} 0"/>
          <path d="M${-RX} 0 L${-RX} ${-BH} M${RX} 0 L${RX} ${-BH}"/>
          <path d="${P2(front)}"/></g>
        <g stroke="url(#cdfg)" stroke-width="1.6" opacity=".75">
          <path d="M${-RX + 6} ${-BH / 2 + 4} A ${RX - 6} ${RY - 1} 0 0 0 ${RX - 6} ${-BH / 2 + 4}"/></g>
        <g class="sweep" stroke="url(#cdfs)" stroke-width="3.6">
          <path d="M${-RX} ${-BH} A ${RX} ${RY} 0 0 0 ${RX} ${-BH}"/><path d="M${-RX} 0 A ${RX} ${RY} 0 0 0 ${RX} 0"/><path d="${P2(front)}"/></g>
      </g>
      ${pearls.map(([x, y]) => `<circle cx="${x}" cy="${y - 5}" r="5" fill="url(#cdfg)"/><circle cx="${x - 1.5}" cy="${y - 6.5}" r="1.6" fill="#FFF8E8"/>`).join("")}
      <path d="M0 ${-RY - BH / 2 - 7} l6 7 l-6 7 l-6 -7z" fill="url(#cdfg)"/>
      <circle cx="-34" cy="${RY - 3}" r="2.6" fill="#E6CF9F"/><circle cx="34" cy="${RY - 3}" r="2.6" fill="#E6CF9F"/>`);
    const sweepG = frontW.querySelector("#cdfs");
    // glint: a four-point star off the centre point
    const glint = el("div", "abs", L.IF);
    glint.innerHTML = `<svg width="120" height="120" viewBox="-60 -60 120 120" style="position:absolute;left:-60px;top:-60px">
      <path d="M0 -58 C3 -6 6 -3 58 0 C6 3 3 6 0 58 C-3 6 -6 3 -58 0 C-6 -3 -3 -6 0 -58Z" fill="#FFF8EC"/>
      <path d="M0 -22 C1.5 -2 2 -1.5 22 0 C2 1.5 1.5 2 0 22 C-1.5 2 -2 1.5 -22 0 C-2 -1.5 -1.5 -2 0 -22Z" fill="#E6CF9F" transform="rotate(45)"/></svg>`;
    // landing ring: hairline ellipse that pulses out from the band
    const ring = el("div", "abs", L.IB);
    ring.style.cssText = "left:0;top:0;width:200px;height:40px;margin:-20px 0 0 -100px;border-radius:50%;border:1.5px solid rgba(242,237,227,.9);";
    // gold dust specks thrown at the landing
    const R = rng(77), specks = [...Array(9)].map((_, i) => { const d = el("div", "abs", L.IF);
      const sz = 3 + R() * 3; d.style.cssText = `left:0;top:0;width:${sz}px;height:${sz}px;margin:${-sz / 2}px;border-radius:50%;background:#EAD6AA;`;
      return { d, a: (i / 9) * Math.PI - Math.PI + (R() - .5) * .3, v: 90 + R() * 120, g: 260 + R() * 200 }; });
    // editorial caption
    const [c1, c2] = P.caption.split("|");
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1420px;white-space:nowrap;";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:20px"></div>
      <div style="font:italic 400 54px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">${c1}</div>
      <div style="margin-top:14px;font:500 21px/1 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted)"><span style="color:var(--champagne)">●</span>&nbsp; ${c2}</div>`;
    return { backW, frontW, sweepG, glint, ring, specks, cap };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");
    const [hx, ht, hw] = k.head;
    const T0 = 0.0, LAND = 0.2;
    // fall: accelerate in, then a damped bounce on the head
    const fall = clamp((k.lt - T0) / LAND);
    const bounce = k.lt > LAND ? Math.exp(-9 * (k.lt - LAND)) * Math.sin((k.lt - LAND) * 24) * 22 : 0;
    const ex = k.out(0.22, iCubic);
    const y0 = -400 * (1 - fall * fall) - bounce - ex * 140;
    const rot = (1 - fall) * -9 + (k.lt > LAND ? Math.exp(-7 * (k.lt - LAND)) * Math.sin((k.lt - LAND) * 19) * 4 : 0) + ex * 6;
    const sc = (hw / 75) * 1.07;
    const bx = hx + 2, by = ht + 38 + y0;
    const op = (0.35 + 0.65 * clamp(k.lt / 0.08)) * (1 - ex);
    const tf = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    const mb = fall < 1 ? (1 - fall) * 2.5 : 0;
    fx(s.frontW, op, mb + ex * 6, tf);
    fx(s.backW, op, mb + ex * 6, tf);
    s.frontW.style.filter += " drop-shadow(0 6px 8px rgba(20,0,4,.55))";
    // foil glint sweeps across the crown once it has settled
    const sw = ioCubic(clamp((k.lt - 0.42) / 0.36));
    s.sweepG.setAttribute("gradientTransform", `translate(${lerp(-220, 220, sw).toFixed(1)} 0)`);
    // star glint off the centre point
    const gp = clamp((k.lt - 0.5) / 0.34), ga = Math.sin(gp * Math.PI);
    const gx = bx + Math.sin(rot * Math.PI / 180) * 103 * sc, gy = by - 103 * sc * Math.cos(rot * Math.PI / 180);
    fx(s.glint, ga * (1 - ex), 0, `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px) rotate(${(gp * 70).toFixed(1)}deg) scale(${(0.12 + 0.55 * ga).toFixed(3)})`);
    // landing ring
    const rp = clamp((k.lt - LAND) / 0.5), ra = rp > 0 ? (1 - oCubic(rp)) : 0;
    fx(s.ring, 0.85 * ra, 0, `translate(${bx.toFixed(1)}px,${(ht + 38 - 7).toFixed(1)}px) scale(${(0.72 + 1.3 * oExpo(rp)).toFixed(3)}, ${(0.72 + 0.9 * oExpo(rp)).toFixed(3)})`);
    s.ring.style.borderWidth = (1.5 / (0.72 + 1.0 * oExpo(rp))).toFixed(2) + "px";
    // dust
    const dt = k.lt - LAND;
    s.specks.forEach(p => { if (dt <= 0 || dt > 0.6) { p.d.style.opacity = 0; return; }
      const x = bx + Math.cos(p.a) * (p.v * dt + 60), y = ht + 22 + Math.sin(p.a) * p.v * dt * 0.6 + 0.5 * p.g * dt * dt;
      fx(p.d, (1 - dt / 0.6) * 0.95, 0, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`); });
    // a whisper of camera weight at the landing, back to rest well before t1
    const hit = k.lt > LAND ? Math.exp(-10 * (k.lt - LAND)) * Math.sin((k.lt - LAND) * 30) : 0;
    L.cam({ y: hit * 5, s: 1 + 0.02 * ioSine(clamp(k.lt / 0.6)) * (1 - k.out(0.3, ioCubic)) });
    const ca = k.env(0.34, 0.2, oExpo);
    const cd = clamp((k.lt - 0.18) / 0.36);
    fx(s.cap, Math.min(oCubic(cd), ca), (1 - oCubic(cd)) * 4, `translateY(${((1 - oExpo(cd)) * 26).toFixed(1)}px)`);
  },
});
