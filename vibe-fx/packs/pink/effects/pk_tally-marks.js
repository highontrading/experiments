// Tally Marks: a cream paper card tips in beside him and hand-inked tally marks count up in groups of five;
// the closing slash of the last gate is struck in ember.
FX.def("pk_tally-marks", {
  name: "Tally Marks", cat: "data",
  desc: "A cotton-paper card tips in beside him and bordeaux ink tally marks scratch themselves on in gates of five while a serif counter keeps pace; the final slash lands in ember.",
  use: "Streaks, counts, 'day 15' updates and habit content: any number that feels earned one mark at a time.",
  needs: [],
  params: { title: "Fit streak", count: 15, unit: "days" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -16, -0.6], ["pv-tick", 0.16, -24, -0.6], ["pv-tick2", 0.3, -24, -0.6], ["pv-tick", 0.44, -24, -0.6], ["pv-tick2", 0.58, -24, -0.6], ["pv-tick", 0.7, -23, -0.6], ["pv-thump", 0.86, -15, -0.5], ["pv-pop3", 0.87, -20, -0.5]],
  setup(L) {
    const P = this.params, N = P.count;
    const CW = 226, CH = 640, X = 64, Y = 640;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${X}px;top:${Y}px;width:${CW}px;height:${CH}px;transform-origin:30% 100%;`;
    const sh = el("div", "abs", card);
    sh.style.cssText = "left:10px;right:6px;top:22px;bottom:-14px;border-radius:10px;background:rgba(110,26,49,.34);filter:blur(22px);";
    const paper = el("div", "abs", card);
    paper.style.cssText = "inset:0;border-radius:8px;overflow:hidden;background:linear-gradient(172deg,#FFFBF6 0%,#FBF0E8 60%,#F4E4DA 100%);" +
      "box-shadow:inset 0 0 0 1px rgba(110,26,49,.08), inset 0 1px 0 #fff;";
    paper.innerHTML = `<svg width="${CW}" height="${CH}" style="position:absolute;inset:0;opacity:.5;mix-blend-mode:multiply">
      <filter id="tm-fib"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .45  0 0 0 0 .45  0 0 0 .22 0"/></filter>
      <rect width="100%" height="100%" filter="url(#tm-fib)"/></svg>`;
    const head = el("div", "abs", paper);
    head.style.cssText = "left:24px;right:24px;top:26px;display:flex;justify-content:space-between;align-items:center;font:500 20px var(--mono);letter-spacing:.2em;color:var(--wine);text-transform:uppercase;white-space:nowrap;";
    head.innerHTML = `<span>${P.title}</span>`;
    const rule = el("div", "abs", paper);
    rule.style.cssText = "left:24px;right:24px;top:64px;height:1px;background:var(--hair);";
    // tally strokes in an SVG: gates of five, stacked down the card
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", CW); svg.setAttribute("height", CH);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
    paper.appendChild(svg);
    const r = rng(915), strokes = [];
    for (let i = 0; i < N; i++) {
      const g = Math.floor(i / 5), m = i % 5, gy = 98 + g * 132;
      let x1, y1, x2, y2;
      if (m < 4) { const x = 46 + m * 32 + (r() - .5) * 6; x1 = x + (r() - .5) * 6; y1 = gy + (r() - .5) * 8; x2 = x + (r() - .5) * 10; y2 = gy + 96 + (r() - .5) * 8; }
      else { x1 = 28 + r() * 6; y1 = gy + 78 + r() * 8; x2 = 174 + r() * 8; y2 = gy + 18 + r() * 8; }
      const mx = (x1 + x2) / 2 + (r() - .5) * 10, my = (y1 + y2) / 2 + (r() - .5) * 8;
      const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const last = i === N - 1;
      const mk = (w, op, dx) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "none");
        p.setAttribute("stroke", last ? "#FF5A1F" : "#2A0B14"); p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "round");
        p.setAttribute("opacity", op); p.setAttribute("transform", `translate(${dx},${dx * 0.6})`); svg.appendChild(p); return p; };
      const a = mk(last ? 9 : 7, last ? 1 : 0.86, 0), b = mk(last ? 3 : 2.5, 0.35, 1.6);
      const len = Math.hypot(x2 - x1, y2 - y1) * 1.06 + 4;
      [a, b].forEach(p => p.setAttribute("stroke-dasharray", `${len} ${len}`));
      strokes.push({ a, b, len });
    }
    const foot = el("div", "abs", paper);
    foot.style.cssText = "left:24px;right:20px;bottom:22px;display:flex;align-items:baseline;gap:10px;white-space:nowrap;";
    foot.innerHTML = `<span class="n" style="font:400 112px/1 var(--serif);color:var(--ink);letter-spacing:-.02em"></span><span style="font:italic 400 44px/1 var(--serif);color:var(--wine)">${P.unit}</span>`;
    const rule2 = el("div", "abs", paper);
    rule2.style.cssText = "left:24px;right:24px;bottom:150px;height:1px;background:var(--hair);";
    return { card, sh, strokes, num: foot.querySelector(".n"), N };
  },
  frame(k, L, s) {
    const lt = k.lt, N = s.N;
    // card tips in from the left edge on a spring
    const a = spring(lt, 0.66, 14), ex = k.out(0.2, iCubic);
    const rot = lerp(-14, -2.5, a) - ex * 10;
    const x = (1 - a) * -300 - ex * 380;
    // a small press when the last slash lands
    const hit = clamp((lt - 0.86) / 0.18), pulse = hit > 0 && hit < 1 ? Math.sin(Math.PI * hit) * 0.025 : 0;
    s.card.style.transform = `translate(${x.toFixed(1)}px,${((1 - a) * 40).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(1 + pulse).toFixed(4)})`;
    s.card.style.opacity = (clamp(a * 2.5) * (1 - clamp(ex * 1.4))).toFixed(3);
    s.card.style.filter = ex > 0.02 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    // strokes: one every ~46 ms, each scratched on in 80 ms; the final slash takes a touch longer
    let done = 0;
    s.strokes.forEach((st, i) => {
      const t0 = 0.16 + i * 0.046 + (i === N - 1 ? 0.04 : 0), dur = i === N - 1 ? 0.12 : 0.08;
      const p = oCubic(clamp((lt - t0) / dur));
      if (p >= 0.6) done = i + 1;
      const off = (st.len * (1 - p)).toFixed(1);
      st.a.setAttribute("stroke-dashoffset", off); st.b.setAttribute("stroke-dashoffset", off);
      st.a.style.visibility = st.b.style.visibility = p > 0.001 ? "visible" : "hidden";
    });
    txt(s.num, String(done).padStart(2, "0"));
  },
});
