// Sticker Pack: four die-cut vinyl stickers drop from above the lens and slap onto the frame, each with a gloss sheen, then peel away.
FX.def("sticker-pack", {
  name: "Sticker Pack", cat: "decor",
  desc: "Four premium die-cut vinyl stickers (an ember NEW starburst, a hand-cut arrow, a LIMITED pill and a round 240 GSM seal) fall from above the lens and slap onto the frame with squash, tightening shadows and a gloss sheen, then whip away.",
  use: "Drops, launches and merch moments, or anywhere the frame should feel tagged, scrapbooked and collectable.",
  needs: [],
  // seal: first word big, the rest small below it; sealRing: the text running around the seal
  params: { star: "NEW", pill: "LIMITED · 08", seal: "240 GSM", sealRing: "HEAVYWEIGHT COTTON · OFF-WHITE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-pop", 0.12, -14, 0.3], ["pv-pop2", 0.23, -15, -0.4], ["pv-pop3", 0.34, -15, -0.2], ["pv-pop", 0.45, -15, 0.35], ["pv-swipe", 1.02, -19]],
  setup(L) {
    const P = this.params, WHITE = "#F8F6F1";
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const starT = String(P.star), pillT = String(P.pill), ringT = String(P.sealRing) + " · ";
    const sw = String(P.seal).trim().split(/\s+/), sealBig = sw.shift(), sealSmall = sw.join(" ");
    const mk = (html, x, y, rot, i) => {
      const o = el("div", "abs", L.OV);
      o.style.cssText = `left:${x}px;top:${y}px;width:0;height:0;`;
      const inner = el("div", "abs", o, html);
      return { o, inner, x, y, rot, i };
    };
    // star: 14-point burst
    const pts = []; for (let j = 0; j < 28; j++) { const a = j / 28 * Math.PI * 2 - Math.PI / 2, r = j % 2 ? 84 : 108; pts.push(`${(120 + Math.cos(a) * r).toFixed(1)},${(120 + Math.sin(a) * r).toFixed(1)}`); }
    const starD = "M" + pts.join(" L") + " Z";
    const gloss = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const star = mk(`<svg width="240" height="240" viewBox="0 0 240 240" style="position:absolute;left:-120px;top:-120px;overflow:visible">
      <defs>${gloss("spG1")}<clipPath id="spC1"><path d="${starD}"/></clipPath>
        <radialGradient id="spE" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF7A45"/><stop offset="1" stop-color="#E8480F"/></radialGradient></defs>
      <path d="${starD}" fill="url(#spE)" stroke="${WHITE}" stroke-width="16" stroke-linejoin="round" paint-order="stroke"/>
      <text class="ts" x="120" y="141" text-anchor="middle" font-family="Condensed" font-size="64" fill="${WHITE}" letter-spacing="2">${esc(starT)}</text>
      <g clip-path="url(#spC1)"><rect class="gl" x="-200" y="-20" width="90" height="300" fill="url(#spG1)" transform="rotate(20 120 120)"/></g></svg>`, 812, 468, 12, 0);
    // arrow: a hand-cut curved arrow in ink
    const arD = "M10 92 C 40 40, 110 22, 168 40 L 160 14 L 222 62 L 150 100 L 158 72 C 112 58, 64 70, 34 108 Z";
    const arrow = mk(`<svg width="232" height="122" viewBox="0 0 232 122" style="position:absolute;left:-116px;top:-61px;overflow:visible">
      <defs>${gloss("spG2")}<clipPath id="spC2"><path d="${arD}"/></clipPath></defs>
      <path d="${arD}" fill="#141416" stroke="${WHITE}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/>
      <g clip-path="url(#spC2)"><rect class="gl" x="-200" y="-40" width="80" height="220" fill="url(#spG2)" transform="rotate(20 116 61)"/></g></svg>`, 178, 772, 18, 1);
    // pill
    const pill = mk(`<div style="position:absolute;left:-180px;top:-48px;width:360px;height:96px;border-radius:999px;background:#121214;border:9px solid ${WHITE};display:flex;align-items:center;justify-content:center;gap:16px;overflow:hidden">
      <span style="width:12px;height:12px;border-radius:50%;background:${WHITE}"></span><span class="tp" style="font:800 34px var(--sans);letter-spacing:.14em;color:${WHITE};white-space:nowrap">${esc(pillT)}</span>
      <div class="gl" style="position:absolute;top:-40px;left:0;width:70px;height:180px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.35),rgba(255,255,255,0));transform:rotate(20deg)"></div></div>`, 300, 1236, -7, 2);
    // round seal with circular text
    const seal = mk(`<svg width="220" height="220" viewBox="0 0 220 220" style="position:absolute;left:-110px;top:-110px;overflow:visible">
      <defs>${gloss("spG3")}<clipPath id="spC3"><circle cx="110" cy="110" r="102"/></clipPath><path id="spArc" d="M110 110 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs>
      <circle cx="110" cy="110" r="102" fill="#EFE9DE" stroke="${WHITE}" stroke-width="12"/>
      <circle cx="110" cy="110" r="88" fill="none" stroke="#0A0A0B" stroke-opacity=".25" stroke-width="1.5"/>
      <text class="tr" font-family="Mono" font-weight="500" font-size="17" fill="#0A0A0B"><textPath href="#spArc" textLength="452" lengthAdjust="spacing">${esc(ringT)}</textPath></text>
      <text class="tb" x="110" y="${sealSmall ? 118 : 128}" text-anchor="middle" font-family="Serif" font-style="italic" font-size="52" fill="#0A0A0B">${esc(sealBig)}</text>
      <text class="tm" x="110" y="146" text-anchor="middle" font-family="Mono" font-weight="700" font-size="17" letter-spacing="4" fill="#0A0A0B">${esc(sealSmall)}</text>
      <g clip-path="url(#spC3)"><rect class="gl" x="-200" y="-20" width="80" height="260" fill="url(#spG3)" transform="rotate(20 110 110)"/></g></svg>`, 800, 1300, 9, 3);
    const S = [star, arrow, pill, seal];
    S.forEach(s => { s.gl = s.inner.querySelector(".gl"); });
    // every sticker's text keeps its size unless it is wider than its sticker allows. Measured on the first frame,
    // once the web fonts are loaded (they are not yet during setup)
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d");
      const k = (t, f, max, ls = 0) => { g.font = f; const w = g.measureText(t).width + ls * [...t].length; return w > max ? max / w : 1; };
      const q = (c) => L.OV.querySelector("." + c);
      const kStar = k(starT, '64px "Condensed"', 150), kBig = k(sealBig, 'italic 52px "Serif"', 140);
      if (kStar < 1) { q("ts").setAttribute("font-size", (64 * kStar).toFixed(2)); q("ts").setAttribute("y", (120 + 21 * kStar).toFixed(1)); }
      const kPill = k(pillT, "800 34px 'Inter Display'", 262, 4.76); if (kPill < 1) q("tp").style.fontSize = (34 * kPill).toFixed(2) + "px";
      const kRing = k(ringT, '500 17px "Mono"', 440); if (kRing < 1) q("tr").setAttribute("font-size", (17 * kRing).toFixed(2));
      if (kBig < 1) q("tb").setAttribute("font-size", (52 * kBig).toFixed(2));
      const kSmall = k(sealSmall, '700 17px "Mono"', 130, 4); if (kSmall < 1) q("tm").setAttribute("font-size", (17 * kSmall).toFixed(2));
    };
    return { S, fit };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt;
    let shake = 0;
    s.S.forEach((st, i) => {
      const t0 = 0.02 + i * 0.11, fall = 0.1;
      const a = clamp((lt - t0) / fall);
      const landed = lt - t0 - fall;
      // falls toward the lens-plane surface (accelerating), then squash-settles on a spring
      const drop = iQuad(a);
      let sc = lerp(1.9, 1, drop), rot = st.rot + (1 - drop) * (i % 2 ? -26 : 22), sq = 0;
      if (landed > 0) { const b = spring(landed, 0.38, 30); sc = 1 + (1 - b) * -0.08; sq = Math.exp(-landed * 22) * Math.sin(landed * 50) * 0.05; rot = st.rot; }
      // exit: whip off, staggered
      const ex = clamp((k.t - (k.t1 - 0.22 + i * 0.03)) / 0.16);
      const ee = iCubic(ex);
      sc *= 1 - 0.45 * ee; rot += ee * (i % 2 ? 30 : -30);
      const op = lt < t0 ? 0 : Math.min(clamp(a * 4), 1 - ee);
      // shadow: high and soft in the air, tight on contact
      const h = 1 - drop;
      const sh = landed > 0 ? `drop-shadow(0 6px 6px rgba(0,0,0,.42)) drop-shadow(0 18px 28px rgba(0,0,0,.3))`
        : `drop-shadow(0 ${(8 + h * 50).toFixed(1)}px ${(8 + h * 30).toFixed(1)}px rgba(0,0,0,${(0.42 - h * 0.25).toFixed(3)}))`;
      st.inner.style.filter = `${sh}${(h > 0.05 ? ` blur(${(h * 5).toFixed(2)}px)` : "")}${ee > 0.01 ? ` blur(${(ee * 8).toFixed(2)}px)` : ""}`;
      st.o.style.opacity = op.toFixed(3);
      st.o.style.transform = `translateY(${(ee * -80).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(sc * (1 + sq)).toFixed(4)}, ${(sc * (1 - sq)).toFixed(4)})`;
      // camera kick on each impact
      if (landed > 0) shake += Math.exp(-landed * 30) * Math.sin(landed * 70) * (i === 0 ? 6 : 4);
      // gloss sweep after landing
      const g = clamp((lt - t0 - fall - 0.08) / 0.4);
      const gx = lerp(-200, 320, ioCubic(g));
      if (st.gl.tagName === "rect") st.gl.setAttribute("x", gx.toFixed(1)); else st.gl.style.left = (gx * 1.4 - 40).toFixed(1) + "px";
    });
    L.cam({ y: shake, s: 1 + Math.abs(shake) * 0.002 });
  },
});
