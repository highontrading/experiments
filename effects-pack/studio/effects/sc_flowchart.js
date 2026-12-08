// Flowchart: a decision flowchart draws itself beside him: start pill, decision diamond, a "No" loop back to the
// start, a "Yes" arrow down to a graphite result box, and a copper pointer arrow that lands on him.
FX.def("sc_flowchart", {
  name: "Flowchart", cat: "data",
  desc: "A clean decision flowchart draws itself on the backdrop beside him: a start pill, a decision diamond, a dashed No loop back to the top, a Yes arrow down to a graphite result box, and finally a copper arrow that points straight at him.",
  use: "Explaining a decision, a process or a 'should you do this?' joke where the answer is the speaker.",
  needs: [],
  params: { start: "Need a fresh look?", ask: "Short on time?", result: "Ask <i>him.</i>" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-tick", 0.16, -22, -0.4], ["pv-pop2", 0.28, -18, -0.4], ["pv-swipe", 0.42, -22, -0.5], ["pv-pop3", 0.6, -16, -0.3], ["pv-send", 0.72, -18, 0], ["pv-swipe", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const ov = el("div", "abs", L.OV);
    ov.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:70px 400px;";
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible"; ov.appendChild(svg);
    const path = (d, col, w, dash) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "none");
      p.setAttribute("stroke", col); p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
      svg.appendChild(p); const len = p.getTotalLength(); p.style.strokeDasharray = dash ? dash : `${len} ${len}`; p.dataset.len = len; return p; };
    const head = (col) => { const h = document.createElementNS(NS, "path"); h.setAttribute("d", "M -13 -8 L 0 0 L -13 8"); h.setAttribute("fill", "none");
      h.setAttribute("stroke", col); h.setAttribute("stroke-width", 3); h.setAttribute("stroke-linecap", "round"); h.setAttribute("stroke-linejoin", "round"); svg.appendChild(h); return h; };
    const CX = 268;
    const A = [
      { p: path(`M ${CX} 470 L ${CX} 528`, "#121820", 3), h: head("#121820"), t0: 0.12 },
      { p: path(`M ${CX - 98} 618 L 84 618 L 84 434 L ${CX - 152} 434`, "#3C4B57", 3), h: head("#3C4B57"), t0: 0.4, dashed: true },
      { p: path(`M ${CX} 708 L ${CX} 776`, "#121820", 3), h: head("#121820"), t0: 0.44 },
      { p: path(`M ${CX + 176} 838 C ${CX + 230} 838, ${CX + 236} 800, 520 790`, "#B8703F", 4), h: head("#B8703F"), t0: 0.7 },
    ];
    const node = (html, css) => { const n = el("div", "abs", ov); n.style.cssText = css; n.innerHTML = html; return n; };
    const start = node(`<span style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--slate)">START</span><span style="font:600 28px var(--sans);color:var(--ink)">${P.start}</span>`,
      `left:${CX - 150}px;top:398px;width:300px;height:72px;border-radius:999px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:rgba(247,249,250,.78);border:1px solid rgba(255,255,255,.9);box-shadow:0 18px 40px rgba(38,56,70,.22),inset 0 1px 0 #fff;backdrop-filter:blur(18px);transform-origin:50% 50%`);
    const dia = node(`<div style="position:absolute;left:50%;top:50%;width:128px;height:128px;margin:-64px 0 0 -64px;transform:rotate(45deg);border-radius:18px;background:rgba(247,249,250,.82);border:1px solid rgba(255,255,255,.9);box-shadow:0 18px 40px rgba(38,56,70,.22),inset 0 1px 0 #fff;backdrop-filter:blur(18px)"></div>
      <div style="position:relative;font:400 34px/1 var(--serif);font-style:italic;color:var(--ink);text-align:center;width:150px">${P.ask}</div>`,
      `left:${CX - 100}px;top:528px;width:200px;height:180px;display:flex;align-items:center;justify-content:center;`);
    const no = node(`NO`, `left:96px;top:582px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--slate)`);
    const yes = node(`YES`, `left:${CX + 14}px;top:722px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--ink)`);
    const res = node(`<div style="font:500 20px var(--mono);letter-spacing:.2em;color:rgba(245,247,246,.62)">RESULT</div><div style="font:400 50px/1.05 var(--serif);color:var(--ivory);margin-top:6px;letter-spacing:-.01em">${P.result}</div>`,
      `left:${CX - 176}px;top:776px;width:352px;height:124px;padding:20px 28px;border-radius:26px;background:linear-gradient(180deg,#27323C,#161C23);border:1px solid rgba(245,247,246,.14);box-shadow:0 26px 60px rgba(38,56,70,.32),inset 0 1px 0 rgba(255,255,255,.1);transform-origin:50% 50%`);
    return { ov, A, start, dia, no, yes, res };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.ov, 1 - ex, ex * 6, `translateY(${(ex * -16).toFixed(1)}px) scale(1.15)`);
    const pop = (n, t0, rot = 0) => { const sp = spring(lt - t0, 0.55, 18); n.style.opacity = clamp((lt - t0) / 0.05).toFixed(3);
      n.style.transform = `scale(${(0.6 + 0.4 * sp).toFixed(4)}) rotate(${((1 - sp) * rot).toFixed(2)}deg)`; };
    pop(s.start, 0.0); pop(s.dia, 0.28, -30); pop(s.res, 0.6);
    s.no.style.opacity = clamp((lt - 0.5) / 0.1).toFixed(3); s.yes.style.opacity = clamp((lt - 0.5) / 0.1).toFixed(3);
    s.A.forEach(a => {
      const len = +a.p.dataset.len, p = ioCubic(clamp((lt - a.t0) / (a.dashed ? 0.26 : 0.16)));
      if (a.dashed) { a.p.style.strokeDasharray = `8 10`; a.p.style.clipPath = ""; a.p.style.strokeDashoffset = 0;
        const L0 = len * p; a.p.style.strokeDasharray = p >= 1 ? "8 10" : `${dashUpTo(L0)}`; }
      else a.p.style.strokeDashoffset = (len * (1 - p)).toFixed(2);
      a.p.style.opacity = p > 0 ? 1 : 0;
      const pt = a.p.getPointAtLength(Math.max(0.01, len * p)), pb = a.p.getPointAtLength(Math.max(0, len * p - 2));
      const ang = Math.atan2(pt.y - pb.y, pt.x - pb.x) * 180 / Math.PI;
      a.h.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      a.h.style.opacity = p > 0.04 ? 1 : 0;
    });
    function dashUpTo(L0) { const seg = []; let acc = 0; while (acc + 18 < L0) { seg.push(8, 10); acc += 18; } seg.push(Math.max(0, Math.min(8, L0 - acc)), 4000); return seg.join(" "); }
  },
});
