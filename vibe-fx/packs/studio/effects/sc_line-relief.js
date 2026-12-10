// Line Relief: the frame becomes a paper print of fine horizontal ridge lines; where he and the chair are, the lines bulge
// up into a relief of his shape (one copper line through his eyes), then they flatten and the video returns.
FX.def("sc_line-relief", {
  name: "Line Relief", cat: "person",
  desc: "The frame turns into a paper print of fine graphite ridge lines; where he and the walnut chair sit, the lines swell up into a living relief of his shape, a single copper line running through his eyes, then they flatten and the video returns.",
  use: "Artful intros, music, data or 'signal' moments: turn the speaker into a printed relief-map portrait for a beat.",
  needs: ["cut", "head"],
  params: { label: "RELIEF · 88 LINES" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, 0], ["pv-riser", 0.04, -24, 0], ["pv-shimmer", 0.2, -20, 0.1], ["pv-reverse", 0.9, -20, 0]],
  setup(L) {
    const GW = 180, GH = 320;          // sample grid (6 px)
    const sm = document.createElement("canvas"); sm.width = GW; sm.height = GH;
    const smx = sm.getContext("2d", { willReadFrequently: true });
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:394px;display:flex;align-items:center;gap:12px;font:500 21px var(--mono);letter-spacing:.2em;color:var(--ink);white-space:nowrap";
    tag.innerHTML = `<span style="width:28px;height:2px;background:var(--ink)"></span>${this.params.label}`;
    return { GW, GH, sm, smx, tag, imgs: new Map() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, F = k.F, c = L.cf;
    const paperIn = oQuint(clamp(lt / 0.22)), paperOut = ioCubic(clamp((lt - (d - 0.14)) / 0.22));
    const amp = spring(lt - 0.08, 0.55, 11) * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.2)));
    const url = L.cutUrl(k.ft); L.need(url);
    let im = s.imgs.get(url);
    if (!im) { im = new Image(); im.src = url; s.imgs.set(url, im); if (s.imgs.size > 6) s.imgs.delete(s.imgs.keys().next().value); }
    s.tok = F;
    const eyeY = k.head[1] + 100;
    fx(s.tag, oCubic(clamp((lt - 0.1) / 0.2)) * (1 - clamp((lt - (d - 0.24)) / 0.14)));
    const draw = () => {
      if (s.tok !== F) return;
      const m = s.smx; m.clearRect(0, 0, s.GW, s.GH); m.filter = "blur(1.6px)"; m.drawImage(im, 0, 0, s.GW, s.GH); m.filter = "none";
      const dd = m.getImageData(0, 0, s.GW, s.GH).data;
      const hg = (gx, gy) => { const i = (clamp(gy, 0, s.GH - 1) * s.GW + clamp(gx, 0, s.GW - 1)) * 4;
        const a = dd[i + 3] / 255; if (a < 0.02) return 0; const lum = (dd[i] * .3 + dd[i + 1] * .59 + dd[i + 2] * .11) / (255 * a);
        return a * (16 + 30 * lum); };
      const hAt = (x, y) => { const fx0 = x / 6, fy0 = y / 6, gx = Math.floor(fx0), gy = Math.floor(fy0), u = fx0 - gx, v = fy0 - gy;
        return lerp(lerp(hg(gx, gy), hg(gx + 1, gy), u), lerp(hg(gx, gy + 1), hg(gx + 1, gy + 1), u), v); };
      c.save();
      const pa = paperIn * (1 - paperOut);
      // paper wipes down from the top
      const py = lerp(0, H, paperIn);
      c.globalAlpha = 1 - paperOut;
      const pg = c.createLinearGradient(0, 0, W, H); pg.addColorStop(0, "#F4F5F3"); pg.addColorStop(1, "#E4E8E9");
      c.fillStyle = pg; c.fillRect(0, 0, W, py);
      // ridge lines, top to bottom, each one occluding what is behind it
      const Y0 = 446, Y1 = 1588, GAP = 13, X0 = 72, X1 = 1008;
      let copperDone = false;
      for (let y = Y0; y <= Y1; y += GAP) {
        if (y > py) break;
        const ry = lerp(380, 1700, clamp((lt - 0.3) / 0.6)), wave = 0.05 * Math.sin(y * 0.02 - lt * 9) + 0.32 * Math.exp(-(((y - ry) / 70) ** 2)) * clamp((lt - 0.3) / 0.1);
        const pts = [];
        for (let x = X0; x <= X1; x += 4) pts.push([x, y - hAt(x, y) * amp * (1 + wave) * 1.7]);
        // occluding fill under the line
        c.beginPath(); c.moveTo(X0, y + 2);
        pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(X1, y + 2); c.closePath();
        c.fillStyle = "#EEF0EF"; c.fill();
        const isEye = !copperDone && y >= eyeY - GAP / 2;
        if (isEye) copperDone = true;
        c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
        c.lineWidth = isEye ? 2.6 : 1.5; c.strokeStyle = isEye ? "#B8703F" : "rgba(18,24,32,.82)"; c.lineJoin = "round"; c.stroke();
      }
      c.restore();
    };
    if (im.complete && im.naturalWidth) draw(); else im.decode().then(draw).catch(() => {});
  },
});
