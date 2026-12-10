// Paint Drip: two coats of glossy paint (blush rose, then claret) pour down from the top, cover the frame, then slide away.
FX.def("pk_paint-drip", {
  name: "Paint Drip", cat: "frame",
  desc: "Thick glossy paint pours over the frame from the top: a blush-rose coat races ahead, a claret coat follows with fat, beaded drips and wet highlights, 'Wet paint' sets in cream type, then the whole coat slides off the bottom.",
  use: "Transitions, reveals and 'fresh drop' moments: a tactile wipe between two beats.",
  needs: [],
  params: { word: "Wet paint", label: "Do not touch" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-riser", 0.05, -26], ["bubble", 0.14, -24, -0.3], ["bubble-pop", 0.26, -24, 0.3], ["pv-thump", 0.4, -14], ["pv-shimmer", 0.5, -24], ["pv-whoosh", 0.72, -20]],
  setup(L) {
    const cv = el("canvas", "", L.TOP); cv.width = 1080; cv.height = 1920;
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    const mk = (seed, N, wMin, wMax, lMin, lMax) => { const r = rng(seed);
      return [...Array(N)].map((_, i) => ({ x: (i + 0.5) * 1080 / N + (r() - 0.5) * 50, w: lerp(wMin, wMax, r()), l: lerp(lMin, lMax, r()), ph: r() * 6.28, d: r() * 0.08 })); };
    const coats = [
      { drips: mk(11, 11, 38, 74, 90, 330), c0: "#C86A80", c1: "#F4C2CB", hi: "rgba(255,244,246,.6)", lag: 0, top: -40 },
      { drips: mk(29, 13, 44, 92, 120, 420), c0: "#5C1428", c1: "#9A2C49", hi: "rgba(255,214,222,.38)", lag: 0.07, top: 0 },
    ];
    const word = el("div", "abs", L.TOP);
    word.style.cssText = "left:0;width:1080px;top:820px;text-align:center;color:#FFF7F0;";
    word.innerHTML = `<div style="font:400 210px/1 var(--serif);letter-spacing:-.02em">Wet <i style="color:#F3C6CE">paint</i></div>
      <div style="margin-top:34px;font:500 24px var(--mono);letter-spacing:.32em;color:rgba(255,247,240,.78)"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#FF5A1F;margin-right:16px;vertical-align:2px"></span>DO NOT TOUCH</div>`;
    return { cv, ctx: cv.getContext("2d"), off, o: off.getContext("2d"), coats, word };
  },
  frame(k, L, s) {
    const lt = k.lt, g = s.ctx, o = s.o;
    g.clearRect(0, 0, 1080, 1920);
    const ex = clamp((lt - 0.66) / (k.d + 0.04 - 0.66));   // exit ends just after t1
    const fall = Math.pow(ex, 2.2) * 2700;                      // the coat slides off under gravity
    for (const c of s.coats) {
      const a = clamp((lt - c.lag) / 0.4);
      if (a <= 0) continue;
      // pour: slow start, heavy acceleration, then keeps creeping
      const base = lerp(-120, 2080, a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2.2) / 2) + fall;
      const top = c.top - 200 + fall * 1.02 + (ex > 0 ? -60 : 0);
      if (top > 1920) continue;
      o.clearRect(0, 0, 1080, 1920);
      const gr = o.createLinearGradient(0, base - 700, 0, base + 300);
      gr.addColorStop(0, c.c0); gr.addColorStop(0.75, c.c1); gr.addColorStop(1, c.c1);
      o.fillStyle = gr;
      // body with a soft wavy edge and shoulders flowing into each drip
      o.beginPath();
      const tTop = (x) => top + (ex > 0 ? 34 * Math.sin(x * 0.011 + 1.3) + 22 * Math.sin(x * 0.029) : 0);
      o.moveTo(-10, tTop(-10));
      for (let x = -10; x <= 1090; x += 10) o.lineTo(x, tTop(x));
      for (let x = 1090; x >= -10; x -= 6) {
        let y = base + 18 * Math.sin(x * 0.013 + lt * 3) + 9 * Math.sin(x * 0.037 + 2);
        for (const d of c.drips) { const q = (x - d.x) / (d.w * 1.1); y += d.w * 0.7 * Math.exp(-q * q); }
        o.lineTo(x, y);
      }
      o.closePath(); o.fill();
      // fingers + beaded ends
      const grow = oCubic(clamp((lt - c.lag - 0.04) / 0.45));
      for (const d of c.drips) {
        const Ld = d.l * (0.25 + 0.75 * clamp(grow - d.d)) * (1 + 0.06 * Math.sin(lt * 5 + d.ph));
        const r = d.w * 0.5, y0 = base + 10;
        o.beginPath();
        o.moveTo(d.x - r, y0);
        o.bezierCurveTo(d.x - r, y0 + Ld * 0.4, d.x - r * 0.8, y0 + Ld * 0.7, d.x - r * 0.86, y0 + Ld);
        o.arc(d.x, y0 + Ld, r * 0.86 * 1.04, Math.PI, 0, true);
        o.bezierCurveTo(d.x + r * 0.8, y0 + Ld * 0.7, d.x + r, y0 + Ld * 0.4, d.x + r, y0);
        o.closePath(); o.fill();
        o.beginPath(); o.arc(d.x, y0 + Ld + r * 0.25, r * 1.0, 0, Math.PI * 2); o.fill();
      }
      // wet highlights, painted on top of the coat only
      o.globalCompositeOperation = "source-atop";
      o.strokeStyle = c.hi; o.lineCap = "round";
      for (const d of c.drips) {
        const Ld = d.l * (0.25 + 0.75 * clamp(grow - d.d)) * (1 + 0.06 * Math.sin(lt * 5 + d.ph)), r = d.w * 0.5, y0 = base + 10;
        // cylinder shading across each drip: lit left, falling into shade on the right
        const cg = o.createLinearGradient(d.x - r * 1.05, 0, d.x + r * 1.05, 0);
        cg.addColorStop(0, "rgba(40,5,15,.10)"); cg.addColorStop(0.28, "rgba(255,236,240,.16)"); cg.addColorStop(0.55, "rgba(255,236,240,0)"); cg.addColorStop(1, "rgba(40,5,15,.26)");
        o.fillStyle = cg;
        for (let j = 0; j < 8; j++) { o.globalAlpha = (j + 0.5) / 8; o.fillRect(d.x - r * 1.1, y0 - 40 + j * 8, r * 2.2, 8); }
        o.globalAlpha = 1; o.fillRect(d.x - r * 1.1, y0 + 24, r * 2.2, Ld + r * 1.4);
        // soft specular streak + bead glint
        o.filter = "blur(3px)"; o.lineWidth = Math.max(4, r * 0.22);
        o.beginPath(); o.moveTo(d.x - r * 0.42, y0 + 30); o.lineTo(d.x - r * 0.4, y0 + Math.max(30, Ld - r * 0.4)); o.stroke();
        o.filter = "blur(1.5px)"; o.fillStyle = c.hi;
        o.beginPath(); o.ellipse(d.x - r * 0.36, y0 + Ld + r * 0.05, r * 0.16, r * 0.24, -0.3, 0, Math.PI * 2); o.fill();
        o.filter = "none";
      }
      const sh = o.createLinearGradient(0, base - 60, 0, base + 30);
      sh.addColorStop(0, "rgba(255,230,234,0)"); sh.addColorStop(0.7, "rgba(255,230,234,.18)"); sh.addColorStop(1, "rgba(255,230,234,0)");
      o.fillStyle = sh; o.fillRect(0, base - 60, 1080, 90);
      o.globalCompositeOperation = "source-over";
      // composite the coat once, with a claret contact shadow onto the shot
      g.save(); g.shadowColor = "rgba(110,26,49,.45)"; g.shadowBlur = 40; g.shadowOffsetY = 18;
      g.drawImage(s.off, 0, 0); g.restore();
    }
    // a slow wet sheen slides across the coat during the hold
    const sw = ioSine(clamp((lt - 0.36) / 0.6));
    if (sw > 0 && sw < 1) {
      g.save(); g.globalCompositeOperation = "source-atop";
      const sx = lerp(-500, 1500, sw), gl = g.createLinearGradient(sx - 260, 0, sx + 260, 380);
      gl.addColorStop(0, "rgba(255,226,232,0)"); gl.addColorStop(0.5, "rgba(255,226,232,.16)"); gl.addColorStop(1, "rgba(255,226,232,0)");
      g.fillStyle = gl; g.fillRect(0, 0, 1080, 1920); g.restore();
    }
    // type sets on the claret once it covers
    const tp = oCubic(clamp((lt - 0.4) / 0.2));
    fx(s.word, tp, (1 - tp) * 10, `translateY(${((1 - tp) * 40 + fall).toFixed(1)}px)`);
    s.word.style.display = tp > 0 ? "block" : "none";
  },
});
