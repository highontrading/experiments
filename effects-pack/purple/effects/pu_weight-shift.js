// Weight Shift: a huge word sits on the backdrop behind him and breathes from a hairline Thin to an ultra-Black cut,
// letter by letter in a ripple, while a mono weight slider with a saffron knob tracks the axis; it exhales out.
FX.def("pu_weight-shift", {
  name: "Weight Shift", cat: "text",
  desc: "A huge pearl word on the backdrop behind him breathes from hairline thin to ultra bold in a letter-by-letter ripple, tracked by a minimal weight-axis slider, then exhales back to a hairline and fades.",
  use: "Emphasis, confidence and 'level up' moments: when one word should visibly gain weight behind the speaker.",
  needs: ["cut", "head"],
  params: { word: "HEAVY" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18], ["pv-riser", 0.08, -20], ["pv-thump", 0.6, -12], ["pv-pad", 0.62, -22], ["pv-reverse", 1.06, -18]],
  setup(L) {
    const word = this.params.word, WTS = [100, 200, 300, 400, 500, 600, 700, 800, 900], FS = 214;
    const box = el("div", "abs", L.IB); box.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const letters = [...word].map(ch => {
      const d = el("div", "abs", box); d.style.cssText = `left:0;top:${560 - FS * 0.93}px;`;
      const layers = WTS.map(w => { const sp = el("div", "abs", d);
        sp.style.cssText = `left:0;top:0;transform:translateX(-50%);font:${w} ${FS}px/1 "Inter Display","Inter",sans-serif;letter-spacing:0;color:#F5F1FA;white-space:nowrap;text-shadow:0 24px 60px rgba(8,4,28,.35);`;
        sp.textContent = ch; return sp; });
      return { d, layers, ch };
    });
    const cv = document.createElement("canvas").getContext("2d");
    const sl = el("div", "abs", L.OV);
    sl.style.cssText = "left:72px;top:1440px;width:360px;";
    sl.innerHTML = `<div style="display:flex;justify-content:space-between;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)"><span>WGHT</span><span class="v" style="color:var(--ivory)">100</span></div>
      <div style="position:relative;height:30px;margin-top:10px"><div style="position:absolute;left:0;right:0;top:14px;height:2px;background:rgba(245,241,250,.2)"></div>
      <div class="f" style="position:absolute;left:0;top:14px;height:2px;width:100%;background:var(--ivory);transform-origin:0 50%"></div>
      ${WTS.map((w, i) => `<div style="position:absolute;left:${(i / 8 * 100).toFixed(2)}%;top:8px;width:2px;height:14px;margin-left:-1px;background:rgba(245,241,250,.35)"></div>`).join("")}
      <div class="k" style="position:absolute;top:6px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--saffron);box-shadow:0 0 16px rgba(255,181,71,.7),0 4px 10px rgba(8,4,28,.4)"></div></div>
      <div style="display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.16em;color:var(--faint);margin-top:4px"><span>THIN</span><span>BLACK</span></div>`;
    return { letters, WTS, FS, cv, sl, v: sl.querySelector(".v"), f: sl.querySelector(".f"), k: sl.querySelector(".k") };
  },
  frame(k, L, s) {
    const lt = k.lt, FS = s.FS, n = s.letters.length;
    L.cut(true); L.hud("min");
    const exS = k.d - 0.3;
    const ex = clamp((lt - exS) / 0.3);
    const wOf = (t) => {   // 0 thin .. 1 black
      const inhale = ioSine(clamp((t - 0.1) / 0.5));
      const settle = -0.16 * Math.sin(Math.PI * clamp((t - 0.64) / 0.3));
      return clamp(inhale + settle) * (1 - ioCubic(ex));
    };
    // per-letter weights (ripple left to right) and widths
    const ws = s.letters.map((o, i) => wOf(lt - i * 0.05));
    const wid = s.letters.map((o, i) => {
      const wv = ws[i] * 8, a = Math.floor(wv), b = Math.min(8, a + 1), f = wv - a;
      const m = (w) => { s.cv.font = `${s.WTS[w]} ${FS}px "Inter Display"`; return s.cv.measureText(o.ch).width; };
      return lerp(m(a), m(b), f);
    });
    const ent = k.inn(0.32, oExpo);
    const track = FS * (0.05 + 0.22 * (1 - ent) + 0.12 * ex);
    const total = wid.reduce((a, b) => a + b, 0) + track * (n - 1);
    let x = 540 - total / 2;
    const op = clamp(lt / 0.14) * (1 - iCubic(ex));
    s.letters.forEach((o, i) => {
      const cx = x + wid[i] / 2; x += wid[i] + track;
      const wv = ws[i] * 8, a = Math.floor(wv), f = wv - a;
      o.layers.forEach((sp, j) => { const on = j === a ? 1 : j === a + 1 ? f : 0; sp.style.display = on > 0.002 ? "block" : "none"; sp.style.opacity = on.toFixed(3); });
      o.d.style.transform = `translateX(${cx.toFixed(1)}px) translateY(${((1 - ent) * 30).toFixed(1)}px)`;
      o.d.style.opacity = (op * (0.9 + 0.1 * ws[i])).toFixed(3);
      o.d.style.filter = ex > 0 ? `blur(${(ex * 6).toFixed(2)}px)` : "none";
    });
    // slider follows the centre letter
    const wm = ws[Math.floor(n / 2)];
    txt(s.v, String(Math.round((100 + 800 * wm) / 10) * 10));
    s.f.style.transform = `scaleX(${wm.toFixed(4)})`;
    s.k.style.left = (wm * 100).toFixed(2) + "%";
    const la = k.env(0.24, 0.18);
    fx(s.sl, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
  },
});
