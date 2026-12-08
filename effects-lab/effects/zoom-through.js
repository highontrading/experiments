// Zoom Through: the camera dives into his sunglasses lens, an aperture iris closes to black, re-opens and pulls straight back out.
FX.def("zoom-through", {
  name: "Zoom Through", cat: "camera",
  desc: "The camera dives at speed into one lens of their sunglasses, a camera iris snaps shut to black and re-opens as the shot rockets back out to the wide.",
  use: "A transition between ideas or scenes: 'let's go deeper', chapter breaks, before-and-after reveals.",
  needs: ["head"],
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.02, -14], ["pv-thump", 0.4, -12], ["pv-click", 0.52, -18], ["pv-reverse", 0.56, -16], ["pv-whip", 0.62, -18]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;width:1080px;top:1430px;text-align:center;font:500 22px var(--mono);letter-spacing:.3em;color:var(--muted);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ember);box-shadow:0 0 12px var(--ember);margin-right:16px;vertical-align:2px"></span><span class="v"></span>`;
    return { cv, g: cv.getContext("2d"), lab, v: lab.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // smoothed lens position (left lens) from the head track
    let lx = 0, ly = 0, n = 0;
    for (let f = k.ft - 2; f <= k.ft + 2; f++) { const tr = L.track(clamp(f, 0, SN1)); if (!tr) continue;
      const [cx, ht, hw, ch] = tr.head; lx += cx - 0.52 * hw; ly += ht + 0.565 * (ch - ht); n++; }
    lx /= n; ly /= n;
    // zoom curve (log scale): anticipation, dive, black, pull-out, settle
    const ZMAX = Math.log(34);
    const ant = 0;
    const dive = iQuad(clamp((lt - 0.02) / 0.4));
    const pull = oExpo(clamp((lt - 0.6) / 0.5));
    const inBlack = lt >= 0.42 && lt < 0.6;
    let ls = lt < 0.6 ? ant + ZMAX * dive : ZMAX * (1 - pull) * 0.8 + 0.012 * Math.sin(clamp((lt - 0.98) / 0.2) * Math.PI);
    if (lt >= d) ls = 0;
    // velocity -> motion blur
    const e = 1 / 60, lsAt = (t) => t < 0.6 ? ZMAX * iQuad(clamp((t - 0.02) / 0.4)) : ZMAX * (1 - oExpo(clamp((t - 0.6) / 0.5))) * 0.8;
    const vel = Math.abs(lsAt(lt + e) - lsAt(lt - e)) / (2 * e);
    const cen = lt < 0.6 ? ioCubic(clamp((lt - 0.02) / 0.36)) : 1 - oExpo(clamp((lt - 0.6) / 0.42));
    const sx = lerp(lx, 540, cen), sy = lerp(ly, 900, cen);   // where the lens sits on screen
    if (!inBlack && lt < d) L.cam({ s: Math.exp(ls), ox: lx, oy: ly, x: sx - lx, y: sy - ly, blur: Math.min(6, vel * 0.45) });
    // iris: closes over the lens as we enter it, opens from the centre on the way out
    const g = s.g; g.clearRect(0, 0, 1080, 1920);
    const close = ioCubic(clamp((lt - 0.3) / 0.13));       // 0 open .. 1 shut
    const open = ioCubic(clamp((lt - 0.56) / 0.26));
    const shut = lt < 0.5 ? close : 1 - open;
    if (shut > 0.001 && lt < d) {
      const cx = sx, cy = sy;
      const R = lerp(1400, 0, shut), rot = (lt < 0.5 ? close : 2 - open) * 1.4;
      const B = 7, pts = [];
      for (let i = 0; i < B; i++) { const a = rot + i * Math.PI * 2 / B; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
      g.fillStyle = "#050506"; g.fillRect(0, 0, 1080, 1920);
      if (R > 0.5) { g.globalCompositeOperation = "destination-out"; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.globalCompositeOperation = "source-over"; }
      // blade edges continue past the opening
      g.strokeStyle = "rgba(242,237,227,.20)"; g.lineWidth = 1.5;
      for (let i = 0; i < B; i++) { const p = pts[i], q = pts[(i + 1) % B]; const dx = q[0] - p[0], dy = q[1] - p[1], L2 = Math.hypot(dx, dy) || 1;
        g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - dx / L2 * 2400, p[1] - dy / L2 * 2400); g.stroke(); }
      // soft inner shadow on the blades' edge
      if (R > 2) { const rg = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.02); rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,0,0,.55)");
        g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip(); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920); g.restore(); }
      // glint across the shut iris
      if (inBlack || shut > 0.98) {
        const gp = clamp((lt - 0.42) / 0.16);
        const gx = lerp(200, 880, ioSine(gp));
        const lg = g.createLinearGradient(gx - 260, 0, gx + 260, 0);
        lg.addColorStop(0, "rgba(242,237,227,0)"); lg.addColorStop(0.5, `rgba(242,237,227,${(0.08 * Math.sin(gp * Math.PI)).toFixed(3)})`); lg.addColorStop(1, "rgba(242,237,227,0)");
        g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
      }
    }
    // f-stop readout while the iris works
    const la = clamp(Math.min((lt - 0.3) / 0.08, (0.78 - lt) / 0.1));
    fx(s.lab, la, 0, `translateY(${((1 - la) * 10).toFixed(1)}px)`);
    const fst = lt < 0.5 ? lerp(1.4, 22, close) : lerp(22, 1.4, open);
    txt(s.v, `ƒ/${fst.toFixed(1)} · THROUGH THE LENS`);
  },
});
