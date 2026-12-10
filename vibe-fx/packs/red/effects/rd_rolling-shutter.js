// Rolling Shutter: the camera whips sideways and, because each sensor row is read a moment after the one above, the
// whole picture leans and wobbles like jelly: verticals tilt, his body bends into an S, then it all settles.
(() => {
  const ID = "rd_rolling-shutter";
  // rows are redrawn on a canvas every frame, so the footage frames of the window are decoded before rendering starts
  const it = ((window.CFG && CFG.reel && CFG.reel.items) || []).find(x => x.id === ID);
  const IMGS = {};
  if (it) {
    const f0 = Math.max(0, Math.floor((it.t0 - 0.1) * CFG.srcFps)), f1 = Math.min(CFG.srcN - 1, Math.ceil((it.t1 + 0.2) * CFG.srcFps));
    const ps = [];
    for (let f = f0; f <= f1; f++) { const im = new Image(); im.src = srcUrl(f); IMGS[f] = im; ps.push(im.decode().catch(() => {})); }
    const prev = window.ready; window.ready = Promise.resolve(prev).then(() => Promise.all(ps));
  }
  const PADX = 90, CW = 1080 + 2 * PADX, RH = 2;   // canvas overscan (keeps the motion-blur fringe off screen), row height
  const A = 300, R = 0.42;                          // whip distance (px) and sensor readout time top -> bottom (s, stylised)
  // camera offset over local time: a fast whip right, a spring back with jelly overshoot, plus a decaying hand buzz
  const X = (t) => {
    const p1 = ioCubic(clamp((t - 0.04) / 0.2));
    const back = t > 0.34 ? spring(t - 0.34, 0.42, 17) : 0;
    const buzz = t > 0.04 ? 12 * Math.exp(-(t - 0.04) * 2.6) * Math.sin((t - 0.04) * 2 * Math.PI * 11) : 0;
    return -A * p1 + A * back + buzz;
  };
  const Y = (t) => (t > 0.04 ? 9 * Math.exp(-(t - 0.04) * 3) * Math.sin((t - 0.04) * 2 * Math.PI * 4.2 + 0.4) : 0);

  FX.def(ID, {
    name: "Rolling Shutter", cat: "camera",
    desc: "The camera whips sideways on a rolling-shutter sensor: every row is read a beat later than the one above, so the whole picture leans, his body bends into a jelly S and the plumb lines on the wall wobble, then the frame snaps back and settles.",
    use: "Chaotic, 'wait, what?' and bass-hit moments, or a raw phone-camera whip inside a polished edit.",
    needs: [],
    params: { label: "CMOS · Rolling · 1/48" },
    pre: 0.02, post: 0.08,
    sfx: [["pv-whip", 0.02, -13, -0.3], ["pv-thump", 0.2, -17], ["glitch", 0.24, -26], ["pv-whip", 0.34, -15, 0.3], ["pv-tick", 0.62, -24], ["pv-reverse", 0.9, -23]],
    setup(L) {
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
      svg.innerHTML = `<filter id="rsMB" x="-10%" y="0" width="120%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0" edgeMode="duplicate"/></filter>`;
      L.BG.appendChild(svg);
      const cv = el("canvas", "abs", L.BG);
      cv.width = CW; cv.height = 1920;
      cv.style.cssText = `left:${-PADX}px;top:0;width:${CW}px;height:1920px;`;
      const scan = el("div", "abs", L.OV);
      scan.style.cssText = "left:0;width:1080px;top:0;height:160px;margin-top:-160px;background:linear-gradient(180deg,rgba(242,237,227,0),rgba(242,237,227,.05) 80%,rgba(242,237,227,.22) 100%);mix-blend-mode:screen;";
      const lab = el("div", "abs", L.OV);
      lab.style.cssText = "left:72px;top:1440px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
      lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:16px"></div>${this.params.label}<br>
        <span style="color:var(--muted)">Skew</span> <span class="v" style="display:inline-block;min-width:120px"></span>
        <span style="display:inline-block;position:relative;width:150px;height:2px;background:rgba(242,237,227,.25);vertical-align:middle;margin-left:6px"><span class="m" style="position:absolute;left:74px;top:-7px;width:2px;height:16px;background:var(--ivory)"></span></span>`;
      const rec = el("div", "abs", L.OV);
      rec.style.cssText = "left:810px;top:1474px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--ivory);display:flex;align-items:center;gap:14px;";
      rec.innerHTML = `<span class="d" style="width:13px;height:13px;border-radius:50%;background:var(--champagne);box-shadow:0 0 0 5px rgba(230,207,159,.16)"></span>REC`;
      return { cv, g: cv.getContext("2d"), blur: svg.querySelector("feGaussianBlur"), scan, lab, v: lab.querySelector(".v"), m: lab.querySelector(".m"), rec, d: rec.querySelector(".d") };
    },
    frame(k, L, s) {
      const lt = k.lt;
      const amp = Math.min(oCubic(clamp(lt / 0.1)), 1 - ioCubic(clamp((k.t - (k.t1 - 0.3)) / 0.28)));
      const on = k.t >= k.t0 - 0.001 && amp > 0.001 && lt < k.d + 0.05;
      vis(s.cv, on);
      const off = (y) => X(lt + R * (y / 1920 - 0.5)) * amp;       // horizontal offset of the row at screen y
      if (on) {
        const img = IMGS[k.ft];
        L.need(L.srcUrl(k.ft));
        if (img && img.complete && img.naturalWidth) {
          L.video({ hide: true });
          const g = s.g, sc = img.naturalWidth / 1080;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, CW, 1920);
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
          const dyAll = Y(lt) * amp;
          for (let y = 0; y < 1920; y += RH) {
            const dx = off(y + RH / 2), sy = clamp(y - dyAll, 0, 1920 - RH);
            const x0 = PADX + dx, x1 = x0 + 1080;
            const syS = sy * sc, shS = RH * sc;
            if (x0 > 0) g.drawImage(img, 0, syS, 4 * sc, shS, 0, y, x0 + 2, RH + 0.5);
            if (x1 < CW) g.drawImage(img, 1076 * sc, syS, 4 * sc, shS, x1 - 2, y, CW - x1 + 2, RH + 0.5);
            g.drawImage(img, 0, syS, 1080 * sc, shS, x0, y, 1080, RH + 0.5);
          }
          // plumb guides on the wall either side of him: where a true vertical lands after the readout
          const ga = clamp(lt / 0.12) * amp;
          if (ga > 0.01) {
            [180, 900].forEach((gx) => {
              g.save();
              g.globalAlpha = 0.34 * ga; g.strokeStyle = "#F2EDE3"; g.lineWidth = 2; g.setLineDash([2, 12]);
              g.beginPath(); g.moveTo(PADX + gx, 430); g.lineTo(PADX + gx, 1390); g.stroke();
              g.setLineDash([]); g.globalAlpha = 0.9 * ga; g.lineWidth = 2.5;
              g.beginPath();
              for (let y = 430; y <= 1390; y += 8) { const x = PADX + gx + off(y); y === 430 ? g.moveTo(x, y) : g.lineTo(x, y); }
              g.stroke();
              g.lineWidth = 2;
              for (let y = 430; y <= 1390; y += 120) { const x = PADX + gx + off(y); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke(); }
              g.restore();
            });
          }
          // horizontal motion blur from the centre row's speed (1/48 s shutter)
          const v = (X(lt + 0.008) - X(lt - 0.008)) / 0.016 * amp;
          const bx = Math.min(13, Math.abs(v) * 0.0048);
          s.blur.setAttribute("stdDeviation", `${bx.toFixed(2)} 0`);
          s.cv.style.filter = bx > 0.3 ? "url(#rsMB)" : "none";
        }
      }
      // readout line rolling down the frame, one pass per sensor readout
      const sp = ((lt + 0.5) / R) % 1;
      s.scan.style.transform = `translateY(${(sp * 2080).toFixed(1)}px)`;
      s.scan.style.opacity = (amp * clamp(lt / 0.1) * 0.9).toFixed(3);
      const la = k.env(0.26, 0.2, oExpo);
      fx(s.lab, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
      fx(s.rec, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
      s.d.style.opacity = Math.sin(lt * 10) > -0.5 ? 1 : 0.3;
      const lean = Math.atan2(off(1560) - off(360), 1200) * 180 / Math.PI;   // apparent lean of a vertical
      txt(s.v, `${lean >= 0 ? "+" : "−"}${Math.abs(lean).toFixed(1)}°`);
      s.m.style.transform = `translateX(${clamp(lean * 2.2, -74, 74).toFixed(1)}px)`;
    },
  });
})();
