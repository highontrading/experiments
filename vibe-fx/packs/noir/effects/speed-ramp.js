// Speed Ramp: the footage rushes forward with motion trails and streaks, then slams into frame-blended slow motion.
// Footage time is remapped with an integrated speed curve that ends exactly on real time, so the exit is seamless.
(() => {
  // the speed curve for a given rush speed FAST (built per use, from params.fast)
  const curve = (FAST) => {
    // speed curve segments [t start, t end, v start, v end]; "S" = the solved slow-mo speed
    const SEG = [[0, 0.06, 1, FAST], [0.06, 0.24, FAST, FAST], [0.24, 0.38, FAST, "S"], [0.38, 0.95, "S", "S"], [0.95, 1.2, "S", 1]];
    const vAt = (lt, vs) => {
      for (const [a, b, v0, v1] of SEG) if (lt < b || b === 1.2) {
        const u = clamp((lt - a) / (b - a)); const A = v0 === "S" ? vs : v0, B = v1 === "S" ? vs : v1;
        return lerp(A, B, ioSine(u));
      }
      return 1;
    };
    // exact integral of the piecewise ioSine-ramped curve from 0 to lt
    const integ = (lt, vs) => {
      let I = 0;
      for (const [a, b, v0, v1] of SEG) {
        if (lt <= a) break;
        const A = v0 === "S" ? vs : v0, B = v1 === "S" ? vs : v1, d = b - a, u = clamp((lt - a) / d);
        I += d * (A * u + (B - A) * (u / 2 - Math.sin(Math.PI * u) / (2 * Math.PI)));
      }
      return I;
    };
    const VS = (D - integ(D, 0)) / (integ(D, 1) - integ(D, 0));   // linear in vs -> solve so the ramp ends on real time
    return { FAST, vAt, integ, VS };
  };
  const D = 1.2;

  FX.def("speed-ramp", {
    name: "Speed Ramp", cat: "camera",
    desc: "The shot rushes forward at 3× with motion trails and streaks, then slams into silky frame-blended slow motion before easing back to real time, with a live speed curve and readout.",
    use: "Emphasis beats and reveals: hit the fast part on the build-up and land the slow-mo on the moment that matters.",
    needs: [],
    params: { fast: 3.2 },   // peak rush speed (×), 1.25..3.5 (the slow-mo that follows is solved so it ends back on real time)
    pre: 0.0, post: 0.08,
    sfx: [["pv-whoosh", 0.0, -15], ["pv-whip", 0.2, -17], ["pv-thump", 0.3, -12], ["pv-pad", 0.32, -21], ["pv-swipe", 1.02, -22]],
    setup(L) {
      const mk = () => { const d = el("div", "abs", L.IB); d.style.cssText = "left:0;top:0;width:1080px;height:1920px;"; return d; };
      const blend = mk(), e1 = mk(), e2 = mk();
      const card = el("div", "abs glass", L.OV);
      card.style.cssText += ";left:90px;top:1352px;width:900px;height:210px;border-radius:30px;background:rgba(14,14,16,.72);";
      card.innerHTML = `
        <div class="label" style="position:absolute;left:36px;top:30px;font-size:20px">SPEED</div>
        <div class="tag" style="position:absolute;left:36px;top:150px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--ember)"></div>
        <div class="num" style="position:absolute;left:32px;top:58px;font:400 96px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em"></div>
        <canvas class="cv" width="560" height="170" style="position:absolute;left:316px;top:20px;width:560px;height:170px"></canvas>`;
      return { ...curve(clamp(+this.params.fast || 3.2, 1.25, 3.5)), blend, e1, e2, card, num: card.querySelector(".num"), tag: card.querySelector(".tag"), cv: card.querySelector(".cv") };
    },
    frame(k, L, s) {
      const { FAST, vAt, integ, VS } = s;
      const lt = clamp(k.lt, 0, D);
      const v = vAt(lt, VS);
      const ft = (k.t0 + integ(lt, VS)) * SF;
      const f0 = Math.floor(ft + 1e-6), fr = ft - f0;
      L.foot(f0);
      const fastAmt = clamp((v - 1) / (FAST - 1));
      const slowAmt = clamp((1 - v) / (1 - VS));
      // frame blending between neighbouring source frames (smooth slow motion)
      const bw = fr * clamp(Math.min(lt / 0.05, (D - lt) / 0.2));
      vis(s.blend, bw > 0.01); if (bw > 0.01) { L.frameEl(s.blend, Math.min(SN1, f0 + 1)); s.blend.style.opacity = bw.toFixed(3); }
      // motion trails while fast
      [[s.e1, 2, 0.34], [s.e2, 4, 0.2]].forEach(([e, o, a]) => { const w = a * fastAmt;
        vis(e, w > 0.01); if (w > 0.01) { L.frameEl(e, Math.max(0, f0 - o)); e.style.opacity = w.toFixed(3); } });
      // camera: punch on the rush, soft breathing push in slow-mo, back to rest at the end
      const rest = 1 - k.out(0.25, ioCubic);
      L.cam({ s: 1 + (0.05 * fastAmt + 0.07 * slowAmt) * rest, blur: 1.6 * fastAmt, ox: 540, oy: 820 });
      L.video({ filter: `contrast(${(1 + 0.06 * slowAmt).toFixed(3)}) saturate(${(1 - 0.12 * slowAmt).toFixed(3)})` });
      // speed streaks (in front, moving with the rush)
      const c = L.cf;
      if (fastAmt > 0.01) {
        const r = rng(4242);
        c.save(); c.globalCompositeOperation = "screen";
        for (let i = 0; i < 18; i++) {
          const y = 300 + r() * 1300, len = 240 + r() * 520, sp = 5200 + r() * 3000, ph = r();
          const x = 1300 - ((lt * sp + ph * 2200) % 2200);
          const g = c.createLinearGradient(x, 0, x + len, 0);
          const a = (0.2 + r() * 0.3) * fastAmt;
          g.addColorStop(0, "rgba(242,237,227,0)"); g.addColorStop(0.7, `rgba(242,237,227,${a.toFixed(3)})`); g.addColorStop(1, "rgba(242,237,227,0)");
          c.fillStyle = g; c.fillRect(x, y, len, 1.5 + r() * 1.5);
        }
        c.restore();
      }
      // readout card
      const ea = Math.min(spring(k.lt - 0.02, 0.75, 15), 1 - k.out(0.2, iCubic));
      fx(s.card, clamp(ea * 1.4), (1 - clamp(ea * 1.2)) * 6, `translateY(${((1 - ea) * 90).toFixed(1)}px)`);
      s.num.innerHTML = `${v.toFixed(2)}<span style="font:500 34px var(--mono);color:var(--muted);margin-left:6px">×</span>`;
      txt(s.tag, slowAmt > 0.6 ? "● SLOW-MO" : fastAmt > 0.5 ? "▶▶ RAMP UP" : "");
      // speed curve with playhead
      const g = s.cv.getContext("2d"), cw = 560, ch = 170, padT = 26, padB = 30;
      g.clearRect(0, 0, cw, ch);
      const yv = (vv) => padT + (1 - (vv - 0) / (FAST + 0.3)) * (ch - padT - padB);
      g.strokeStyle = "rgba(242,237,227,.16)"; g.lineWidth = 1.5;
      [1].forEach(vv => { g.setLineDash([4, 6]); g.beginPath(); g.moveTo(0, yv(vv)); g.lineTo(cw, yv(vv)); g.stroke(); g.setLineDash([]); });
      g.font = "500 18px Mono"; g.fillStyle = "rgba(242,237,227,.4)"; g.fillText("1×", cw - 26, yv(1) - 8);
      const N = 120, pts = [];
      for (let i = 0; i <= N; i++) { const tt = i / N * D; pts.push([i / N * cw, yv(vAt(tt, VS))]); }
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.strokeStyle = "rgba(242,237,227,.28)"; g.lineWidth = 2.5; g.stroke();
      const px = lt / D * cw, n = Math.round(lt / D * N);
      g.beginPath(); pts.slice(0, n + 1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.strokeStyle = "#F2EDE3"; g.lineWidth = 3; g.stroke();
      g.strokeStyle = "rgba(242,237,227,.22)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, 6); g.lineTo(px, ch - padB + 6); g.stroke();
      const py = yv(v);
      g.fillStyle = "rgba(255,90,31,.25)"; g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#FF5A1F"; g.beginPath(); g.arc(px, py, 7, 0, Math.PI * 2); g.fill();
    },
  });
})();
