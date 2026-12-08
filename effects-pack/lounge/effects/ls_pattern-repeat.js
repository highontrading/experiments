// Pattern Repeat: his cut-out multiplies into a William-Morris-style half-drop wallpaper (sage toile figures of him on
// parchment, linked by drawn vines and leaves) that blooms outward from his head across the wall behind him, lit by the
// room's two lamps (which stay in front), then folds back into him.
FX.def("ls_pattern-repeat", {
  name: "Pattern Repeat", cat: "person",
  desc: "Copies of him bloom outward from his head into a William-Morris-style half-drop wallpaper of sage toile figures and twining vines on parchment, papering the wall behind him while the lamps keep glowing in front, then it all folds back into him.",
  use: "Consistency, habits and repetition, 'every single time', brand identity, or a stylish portrait beat for fashion and design content.",
  needs: ["cut", "head"],
  params: { scale: 0.16 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -19, 0], ["pv-pop", 0.06, -22, -0.3], ["pv-pop2", 0.12, -22, 0.3], ["pv-pop3", 0.18, -22, -0.1], ["pv-shimmer", 0.24, -21, 0], ["pv-pad", 0.3, -25, 0], ["pv-reverse", 0.92, -19, 0]],
  setup(L) {
    const S = this.params.scale, CW = 186, RH = 252;
    // wall only: above the sideboard top, minus the two lamps that stand in front of the wall
    const shapes = "M86 790C86 746 128 720 180 720C232 720 274 746 274 790Z M162 786H198L204 850H156Z M140 850H220L222 864H138Z " +
      "M726 604H884L896 742H714Z M764 742H846C866 790 866 852 848 906H764C744 852 744 790 764 742Z " +
      "M70 850H300V912H70Z M300 836H476V912H300Z M322 812H368V850H322Z M378 794H422V850H378Z M488 858H752V912H488Z";
    const msvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>` +
      `<mask id="m"><path d="M0 0H1080V908H0Z" fill="#fff"/><path d="${shapes}" fill="#000"/></mask>` +
      `<g filter="url(#f)"><rect width="1080" height="1920" fill="#fff" mask="url(#m)"/></g></svg>`;
    const MASK = "data:image/svg+xml," + encodeURIComponent(msvg);
    L.need(MASK);
    const wall = el("div", "abs", L.IB);
    wall.style.cssText = `left:0;top:0;width:1080px;height:1920px;-webkit-mask-image:url("${MASK}");mask-image:url("${MASK}");-webkit-mask-size:1080px 1920px;mask-size:1080px 1920px;mask-repeat:no-repeat;-webkit-mask-repeat:no-repeat;`;
    const paper = el("div", "abs", wall);
    paper.style.cssText = "left:0;top:0;width:1080px;height:920px;isolation:isolate;background:#EDE2CB;";
    // paper texture: faint linen
    paper.innerHTML = `<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(120,96,60,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(120,96,60,.04) 0 1px,transparent 1px 4px)"></div>`;
    const NS = "http://www.w3.org/2000/svg";
    const vines = document.createElementNS(NS, "svg");
    vines.setAttribute("width", "1080"); vines.setAttribute("height", "920"); vines.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    const cells = [];
    for (let ci = -1; ci <= 6; ci++) for (let ri = -1; ri <= 4; ri++) {
      const x = 60 + ci * CW, y = 40 + ri * RH + (ci % 2 ? RH / 2 : 0);
      if (x < -120 || x > 1180 || y < -200 || y > 1000) continue;
      cells.push({ x, y });
    }
    const leaf = (x, y, a, s) => `<path d="M0 0C${6 * s} ${-8 * s} ${18 * s} ${-8 * s} ${26 * s} 0C${18 * s} ${8 * s} ${6 * s} ${8 * s} 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})" fill="#8FA073" opacity=".85"/>
      <path d="M0 0L${24 * s} 0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})" stroke="#EDE2CB" stroke-width=".8" opacity=".6"/>`;
    let vhtml = "";
    cells.forEach((c, i) => {
      // a twining vine in the gap to the right of each figure, with leaves and berries
      const x0 = c.x + 70, y0 = c.y + 10, d = `M${x0} ${y0}C${x0 + 60} ${y0 + 40} ${x0 + 20} ${y0 + 110} ${x0 + 62} ${y0 + 150}S${x0 + 40} ${y0 + 230} ${x0 + 96} ${y0 + 250}`;
      vhtml += `<g class="v" data-i="${i}"><path d="${d}" pathLength="1" fill="none" stroke="#7E906A" stroke-width="2.4" stroke-linecap="round"/>
        <g class="lv">${leaf(x0 + 36, y0 + 34, -30, 1) + leaf(x0 + 40, y0 + 80, 150, 0.9) + leaf(x0 + 52, y0 + 128, -20, 1.1) + leaf(x0 + 58, y0 + 196, 160, 0.9) + leaf(x0 + 76, y0 + 236, -40, 0.8)}
        <circle cx="${x0 + 20}" cy="${y0 + 60}" r="4" fill="#C98A4A" opacity=".75"/><circle cx="${x0 + 27}" cy="${y0 + 66}" r="3" fill="#C98A4A" opacity=".6"/>
        <circle cx="${x0 + 72}" cy="${y0 + 170}" r="3.6" fill="#C98A4A" opacity=".7"/></g></g>`;
    });
    vines.innerHTML = vhtml;
    paper.appendChild(vines);
    const vs = [...vines.querySelectorAll(".v")].map(g => ({ g, p: g.querySelector("path"), lv: g.querySelector(".lv") }));
    // figures: his live cut-out, toile-printed (grey, high contrast, multiplied into the paper)
    const figs = cells.map(c => {
      const w = el("div", "abs", paper);
      w.style.cssText = `left:${c.x - 60}px;top:${c.y - 40}px;width:${Math.round(820 * S)}px;height:${Math.round(1220 * S)}px;overflow:hidden;transform-origin:50% 30%;mix-blend-mode:multiply;`;
      const p = el("div", "person", w);
      p.style.cssText += `width:${1080 * S}px;height:${1920 * S}px;left:${-260 * S}px;top:${-700 * S}px;filter:grayscale(1) contrast(1.6) brightness(1.18);`;
      return { w, p, cx: c.x, cy: c.y + 40 };
    });
    // sage ink: lighten pass turns the darks sage-deep while the paper stays parchment
    const ink = el("div", "abs", paper);
    ink.style.cssText = "left:0;top:0;width:1080px;height:920px;background:#5E7050;mix-blend-mode:lighten;";
    // lamp light + room falloff on the paper
    const light = el("div", "abs", wall);
    light.style.cssText = `left:0;top:0;width:1080px;height:920px;background:
      radial-gradient(420px 360px at 180px 740px,rgba(255,150,60,.42),rgba(255,150,60,0) 100%),
      radial-gradient(460px 520px at 805px 640px,rgba(255,214,160,.32),rgba(255,214,160,0) 100%),
      linear-gradient(180deg,rgba(30,16,6,.45),rgba(30,16,6,.05) 55%,rgba(30,16,6,.25));mix-blend-mode:multiply;`;
    const glow = el("div", "abs", wall);
    glow.style.cssText = `left:0;top:0;width:1080px;height:920px;background:radial-gradient(380px 300px at 180px 760px,rgba(255,170,80,.4),rgba(255,170,80,0)),radial-gradient(300px 340px at 805px 660px,rgba(255,226,180,.28),rgba(255,226,180,0));mix-blend-mode:screen;`;
    // his soft shadow on the new paper (falls right, away from the orange lamp)
    const shadow = el("div", "person", L.IB);
    shadow.style.cssText += "filter:brightness(0) blur(16px);opacity:.32;transform:translate(28px,10px);clip-path:inset(0 0 1008px 0);";
    return { wall, paper, figs, vs, light, glow, shadow, MASK };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true); L.need(s.MASK);
    const [hx, ht, , hc] = k.head, hy = (ht + hc) / 2;
    // bloom radius out from his head, and the fold back in
    const grow = oCubic(clamp((lt - 0.02) / 0.5)), fold = ioCubic(clamp((lt - (d - 0.22)) / 0.2));
    const R = 1500 * grow * (1 - fold);
    vis(s.wall, R > 1); vis(s.shadow, R > 1);
    if (R <= 1) return;
    s.paper.style.clipPath = `circle(${R.toFixed(1)}px at ${hx.toFixed(1)}px ${hy.toFixed(1)}px)`;
    s.light.style.clipPath = s.paper.style.clipPath; s.glow.style.clipPath = s.paper.style.clipPath;
    L.person(s.shadow); s.shadow.style.opacity = (0.32 * clamp(R / 600)).toFixed(3);
    // figures pop in by distance from the head (spring), stay slightly alive (breathing scale)
    s.figs.forEach((f, i) => {
      const dist = Math.hypot(f.cx - hx, f.cy - hy);
      const t0 = 0.04 + dist / 1500 * 0.36, a = lt - t0;
      const sp = a <= 0 ? 0 : spring(a, 0.55, 18);
      const out = fold > 0 ? clamp(fold * 1.6 - dist / 1500 * 0.6) : 0;
      const sc = sp * (1 - out);
      f.w.style.transform = `scale(${Math.max(0, sc).toFixed(4)})`;
      f.w.style.opacity = clamp(a / 0.05).toFixed(3);
      if (sc > 0.01) L.person(f.p);
    });
    s.vs.forEach((v, i) => {
      const f = s.figs[i], dist = Math.hypot(f.cx - hx, f.cy - hy);
      const t0 = 0.16 + dist / 1500 * 0.36;
      const p = ioCubic(clamp((lt - t0) / 0.32));
      v.p.style.strokeDasharray = "1 1"; v.p.style.strokeDashoffset = (1 - p).toFixed(4);
      v.lv.style.opacity = oCubic(clamp((lt - t0 - 0.14) / 0.2)).toFixed(3);
    });
  },
});
