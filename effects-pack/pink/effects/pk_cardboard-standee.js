// Cardboard Standee: he turns into a life-size die-cut cardboard standee (white die-cut border, kraft edge thickness,
// easel leg behind) that wobbles on its foot like it was just bumped, then settles and turns back to real life.
FX.def("pk_cardboard-standee", {
  name: "Cardboard Standee", cat: "person",
  desc: "He becomes a life-size die-cut cardboard standee: a cream die-cut border snaps around his silhouette, the board rocks on its base so its kraft edge and easel leg show, an ember 'life size' sticker lands, then it settles and he is real again.",
  use: "Merch, launches and tongue-in-cheek 'cut-out' moments: whenever the person should feel like a shop-floor promo display.",
  needs: ["cut", "plate"],
  params: { sticker: "LIFE|SIZE" },
  pre: 0, post: 0.1,
  sfx: [["paper", 0.0, -14], ["pv-thump", 0.05, -15], ["pv-swipe", 0.22, -20, -0.3], ["pv-pop", 0.34, -17, -0.4], ["pv-swipe", 0.56, -22, 0.3], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    // SVG filters: die-cut border (dilate alpha, cream) and kraft edge (dilate alpha, kraft brown, with a faint corrugation)
    const defs = $(`<svg width="0" height="0" style="position:absolute">
      <filter id="sd-face" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>
        <feFlood flood-color="#FFF9F2"/><feComposite in2="d" operator="in" result="border"/>
        <feMerge><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="sd-edge" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>
        <feFlood flood-color="#B98A5E"/><feComposite in2="d" operator="in"/>
      </filter>
      <filter id="sd-shadow" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>
        <feFlood flood-color="#6E1A31" flood-opacity=".34"/><feComposite in2="d" operator="in"/><feGaussianBlur stdDeviation="16"/>
      </filter>
      <filter id="sd-edge2" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/>
        <feFlood flood-color="#9C6E47"/><feComposite in2="d" operator="in"/>
      </filter>
    </svg>`);
    L.BG.appendChild(defs);
    // plate stays behind; our board lives in IB (in front of the footage, which we hide)
    const stage = el("div", "abs", L.IB);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2200px;perspective-origin:540px 900px;";
    const shadow = el("div", "abs", L.IB);
    shadow.style.cssText = "left:330px;top:1790px;width:420px;height:90px;border-radius:50%;background:radial-gradient(closest-side, rgba(110,26,49,.42), rgba(110,26,49,0));";
    stage.appendChild(shadow);
    const wall = el("div", "person", stage);   // the board's soft claret shadow on the paper wall
    wall.style.filter = "url(#sd-shadow)";
    const mk3 = () => { const b = el("div", "abs", stage);
      b.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 1830px;"; return b; };
    const legBox = mk3();   // painted first: the easel leg always sits behind the board
    const board = mk3();
    // easel leg: a kraft triangle in the y–z plane behind the board (edge-on from the front, shows when the board turns)
    const leg = el("div", "abs", legBox);
    leg.style.cssText = "left:520px;top:960px;width:440px;height:870px;transform-origin:0 0;transform:translateZ(-24px) rotateY(90deg);" +
      "clip-path:polygon(0 0, 0 100%, 100% 100%, 22px 0);background:linear-gradient(90deg,#8E6440,#B98A5E 30%,#A77A51);";
    const legLine = el("div", "abs", leg);
    legLine.style.cssText = "left:0;top:0;width:100%;height:100%;background:repeating-linear-gradient(90deg, rgba(60,30,10,.12) 0 2px, transparent 2px 9px);";
    // back of the board: kraft card
    const layers = [];
    const N = 10;
    for (let i = N; i >= 1; i--) {
      const p = el("div", "person", board);
      p.style.filter = i === N ? "url(#sd-edge2)" : "url(#sd-edge)";
      p.style.transform = `translateZ(${(-i * 2.4).toFixed(1)}px)`;
      layers.push(p);
    }
    const face = el("div", "person", board);
    face.style.filter = "url(#sd-face)";
    // sticker on the board (ember, cream type), pinned in 3D on the tee
    const [a, b] = this.params.sticker.split("|");
    const st = el("div", "abs", board);
    st.style.cssText = "left:372px;top:930px;width:150px;height:150px;border-radius:50%;transform-origin:75px 75px;" +
      "background:radial-gradient(120% 120% at 30% 25%, #FF7A45 0%, #FF5A1F 55%, #E2480F 100%);box-shadow:0 10px 22px rgba(110,26,49,.28), inset 0 0 0 5px rgba(255,247,240,.9), inset 0 0 0 7px #FF5A1F;" +
      "display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FFF7F0;";
    st.innerHTML = `<div style="font:700 21px var(--mono);letter-spacing:.2em;margin-left:.2em">${a}</div>
      <div style="font:italic 400 52px/0.9 var(--serif)">1:1</div><div style="font:700 21px var(--mono);letter-spacing:.2em;margin-left:.2em">${b}</div>`;
    // side label (mono, left column)
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1400px;font:500 22px/1.7 var(--mono);letter-spacing:.18em;color:var(--ink);white-space:nowrap;";
    tag.innerHTML = `<div style="width:220px;height:1px;background:var(--faint);margin-bottom:14px"></div>STANDEE Nº 04<div style="color:var(--muted)">5MM KRAFT · 1:1</div>`;
    return { stage, board, legBox, wall, leg, layers, face, st, shadow, tag };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const on = lt >= 0 && lt < k.d;
    // swap the live person for the board while the effect runs (seamless: same pixels at rest)
    if (on) { L.plate(true); L.video({ hide: true }); }
    vis(s.stage, on);
    [...s.layers, s.face, s.wall].forEach(p => L.person(p));
    // die-cut border grows in, shrinks out
    const bIn = oExpo(clamp(lt / 0.16)), bOut = iCubic(k.out(0.16, easeLin));
    const bw = 9 * bIn * (1 - bOut);
    document.querySelectorAll("#sd-face feMorphology, #sd-edge feMorphology, #sd-edge2 feMorphology, #sd-shadow feMorphology")
      .forEach(m => m.setAttribute("radius", bw.toFixed(2)));
    // wobble: a bumped board rocking on its foot (rotateY reveals edge + easel leg, small rotateZ rock)
    const t = Math.max(0, lt - 0.12);
    const settle = 1 - k.out(0.22, ioCubic);
    const ry = (-38 * Math.exp(-2.1 * t) * Math.sin(t * 8.6) - 8 * (1 - Math.exp(-6 * t))) * settle;
    const rz = (3.6 * Math.exp(-2.6 * t) * Math.sin(t * 8.6 + 0.9)) * settle;
    const rx = -4 * oCubic(clamp(lt / 0.15)) * Math.exp(-3 * t) * settle;
    s.board.style.transform = s.legBox.style.transform = `rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg)`;
    s.layers.forEach(p => { p.style.opacity = bIn * (1 - bOut) > 0.02 ? "1" : "0"; });
    s.leg.style.opacity = bw > 0.5 ? "1" : "0";
    // printed look: a touch flatter and matte, lamination sheen sweeps across
    const pr = bIn * (1 - bOut);
    s.face.style.filter = `url(#sd-face) saturate(${(1 - 0.12 * pr).toFixed(3)}) contrast(${(1 - 0.05 * pr).toFixed(3)}) brightness(${(1 + 0.03 * pr).toFixed(3)})`;
    // wall shadow: offset grows with the board's lift, slides opposite to the turn
    s.wall.style.opacity = pr.toFixed(3);
    s.wall.style.transform = `translate(${(26 - ry * 1.6).toFixed(1)}px, ${(18 * pr).toFixed(1)}px) rotate(${(rz * 0.6).toFixed(2)}deg)`;
    s.wall.style.transformOrigin = "540px 1830px";
    // floor contact shadow follows the rocking
    s.shadow.style.transform = `translateX(${(ry * 2.2).toFixed(1)}px) scaleX(${(1 + Math.abs(ry) / 60).toFixed(3)})`;
    s.shadow.style.opacity = (0.4 + 0.6 * pr).toFixed(3);
    // sticker slaps on
    const sp = spring(lt - 0.32, 0.5, 18), sv = clamp((lt - 0.32) / 0.04) * (1 - bOut);
    s.st.style.opacity = sv.toFixed(3);
    s.st.style.transform = `translateZ(2px) rotate(${lerp(-40, -12, sp).toFixed(2)}deg) scale(${lerp(1.9, 1, sp).toFixed(3)})`;
    // label
    const la = clamp((lt - 0.18) / 0.3), ex = k.out(0.18);
    fx(s.tag, oCubic(la) * (1 - ex), (1 - oCubic(la)) * 6 + ex * 6, `translateY(${((1 - oExpo(la)) * 24 - ex * 12).toFixed(1)}px)`);
  },
});
