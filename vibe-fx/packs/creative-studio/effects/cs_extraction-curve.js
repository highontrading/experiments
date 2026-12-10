// Extraction Curve: a smoked-glass brew-log card plots an espresso extraction curve over time; a khaki
// "sweet spot" band glows as the curve enters it and a vermilion marker locks onto the ideal shot.
FX.def("cs_extraction-curve", {
  name: "Extraction Curve", cat: "data",
  desc: "A smoked-glass brew-log card, like an espresso machine's pressure-profile screen, slides in over the shelves and a brass extraction curve draws itself across time; a khaki 'sweet spot' band warms as the curve enters it and a vermilion marker locks onto the perfect shot at 20.5%.",
  use: "Coffee and food content, 'finding the sweet spot', optimisation, process and quality talk, or any rise-and-plateau story.",
  needs: [],
  params: { title: "Extraction", value: "20.5%", time: "28 s" },
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.0, -17], ["pv-whoosh", 0.02, -21], ["pv-tick", 0.2, -24], ["pv-glow", 0.5, -20], ["pv-pop2", 0.66, -18], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:572px;top:372px;width:388px;height:500px;border-radius:28px;overflow:hidden;transform-origin:100% 0;";
    card.innerHTML = `
      <div style="position:absolute;left:28px;top:26px;display:flex;align-items:center;gap:10px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted);white-space:nowrap"><span style="width:8px;height:8px;border-radius:50%;background:var(--gold)"></span>BREW · 9 BAR · 18 g</div>
      <div style="position:absolute;left:26px;top:62px;font:400 56px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">${P.title.replace(/(\w+)$/, "<i>$1</i>")}</div>
      <div class="val" style="position:absolute;right:26px;top:66px;text-align:right;font:400 52px/1 var(--serif);color:var(--gold);font-variant-numeric:tabular-nums"></div>
      <div style="position:absolute;left:28px;bottom:22px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)">0 s</div>
      <div style="position:absolute;right:26px;bottom:22px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)">TIME →</div>`;
    const cv = el("canvas", "", card); cv.width = 388; cv.height = 500;
    // tape strip pinning the card (top-left), lit from the right
    const tape = el("div", "abs", L.OV); tape.style.display = "none";
    tape.style.cssText = "left:500px;top:368px;width:120px;height:38px;background:linear-gradient(90deg,rgba(200,167,122,.78),rgba(226,205,170,.9));box-shadow:0 3px 8px rgba(24,12,4,.35);border-left:2px dotted rgba(244,235,221,.5);border-right:2px dotted rgba(244,235,221,.5);";
    return { card, cv, g: cv.getContext("2d"), val: card.querySelector(".val"), tape };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const live = lt < d + 0.08; vis(s.card, live); vis(s.tape, false);
    if (!live) return;
    const sp = spring(lt, 0.62, 16), out = ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    const tf = `translate(${((1 - sp) * 60 + out * 40).toFixed(1)}px, ${((1 - sp) * -30 - out * 20).toFixed(1)}px) rotate(${((1 - sp) * 5 + out * 3).toFixed(2)}deg)`;
    fx(s.card, clamp(lt / 0.06) * (1 - out), 0, tf);
    const g = s.g; g.clearRect(0, 0, 388, 500);
    // plot area
    const X0 = 30, X1 = 360, Y0 = 440, Y1 = 160;   // y: 0% at Y0 .. 26% at Y1
    const yv = (pct) => Y0 - (pct / 26) * (Y0 - Y1);
    // sweet-spot band 18-22%
    const band = clamp((lt - 0.12) / 0.16);
    const glow = 0.18 + 0.22 * clamp((lt - 0.42) / 0.14);
    g.fillStyle = `rgba(200,167,122,${(glow * band).toFixed(3)})`;
    g.fillRect(X0, yv(22), (X1 - X0) * oCubic(band), yv(18) - yv(22));
    g.strokeStyle = `rgba(200,167,122,${(0.7 * band).toFixed(3)})`; g.setLineDash([6, 6]); g.lineWidth = 1.5;
    [18, 22].forEach(v => { g.beginPath(); g.moveTo(X0, yv(v)); g.lineTo(X0 + (X1 - X0) * oCubic(band), yv(v)); g.stroke(); });
    g.setLineDash([]);
    g.fillStyle = `rgba(200,167,122,${band.toFixed(3)})`; g.font = "500 20px Mono"; g.textAlign = "left";
    g.fillText("SWEET SPOT", X0 + 10, yv(22) - 10);
    // axis
    g.strokeStyle = "rgba(244,235,221,.12)"; g.lineWidth = 1;
    [0.33, 0.66].forEach(f => { g.beginPath(); g.moveTo(X0, lerp(Y0, Y1, f)); g.lineTo(X1, lerp(Y0, Y1, f)); g.stroke(); });
    g.strokeStyle = "rgba(244,235,221,.45)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1 + 8, Y0); g.stroke();
    // curve: saturating extraction with slight over-extraction creep
    const f = (u) => 20.5 * (1 - Math.exp(-u * 4.2)) / (1 - Math.exp(-4.2));    // u 0..1, lands on 20.5 %
    const draw = ioSine(clamp((lt - 0.14) / 0.56));
    const N = 80, uMax = draw;
    g.lineCap = "round"; g.lineJoin = "round";
    // ink bleed under the line
    for (const [w, c] of [[9, "rgba(227,192,138,.18)"], [3.5, "#E3C08A"]]) {
      g.beginPath();
      for (let i = 0; i <= N; i++) { const u = (i / N) * uMax; const x = X0 + u * (X1 - X0), y = yv(f(u)) + Math.sin(i * 1.7) * 0.4;
        if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.strokeStyle = c; g.lineWidth = w; g.stroke();
    }
    // pen nib at the head
    const uh = uMax, hx = X0 + uh * (X1 - X0), hy = yv(f(uh));
    if (draw > 0 && draw < 1) { g.fillStyle = "#FFF0D2"; g.beginPath(); g.arc(hx, hy, 5, 0, 7); g.fill(); }
    // live value
    txt(s.val, `${f(uh).toFixed(1)}%`);
    // lock marker at the ideal point
    const uI = 1, xi = X0 + uI * (X1 - X0), yi = yv(f(uI));
    const lk = lt > 0.72 ? spring(lt - 0.72, 0.45, 20) : 0;
    if (lk > 0) {
      g.strokeStyle = "rgba(244,235,221,.4)"; g.setLineDash([3, 5]); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(xi, yi); g.lineTo(xi, Y0); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#E4572E"; g.beginPath(); g.arc(xi, yi, 9 * clamp(lk, 0, 1.3), 0, 7); g.fill();
      g.strokeStyle = `rgba(228,87,46,${(0.5 * (1 - clamp((lt - 0.5) / 0.4))).toFixed(3)})`; g.lineWidth = 2;
      g.beginPath(); g.arc(xi, yi, 9 + 26 * clamp((lt - 0.5) / 0.4), 0, 7); g.stroke();
      g.globalAlpha = clamp(lk); g.fillStyle = "#F4EBDD"; g.font = "italic 400 34px Serif"; g.textAlign = "center";
      g.textAlign = "right"; g.fillText("perfect", xi - 16, yi + 46); g.textAlign = "center"; g.font = "500 20px Mono"; g.fillStyle = "rgba(244,235,221,.62)"; g.textAlign = "right"; g.fillText(P.time, xi - 8, Y0 - 12); g.globalAlpha = 1;
    }
  },
});
