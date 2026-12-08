// Candlestick Chart: candles build across the backdrop behind him, consolidate under a resistance line, then a saffron breakout candle fires.
FX.def("pu_candlestick", {
  name: "Candlestick Chart", cat: "data",
  desc: "A trading chart builds across the violet backdrop behind him: pearl and ink candles grow left to right under a dashed resistance line, then a saffron breakout candle punches through as the price ticker jumps.",
  use: "Money, growth, launch and 'it took off' moments: anything that should feel like a chart breaking out.",
  needs: ["cut", "head"],
  params: { ticker: "VIBE / USD  ·  1H", from: 162.4, to: 184.2, badge: "BREAKOUT  +13.4%" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.0, -19], ["pv-tick", 0.08, -24, -0.6], ["pv-tick2", 0.16, -24, -0.3], ["pv-tick", 0.24, -24, 0.0], ["pv-tick2", 0.32, -24, 0.3],
    ["pv-riser", 0.36, -22], ["pv-thump", 0.62, -12, 0.5], ["pv-chime", 0.68, -18, 0.5], ["pv-whoosh", 0.98, -21]],
  setup(L) {
    const P = this.params;
    const hd = el("div", "abs", L.OV);
    hd.style.cssText = "left:78px;top:378px;white-space:nowrap;";
    hd.innerHTML = `<div style="font:500 21px var(--mono);letter-spacing:.22em;color:var(--bone)">${P.ticker}</div>
      <div style="display:flex;align-items:baseline;gap:14px;margin-top:4px"><div class="pr serif" style="font-size:104px;line-height:1;color:var(--ivory);letter-spacing:-.02em"></div>
      <div class="ch" style="font:600 26px var(--sans);color:var(--lilac)"></div></div>`;
    const bd = el("div", "abs", L.OV);
    bd.style.cssText = "left:0;top:0;display:flex;align-items:center;gap:12px;padding:13px 20px 13px 16px;border-radius:999px;background:rgba(18,13,42,.72);border:1px solid rgba(255,181,71,.45);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 18px 40px rgba(8,4,28,.5);font:600 22px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap;";
    bd.innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 15 L10 9 L13 12 L18 6" fill="none" stroke="#FFB547" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5 6 H18 V10.5" fill="none" stroke="#FFB547" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${P.badge}</span>`;
    // deterministic series: rising, compressing under resistance, then the breakout candle
    const r = rng(4411);
    const OC = [[0.10, 0.17], [0.17, 0.13], [0.13, 0.24], [0.24, 0.31], [0.31, 0.26], [0.26, 0.38], [0.38, 0.45], [0.45, 0.40],
      [0.40, 0.50], [0.50, 0.56], [0.56, 0.51], [0.51, 0.57], [0.57, 0.535], [0.535, 0.585]];
    const C = OC.map(([o, c]) => ({ o, c, hi: Math.min(Math.max(o, c) + 0.015 + r() * 0.035, 0.597), lo: Math.min(o, c) - 0.015 - r() * 0.03 }));
    C.push({ o: 0.585, c: 0.93, hi: 0.975, lo: 0.565, brk: true });
    return { P, hd, pr: hd.querySelector(".pr"), ch: hd.querySelector(".ch"), bd, C };
  },
  frame(k, L, s) {
    const g = L.cb, lt = k.lt, d = k.d;
    L.cut(true);
    const X0 = 104, DX = 60, Y0 = 1380, Y1 = 560;   // value 0 -> Y0, value 1 -> Y1
    const vy = v => lerp(Y0, Y1, v);
    const ex = clamp((lt - (d - 0.22)) / 0.22);
    const env = k.env(0.16, 0.2);
    // paper grid: hairlines printed onto the backdrop
    g.save();
    const gridA = 0.16 * env;
    for (let i = 0; i <= 8; i++) {
      const y = lerp(Y0, Y1, i / 8), w = oExpo(clamp((lt - i * 0.015) / 0.4));
      g.fillStyle = `rgba(245,241,250,${gridA.toFixed(3)})`; g.fillRect(80, y, 900 * w, 1.5);
    }
    // resistance line (dashed lilac) and its label
    const ry = vy(0.6), rw = oExpo(clamp((lt - 0.12) / 0.5));
    g.strokeStyle = `rgba(185,168,242,${(0.85 * env).toFixed(3)})`; g.lineWidth = 2.5; g.setLineDash([14, 10]);
    g.lineDashOffset = -lt * 40;
    g.beginPath(); g.moveTo(80, ry); g.lineTo(80 + 900 * rw, ry); g.stroke(); g.setLineDash([]);
    g.font = "500 20px Mono"; g.fillStyle = `rgba(185,168,242,${(0.95 * env * clamp((lt - 0.2) / 0.2)).toFixed(3)})`;
    g.fillText("RESISTANCE", 84, ry - 16);
    // candles
    g.shadowColor = "rgba(8,4,28,.45)"; g.shadowBlur = 18; g.shadowOffsetX = 6; g.shadowOffsetY = 12;
    const brkT = 0.58;
    s.C.forEach((c, i) => {
      const x = X0 + i * DX;
      const t0 = c.brk ? brkT : 0.06 + i * 0.03;
      const a = c.brk ? spring(lt - t0, 0.5, 13) : oBack(clamp((lt - t0) / 0.22), 1.4);
      const out = oCubic(clamp((lt - (d - 0.22) - (s.C.length - 1 - i) * 0.006) / 0.16));
      if (lt < t0 || out >= 1) return;
      const al = clamp((lt - t0) / 0.06) * (1 - out);
      const yo = out * 40;
      const up = c.c >= c.o, top = vy(lerp(c.o, Math.max(c.o, c.c), a) + (up ? 0 : 0)), bot = vy(Math.min(c.o, lerp(c.o, c.c, a)));
      const yA = vy(c.o) , yC = vy(lerp(c.o, c.c, a));
      const wy0 = vy(lerp(c.o, c.hi, clamp(a))), wy1 = vy(lerp(c.o, c.lo, clamp(a)));
      g.globalAlpha = al;
      if (c.brk) {
        g.shadowColor = "rgba(255,181,71,.55)"; g.shadowBlur = 40; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
        g.fillStyle = "#FFB547"; g.fillRect(x - 1.5, wy0 + yo, 3, wy1 - wy0);
        const gr = g.createLinearGradient(0, yC, 0, yA); gr.addColorStop(0, "#FFD48A"); gr.addColorStop(1, "#FFB547");
        g.fillStyle = gr; g.fillRect(x - 19, Math.min(yA, yC) + yo, 38, Math.abs(yA - yC));
      } else if (up) {
        g.fillStyle = "rgba(245,241,250,.92)"; g.fillRect(x - 1.25, wy0 + yo, 2.5, wy1 - wy0);
        g.fillRect(x - 17, Math.min(yA, yC) + yo, 34, Math.max(3, Math.abs(yA - yC)));
      } else {
        g.fillStyle = "rgba(185,168,242,.9)"; g.fillRect(x - 1.25, wy0 + yo, 2.5, wy1 - wy0);
        g.fillStyle = "rgba(20,14,46,.82)"; g.fillRect(x - 17, Math.min(yA, yC) + yo, 34, Math.max(3, Math.abs(yA - yC)));
        g.save(); g.shadowColor = "transparent"; g.strokeStyle = "rgba(185,168,242,.95)"; g.lineWidth = 2;
        g.strokeRect(x - 16, Math.min(yA, yC) + yo + 1, 32, Math.max(2, Math.abs(yA - yC) - 2)); g.restore();
      }
    });
    g.restore(); g.globalAlpha = 1;
    // breakout flash ring on the backdrop
    const bx = X0 + (s.C.length - 1) * DX, fl = clamp((lt - brkT - 0.04) / 0.4);
    if (fl > 0 && fl < 1) {
      g.strokeStyle = `rgba(255,181,71,${(0.6 * (1 - fl)).toFixed(3)})`; g.lineWidth = 3;
      g.beginPath(); g.arc(bx, vy(0.6), 20 + 150 * oCubic(fl), 0, Math.PI * 2); g.stroke();
    }
    // header ticker: counts while candles build, jumps on breakout
    const P = s.P, build = oCubic(clamp((lt - 0.05) / 0.5)), jump = oExpo(clamp((lt - brkT) / 0.3));
    const v = lerp(P.from, lerp(P.from, 170.6, build), 1) + (P.to - 170.6) * jump;
    txt(s.pr, fmt(v, 1));
    const pct = (v / P.from - 1) * 100;
    txt(s.ch, `▲ ${pct.toFixed(1)}%`); s.ch.style.color = jump > 0.05 ? "var(--saffron)" : "var(--lilac)";
    const hin = oExpo(clamp(lt / 0.36)), hex = iCubic(ex);
    fx(s.hd, clamp(lt / 0.12) * (1 - hex), hex * 6, `translateY(${((1 - hin) * 34 - hex * 20).toFixed(1)}px)`);
    // badge pops beside the breakout candle
    const bp = spring(lt - brkT - 0.06, 0.55, 16);
    const bxp = Math.min(bx - 300, 690), byp = vy(0.98) - 70;
    fx(s.bd, clamp((lt - brkT - 0.06) / 0.08) * (1 - hex), 0, `translate(${bxp.toFixed(1)}px,${(byp + (1 - bp) * 30).toFixed(1)}px) scale(${(0.8 + 0.2 * bp).toFixed(3)})`);
  },
});
