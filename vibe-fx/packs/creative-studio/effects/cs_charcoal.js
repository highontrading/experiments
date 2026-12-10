// Charcoal Study: the frame turns into a charcoal life drawing on toned paper; a vinyl eraser scrubs across it in
// vigorous strokes and the real photo shows through the rubbed-out swaths (with smudged edges and crumbs).
FX.def("cs_charcoal", {
  name: "Charcoal Study", cat: "person",
  desc: "The shot becomes a smudgy charcoal life drawing on sand-toned paper, then a white vinyl eraser scrubs across it in quick strokes and the real photo shows through the rubbed-out swaths, leaving soft smears and crumbs.",
  use: "Openers, 'from sketch to real' moments, creative-process and art-themed reels.",
  needs: [],
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.0, -16], ["pv-swipe", 0.3, -19, -0.3], ["pv-swipe", 0.46, -20, 0.3], ["pv-swipe", 0.62, -20, -0.2], ["pv-swipe", 0.78, -21, 0.3], ["pv-glow", 0.98, -22]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    // sand-toned paper (205,190,160) and warm charcoal (30,23,18)
    const P = [0.80, 0.745, 0.63], C = [0.115, 0.09, 0.07];
    const row = (i) => `${-(P[i] - C[i]).toFixed(3)} 0 0 0 ${P[i].toFixed(3)}`;
    svg.innerHTML = `<filter id="csCharc" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 0 1" result="g"/>
      <feGaussianBlur in="g" stdDeviation="1.1" result="b1"/>
      <feGaussianBlur in="g" stdDeviation="4.5" result="b2"/>
      <feComposite in="b2" in2="b1" operator="arithmetic" k2="9" k3="-9" k4="-0.05" result="edge"/>
      <feGaussianBlur in="g" stdDeviation="3" result="gs"/>
      <feComponentTransfer in="gs" result="tone"><feFuncR type="table" tableValues="0.9 0.74 0.52 0.3 0.13 0.03 0 0"/></feComponentTransfer>
      <feTurbulence type="fractalNoise" baseFrequency="0.42 0.035" numOctaves="2" seed="7" result="tz"/>
      <feColorMatrix in="tz" type="matrix" values="1.2 0 0 0 -0.2  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1" result="tooth"/>
      <feComposite in="tone" in2="tooth" operator="arithmetic" k1="0.75" k2="0.6" result="dens"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="fib"/>
      <feComposite in="dens" in2="edge" operator="arithmetic" k2="1" k3="1" result="d1"/>
      <feComposite in="d1" in2="fib" operator="arithmetic" k2="1" k3="0.10" k4="-0.05" result="d2"/>
      <feColorMatrix in="d2" type="matrix" values="${row(0)}  ${row(1)}  ${row(2)}  0 0 0 0 1"/>
    </filter>`;
    L.IF.appendChild(svg);
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "inset:0;";
    const art = el("div", "abs", wrap); art.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#csCharc);";
    // paper vignette + warm light from the window so the sheet feels lit, not flat
    const light = el("div", "abs", wrap);
    light.style.cssText = "inset:0;background:radial-gradient(90% 60% at 92% 38%, rgba(255,236,200,.22), rgba(255,236,200,0) 60%)," +
      "radial-gradient(130% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(60,40,20,.28) 100%);mix-blend-mode:soft-light;";
    // the real photo, shown only where the eraser has rubbed (clip-path union of eraser footprints)
    const real = el("div", "abs", wrap); real.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const smudge = el("canvas", "", wrap); smudge.width = 1080; smudge.height = 1920;
    // a signature in the corner like a real study
    const sig = el("div", "abs", wrap);
    sig.style.cssText = "left:640px;top:1440px;font:400 54px Hand;color:rgba(30,23,18,.72);transform:rotate(-6deg);white-space:nowrap;";
    sig.textContent = "study no. 7";
    // eraser block (white vinyl, paper sleeve with vermilion band)
    const er = el("div", "abs", wrap);
    er.style.cssText = "left:0;top:0;width:250px;height:112px;margin:-56px 0 0 -125px;";
    er.innerHTML = `
      <div style="position:absolute;left:-30px;top:30px;width:290px;height:110px;border-radius:30px;background:rgba(24,12,4,.42);filter:blur(16px)"></div>
      <div style="position:absolute;inset:0;border-radius:12px;background:linear-gradient(180deg,#F6F0E6 0%,#E9E0D2 55%,#CFC3B1 100%);
        box-shadow:inset -3px 0 0 rgba(255,255,255,.7), inset 0 -6px 10px rgba(80,60,40,.18)"></div>
      <div style="position:absolute;left:0;top:0;width:44px;height:112px;border-radius:12px 0 0 12px;background:linear-gradient(90deg,rgba(40,30,22,.55),rgba(40,30,22,.12) 70%,rgba(40,30,22,0))"></div>
      <div style="position:absolute;left:78px;top:-3px;width:150px;height:118px;border-radius:4px;background:linear-gradient(180deg,#F4EBDD,#E2D3BB 70%,#C9B696);
        box-shadow:0 2px 6px rgba(24,12,4,.35), inset 0 1px 0 rgba(255,255,255,.6)">
        <div style="position:absolute;left:0;right:0;top:18px;height:26px;background:linear-gradient(180deg,#EB6239,#C8461F)"></div>
        <div style="position:absolute;left:0;right:0;top:58px;text-align:center;font:700 20px var(--mono);letter-spacing:.2em;color:#2A1E15">VINYL</div>
        <div style="position:absolute;left:0;right:0;top:84px;text-align:center;font:500 20px var(--mono);letter-spacing:.12em;color:#8C6A48">No.4B</div>
      </div>`;
    return { wrap, art, real, smudge, ctx: smudge.getContext("2d"), er, sig };
  },
  frame(k, L, s) {
    const lt = k.lt, live = lt < k.d + 0.0;
    vis(s.wrap, live); if (!live) return;
    L.frameEl(s.art); L.frameEl(s.real);
    // eraser path: a diagonal approach then four vigorous back-and-forth strokes down the frame
    const KP = [[1180, 520], [140, 640], [960, 860], [120, 1080], [980, 1300], [200, 1500], [1220, 1560]];
    const T0 = 0.26, T1 = 0.98;               // eraser active
    const segs = KP.length - 1;
    const posAt = (u) => { // u 0..1 over the whole path, each stroke eased (accelerate, decelerate at turn)
      const x = clamp(u) * segs, i = Math.min(segs - 1, Math.floor(x)), f = ioSine(x - i);
      const a = KP[i], b = KP[i + 1];
      // slight arc so strokes feel hand-driven
      const bow = Math.sin(Math.PI * f) * (i % 2 ? 26 : -26);
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + bow];
    };
    const u = clamp((lt - T0) / (T1 - T0));
    const ANG = -24 * Math.PI / 180, HW = 165, HH = 92;   // footprint half-size (eraser held close to camera)
    // build the union of footprints swept so far
    const N = Math.ceil(u * 220);
    const r = rng(77);
    let d = "";
    const ca = Math.cos(ANG), sa = Math.sin(ANG);
    const foot = [];
    // rounded-rectangle footprint (superellipse), unit size
    const RR = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, c0 = Math.cos(a), s0 = Math.sin(a);
      RR.push([Math.sign(c0) * Math.pow(Math.abs(c0), 0.45), Math.sign(s0) * Math.pow(Math.abs(s0), 0.45)]); }
    for (let i = 0; i <= N; i++) {
      const [x, y] = posAt(i / 220);
      const jx = (r() - .5) * 18, jy = (r() - .5) * 18, sw = HW * (0.92 + r() * 0.12), sh = HH * (0.9 + r() * 0.14);
      foot.push([x + jx, y + jy, sw, sh]);
      if (i > N - 1 && N > 0 && u < 1) {} // eraser head drawn separately
      const pts = RR.map(([px, py]) => [x + jx + px * sw * ca - py * sh * sa, y + jy + px * sw * sa + py * sh * ca]);
      d += "M" + pts.map(p => p[0].toFixed(0) + " " + p[1].toFixed(0)).join("L") + "Z";
    }
    s.real.style.clipPath = N > 0 ? `path('${d}')` : "path('M0 0Z')";
    // smudge ring: charcoal dust smeared along the edges of the rubbed area
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    if (N > 0) {
      c.save();
      const poly = (sc) => { c.beginPath(); foot.forEach(([x, y, sw, sh]) => {
        const pts = RR.map(([px, py]) => [x + (px * sw * ca - py * sh * sa) * sc, y + (px * sw * sa + py * sh * ca) * sc]);
        c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); }); };
      c.filter = "blur(12px)"; c.fillStyle = "rgba(38,28,20,.55)"; poly(1.04); c.fill();
      c.globalCompositeOperation = "destination-out"; c.filter = "blur(22px)"; c.fillStyle = "rgba(0,0,0,1)"; poly(0.74); c.fill();
      c.globalCompositeOperation = "source-over"; c.filter = "none";
      // only keep the smear inside the rubbed area
      c.globalCompositeOperation = "destination-in"; c.fillStyle = "#000"; poly(1.0); c.fill();
      c.globalCompositeOperation = "source-over";
      // eraser crumbs along the trail
      const rc = rng(5);
      for (let i = 0; i < 18; i++) {
        const uu = rc(), x0 = rc(), y0 = rc(), sz = 2.5 + rc() * 3.5, rot = rc() * 3;
        if (uu > u - 0.04) continue;
        const [px, py] = posAt(uu);
        const age = clamp((u - uu) / 0.2);
        const cx = px + (x0 - .5) * 300, cy = py + (y0 - .5) * 120 + age * 18;
        c.save(); c.translate(cx, cy); c.rotate(rot);
        c.fillStyle = "rgba(24,12,4,.35)"; c.beginPath(); c.ellipse(-2, 3, sz * 1.5, sz * 0.8, 0, 0, 7); c.fill();
        c.fillStyle = "#CFC4B2"; c.beginPath(); c.ellipse(0, 0, sz * 1.5, sz * 0.75, 0, 0, 7); c.fill();
        c.fillStyle = "rgba(60,45,32,.55)"; c.beginPath(); c.ellipse(-sz * 0.4, sz * 0.2, sz * 0.9, sz * 0.4, 0, 0, 7); c.fill();
        c.restore();
      }
      c.restore();
    }
    // eraser block
    const inE = clamp((lt - (T0 - 0.12)) / 0.12), outE = clamp((lt - T1) / 0.14);
    const ep = u < 1 ? posAt(u) : posAt(1);
    let ex = ep[0], ey = ep[1];
    if (lt < T0) { const q = oCubic(inE); ex = lerp(1340, KP[0][0], q); ey = lerp(420, KP[0][1], q); }
    if (outE > 0) { const q = iCubic(outE); ex += q * 260; ey += q * 60; }
    // the block leans into the direction of travel
    const du = 0.004, p2 = posAt(Math.min(1, u + du)), vx = (p2[0] - ep[0]);
    const lean = clamp(vx / 30, -1, 1) * 7;
    vis(s.er, lt > T0 - 0.12 && outE < 1);
    s.er.style.transform = `translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px) rotate(${(-24 + lean).toFixed(2)}deg) scale(1.25)`;
    // drawing in (0..0.22) and the leftover sheet lifting out at the end
    const inn = oCubic(clamp(lt / 0.2));
    const out = ioCubic(clamp((lt - (k.d - 0.2)) / 0.2));
    s.art.style.opacity = (0.25 + 0.75 * inn).toFixed(3);
    s.wrap.style.opacity = (1 - out).toFixed(3);
    fx(s.sig, clamp((lt - 0.08) / 0.2) * (1 - clamp((u - 0.7) / 0.2)), 0, "rotate(-6deg)");
    L.cam({ s: 1 + 0.02 * ioSine(clamp(lt / k.d)) * (1 - out) });
  },
});
