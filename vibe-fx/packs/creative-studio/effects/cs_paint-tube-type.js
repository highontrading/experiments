// Paint Tube Type: a gesso board tips in over the shelves and an artist's paint tube squeezes out a word in a thick,
// glossy vermilion ribbon (lit from the window, wet highlights, raised edges), then the board slides away.
FX.def("cs_paint-tube-type", {
  name: "Paint Tube Type", cat: "text",
  desc: "A primed gesso board tips in beside him and an aluminium paint tube glides across it, squeezing out a word in a thick, glossy vermilion ribbon with wet highlights and a raised shadow, then the board slides away.",
  use: "Titles for creative, making-of or 'fresh idea' moments; any single word that should feel handmade and tactile.",
  needs: [],
  params: { word: "create", colour: "VERMILION 0412" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -16, 0.4], ["pv-pop", 0.1, -20, 0.4], ["bubble", 0.22, -24, 0.3], ["pv-swipe", 0.24, -24, 0.2], ["bubble", 0.5, -25, 0.4], ["pv-pop2", 0.84, -20, 0.5], ["pv-whoosh", 1.0, -19, 0.5]],
  setup(L) {
    const P = this.params, BW = 420, BH = 270;
    const board = el("div", "abs", L.OV);
    board.style.cssText = `left:580px;top:452px;width:${BW}px;height:${BH}px;border-radius:6px;transform-origin:50% 100%;
      background:radial-gradient(120% 90% at 85% 10%,#fbf3e6 0%,#efe4d2 55%,#e0d1b8 100%);
      box-shadow:0 34px 60px rgba(24,12,4,.55),0 10px 18px rgba(24,12,4,.35),inset -2px 0 0 rgba(255,250,240,.7),inset 0 -3px 0 rgba(140,106,72,.35);`;
    // linen / gesso tooth
    const tc = document.createElement("canvas"); tc.width = BW; tc.height = BH; const tg = tc.getContext("2d"), r = rng(412);
    for (let y = 0; y < BH; y += 3) { tg.fillStyle = `rgba(120,90,60,${(0.03 + r() * 0.03).toFixed(3)})`; tg.fillRect(0, y, BW, 1); }
    for (let x = 0; x < BW; x += 3) { tg.fillStyle = `rgba(120,90,60,${(0.02 + r() * 0.03).toFixed(3)})`; tg.fillRect(x, 0, 1, BH); }
    for (let i = 0; i < 900; i++) { tg.fillStyle = `rgba(90,60,30,${(r() * 0.08).toFixed(3)})`; tg.fillRect(r() * BW, r() * BH, 1.5, 1.5); }
    board.style.backgroundImage = `url(${tc.toDataURL()}), ${board.style.background}`;
    const tex = el("div", "abs", board); tex.style.cssText = `inset:0;background:url(${tc.toDataURL()});border-radius:6px;`;
    const cv = el("canvas", "", board); cv.width = BW; cv.height = BH; cv.style.cssText = "left:0;top:0";
    // the tube (SVG), nozzle at its local origin pointing down-left
    const tube = el("div", "abs", L.OV);
    tube.style.cssText = "left:0;top:0;width:0;height:0;";
    tube.innerHTML = `<svg width="420" height="140" viewBox="0 0 420 140" style="position:absolute;left:-6px;top:-70px;overflow:visible;filter:drop-shadow(-14px 22px 16px rgba(24,12,4,.5))">
      <defs><linearGradient id="csTubeAl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efe4"/><stop offset=".28" stop-color="#cfc6b8"/><stop offset=".55" stop-color="#8f877c"/><stop offset=".8" stop-color="#bdb4a6"/><stop offset="1" stop-color="#6d655b"/></linearGradient>
      <linearGradient id="csTubeLb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf4e8"/><stop offset=".5" stop-color="#e9dcc6"/><stop offset="1" stop-color="#b8a78c"/></linearGradient>
      <linearGradient id="csTubeCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a2c"/><stop offset=".4" stop-color="#2a1e15"/><stop offset="1" stop-color="#140d08"/></linearGradient></defs>
      <path d="M6 64 L24 62 L24 78 L6 76 Z" fill="#C9431F"/>
      <path d="M24 56 L52 50 L52 90 L24 84 Z" fill="url(#csTubeAl)"/>
      <path class="bd" d="M52 36 C120 30 260 26 360 30 L360 110 C260 114 120 110 52 104 Z" fill="url(#csTubeAl)"/>
      <path class="lb" d="M120 34 C200 30 270 29 330 30 L330 110 C270 111 200 110 120 106 Z" fill="url(#csTubeLb)"/>
      <rect x="120" y="58" width="210" height="22" fill="#E4572E" opacity=".95"/>
      <text x="135" y="100" font-family="Mono" font-weight="700" font-size="20" letter-spacing="3" fill="#33261B">${P.colour}</text>
      <text x="135" y="54" font-family="Serif" font-style="italic" font-size="26" fill="#33261B">Studio Oil</text>
      <path d="M360 26 L392 24 L392 116 L360 114 Z" fill="url(#csTubeAl)"/>
      <path d="M392 24 l6 8 l-6 8 l6 8 l-6 8 l6 8 l-6 8 l6 8 l-6 8 l6 8 l-6 8 l6 8 L392 116" fill="none" stroke="#7d7468" stroke-width="2"/>
      <path d="M60 40 C140 36 260 33 356 35" stroke="rgba(255,255,255,.75)" stroke-width="3" fill="none"/>
    </svg>`;
    const build = (st) => {
    // paint layers rendered once (offscreen), revealed per frame
    const mk = () => { const c = document.createElement("canvas"); c.width = BW; c.height = BH; return c; };
    const shape = mk(), sg = shape.getContext("2d");
    let fs = 240; sg.font = `400 ${fs}px Hand`; while (sg.measureText(P.word).width > BW - 64 && fs > 80) { fs -= 6; sg.font = `400 ${fs}px Hand`; } sg.textAlign = "center"; sg.textBaseline = "alphabetic";
    sg.lineJoin = sg.lineCap = "round"; sg.lineWidth = 9; sg.strokeStyle = sg.fillStyle = "#000";
    const base = BH / 2 + fs * 0.26; sg.strokeText(P.word, BW / 2, base); sg.fillText(P.word, BW / 2, base);
    const paint = mk(), pg = paint.getContext("2d");
    // body colour with a slight warm gradient
    let gr = pg.createLinearGradient(0, 40, 0, 240); gr.addColorStop(0, "#F06A3C"); gr.addColorStop(1, "#C9431F");
    pg.fillStyle = gr; pg.fillRect(0, 0, BW, BH); pg.globalCompositeOperation = "destination-in"; pg.drawImage(shape, 0, 0);
    // rim shading: lower-left edges darker
    const rim = mk(), rg2 = rim.getContext("2d");
    rg2.drawImage(shape, 0, 0); rg2.globalCompositeOperation = "destination-out"; rg2.filter = "blur(3px)"; rg2.drawImage(shape, 5, -6);
    pg.globalCompositeOperation = "source-atop"; pg.globalAlpha = 0.55; pg.filter = "blur(2.5px)";
    pg.drawImage((() => { const c = mk(), g = c.getContext("2d"); g.drawImage(rim, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#5a1a08"; g.fillRect(0, 0, BW, BH); return c; })(), 0, 0);
    pg.filter = "none"; pg.globalAlpha = 1;
    // specular: upper-right edges
    const hi = mk(), hg = hi.getContext("2d");
    hg.drawImage(shape, 0, 0); hg.globalCompositeOperation = "destination-out"; hg.drawImage(shape, -5, 6);
    hg.globalCompositeOperation = "source-in"; hg.fillStyle = "#FFE9D2"; hg.fillRect(0, 0, BW, BH);
    pg.globalAlpha = 0.85; pg.filter = "blur(1.6px)"; pg.drawImage(hi, 0, 0); pg.filter = "none";
    // tight wet glints
    const gl = mk(), gg = gl.getContext("2d");
    gg.drawImage(shape, 0, 0); gg.globalCompositeOperation = "destination-out"; gg.drawImage(shape, -2.5, 3.5);
    gg.globalCompositeOperation = "source-in"; gg.fillStyle = "#FFFDF8"; gg.fillRect(0, 0, BW, BH);
    pg.globalAlpha = 1; pg.drawImage(gl, 0, 0);
    pg.globalCompositeOperation = "source-over";
    // cast shadow onto the board (down-left, away from the window)
    const sh = mk(), shg = sh.getContext("2d"); shg.filter = "blur(5px)"; shg.globalAlpha = 0.42; shg.drawImage(shape, -7, 9);
    shg.globalCompositeOperation = "source-in"; shg.fillStyle = "#2a1408"; shg.fillRect(0, 0, BW, BH);
    // word extents for the reveal
    const m = sg.measureText(P.word), x0 = BW / 2 - m.width / 2 - 10, x1 = BW / 2 + m.width / 2 + 10;
      st.paint = paint; st.sh = sh; st.x0 = x0; st.x1 = x1; st.ready = true;
    };
    return { build, BW, BH, board, cv, g: cv.getContext("2d"), tube, svg: tube.firstElementChild, bd: tube.querySelector(".bd") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    if (!s.ready) s.build(s);   // fonts are only guaranteed after setup, so the paint is built on first use (deterministic cache)
    // board tips in (spring around its bottom edge), slides out to the right at the end
    const bi = spring(lt, 0.62, 15), bo = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    vis(s.board, lt >= 0 && bo < 1); vis(s.tube, lt >= 0.06 && bo < 1);
    if (lt < 0 || bo >= 1) return;
    const rot = -3 + (1 - bi) * -16 + bo * 6;
    s.board.style.transform = `translate(${(bo * 620).toFixed(1)}px,${((1 - Math.min(1, bi)) * 70).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(0.86 + 0.14 * Math.min(1.04, bi)).toFixed(4)})`;
    s.board.style.opacity = clamp(lt / 0.05).toFixed(3);
    // squeeze progress across the word
    const sp = ioCubic(clamp((lt - 0.2) / 0.62));
    const ex = lerp(s.x0, s.x1, sp);
    g.clearRect(0, 0, s.BW, s.BH);
    if (sp > 0) {
      g.save(); g.beginPath(); g.rect(0, 0, ex, s.BH); g.clip();
      g.drawImage(s.sh, 0, 0); g.drawImage(s.paint, 0, 0); g.restore();
      // the fresh blob at the leading edge swells slightly
      if (sp < 1) { const yb = 150 + Math.sin(ex * 0.06) * 34; g.fillStyle = "rgba(201,67,31,.0)"; }
    }
    // tube: rides the leading edge in board space, then lifts away
    const tin = oExpo(clamp((lt - 0.06) / 0.2)), tout = iCubic(clamp((lt - 0.84) / 0.2));
    const bx = 580, by = 452;
    const nyLocal = 130 + Math.sin(ex * 0.055 + 1) * 34;
    const nx = bx + ex + (1 - tin) * 420 + tout * 360, ny = by + nyLocal - 26 - (1 - tin) * 120 - tout * 140 + bo * 0;
    const squeeze = 1 - 0.18 * sp;
    s.tube.style.transform = `translate(${(nx + bo * 620).toFixed(1)}px,${ny.toFixed(1)}px) rotate(${(-40 + Math.sin(lt * 7) * 2).toFixed(2)}deg)`;
    s.bd.setAttribute("transform", `translate(52 70) scale(1 ${squeeze.toFixed(3)}) translate(-52 -70)`);
    s.tube.style.opacity = (Math.min(tin * 1.6, 1) * (1 - tout)).toFixed(3);
  },
});
