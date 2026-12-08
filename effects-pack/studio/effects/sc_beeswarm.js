// Beeswarm: a cloud of dots swarms in on a light glass card and settles into a beeswarm distribution along an axis;
// one copper dot, "You", lands high in the tail and gets a label.
FX.def("sc_beeswarm", {
  name: "Beeswarm", cat: "data",
  desc: "A loose swarm of graphite dots buzzes in on a frosted card beside him and settles, dot by dot, into a beeswarm distribution along a clean axis, with one copper dot landing far out in the tail labelled You.",
  use: "Showing where someone stands against everyone else: rankings, percentiles, 'you vs the average' comparisons.",
  needs: [],
  params: { title: "Deep-work hours / week", you: 35, label: "TOP 8%" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -18, -0.3], ["pv-shimmer", 0.06, -19, -0.3], ["pv-typing", 0.18, -24, -0.3], ["pv-pop2", 0.62, -16, -0.3], ["pv-swipe", 1.0, -20, -0.3]],
  setup(L) {
    const P = this.params, X = 64, Y = 410, Wd = 452, Ht = 470;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += `;left:${X}px;top:${Y}px;width:${Wd}px;height:${Ht}px;overflow:hidden;`;
    card.innerHTML = `
      <div style="position:absolute;left:34px;top:30px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--slate)">N=84 · MEDIAN 19H</div>
      <div style="position:absolute;left:32px;top:62px;font:400 46px/1.02 var(--serif);white-space:nowrap;color:var(--ink);letter-spacing:-.015em">${P.title.replace(/(\S+)$/, "<i>$1</i>")}</div>`;
    const cv = el("canvas", "", card); cv.width = Wd * 2; cv.height = Ht * 2;
    cv.style.cssText = `position:absolute;left:0;top:0;width:${Wd}px;height:${Ht}px;`;
    const tag = el("div", "abs", card);
    tag.style.cssText = "white-space:nowrap;padding:10px 16px 10px 14px;border-radius:999px;background:#1B232C;color:#F5F7F6;font:600 22px var(--sans);display:flex;gap:10px;align-items:center;box-shadow:0 10px 24px rgba(38,56,70,.28)";
    tag.innerHTML = `You <span style="font:500 20px var(--mono);letter-spacing:.14em;color:rgba(245,247,246,.7)">${P.label}</span>`;
    // data: 0..40 h, skewed bell; layout beeswarm (greedy)
    const r = rng(4242), N = 84, R = 7.5, ax0 = 40, ax1 = Wd - 40, axY = 262;
    const vx = v => lerp(ax0, ax1, v / 40);
    const vals = [];
    const probit = (p) => { const a = [2.50662823884, -18.61500062529, 41.39119773534, -25.44106049637], b = [-8.4735109309, 23.08336743743, -21.06224101826, 3.13082909833];
      const y = p - 0.5; if (Math.abs(y) < 0.42) { const q = y * y; return y * (((a[3] * q + a[2]) * q + a[1]) * q + a[0]) / ((((b[3] * q + b[2]) * q + b[1]) * q + b[0]) * q + 1); }
      const q = Math.log(-Math.log(y > 0 ? 1 - p : p)); const v = 0.3374754822726147 + q * (0.9761690190917186 + q * (0.1607979714918209 + q * 0.0276438810333863)); return y > 0 ? v : -v; };
    for (let i = 0; i < N - 1; i++) vals.push(clamp(19 + 5.6 * probit((i + 0.5) / (N - 1)) + (r() - .5) * 1.2, 2, 34));
    vals.sort((a, b) => a - b);
    const pts = [];
    // beeswarm packing: each dot takes the smallest |dy| from the axis that clears every placed dot
    const place = (v, you) => { const x = vx(v), G = 2 * R + 2; let best = axY;
      const near = pts.filter(p => Math.abs(p.x - x) < G);
      for (let k = 0; k < 400; k++) { const dy = (k >> 1) * 1.5 * (k & 1 ? -1 : 1), y = axY + dy;
        if (near.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 >= G * G)) { best = y; break; } }
      pts.push({ x, y: best, you, sx: r() * Wd, sy: 130 + r() * 260, ph: r() * 6.28, dl: r() }); };
    place(P.you, true);
    vals.forEach(v => place(v, false));
    return { card, cv, cx: cv.getContext("2d"), tag, pts, R, ax0, ax1, axY, vx, X, Y, Wd, Ht };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const cin = spring(lt, 0.7, 16), cout = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.card, clamp(lt / 0.1) * (1 - cout), cout * 6, `translate(${((1 - cin) * -60).toFixed(1)}px,${(cout * 24).toFixed(1)}px) scale(${(0.94 + 0.06 * cin).toFixed(4)})`);
    const c = s.cx; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, s.Wd, s.Ht);
    // axis
    const ap = oExpo(clamp((lt - 0.08) / 0.4));
    c.strokeStyle = "rgba(18,24,32,.5)"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(s.ax0, s.axY + 118); c.lineTo(lerp(s.ax0, s.ax1, ap), s.axY + 118); c.stroke();
    c.font = "500 20px Mono"; c.textAlign = "center"; c.fillStyle = "rgba(18,24,32,.72)";
    [0, 10, 20, 30, 40].forEach((v, i) => { const a = clamp((lt - 0.12 - i * 0.04) / 0.15); if (a <= 0) return;
      const x = s.vx(v); c.globalAlpha = a; c.beginPath(); c.moveTo(x, s.axY + 112); c.lineTo(x, s.axY + 124); c.stroke();
      c.fillText(v + "h", x, s.axY + 152); });
    c.globalAlpha = 1;
    // median hairline
    const mx = s.vx(19), ma = clamp((lt - 0.5) / 0.2);
    if (ma > 0) { c.save(); c.setLineDash([4, 6]); c.strokeStyle = `rgba(18,24,32,${(0.4 * ma).toFixed(3)})`; c.beginPath(); c.moveTo(mx, s.axY - 100); c.lineTo(mx, s.axY + 112); c.stroke(); c.restore();
      }
    // dots: swarm (noise orbit) -> settle with stagger
    let you = null;
    s.pts.forEach((p, i) => {
      const t0 = p.you ? 0.36 : 0.1 + p.dl * 0.36, sp = spring(lt - t0, 0.62, 13);
      const ap2 = clamp((lt - 0.02 - p.dl * 0.12) / 0.1);
      if (ap2 <= 0) return;
      const wob = (1 - clamp(sp)) * 26;
      const wx = p.sx + Math.sin(lt * 7 + p.ph) * wob, wy = p.sy + Math.cos(lt * 6 + p.ph * 1.3) * wob;
      const x = lerp(wx, p.x, sp), y = lerp(wy, p.y, sp);
      if (p.you) { you = [x, y, sp, p.x, p.y]; return; }
      const shade = 0.42 + 0.5 * (1 - Math.abs(p.x - mx) / 220);
      c.globalAlpha = ap2;
      c.fillStyle = `rgba(39,50,60,${clamp(shade, .35, .92).toFixed(3)})`;
      c.beginPath(); c.arc(x, y, s.R * (0.6 + 0.4 * clamp(sp * 1.4)), 0, Math.PI * 2); c.fill();
    });
    c.globalAlpha = 1;
    if (you && lt > 0.36) {
      const [x, y, sp, fx0, fy0] = you, pop = 1 + 0.35 * Math.sin(clamp((lt - 0.62) / 0.25) * Math.PI);
      c.fillStyle = "rgba(184,112,63,.18)"; c.beginPath(); c.arc(x, y, s.R * 2.3 * clamp(sp), 0, Math.PI * 2); c.fill();
      c.fillStyle = "#B8703F"; c.beginPath(); c.arc(x, y, s.R * 1.15 * pop, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#F5F7F6"; c.lineWidth = 2.5; c.stroke();
      // leader
      const la = oExpo(clamp((lt - 0.7) / 0.22));
      c.strokeStyle = "rgba(18,24,32,.65)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx0, fy0 - 16); c.lineTo(fx0, fy0 - 16 - 50 * la); c.stroke();
      const tw = s.tag.offsetWidth || 170;
      fx(s.tag, la, 0, `translate(${(Math.min(fx0 - tw + 24, s.Wd - tw - 20)).toFixed(1)}px,${(fy0 - 112 + (1 - la) * 16).toFixed(1)}px)`);
    } else s.tag.style.opacity = 0;
  },
});
