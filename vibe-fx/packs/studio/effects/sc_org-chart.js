// Org Chart: a copper root node lands on him, a connector runs out to the free backdrop and a team tree grows down
// from it: avatar circles with initials and role labels pop in level by level.
FX.def("sc_org-chart", {
  name: "Org Chart", cat: "data",
  desc: "A copper root node lands on him and a hairline connector runs out across the backdrop, then a team tree grows down from it, level by level: soft avatar circles with serif initials and mono role labels springing in on clean right-angled branches.",
  use: "Introducing a team, 'who does what', agency or company structure, or showing the speaker at the top of something.",
  needs: ["head"],
  params: { root: "FOUNDER", l1: [["AL", "DESIGN"], ["MK", "EDIT"], ["JR", "SOUND"]], l2: [["SO", "COLOUR"], ["TE", "MOTION"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -17, 0.2], ["pv-swipe", 0.08, -22, -0.2], ["pv-pop2", 0.32, -20, -0.5], ["pv-pop2", 0.38, -20, -0.4], ["pv-pop2", 0.44, -20, -0.3], ["pv-pop3", 0.6, -19, -0.4], ["pv-pop3", 0.66, -19, -0.3], ["pv-whoosh", 1.0, -21]],
  setup(L) {
    const P = this.params;
    const ov = el("div", "abs", L.OV); ov.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible"; ov.appendChild(svg);
    const mkPath = () => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke", "#121820");
      p.setAttribute("stroke-width", 2.5); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); p.setAttribute("stroke-opacity", ".8"); svg.appendChild(p); return p; };
    const X1 = [128, 298, 468], X2 = [213, 383], Y1 = 646, Y2 = 846, AV = 92;
    const grad = [["#3C4B57", "#1B232C", "#F5F7F6"], ["#6F8492", "#3C4B57", "#F5F7F6"], ["#E3E9EC", "#A9BCC8", "#121820"], ["#A9BCC8", "#6F8492", "#121820"], ["#27323C", "#121820", "#F5F7F6"]];
    const av = (x, y, [ini, role], gi) => { const a = el("div", "abs", ov);
      a.style.cssText = `left:${x - 80}px;top:${y}px;width:160px;display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;`;
      const g = grad[gi];
      a.innerHTML = `<div style="width:${AV}px;height:${AV}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,${g[0]},${g[1]});border:3px solid #F5F7F6;box-shadow:0 12px 26px rgba(38,56,70,.28);display:flex;align-items:center;justify-content:center;font:400 44px var(--serif);font-style:italic;color:${g[2]}">${ini}</div>
        <div style="margin-top:8px;font:500 20px var(--mono);letter-spacing:.16em;color:#121820;background:rgba(247,249,250,.72);padding:3px 10px;border-radius:999px;backdrop-filter:blur(10px)">${role}</div>`;
      return a; };
    const n1 = P.l1.map((d, i) => av(X1[i], Y1, d, i));
    const n2 = P.l2.map((d, i) => av(X2[i], Y2, d, i + 3));
    const rootDot = el("div", "abs", ov);
    rootDot.style.cssText = "left:-13px;top:-13px;width:26px;height:26px;border-radius:50%;background:var(--copper);border:4px solid #F5F7F6;box-shadow:0 0 0 6px rgba(184,112,63,.22),0 6px 14px rgba(38,56,70,.3)";
    const rootLab = el("div", "abs", ov);
    rootLab.style.cssText = "left:0;top:0;display:flex;align-items:center;gap:10px;font:500 21px var(--mono);letter-spacing:.2em;color:#F5F7F6;background:#1B232C;padding:9px 16px;border-radius:999px;white-space:nowrap;box-shadow:0 10px 24px rgba(38,56,70,.28)";
    rootLab.textContent = P.root;
    return { ov, trunk: mkPath(), bus1: mkPath(), drops1: X1.map(mkPath), bus2: mkPath(), drops2: X2.map(mkPath), n1, n2, rootDot, rootLab, X1, X2, Y1, Y2 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    s.ov.style.opacity = (1 - ex).toFixed(3); s.ov.style.filter = ex > 0.01 ? `blur(${(ex * 6).toFixed(2)}px)` : "none";
    const [hx, ht, hw, chin] = k.head;
    const rx = hx - 30, ry = ht + 14;     // node on the crown of his head
    const draw = (p, pts, t) => { // polyline drawn up to fraction t
      let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
      let rem = tot * t, dStr = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); rem -= seg[i - 1];
        dStr += ` L ${lerp(pts[i - 1][0], pts[i][0], f).toFixed(1)} ${lerp(pts[i - 1][1], pts[i][1], f).toFixed(1)}`; }
      p.setAttribute("d", t > 0 ? dStr : ""); };
    const rp = spring(lt, 0.5, 20);
    s.rootDot.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px) scale(${clamp(rp, 0, 1.4).toFixed(3)})`;
    const la = oCubic(clamp((lt - 0.12) / 0.2));
    fx(s.rootLab, la, 0, `translate(${(s.X1[1] + 30 + (1 - la) * 20).toFixed(1)}px,${(ry - 62).toFixed(1)}px)`);
    const busY1 = s.Y1 - 30, busY2 = s.Y2 - 28;
    draw(s.trunk, [[rx - 16, ry], [s.X1[1], ry], [s.X1[1], busY1]], ioCubic(clamp((lt - 0.06) / 0.24)));
    const b1 = oCubic(clamp((lt - 0.28) / 0.12));
    draw(s.bus1, [[s.X1[1], busY1], [s.X1[0], busY1]], b1);
    s.bus1.setAttribute("d", b1 > 0 ? `M ${lerp(s.X1[1], s.X1[0], b1)} ${busY1} L ${lerp(s.X1[1], s.X1[2], b1)} ${busY1}` : "");
    s.X1.forEach((x, i) => { const t = clamp((lt - 0.34 - i * 0.03) / 0.06); draw(s.drops1[i], [[x, busY1], [x, s.Y1]], t);
      const sp = spring(lt - 0.36 - i * 0.05, 0.55, 18); s.n1[i].style.opacity = clamp((lt - 0.36 - i * 0.05) / 0.05).toFixed(3);
      s.n1[i].style.transform = `scale(${clamp(sp, 0, 1.3).toFixed(4)})`; });
    // level 2 hangs from the middle (EDIT) node
    const t2 = ioCubic(clamp((lt - 0.5) / 0.1));
    draw(s.trunk2 || (s.trunk2 = s.bus2), [[s.X1[1], s.Y1 + 142], [s.X1[1], busY2]], t2);
    const b2 = oCubic(clamp((lt - 0.58) / 0.08));
    if (b2 > 0) s.bus2.setAttribute("d", `M ${s.X1[1]} ${s.Y1 + 142} L ${s.X1[1]} ${busY2} M ${lerp(s.X1[1], s.X2[0], b2)} ${busY2} L ${lerp(s.X1[1], s.X2[1], b2)} ${busY2}`);
    s.X2.forEach((x, i) => { const t = clamp((lt - 0.64 - i * 0.03) / 0.06); draw(s.drops2[i], [[x, busY2], [x, s.Y2]], t);
      const sp = spring(lt - 0.66 - i * 0.05, 0.55, 18); s.n2[i].style.opacity = clamp((lt - 0.66 - i * 0.05) / 0.05).toFixed(3);
      s.n2[i].style.transform = `scale(${clamp(sp, 0, 1.3).toFixed(4)})`; });
  },
});
