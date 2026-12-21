// Card Dive: a glowing dot springs open into a frosted card whose screen plays the live shot, with a title typing
// underneath; the card drifts into a 3D tilt, then the camera dives straight into its screen and lands on the full shot.
FX.def("card-dive", {
  name: "Card Dive", cat: "transition",
  desc: "The shot frosts over and a glowing accent dot springs open into a tall frosted card whose screen plays the live shot, a title typing underneath; the card drifts into a slow 3D tilt, then the camera dives straight into its screen with a zoom-blur rush and lands back on the full shot.",
  use: "A chapter break or a 'here is the idea' moment: frames the shot as a product card, then throws the viewer back in.",
  needs: [],
  params: { title: "Creativity", sub: "is seeing what others don't", accent: "E8193C", theme: "light", screen: "nav", place: "500m", street: "New York St" },
  pre: 0.02, post: 0.06, dur: 4.0,
  sfx: [["mfx-dot", 0.0, -14, 0], ["mfx-pop", 0.2, -13, 0], ["mfx-glass", 0.3, -15, 0], ["mfx-key", 0.62, -20, 0], ["mfx-key-2", 0.74, -20, 0.05],
        ["mfx-key", 0.86, -20, 0.1], ["mfx-riser", 1.6, -15, 0], ["mfx-whoosh", 2.85, -14, 0], ["mfx-impact", 3.33, -9, 0], ["mfx-whoosh", 3.65, -22, 0]],
  setup(L) {
    const A = "#" + this.params.accent, light = this.params.theme === "light";
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const bg = el("div", "abs", root); bg.style.cssText = "left:-60px;top:-60px;width:1200px;height:2040px;background-size:100% 100%";
    const veil = el("div", "abs", root);
    veil.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:${light ? "radial-gradient(80% 60% at 50% 45%, rgba(255,255,255,.62), rgba(246,236,242,.8))" : "rgba(6,7,9,.55)"}`;
    const stage = el("div", "abs", root); stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1700px";
    const mkCard = (ghost) => {
      const c = el("div", "abs", stage);
      c.style.cssText = `left:0;top:0;width:460px;height:900px;border-radius:64px;transform-origin:0 0;
        background:linear-gradient(170deg, rgba(255,255,255,.86), ${rgba(lighten(A, .82), .82)} 55%, ${rgba(lighten(A, .7), .78)});
        box-shadow:0 50px 110px rgba(60,20,35,.28), inset 0 2px 0 #fff, inset 0 0 0 2px rgba(255,255,255,.9);${ghost ? "opacity:.0" : ""}`;
      const scr = el("div", "abs", c); scr.style.cssText = "left:40px;top:40px;width:380px;height:676px;border-radius:44px;overflow:hidden;background-size:100% 100%;box-shadow:inset 0 0 0 2px rgba(0,0,0,.12)";
      let nav = null;
      if (this.params.screen !== "footage") {   // its own screen: a dark navigation view (road, lanes, glowing heading arrow)
        scr.style.background = "linear-gradient(180deg, #17181D, #060607)";
        const sv = MK.svg(scr, 380, 676);
        sv.innerHTML = `<defs><radialGradient id="cdg${MK_N++}" cx="50%" cy="72%" r="50%"><stop offset="0" stop-color="${A}" stop-opacity=".55"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient></defs>
          <rect class="gw" x="0" y="300" width="380" height="376" opacity="0"/>
          <path d="M 150 250 L -40 676 M 230 250 L 420 676" stroke="rgba(255,255,255,.9)" stroke-width="7" fill="none"/>
          <path d="M 170 250 L 60 676 M 210 250 L 320 676" stroke="rgba(255,255,255,.28)" stroke-width="4" fill="none"/>
          <path class="ln" d="M 190 250 L 190 676" stroke="rgba(255,255,255,.75)" stroke-width="9" fill="none" stroke-dasharray="34 46"/>
          <g class="ch" transform="translate(190 500)"><path d="M 0 -64 L 56 34 L 0 10 L -56 34 Z" fill="${A}"/></g>
          <text x="40" y="96" font-family="Inter Display" font-weight="800" font-size="56" fill="#fff" letter-spacing="-2">${this.params.place}</text>
          <text x="42" y="134" font-family="Inter Display" font-weight="500" font-size="26" fill="rgba(255,255,255,.6)">${this.params.street}</text>
          <circle cx="324" cy="78" r="30" fill="${A}"/><text x="324" y="88" text-anchor="middle" font-family="Inter Display" font-weight="800" font-size="28" fill="#fff">64</text>`;
        const gid = sv.querySelector("radialGradient").id; sv.querySelector(".gw").setAttribute("fill", `url(#${gid})`);
        nav = { ln: sv.querySelector(".ln"), ch: sv.querySelector(".ch"), gw: sv.querySelector(".gw") };
      }
      const gl = el("div", "abs", scr); gl.style.cssText = "left:0;top:0;width:380px;height:676px;background:linear-gradient(115deg, transparent 35%, rgba(255,255,255,.35) 50%, transparent 65%)";
      const ttl = el("div", "abs", c); ttl.style.cssText = `left:0;top:742px;width:460px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:800;font-size:66px;letter-spacing:-.04em;color:${A}`;
      const sub = el("div", "abs", c); sub.style.cssText = "left:40px;top:822px;width:380px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:500;font-size:31px;letter-spacing:-.01em;color:#1A1B20";
      return { c, scr, gl, nav, tc: splitChars(ttl, this.params.title), sc: splitChars(sub, this.params.sub) };
    };
    const ghosts = [mkCard(true), mkCard(true)], card = mkCard(false);
    const dot = el("div", "abs", root);
    return { root, bg, veil, card, ghosts, dot, A };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const t = k.lt, D = k.t1 - k.t0;
    const NAV = this.params.screen !== "footage";
    const tDive = NAV ? D - 1.05 : D - 0.5;                      // footage: dive is the hand-back; nav: dive, hold inside, fade
    L.frameEl(s.bg); s.bg.style.filter = "blur(38px) saturate(1.2)";
    if (!NAV) [s.card, ...s.ghosts].forEach(g => L.frameEl(g.scr));
    else { const inside = seg(t, tDive + 0.3, tDive + 0.5), spd = 260 + 1400 * inside;     // lanes stream faster once we are in
      [s.card, ...s.ghosts].forEach(g => { g.nav.ln.setAttribute("stroke-dashoffset", (-t * spd).toFixed(1));
        g.nav.ch.setAttribute("transform", `translate(190 ${(500 - 14 * Math.sin(t * 3)).toFixed(1)}) scale(${(1 + 0.05 * Math.sin(t * 6)).toFixed(3)})`);
        g.nav.ch.style.filter = `drop-shadow(0 0 ${(14 + 10 * inside).toFixed(0)}px ${rgba(s.A, .95)})`;
        g.nav.gw.setAttribute("opacity", (0.6 + 0.4 * inside).toFixed(3)); }); }
    // frost comes up, then is swallowed by the dive
    const frost = oCubic(seg(t, 0, 0.35)) * (1 - seg(t, tDive + 0.32, tDive + 0.5));
    s.bg.style.opacity = s.veil.style.opacity = frost.toFixed(3);
    // dot -> card spring
    const dg = oBack(seg(t, 0, 0.16), 2.5), open = spring(t - 0.16, 0.58, 12);
    const dr = 15 * dg * (1 - seg(t, 0.18, 0.3));
    s.dot.style.cssText = `display:${dr > 0.3 ? "block" : "none"};left:${(540 - dr).toFixed(1)}px;top:${(960 - dr).toFixed(1)}px;width:${(2 * dr).toFixed(1)}px;height:${(2 * dr).toFixed(1)}px;border-radius:50%;background:${s.A};box-shadow:0 0 30px ${rgba(s.A, .9)}, 0 0 80px ${rgba(s.A, .5)}`;
    // rest pose + slow push-in and 3D drift
    const drift = seg(t, 0.4, tDive);
    let sc = Math.max(0.02, open) * (1 + 0.1 * ioSine(drift));
    let ry = -16 * ioSine(drift) + 6 * (1 - clamp(open)), rx = 7 * ioSine(drift);
    // the dive: the screen rect grows to exactly the full frame (screen centre 230,378 in card space; 380 px -> 1080 px)
    const dv = seg(t, tDive, tDive + 0.42), de = dv < 1 ? iExpo(dv) * 0.85 + iCubic(dv) * 0.15 : 1;
    const S1 = 1080 / 380;
    const S = lerp(sc, S1, de);
    ry *= 1 - de; rx *= 1 - de;
    const ccx = lerp(230, 230, de), ccy = lerp(450, 378, de);   // pivot: card centre at rest, screen centre at the end
    const tf = (extra) => `translate(${540 - ccx * S}px, ${960 - ccy * S}px) translate(${ccx * S}px, ${ccy * S}px) rotateY(${ry.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) scale(${(S * extra).toFixed(5)}) translate(${-ccx}px, ${-ccy}px)`;
    s.card.c.style.transform = tf(1);
    s.card.c.style.opacity = (t < 0.14 ? 0 : 1).toFixed(3);
    s.card.c.style.borderRadius = `${lerp(64, 64 / S1, de).toFixed(1)}px`;
    mblur(s.card.c, 10 * bell(dv) , 10 * bell(dv));
    s.ghosts.forEach((g, j) => { g.c.style.transform = tf(1 + (j + 1) * 0.06 * bell(dv)); g.c.style.opacity = (bell(dv) * (0.32 - j * 0.12)).toFixed(3);
      mblur(g.c, 16 * bell(dv), 16 * bell(dv)); });
    // gloss sweep across the screen while it tilts
    s.card.gl.style.transform = `translateX(${(-420 + 840 * ioCubic(seg(t, 0.9, 1.7))).toFixed(1)}px)`;
    // title types, sub follows
    s.card.tc.forEach((c, i) => { const a = seg(t, 0.56 + i * 0.035, 0.62 + i * 0.035); c.style.opacity = a.toFixed(3); c.style.filter = a < 1 ? `blur(${((1 - a) * 5).toFixed(1)}px)` : "none"; });
    s.card.sc.forEach((c, i) => { const a = seg(t, 0.9 + i * 0.012, 0.98 + i * 0.012); c.style.opacity = a.toFixed(3); });
    // hand back to the live shot once the screen fills the frame
    if (!NAV) s.root.style.display = dv >= 1 ? "none" : "block";
    else s.root.style.opacity = (1 - ioCubic(seg(t, D - 0.32, D))).toFixed(3);
  },
});
