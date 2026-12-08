// Chair Wipe: a giant walnut chair silhouette (side profile of his chair) sweeps right-to-left through the frame; behind its
// rear post the shot cuts to a close-up. It holds, then the chair sweeps back left-to-right and the wide shot returns behind it.
FX.def("sc_chair-wipe", {
  name: "Chair Wipe", cat: "frame",
  desc: "A giant walnut chair silhouette in real wood grain sweeps through the frame as a shaped wipe, cutting to a close-up behind its rear leg, then sweeps back the other way and the wide shot returns behind it.",
  use: "Scene changes, punch-ins to a close-up, furniture and interior content, or any cut that should feel branded and physical.",
  needs: [],
  params: { punch: 1.6 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -14, 0.5], ["pv-thump", 0.2, -15, 0], ["pv-glass", 0.36, -24, -0.2], ["pv-whoosh", 0.74, -15, -0.5], ["pv-thump", 0.96, -16, 0]],
  setup(L) {
    // walnut grain texture (vertical figure, for the posts)
    const c = document.createElement("canvas"); c.width = 400; c.height = 1100;
    const g = c.getContext("2d"), r = rng(7301);
    g.fillStyle = "#5B3521"; g.fillRect(0, 0, 400, 1100);
    // seamless tile: lines wrap horizontally (drawn at x-400, x, x+400) and their waves have whole periods over 1100 px
    for (let i = 0; i < 150; i++) {
      const x0 = r() * 400, a = 3 + r() * 12, n = 1 + Math.floor(r() * 3), ph = r() * 6, dark = r() < 0.6;
      g.strokeStyle = dark ? `rgba(30,15,7,${(0.12 + r() * 0.34).toFixed(3)})` : `rgba(176,118,76,${(0.06 + r() * 0.16).toFixed(3)})`;
      g.lineWidth = 0.6 + r() * 2.8;
      for (const off of [-400, 0, 400]) { g.beginPath();
        for (let y = 0; y <= 1100; y += 10) { const x = x0 + off + a * Math.sin(y / 1100 * Math.PI * 2 * n + ph); y === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke(); }
    }
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(28,14,6,${(0.2 + r() * 0.3).toFixed(3)})`; g.fillRect(r() * 400, r() * 1100, 1, 3 + r() * 8); }
    const url = c.toDataURL("image/jpeg", 0.9); L.need(url);
    // close-up layer (real footage, punched in), revealed behind the chair
    const cu = el("div", "abs", L.OV);
    cu.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const cuImg = el("div", "abs", cu);
    cuImg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:0 0;filter:contrast(1.04) saturate(.96);";
    const tag = el("div", "abs", cu);
    tag.style.cssText = "left:80px;top:392px;display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.22em;color:rgba(18,24,32,.85);white-space:nowrap;";
    tag.innerHTML = `<span class="dot"></span>CLOSE-UP · 85 MM`;
    // the chair: ONE closed side-profile silhouette (facing left), local units, drawn on a canvas above the close-up
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const shape = [[792, 250], [868, 236], [916, 246], [922, 430], [914, 622], [884, 840], [872, 1040], [880, 1300], [884, 1800], [832, 1800],
      [822, 1300], [812, 1112], [196, 1112], [176, 1450], [160, 1800], [112, 1800], [126, 1450], [130, 1112], [118, 1044], [74, 1042],
      [58, 1018], [62, 984], [82, 962], [796, 958], [806, 760], [796, 622], [774, 440], [778, 300]];
    const edge = [[916, -2000], [916, 246], [922, 430], [914, 622], [884, 840], [872, 1040], [880, 1300], [884, 1800], [884, 4000]];
    const pat = cv.getContext("2d").createPattern(c, "repeat");
    return { cu, cuImg, tag, cv, ctx: cv.getContext("2d"), pat, shape, edge, url };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    L.need(s.url);
    const T1 = 0.42, T2 = d - 0.42;
    const p1 = ioCubic(clamp(lt / T1)), p2 = ioCubic(clamp((lt - T2) / 0.42));
    const pass2 = lt >= T2;
    const X = pass2 ? lerp(-1020, 1140, p2) : lerp(1140, -1020, p1);   // pass 2: mirrored chair travels left -> right
    const vel = (pass2 ? 1 : -1) * Math.sin(Math.PI * (pass2 ? p2 : p1));
    const SY = 1.0, OY = 96;
    const tx = (x) => (pass2 ? 1000 - x : x) + X, ty = (y) => y * SY + OY;
    const g = s.ctx; g.clearRect(0, 0, 1080, 1920);
    const chairOn = (lt >= 0 && lt <= T1 + 0.01) || (pass2 && p2 < 1);
    if (chairOn) {
      const path = (dx) => { g.beginPath(); s.shape.forEach(([x, y], i) => { const X0 = tx(x) + dx, Y0 = ty(y); i ? g.lineTo(X0, Y0) : g.moveTo(X0, Y0); }); g.closePath(); };
      // directional smear along the travel axis only (trailing copies)
      for (let j = 6; j >= 1; j--) { path(-vel * j * 9); g.fillStyle = `rgba(78,46,27,${(0.09 * Math.abs(vel)).toFixed(3)})`; g.fill(); }
      // soft cast shadow on the frame behind
      g.save(); g.filter = "blur(22px)"; path(30 * (pass2 ? -1 : 1)); g.fillStyle = "rgba(24,36,46,.28)"; g.fill(); g.restore();
      path(0); g.save(); g.clip();
      g.fillStyle = "#5E3720"; g.fillRect(0, 0, 1080, 1920);
      g.save(); g.translate(X % 400, 0); g.fillStyle = s.pat; g.fillRect(-400, 0, 1880, 1920); g.restore();
      const lx0 = tx(pass2 ? 920 : 60), lx1 = tx(pass2 ? 60 : 920);
      const lg = g.createLinearGradient(lx0, 0, lx1, 0);   // light from screen-left
      const left = Math.min(lx0, lx1) === lx0;
      lg.addColorStop(0, left ? "rgba(255,214,176,.16)" : "rgba(20,10,4,.26)"); lg.addColorStop(1, left ? "rgba(20,10,4,.26)" : "rgba(255,214,176,.16)");
      g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
      g.restore();
      path(0); g.strokeStyle = "rgba(255,214,176,.28)"; g.lineWidth = 2; g.stroke();
    }
    // close-up layer clipped to everything right of the rear post's outer edge
    const e = s.edge.map(([x, y]) => [tx(x), ty(y)]);
    const poly = [...e, [4000, 4000], [4000, -2000]];
    const cuOn = lt > 0.02 && !(pass2 && p2 >= 1);
    vis(s.cu, cuOn);
    if (cuOn) {
      const full = lt >= T1 && !pass2;
      s.cu.style.clipPath = full ? "none" : `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
      L.frameEl(s.cuImg);
      const [hx, ht, , chin] = k.head, fx0 = hx - 20, fy0 = (ht + chin) / 2 + 40;
      const sc = P.punch + 0.12 * clamp(lt / d);
      s.cuImg.style.transform = `translate(${(540 - fx0 * sc).toFixed(1)}px,${(800 - fy0 * sc).toFixed(1)}px) scale(${sc.toFixed(4)})`;
      const tp = oCubic(clamp((lt - 0.36) / 0.2));
      fx(s.tag, tp * (pass2 ? 1 - clamp(p2 * 2) : 1), 0, `translateY(${((1 - tp) * 12).toFixed(1)}px)`);
    }
  },
});
