// Lens Wipe: the window light flares across a dirty lens and lights up a greasy fingerprint, dust and a hair; a
// microfibre cloth sweeps across the glass (dirty half vs clean half), a specular glint crosses the clean lens and
// focus confirms on his face.
FX.def("cs_lens-wipe", {
  name: "Lens Wipe", cat: "camera",
  desc: "Window light flares across a dirty lens and lights up a greasy fingerprint, dust specks and a hair that fog the shot; a soft microfibre cloth sweeps across the glass leaving a crisp clean half behind it, a glint runs over the clean lens and focus confirms on his face.",
  use: "Fresh starts, 'let me clear this up', clarity or reset moments: when the next point should feel crisp and clean.",
  needs: ["head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18, 0.4], ["pv-shimmer", 0.08, -23, 0.4], ["swish", 0.34, -15, -0.3], ["pv-swipe", 0.42, -20, 0.3], ["pv-glass", 0.74, -18, 0.2], ["pv-tick", 0.84, -20, -0.2]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const D = document.createElement("canvas"); D.width = 1080; D.height = 1920;
    // fingerprint: whorl of broken grease ridges (~300 x 380 px)
    const fp = document.createElement("canvas"); fp.width = 340; fp.height = 420;
    const fg = fp.getContext("2d"), r = rng(4417);
    fg.translate(170, 220); fg.lineCap = "round";
    for (let i = 0; i < 22; i++) {
      const rr = 6 + i * 7.2;
      const open = i > 12, a0 = open ? -0.35 - r() * 0.3 : 0, a1 = open ? Math.PI + 0.35 + r() * 0.3 : Math.PI * 2;
      fg.beginPath();
      for (let a = a0; a <= a1 + 1e-3; a += 0.04) {
        const w = 1 + 0.06 * Math.sin(3 * a + i * 0.4) + 0.035 * Math.sin(7 * a + i);
        const x = Math.cos(a) * rr * 0.8 * w, y = -Math.sin(a) * rr * w - (open ? (i - 12) * 2.6 : 0);
        a === a0 ? fg.moveTo(x, y) : fg.lineTo(x, y);
      }
      fg.setLineDash([24 + r() * 70, 5 + r() * 9]);
      fg.strokeStyle = `rgba(255,246,232,${(0.8 - i * 0.018).toFixed(3)})`; fg.lineWidth = 3.6; fg.stroke();
    }
    fg.setLineDash([]);
    // grease body (soft oval) under the ridges
    const gb = fg.createRadialGradient(0, -10, 10, 0, -10, 175); gb.addColorStop(0, "rgba(255,240,220,.28)"); gb.addColorStop(1, "rgba(255,240,220,0)");
    fg.fillStyle = gb; fg.fillRect(-170, -220, 340, 420);
    // dust: fewer, larger defocused discs
    const dust = []; for (let i = 0; i < 18; i++) dust.push([80 + r() * 900, 400 + r() * 1150, 8 + r() * 14, r(), r() * 6.28]);
    const hair = [[180, 1240], [260, 1150], [330, 1215], [420, 1110]];
    // microfibre weave
    const wv = document.createElement("canvas"); wv.width = wv.height = 48; const wg = wv.getContext("2d");
    wg.fillStyle = "#7A6752"; wg.fillRect(0, 0, 48, 48);
    for (let y = 0; y < 48; y += 3) for (let x = 0; x < 48; x += 3) { const v = ((x + y) / 3) % 2 ? 0.12 : -0.1;
      wg.fillStyle = v > 0 ? `rgba(245,226,196,${v})` : `rgba(20,10,4,${-v})`; wg.fillRect(x, y, 3, 3); }
    const rr2 = rng(77); for (let i = 0; i < 260; i++) { wg.fillStyle = `rgba(250,232,205,${(rr2() * 0.16).toFixed(3)})`; wg.fillRect(rr2() * 48, rr2() * 48, 1.2, 1.2); }
    // AF confirm bracket + label pill (outside the bracket, over the piano)
    const af = el("div", "abs", L.OV);
    af.style.cssText = "left:0;top:0;width:240px;height:260px;";
    const cor = (x, y, sx, sy) => `<path d="M${x} ${y + sy * 30} V${y} H${x + sx * 30}" fill="none" stroke="#F4EBDD" stroke-width="3" stroke-linecap="round"/>`;
    af.innerHTML = `<svg width="240" height="260" style="position:absolute;left:0;top:0;filter:drop-shadow(0 2px 6px rgba(24,12,4,.6))">
      ${cor(4, 4, 1, 1)}${cor(236, 4, -1, 1)}${cor(4, 256, 1, -1)}${cor(236, 256, -1, -1)}</svg>`;
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = `left:0;top:0;display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:999px;white-space:nowrap;
      background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
      box-shadow:0 10px 26px rgba(24,12,4,.45);font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);`;
    pill.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--vermilion);box-shadow:0 0 10px rgba(228,87,46,.75)"></span>AF · CLEAN`;
    return { cv, g: cv.getContext("2d"), D, dg: D.getContext("2d"), fp, dust, hair, wv, af, pill };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.clearRect(0, 0, 1080, 1920);
    const lightIn = oCubic(clamp(lt / 0.22));
    const flareUp = ioSine(clamp(lt / 0.32));                 // the flare blooms and lights the smudge first
    const W0 = 0.32, WD = 0.5;
    const wp = clamp((lt - W0) / WD), we = ioSine(wp);
    const SK = 0.3, BAND = 640;
    const E0 = -60, E1 = 1080 + BAND + SK * 960 + 60;
    const edge = lerp(E0, E1, we);                            // cloth leading edge at y = 960
    const trail = edge - BAND * 0.6;                          // clean behind this line
    const dirty = lightIn * (wp >= 1 ? 0 : 1);
    const pulse = 0.92 + 0.08 * Math.sin(lt * 7);
    // footage: veiled + soft while dirty; recovers locally as the cloth passes (approximated globally by wipe progress)
    const veil = lightIn * (1 - oCubic(clamp((lt - W0 - 0.12) / 0.36)));
    if (veil > 0.01) {
      L.video({ filter: `contrast(${(1 - 0.16 * veil).toFixed(3)}) brightness(${(1 + 0.06 * veil).toFixed(3)}) saturate(${(1 - 0.1 * veil).toFixed(3)})` });
      L.cam({ blur: 1.6 * veil });
    }
    const dg = s.dg;
    if (dirty > 0.001) {
      dg.globalCompositeOperation = "source-over"; dg.clearRect(0, 0, 1080, 1920);
      // window flare from the right edge
      const fa = (0.35 + 0.4 * flareUp) * pulse;
      const fl = dg.createRadialGradient(1090, 660, 20, 1090, 660, 950);
      fl.addColorStop(0, `rgba(255,228,185,${(0.75 * fa).toFixed(3)})`); fl.addColorStop(0.22, `rgba(255,190,130,${(0.3 * fa).toFixed(3)})`);
      fl.addColorStop(0.6, `rgba(240,150,90,${(0.08 * fa).toFixed(3)})`); fl.addColorStop(1, "rgba(240,150,90,0)");
      dg.fillStyle = fl; dg.fillRect(0, 0, 1080, 1920);
      [[0.3, 64, 0.12], [0.58, 30, 0.18], [1.3, 120, 0.07]].forEach(([u, rad, a]) => {
        const x = lerp(1090, 540, u), y = lerp(660, 960, u);
        const gg = dg.createRadialGradient(x, y, rad * 0.2, x, y, rad);
        gg.addColorStop(0, `rgba(255,214,160,${a * 0.5 * fa})`); gg.addColorStop(0.8, `rgba(255,190,120,${a * fa})`); gg.addColorStop(1, "rgba(255,190,120,0)");
        dg.fillStyle = gg; dg.beginPath(); dg.arc(x, y, rad, 0, 6.283); dg.fill(); });
      // fingerprint over the shelving, lit by the flare: veiling bloom, ridges, warm halation rim on the window side
      const fpA = 0.45 + 0.55 * flareUp;
      dg.save(); dg.translate(770, 760); dg.rotate(-0.38);
      const hz = dg.createRadialGradient(0, 0, 20, 0, 0, 260);
      hz.addColorStop(0, `rgba(255,236,205,${(0.42 * fpA).toFixed(3)})`); hz.addColorStop(0.6, `rgba(255,220,180,${(0.18 * fpA).toFixed(3)})`); hz.addColorStop(1, "rgba(255,236,205,0)");
      dg.fillStyle = hz; dg.fillRect(-280, -280, 560, 560);
      dg.filter = "blur(1.4px)"; dg.globalAlpha = 0.85 * fpA; dg.drawImage(s.fp, -170, -220); dg.filter = "none";
      dg.filter = "blur(10px)"; dg.globalAlpha = 0.5 * fpA; dg.drawImage(s.fp, -170, -220); dg.filter = "none"; dg.globalAlpha = 1;
      dg.restore();
      // halation rim (right side of the smudge)
      dg.save(); dg.translate(770, 760);
      const hr = dg.createRadialGradient(120, -20, 10, 120, -20, 190); hr.addColorStop(0, `rgba(255,150,90,${(0.22 * fpA).toFixed(3)})`); hr.addColorStop(1, "rgba(255,120,60,0)");
      dg.fillStyle = hr; dg.fillRect(-80, -220, 400, 400); dg.restore();
      // oily smear tail
      dg.save(); dg.translate(770, 760); dg.rotate(0.5);
      const sm = dg.createLinearGradient(80, 0, 360, 0); sm.addColorStop(0, `rgba(255,236,210,${(0.2 * fpA).toFixed(3)})`); sm.addColorStop(1, "rgba(255,236,210,0)");
      dg.fillStyle = sm; dg.beginPath(); dg.ellipse(220, 40, 170, 40, 0, 0, 6.283); dg.fill(); dg.restore();
      // dust: defocused discs, brighter toward the window
      s.dust.forEach(([x, y, rad, q, ph]) => {
        const lit = (0.3 + 0.7 * clamp((x - 150) / 930)) * (0.5 + 0.5 * flareUp);
        const a = (0.35 + 0.5 * q) * lit * (0.85 + 0.15 * Math.sin(lt * 8 + ph));
        const gg = dg.createRadialGradient(x, y, 0, x, y, rad);
        gg.addColorStop(0, `rgba(255,240,215,${(a * 0.55).toFixed(3)})`); gg.addColorStop(0.72, `rgba(255,230,195,${(a * 0.7).toFixed(3)})`);
        gg.addColorStop(0.86, `rgba(255,244,225,${(a * 0.9).toFixed(3)})`); gg.addColorStop(1, "rgba(255,230,195,0)");
        dg.fillStyle = gg; dg.beginPath(); dg.arc(x, y, rad, 0, 6.283); dg.fill(); });
      dg.globalCompositeOperation = "destination-out";
      dg.save(); dg.translate(trail, 960); dg.transform(1, 0, -SK, 1, 0, 0);
      const er = dg.createLinearGradient(-50, 0, 60, 0); er.addColorStop(0, "rgba(0,0,0,1)"); er.addColorStop(1, "rgba(0,0,0,0)");
      dg.fillStyle = "#000"; dg.fillRect(-4000, -1400, 3950, 2800); dg.fillStyle = er; dg.fillRect(-50, -1400, 110, 2800);
      dg.restore();
      dg.globalCompositeOperation = "source-over";
      g.globalAlpha = dirty; g.globalCompositeOperation = "screen"; g.drawImage(s.D, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      // the hair: a dark defocused filament (multiply-ish), wiped away with the rest
      const h = s.hair, hxMin = 180;
      const hairGone = trail > hxMin + (1240 - 960) * -SK + 260;
      if (!hairGone) {
        g.save(); g.globalAlpha = dirty * 0.75; g.strokeStyle = "rgba(28,16,8,.85)"; g.lineWidth = 3; g.filter = "blur(1.2px)"; g.beginPath();
        g.moveTo(h[0][0], h[0][1]); g.bezierCurveTo(h[1][0], h[1][1], h[2][0], h[2][1], h[3][0], h[3][1]); g.stroke(); g.filter = "none"; g.restore();
      }
      // evaporating oily streaks just behind the cloth
      if (wp > 0 && wp < 1) {
        g.save(); g.translate(trail, 960); g.transform(1, 0, -SK, 1, 0, 0);
        for (let i = 0; i < 8; i++) { const yy = -880 + i * 240 + (i % 2) * 60;
          const sg = g.createLinearGradient(-420, 0, 0, 0); sg.addColorStop(0, "rgba(255,236,210,0)"); sg.addColorStop(1, "rgba(255,236,210,.12)");
          g.fillStyle = sg; g.fillRect(-420, yy, 420, 4 + (i % 3) * 3); }
        g.restore();
      }
    }
    // ---- the cloth: microfibre pad with folds, lit from the window, motion-smeared along its travel
    if (wp > 0 && wp < 1) {
      const vel = Math.sin(Math.PI * wp);
      const drawCloth = (dx, a) => {
        g.save(); g.globalAlpha = a; g.translate(edge + dx, 960); g.transform(1, 0, -SK, 1, 0, 0);
        g.filter = "blur(2.5px)";
        g.beginPath(); g.moveTo(-BAND - 40, -1500);
        for (let y = -1500; y <= 1500; y += 50) { const bx = Math.sin(y * 0.006 + 1.3) * 24 + Math.sin(y * 0.019) * 9; g.lineTo(bx, y); }
        g.lineTo(-BAND - 40, 1500); g.closePath();
        g.fillStyle = g.createPattern(s.wv, "repeat"); g.fill();
        const lg = g.createLinearGradient(-BAND, 0, 30, 0);
        lg.addColorStop(0, "rgba(24,12,4,.45)"); lg.addColorStop(0.45, "rgba(60,40,24,.12)"); lg.addColorStop(0.86, "rgba(255,222,180,.14)"); lg.addColorStop(0.97, "rgba(255,232,196,.34)"); lg.addColorStop(1, "rgba(40,22,10,.5)");
        g.fillStyle = lg; g.fill();
        // folds: shadow trough + lit ridge (light from the right)
        const FO = [-95, -250, -330, -520], FW = [30, 18, 34, 22];
        for (let i = 0; i < 4; i++) { const fx0 = FO[i];
          g.strokeStyle = "rgba(24,12,4,.24)"; g.lineWidth = FW[i]; g.beginPath(); g.moveTo(fx0, -1500); g.bezierCurveTo(fx0 + 60, -300, fx0 - 90, 300, fx0 + 10, 1500); g.stroke();
          g.strokeStyle = "rgba(255,228,190,.14)"; g.lineWidth = 10; g.beginPath(); g.moveTo(fx0 + 22, -1500); g.bezierCurveTo(fx0 + 82, -300, fx0 - 68, 300, fx0 + 32, 1500); g.stroke(); }
        g.filter = "none"; g.restore();
      };
      // contact shadow / light blockage around the pad
      g.save(); g.translate(edge, 960); g.transform(1, 0, -SK, 1, 0, 0);
      const sh = g.createLinearGradient(-BAND - 200, 0, 140, 0);
      sh.addColorStop(0, "rgba(24,12,4,0)"); sh.addColorStop(0.25, "rgba(24,12,4,.22)"); sh.addColorStop(0.88, "rgba(24,12,4,.3)"); sh.addColorStop(1, "rgba(24,12,4,0)");
      g.fillStyle = sh; g.fillRect(-BAND - 200, -1500, BAND + 340, 3000); g.restore();
      const smear = 46 * vel;
      drawCloth(-smear, 0.35); drawCloth(smear * 0.5, 0.45); drawCloth(0, 1);
    }
    // ---- clean glass: a visible specular band crosses, then focus confirms
    const gp = clamp((lt - 0.7) / 0.28);
    if (gp > 0 && gp < 1) {
      const gx = lerp(-260, 1400, ioCubic(gp)), ga = Math.sin(Math.PI * gp);
      g.save(); g.translate(gx, 960); g.rotate(0.36); g.globalCompositeOperation = "screen";
      const gl = g.createLinearGradient(-110, 0, 110, 0);
      gl.addColorStop(0, "rgba(255,238,215,0)"); gl.addColorStop(0.42, `rgba(255,238,215,${(0.16 * ga).toFixed(3)})`); gl.addColorStop(0.5, `rgba(255,244,228,${(0.34 * ga).toFixed(3)})`);
      gl.addColorStop(0.58, `rgba(255,238,215,${(0.16 * ga).toFixed(3)})`); gl.addColorStop(1, "rgba(255,238,215,0)");
      g.fillStyle = gl; g.fillRect(-110, -1400, 220, 2800);
      g.fillStyle = `rgba(255,240,220,${(0.12 * ga).toFixed(3)})`; g.fillRect(150, -1400, 22, 2800);
      g.restore();
    }
    const ap = clamp((lt - 0.8) / 0.2), ao = clamp((lt - (d - 0.14)) / 0.14);
    const [hx, ht, hw, hc] = k.head;
    const sc = 1.22 - 0.22 * oBack(ap, 2.2);
    const bx = hx - 120, by = (ht + hc) / 2 - 130;
    fx(s.af, oCubic(ap) * (1 - ao) * 0.95, 0, `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px) scale(${sc.toFixed(4)})`);
    vis(s.af, ap > 0 && ao < 1);
    const pa = oQuint(clamp((lt - 0.86) / 0.22));
    fx(s.pill, pa * (1 - ao), 0, `translate(${(bx - 150 + (1 - pa) * -20).toFixed(1)}px,${(by + 290).toFixed(1)}px)`);
    vis(s.pill, pa > 0 && ao < 1);
  },
});
