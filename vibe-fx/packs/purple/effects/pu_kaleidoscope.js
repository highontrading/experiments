// Kaleidoscope: an iris opens on a 12-wedge mirrored kaleidoscope of the live footage that turns and blooms, then collapses back.
FX.def("pu_kaleidoscope", {
  name: "Kaleidoscope", cat: "camera",
  desc: "An iris opens from his chest into a turning 12-wedge kaleidoscope built from the live footage, with hairline seams and a dial readout, then folds back into the shot.",
  use: "Dreamy transitions, music drops and 'mind-blown' beats: anywhere the edit should briefly turn hypnotic.",
  needs: [],
  params: { wedges: 12 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-shimmer", 0.08, -18], ["pv-glass", 0.3, -21, 0.2], ["pv-reverse", 0.82, -17]],
  setup(L) {
    const N = 12, CX = 540, CY = 800, R = 1400;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const spin = el("div", "abs", wrap);
    spin.style.cssText = `left:${CX - R}px;top:${CY - R}px;width:${2 * R}px;height:${2 * R}px;transform-origin:50% 50%;`;
    const half = 15 + 0.35;                       // half wedge angle (+ overlap so no seams)
    const tx = Math.tan(half * Math.PI / 180) * R;
    const wedges = [...Array(N)].map((_, i) => {
      const w = el("div", "abs", spin);
      w.style.cssText = `left:0;top:0;width:${2 * R}px;height:${2 * R}px;transform-origin:50% 50%;transform:rotate(${i * 360 / N}deg);
        clip-path:polygon(${R}px ${R}px, ${(R - tx).toFixed(1)}px 0px, ${(R + tx).toFixed(1)}px 0px);`;
      // the footage, mirror-tiled 3×3 so a wedge never runs off the edge of the frame
      const im = el("div", "abs", w);
      im.style.cssText = "width:3240px;height:5760px;";
      const tiles = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const t = el("div", "abs", im);
        t.style.cssText = `left:${(a + 1) * 1080}px;top:${(b + 1) * 1920}px;width:1080px;height:1920px;background-size:100% 100%;transform:scale(${a ? -1 : 1},${b ? -1 : 1});`;
        tiles.push(t);
      }
      return { w, im, tiles, m: i % 2 };
    });
    // hairline seams + rings drawn over the kaleidoscope
    const lines = el("div", "abs", wrap);
    lines.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    lines.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <g class="sp" stroke="rgba(245,241,250,.22)" stroke-width="1.2">${[...Array(N)].map((_, i) => {
        const a = (i * 360 / N + 15) * Math.PI / 180; return `<line x1="${CX}" y1="${CY}" x2="${(CX + Math.sin(a) * 1500).toFixed(1)}" y2="${(CY - Math.cos(a) * 1500).toFixed(1)}"/>`; }).join("")}</g>
      <circle class="r1" cx="${CX}" cy="${CY}" r="120" fill="none" stroke="rgba(245,241,250,.35)" stroke-width="1.2"/>
      <circle class="r2" cx="${CX}" cy="${CY}" r="330" fill="none" stroke="rgba(245,241,250,.16)" stroke-width="1" stroke-dasharray="2 10"/>
      <circle cx="${CX}" cy="${CY}" r="7" fill="#FFB547"/>
      <circle class="r0" cx="${CX}" cy="${CY}" r="16" fill="none" stroke="#FFB547" stroke-width="1.5" opacity=".7"/></svg>`;
    // iris edge ring (outside the clipped wrap)
    const iris = el("div", "abs", L.OV);
    iris.style.cssText = `left:${CX}px;top:${CY}px;width:0;height:0;`;
    iris.innerHTML = `<div class="c" style="position:absolute;border-radius:50%;border:2px solid rgba(245,241,250,.85);box-shadow:0 0 0 1px rgba(185,168,242,.25),0 0 60px rgba(185,168,242,.35),inset 0 0 60px rgba(13,10,28,.45)"></div>`;
    // readout
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:1500px;width:936px;display:flex;align-items:center;gap:22px;";
    rd.innerHTML = `<div class="label" style="font-size:21px;color:var(--ivory);white-space:nowrap">Mirror <span style="color:var(--lilac)">×12</span></div>
      <div class="hl" style="flex:1;height:1px;background:linear-gradient(90deg,rgba(245,241,250,.5),rgba(245,241,250,.12));transform-origin:0 50%"></div>
      <div class="label" style="font-size:21px;color:var(--lilac);white-space:nowrap">30° segments</div>
      <div class="label deg" style="font-size:21px;color:var(--ivory);font-variant-numeric:tabular-nums;width:76px;text-align:right">000°</div>`;
    return { hl: rd.querySelector('.hl'), N, CX, CY, wrap, spin, wedges, lines, r1: lines.querySelector(".r1"), r2: lines.querySelector(".r2"), iris, ic: iris.querySelector(".c"), rd, deg: rd.querySelector(".deg") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // iris radius: opens fast, closes decisively at the end
    const open = oExpo(clamp(lt / 0.3));
    const close = clamp((lt - (d - 0.26)) / 0.23);
    const ce = iCubic(close);
    const Rmax = 1360;
    const r = Math.max(0, Rmax * open * (1 - ce));
    s.wrap.style.clipPath = `circle(${r.toFixed(1)}px at ${s.CX}px ${s.CY}px)`;
    // motion: whole scope turns, source rotates inside the wedges, gentle bloom zoom
    const tm = lt + 0.0;
    const spinA = 70 * ioSine(clamp(lt / d)) + 140 * ce;          // degrees, accelerates into the collapse
    const inner = -40 * ioSine(clamp(lt / d)) + 24 * (1 - open);
    const zoom = 1.25 + 0.2 * ioSine(clamp(lt / d)) - 0.2 * ce;
    s.spin.style.transform = `rotate(${spinA.toFixed(2)}deg) scale(${(1 + 0.12 * (1 - open) + 0.2 * ce).toFixed(4)})`;
    // sample point: chest / face, so the wedges carry ivory tee, glasses and violet
    const sx = (k.head ? k.head[0] : 540) + 60, sy = 560 + 60 * Math.sin(lt * 2.4);   // face, glasses, tee and violet in every wedge
    for (const w of s.wedges) {
      for (const t of w.tiles) L.frameEl(t);
      w.im.style.left = (1400 - sx - 1080).toFixed(1) + "px"; w.im.style.top = (1400 - sy - 1920).toFixed(1) + "px";
      w.im.style.transformOrigin = `${(sx + 1080).toFixed(1)}px ${(sy + 1920).toFixed(1)}px`;
      w.im.style.transform = `rotate(${inner.toFixed(2)}deg) scale(${w.m ? -zoom : zoom},${zoom.toFixed(4)})`;
    }
    // the kaleidoscope slightly darker + richer so the seams read
    s.wrap.style.filter = `saturate(1.12) contrast(1.06) brightness(${(0.94).toFixed(2)})`;
    vis(s.wrap, r > 1);
    // hairline overlay rotates with the scope
    s.lines.style.transformOrigin = `${s.CX}px ${s.CY}px`;
    s.lines.style.transform = `rotate(${spinA.toFixed(2)}deg)`;
    s.lines.style.opacity = (clamp((lt - 0.12) / 0.2) * (1 - clamp(close * 3))).toFixed(3);
    const pulse = 0.5 + 0.5 * Math.sin(lt * 7);
    s.r1.setAttribute("r", (110 + 40 * ioSine(clamp(lt / d))).toFixed(1));
    s.r2.setAttribute("r", (300 + 90 * pulse).toFixed(1));
    // iris ring
    vis(s.iris, r > 1 && r < 1300);
    s.ic.style.left = (-r).toFixed(1) + "px"; s.ic.style.top = (-r).toFixed(1) + "px";
    s.ic.style.width = (2 * r).toFixed(1) + "px"; s.ic.style.height = (2 * r).toFixed(1) + "px";
    s.ic.style.opacity = (r < 1300 ? 1 - clamp((r - 900) / 400) : 0).toFixed(3);
    // readout
    const ea = k.env(0.26, 0.18, oExpo);
    fx(s.rd, ea, (1 - ea) * 6, `translateY(${((1 - ea) * 30).toFixed(1)}px)`);
    s.hl.style.transform = `scaleX(${oExpo(clamp((lt - 0.1) / 0.4)).toFixed(3)})`;
    txt(s.deg, String(Math.round(((spinA % 360) + 360) % 360)).padStart(3, "0") + "°");
  },
});
