// Drawing Alive: the camera pushes into the children's drawings pinned on the left wall and one comes alive: the crayon
// kid waves, wax rays spin around the little scribbled sun, a "hi!" scrawls itself, then we pull back.
FX.def("cs_drawing-alive", {
  name: "Drawing Alive", cat: "decor",
  desc: "The camera pushes into the children's crayon drawings pinned on the wall and one wakes up: the little stick kid waves a crayon arm, waxy rays spin around the scribbled sun beside it and a vermilion 'hi!' scrawls itself, before the camera pulls back to him.",
  use: "Closers and warm, playful moments: family, kids, imagination, or a wink to the room that the viewer can discover.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.04,
  sfx: [["pv-whoosh", 0.0, -19, -0.5], ["pv-pop", 0.34, -20, -0.6], ["pv-shimmer", 0.42, -22, -0.4], ["pv-pop2", 0.62, -21, -0.6], ["pv-typing", 0.74, -22, -0.6], ["pv-reverse", 1.2, -20, -0.4]],
  setup(L) {
    // sharpen for the magnified footage
    const svg = el("div", "abs", L.IF);
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs><filter id="csDaSharp" color-interpolation-filters="sRGB">
      <feConvolveMatrix order="3" kernelMatrix="0 -0.4 0  -0.4 2.6 -0.4  0 -0.4 0" preserveAlpha="true"/></filter></defs></svg>`;
    // a small feathered paper patch that erases only the kid's original arm, so the new one can wave
    const patch = el("div", "abs", L.IF);
    patch.style.cssText = "left:72px;top:248px;width:36px;height:40px;border-radius:50%;background:radial-gradient(closest-side, #E6E2DB 55%, rgba(230,226,219,0));";
    const kid = el("div", "abs", L.IF);
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920; cv.style.filter = "blur(0.5px)";
    return { patch, kid, cv, g: cv.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    // camera: push in onto the drawings, hold, pull back to rest exactly at t1
    const pin = ioCubic(clamp(lt / 0.36)), pout = ioCubic(clamp((lt - (d - 0.34)) / 0.34));
    const z = Math.min(pin, 1 - pout);
    const S = 1 + 1.05 * z, OX = 270, OY = 330;
    L.cam({ s: S, ox: OX, oy: OY, x: (540 - OX) * z, y: (660 - OY) * z });
    if (z > 0.01) L.video({ filter: `url(#csDaSharp) contrast(${(1 + 0.06 * z).toFixed(3)}) saturate(${(1 + 0.05 * z).toFixed(3)})` });
    const alive = clamp((lt - 0.3) / 0.08) * (1 - clamp((lt - (d - 0.36)) / 0.08));
    const on = alive > 0;
    s.patch.style.display = on ? "block" : "none"; s.kid.style.display = "none";
    if (!on) return;
    const a = lt - 0.3;
    // hop: two little jumps with squash on landing
    const hopT = (a % 0.32) / 0.32, hopN = Math.floor(a / 0.32);
    const jump = hopN < 3 ? Math.sin(Math.PI * hopT) : 0;
    const squash = hopN < 3 && hopT < 0.12 ? 1 - 0.08 * Math.sin(hopT / 0.12 * Math.PI) : 1;
    s.patch.style.opacity = alive.toFixed(3);
    // crayon helpers (thin waxy multi-pass strokes)
    const boil = Math.floor(k.F / 3);
    const cray = (pts, col, w, seed) => { for (let p = 0; p < 3; p++) { const r = rng(seed * 13 + p * 7 + boil * 31);
        g.strokeStyle = col; g.globalAlpha = (p ? 0.5 : 0.9) * alive; g.lineWidth = w * (p ? 0.5 : 0.8); g.lineCap = "round"; g.lineJoin = "round";
        g.beginPath(); pts.forEach(([x, y], i) => { const jx = (r() - .5) * 0.9, jy = (r() - .5) * 0.9; i ? g.lineTo(x + jx, y + jy) : g.moveTo(x + jx, y + jy); }); g.stroke(); } g.globalAlpha = 1; };
    // the waving arm, attached to the hopping body
    const sx = 102, sy = 267;
    const wave = -2.3 + 0.55 * Math.sin(a * 16);
    const ex = sx + Math.cos(wave) * 13, ey = sy + Math.sin(wave) * 13;
    const hx = ex + Math.cos(wave + 0.4) * 12, hy = ey + Math.sin(wave + 0.4) * 12;
    cray([[sx, sy], [ex, ey], [hx, hy]], "#D9C27A", 6.5, 1);
    g.globalAlpha = alive; g.fillStyle = "#E6B98E"; g.beginPath(); g.arc(hx, hy, 3.4, 0, 7); g.fill(); g.globalAlpha = 1;
    // wave marks
    const wm = clamp((a - 0.12) / 0.1);
    if (wm > 0) for (let i = 0; i < 2; i++) { const R = 30 + i * 6, c0 = wave - 0.5, pts = [];
      for (let t = 0; t <= 1; t += 0.1) { const an = c0 + t * 0.9; pts.push([sx + Math.cos(an) * R, sy + Math.sin(an) * R]); }
      cray(pts, "#8C6A48", 3, 10 + i); }
    // the sun on the neighbouring drawing: wax rays spin round it, the core pulses
    const SX = 240, SY = 366, sp = clamp((a - 0.05) / 0.16);
    for (let i = 0; i < 9; i++) { const bo = Math.floor(k.F / 3) % 3, an = i / 9 * Math.PI * 2 + a * 2.2 + (bo - 1) * 0.06 * (i % 2 ? 1 : -1), l = 7 + 3 * Math.sin(a * 12 + i) + ((i + bo) % 3) * 1.5;
      const q = clamp(sp * 1.6 - i * 0.06); if (q <= 0) continue;
      cray([[SX + Math.cos(an) * 15, SY + Math.sin(an) * 15], [SX + Math.cos(an) * (15 + l * q), SY + Math.sin(an) * (15 + l * q)]], "#E2A53A", 3, 20 + i); }
    if (sp > 0) { const pts = []; for (let t = 0; t <= 6.5; t += 0.3) pts.push([SX + Math.cos(t + a * 3) * (11 + Math.sin(a * 14) * 1.2), SY + Math.sin(t + a * 3) * (11 + Math.sin(a * 14) * 1.2)]); cray(pts.slice(0, Math.ceil(pts.length * sp)), "#EBB94A", 3.2, 40); }
    // "hi!" in vermilion crayon, written stroke by stroke beside the kid
    const hp = clamp((a - 0.42) / 0.24);
    if (hp > 0) {
      const strokes = [[[133.0, 228.1], [131.3, 250.2]], [[131.3, 241.7], [136.4, 236.6], [139.8, 240.0], [139.8, 250.2]], [[145.8, 239.2], [145.8, 250.2]], [[145.8, 232.3], [146.2, 233.6]], [[152.6, 224.7], [151.7, 243.4]], [[151.7, 249.3], [152.1, 250.6]]];
      strokes.forEach((st, i) => { const q = clamp(hp * strokes.length - i); if (q <= 0) return;
        const pts = st.length === 2 ? [st[0], [lerp(st[0][0], st[1][0], q), lerp(st[0][1], st[1][1], q)]] : st.slice(0, Math.max(2, Math.ceil(st.length * q)));
        cray(pts, "#E4572E", 4, 60 + i); });
    }
  },
});
