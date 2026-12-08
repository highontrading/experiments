// Sketch App: a tablet drawing app's smoked-glass toolbar slides in, a pressure-sensitive vermilion brush draws one confident
// loop around him, then Undo is tapped and the stroke lifts off the glass and vanishes.
FX.def("cs_sketch-app", {
  name: "Sketch App", cat: "ui",
  desc: "A drawing app's smoked-glass toolbar glides in, the pencil hovers and lays down one confident pressure-tapered vermilion loop around him, then Undo is tapped and the stroke lifts off the screen and fades away.",
  use: "Second thoughts, 'let me rethink that', design and creative-process moments, or highlighting someone then taking it back.",
  needs: ["head"],
  params: {},
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -18, -0.5], ["pv-tick", 0.14, -22, -0.5], ["pv-whoosh", 0.2, -22, 0], ["pv-click", 0.74, -15, -0.5], ["pv-reverse", 0.78, -19, 0], ["pv-swipe", 0.98, -22, -0.5]],
  setup(L) {
    const ic = (p) => `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
    const bar = el("div", "abs", L.OV);
    bar.style.cssText = "left:56px;top:620px;width:100px;height:640px;border-radius:50px;background:rgba(30,20,12,.58);border:1px solid rgba(244,235,221,.22);" +
      "backdrop-filter:blur(22px) saturate(1.25);-webkit-backdrop-filter:blur(22px) saturate(1.25);box-shadow:var(--shadow), inset 0 1px 0 rgba(255,240,220,.12);color:var(--cream);";
    const slot = (y, inner, cls = "") => `<div class="${cls}" style="position:absolute;left:20px;top:${y}px;width:60px;height:60px;border-radius:18px;display:flex;align-items:center;justify-content:center">${inner}</div>`;
    bar.innerHTML =
      slot(26, ic('<path d="M27 7l6 6-14 14-7 1 1-7z"/><path d="M23 11l6 6"/>'), "brush") +
      slot(96, ic('<path d="M10 25l11-13 9 8-9 11h-7z"/><path d="M15 31h16"/>'), "") +
      slot(166, ic('<circle cx="20" cy="20" r="11" stroke-dasharray="3.5 4"/>'), "") +
      `<div style="position:absolute;left:24px;top:244px;width:52px;height:1px;background:rgba(244,235,221,.2)"></div>` +
      `<div style="position:absolute;left:48px;top:268px;width:4px;height:150px;border-radius:2px;background:rgba(244,235,221,.18)"></div>
       <div class="sz" style="position:absolute;left:36px;top:300px;width:28px;height:28px;border-radius:50%;background:var(--cream);box-shadow:0 2px 8px rgba(24,12,4,.5)"></div>
       <div style="position:absolute;left:30px;top:444px;width:40px;height:40px;border-radius:50%;background:var(--vermilion);box-shadow:0 0 0 3px rgba(30,20,12,.8), 0 0 0 5px rgba(244,235,221,.75)"></div>
       <div style="position:absolute;left:24px;top:508px;width:52px;height:1px;background:rgba(244,235,221,.2)"></div>` +
      slot(528, ic('<path d="M14 15H25a8 8 0 010 16h-6"/><path d="M19 9l-6 6 6 6"/>'), "undo");
    const brush = bar.querySelector(".brush"), undo = bar.querySelector(".undo");
    // toast
    const toast = el("div", "abs", L.OV);
    toast.style.cssText = "left:0;top:392px;width:1080px;display:flex;justify-content:center;";
    toast.innerHTML = `<div class="pill" style="padding:16px 30px;gap:16px;box-shadow:var(--shadow-sm)">
      <span style="font:700 22px/1 var(--mono);letter-spacing:.18em;color:var(--cream)">UNDO</span>
      <span style="width:1px;height:22px;background:rgba(244,235,221,.3)"></span>
      <span style="font:500 22px/1 var(--mono);letter-spacing:.14em;color:var(--muted)">BRUSH STROKE</span></div>`;
    // stroke canvas (on the "screen", so it lives above the world)
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    // pencil hover cursor
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px solid rgba(244,235,221,.9);box-shadow:0 0 0 1px rgba(24,12,4,.35), 0 2px 8px rgba(24,12,4,.4);";
    L.OV.insertBefore(cv, bar);
    // the loop: an organic, slightly tilted ellipse that overshoots its start (a confident hand)
    const P = [], N = 420, r = rng(66);
    for (let i = 0; i <= N; i++) { const u = i / N, a = -0.55 - u * Math.PI * 2 * 1.13;
      const rx = 268 * (1 + 0.05 * Math.sin(u * 9)), ry = 360 * (1 + 0.04 * Math.cos(u * 7 + 1));
      const x = rx * Math.cos(a), y = ry * Math.sin(a), t = 0.16;
      P.push([x * Math.cos(t) - y * Math.sin(t) + u * 26, x * Math.sin(t) + y * Math.cos(t) - u * 30]); }
    const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    return { off, o: off.getContext("2d"), bar, brush, undo, toast, cv, g: cv.getContext("2d"), cur, P, len, sz: bar.querySelector(".sz") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    // toolbar in/out
    const bin = oExpo(clamp(lt / 0.28)), bout = iCubic(clamp((lt - (d - 0.17)) / 0.15));
    fx(s.bar, Math.min(clamp(lt / 0.08), 1 - bout), 0, `translateX(${((1 - bin) * -170 - bout * 170).toFixed(1)}px)`);
    s.brush.style.background = lt > 0.12 ? "rgba(244,235,221,.16)" : "transparent";
    s.sz.style.transform = `translateY(${(lt > 0.12 ? 0 : 40) * (1 - oCubic(clamp((lt - 0.08) / 0.12)))}px)`;
    // undo tap
    const ut = lt - 0.74, tap = ut > 0 && ut < 0.16 ? Math.sin(ut / 0.16 * Math.PI) : 0;
    s.undo.style.background = `rgba(244,235,221,${(0.08 + tap * 0.3).toFixed(3)})`;
    s.undo.style.transform = `scale(${(1 - tap * 0.12).toFixed(3)})`;
    // stroke
    const C = [470, 985];       // centre on his upper body
    const drawP = clamp((lt - 0.2) / 0.42);
    const dp = ioCubic(drawP);
    const lift = ioCubic(clamp((lt - 0.76) / 0.24));
    const L0 = s.len[s.len.length - 1], upto = dp * L0;
    if (dp > 0 && lift < 1) {
      g.save();
      g.translate(C[0], C[1] - lift * 46); g.scale(1 + lift * 0.05, 1 + lift * 0.05);
      g.globalAlpha = 1 - lift;
      // draw the stroke once as round-capped segments of varying width; reuse it (tinted, blurred) as the lifted shadow
      const o = s.o; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1080, 1920); o.lineCap = "round"; o.strokeStyle = "#E4572E";
      for (let i = 1; i < s.P.length; i++) {
        if (s.len[i] > upto) break;
        const u = s.len[i] / L0;
        const pr = Math.min(1, u / 0.05) * Math.pow(Math.max(0, 1 - Math.max(0, u - 0.78) / 0.22), 1.3) * (0.82 + 0.18 * Math.sin(u * 13));
        o.lineWidth = 2 + 11 * pr;
        o.beginPath(); o.moveTo(540 + s.P[i - 1][0], 960 + s.P[i - 1][1]); o.lineTo(540 + s.P[i][0], 960 + s.P[i][1]); o.stroke();
      }
      g.save(); g.globalAlpha = (1 - lift) * (0.25 + 0.3 * lift); g.filter = `blur(${(3 + lift * 10).toFixed(1)}px) brightness(0)`;
      g.drawImage(s.off, -540 - 2 - 10 * lift, -960 + 3 + 16 * lift); g.restore();
      g.drawImage(s.off, -540, -960);
      // wet ink sheen along the stroke (window-side highlight)
      g.restore();
    }
    // pencil cursor rides the tip while drawing
    const tipVis = drawP > 0 && drawP < 1 ? 1 : 0;
    let ti = 0; while (ti < s.len.length - 1 && s.len[ti] < upto) ti++;
    const [tx, ty] = s.P[ti];
    fx(s.cur, tipVis * clamp((lt - 0.16) / 0.05), 0, `translate(${(C[0] + tx).toFixed(1)}px, ${(C[1] + ty).toFixed(1)}px)`);
    // toast after undo
    const tin = clamp((lt - 0.76) / 0.22), tout = iCubic(clamp((lt - (d - 0.14)) / 0.12));
    fx(s.toast, Math.min(oCubic(tin), 1 - tout), 0, `translateY(${((1 - oExpo(tin)) * -26).toFixed(1)}px)`);
  },
});
