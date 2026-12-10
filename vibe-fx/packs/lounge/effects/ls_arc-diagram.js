// Arc Diagram: the wall dims a touch around the lamps, brass nodes pop along the sideboard's top edge, and nested
// parchment arcs rise from them over the gallery wall like a rainbow of links (passing behind his head), crowned by one amber arc.
FX.def("ls_arc-diagram", {
  name: "Arc Diagram", cat: "data",
  desc: "Brass nodes pop along the edge of the sideboard behind him and nested parchment arcs grow upward from them across the gallery wall like a rainbow of links, passing behind his head and crowned by one amber arc.",
  use: "Showing connections between steps, ideas or people, 'everything links back to this', or mapping how parts of a story relate.",
  needs: ["cut"],
  params: { labels: ["01", "02", "03", "04", "05", "06", "07", "08", "09"] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -24, 0], ["pv-tick", 0.04, -24, -0.7], ["pv-tick2", 0.09, -24, -0.4], ["pv-tick", 0.14, -24, -0.1], ["pv-tick2", 0.19, -24, 0.2], ["pv-tick", 0.24, -24, 0.5], ["pv-shimmer", 0.3, -22, 0], ["pv-swipe", 0.5, -24, 0.1], ["pv-glow", 0.66, -19, 0], ["pv-chime", 0.86, -21, 0], ["pv-reverse", 1.3, -22, 0]],
  setup(L) {
    const BASE = 936;
    const XS = [92, 196, 300, 404, 552, 676, 770, 860, 944];
    const dim = el("div", "abs", L.IB);
    const m = "radial-gradient(circle 150px at 178px 760px, transparent 30%, #000 100%), radial-gradient(ellipse 160px 190px at 805px 690px, transparent 35%, #000 100%)";
    dim.style.cssText = `left:0;top:0;width:1080px;height:${BASE + 10}px;
      background:linear-gradient(180deg,rgba(18,12,8,.0) 0%,rgba(18,12,8,.5) 22%,rgba(18,12,8,.42) 80%,rgba(18,12,8,.0) 100%);
      -webkit-mask-image:${m};mask-image:${m};-webkit-mask-composite:source-in;mask-composite:intersect;`;
    const nodes = XS.map((x, i) => {
      const n = el("div", "abs", L.IB);
      n.style.cssText = `left:${x - 9}px;top:${BASE - 9}px;width:18px;height:18px;border-radius:50%;
        background:radial-gradient(circle at 35% 30%,#FFF4DA,#E3C48E 40%,#9A6E34 100%);box-shadow:0 0 0 4px rgba(246,238,223,.14),0 3px 6px rgba(20,10,3,.6);`;
      const lb = el("div", "abs", L.IB);
      lb.style.cssText = `left:${x - 30}px;top:${BASE + 16}px;width:60px;text-align:center;font:500 20px var(--mono);letter-spacing:.1em;color:rgba(246,238,223,.82);text-shadow:0 1px 6px rgba(20,10,3,.8)`;
      lb.textContent = this.params.labels[i] || "";
      return { n, lb, x };
    });
    // [from, to, start time, weight]; inner arcs first, the crown last
    const ARCS = [[3, 4, 0.16, 1.4], [4, 5, 0.2, 1.4], [2, 3, 0.22, 1.4], [5, 6, 0.26, 1.4], [6, 8, 0.3, 1.8], [0, 2, 0.32, 1.8], [3, 5, 0.36, 2.1],
      [2, 6, 0.42, 2.4], [1, 4, 0.46, 2], [4, 7, 0.5, 2], [1, 7, 0.56, 2.8], [0, 8, 0.66, 3.6]];
    return { BASE, XS, dim, nodes, ARCS };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, d = k.d, c = L.cb;
    const ex = clamp((lt - (d - 0.24)) / 0.22), exE = iCubic(ex);
    const env = k.env(0.3, 0.24, oCubic, iCubic);
    s.dim.style.opacity = env.toFixed(3);
    // nodes pop left -> right
    s.nodes.forEach((o, i) => {
      const t0 = 0.03 + i * 0.022;
      const sp = spring(lt - t0, 0.45, 20);
      const on = lt > t0;
      const sc = on ? sp * (1 - exE) : 0;
      o.n.style.transform = `scale(${sc.toFixed(3)})`;
      o.n.style.opacity = on ? "1" : "0";
      fx(o.lb, oCubic(clamp((lt - t0 - 0.06) / 0.2)) * (1 - exE), 0, `translateY(${((1 - oCubic(clamp((lt - t0 - 0.06) / 0.2))) * 8).toFixed(1)}px)`);
    });
    // arcs grow from both feet up to the apex; retract at the end
    c.save(); c.lineCap = "round";
    s.ARCS.forEach(([a, b, t0, w], i) => {
      const x0 = s.XS[a], x1 = s.XS[b], cx = (x0 + x1) / 2, r = (x1 - x0) / 2;
      const grow = ioCubic(clamp((lt - t0) / 0.36)) * (1 - ioCubic(clamp((ex - (11 - i) * 0.03) / 0.6)));
      if (grow <= 0.001) return;
      const crown = i === s.ARCS.length - 1;
      const half = Math.PI / 2 * grow;
      const draw = () => { c.beginPath(); c.arc(cx, s.BASE, r, Math.PI, Math.PI + half); c.moveTo(cx + r, s.BASE); c.arc(cx, s.BASE, r, 0, -half, true); };
      // lamp-cast shadow on the wall
      c.filter = "blur(3px)"; c.strokeStyle = "rgba(20,10,3,.45)"; c.lineWidth = w + 1.5;
      c.save(); c.translate(6, 10); draw(); c.stroke(); c.restore();
      c.filter = "none";
      if (crown) {
        c.strokeStyle = "rgba(255,154,60,.35)"; c.lineWidth = w + 8; c.filter = "blur(6px)"; draw(); c.stroke(); c.filter = "none";
        c.strokeStyle = "#FF9A3C"; c.lineWidth = w + 0.6;
      } else {
        c.strokeStyle = `rgba(246,238,223,${(0.62 + 0.12 * w).toFixed(2)})`; c.lineWidth = w;
      }
      draw(); c.stroke();
      // bright growing tips
      if (grow < 0.999) {
        const ang = Math.PI + half;
        [[cx + r * Math.cos(ang), s.BASE + r * Math.sin(ang)], [cx + r * Math.cos(-half), s.BASE + r * Math.sin(-half)]].forEach(([x, y]) => {
          const g = c.createRadialGradient(x, y, 0, x, y, 12);
          g.addColorStop(0, crown ? "rgba(255,214,160,.95)" : "rgba(255,248,236,.9)"); g.addColorStop(1, "rgba(255,248,236,0)");
          c.fillStyle = g; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill();
        });
      }
    });
    c.restore();
  },
});
