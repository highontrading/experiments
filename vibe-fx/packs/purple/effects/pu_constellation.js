// Constellation: the studio dims to night, stars ignite around his silhouette and connect into a figure constellation that gets a name.
FX.def("pu_constellation", {
  name: "Constellation", cat: "decor",
  desc: "The backdrop dims to a night sky, stars ignite around his silhouette and hairlines connect them into a constellation of his figure, led by one saffron alpha star, before it is named like a star chart.",
  use: "Destiny, 'written in the stars', aspiration and big-reveal beats, or a dreamy closer for a reel.",
  needs: ["cut", "head"],
  params: { name: "Homo Stilus", meta: "RA 10h 21m · Dec +35°" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pad", 0.0, -20], ["pv-shimmer", 0.06, -19], ["pv-tick", 0.16, -24, -0.3], ["pv-tick2", 0.26, -24, 0.3], ["pv-tick", 0.36, -24, -0.2], ["pv-glow", 0.5, -18],
    ["pv-chime", 0.9, -17, 0.4], ["pv-reverse", 1.36, -20]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const dim = el("div", "abs", L.IB);
    dim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(85% 60% at 50% 42%,rgba(13,10,28,.28),rgba(13,10,28,.62));";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    L.IB.appendChild(svg);
    svg.innerHTML = `<defs>
      <radialGradient id="pu-cs-g"><stop offset="0" stop-color="#F5F1FA" stop-opacity=".9"/><stop offset=".22" stop-color="#DCD3F0" stop-opacity=".35"/><stop offset="1" stop-color="#B9A8F2" stop-opacity="0"/></radialGradient>
      <radialGradient id="pu-cs-s"><stop offset="0" stop-color="#FFE3B0" stop-opacity="1"/><stop offset=".22" stop-color="#FFB547" stop-opacity=".45"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></radialGradient>
      <linearGradient id="pu-cs-h" x1="0" x2="1"><stop offset="0" stop-color="#F5F1FA" stop-opacity="0"/><stop offset=".5" stop-color="#F5F1FA" stop-opacity=".95"/><stop offset="1" stop-color="#F5F1FA" stop-opacity="0"/></linearGradient>
      <linearGradient id="pu-cs-v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F5F1FA" stop-opacity="0"/><stop offset=".5" stop-color="#F5F1FA" stop-opacity=".95"/><stop offset="1" stop-color="#F5F1FA" stop-opacity="0"/></linearGradient></defs>`;
    // faint background star field
    const r = rng(311);
    const field = document.createElementNS(NS, "g");
    svg.appendChild(field);
    const dust = [...Array(90)].map((_, i) => {
      const c = document.createElementNS(NS, "circle");
      const x = 30 + r() * 1020, y = 60 + r() * 1440;
      c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1));
      const rad = 0.8 + r() * r() * 2.2; c.setAttribute("r", rad.toFixed(2)); c.setAttribute("fill", "#F5F1FA");
      field.appendChild(c);
      return { c, t: r() * 0.4, ph: r() * 6.28, a: 0.25 + r() * 0.5 };
    });
    // main stars around his figure (frame-0 positions; shifted with his head track each frame)
    const S = [[668, 384, 1.25, 1], [410, 424, 0.85], [282, 640, 1.0], [842, 628, 1.05], [252, 884, 0.8], [852, 866, 0.9],
      [300, 1124, 0.95], [794, 1112, 0.85], [334, 1424, 0.8], [768, 1404, 0.9], [306, 1762, 1.0], [806, 1772, 0.85]];
    const E = [[1, 0], [1, 2], [0, 3], [2, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7], [6, 8], [7, 9], [8, 10], [9, 11]];
    const lines = E.map(([a, b]) => {
      const l = document.createElementNS(NS, "line");
      l.setAttribute("stroke", "rgba(245,241,250,.62)"); l.setAttribute("stroke-width", "1.6"); l.setAttribute("stroke-linecap", "round");
      svg.appendChild(l); return { l, a, b };
    });
    const stars = S.map(([x, y, m, alpha], i) => {
      const g = document.createElementNS(NS, "g");
      const sz = 46 * m;
      g.innerHTML = `<circle r="${(sz * 0.9).toFixed(1)}" fill="url(#${alpha ? "pu-cs-s" : "pu-cs-g"})"/>
        <rect x="${(-sz * 1.3).toFixed(1)}" y="-0.9" width="${(sz * 2.6).toFixed(1)}" height="1.8" fill="url(#pu-cs-h)" opacity=".8"/>
        <rect y="${(-sz * 1.3).toFixed(1)}" x="-0.9" height="${(sz * 2.6).toFixed(1)}" width="1.8" fill="url(#pu-cs-v)" opacity=".8"/>
        <circle r="${(3.2 * m + (alpha ? 1.4 : 0)).toFixed(1)}" fill="${alpha ? "#FFE3B0" : "#FFFFFF"}"/>`;
      svg.appendChild(g);
      return { g, x, y, m, alpha: !!alpha, t: 0.08 + i * 0.034 };
    });
    // the name, top-right like a star-chart caption
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "right:72px;top:200px;text-align:right;";
    lab.innerHTML = `<div class="label" style="font-size:20px;color:var(--lilac);letter-spacing:.24em">Constellation · Nº 03</div>
      <div class="nm serif" style="font-size:66px;line-height:1.05;margin-top:8px;color:var(--ivory);white-space:nowrap"><i>Homo</i> Stilus</div>
      <div class="label" style="font-size:20px;color:var(--muted);margin-top:6px;letter-spacing:.16em">RA 10h 21m · Dec +35°</div>`;
    return { dim, svg, dust, stars, lines, lab, nm: lab.querySelector(".nm") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    const dimA = Math.min(oCubic(clamp(lt / 0.3)), 1 - exE);
    s.dim.style.opacity = dimA.toFixed(3);
    // follow his small sway
    const dx = k.head[0] - 539;
    s.dust.forEach((q, i) => {
      const a = clamp((lt - q.t) / 0.3) * q.a * (0.65 + 0.35 * Math.sin(lt * 6 + q.ph)) * (1 - exE);
      q.c.setAttribute("opacity", a.toFixed(3));
    });
    const pos = s.stars.map(st => [st.x + dx, st.y]);
    s.stars.forEach((st, i) => {
      const p = lt - st.t;
      const ig = clamp(p / 0.05);
      const flash = p > 0 ? 1 + 0.9 * Math.exp(-p * 9) : 0;
      const tw = 1 + 0.08 * Math.sin(lt * 9 + i * 1.7);
      const out = 1 - iCubic(clamp((lt - (d - 0.2) - (11 - i) * 0.006) / 0.16));
      const sc = Math.max(0, ig * flash * tw * out);
      st.g.setAttribute("transform", `translate(${pos[i][0].toFixed(1)} ${pos[i][1].toFixed(1)}) scale(${sc.toFixed(3)}) rotate(${(lt * 14 * (i % 2 ? 1 : -1)).toFixed(1)})`);
      st.g.setAttribute("opacity", (ig * out).toFixed(3));
    });
    s.lines.forEach((ln, j) => {
      const p = ioCubic(clamp((lt - 0.36 - j * 0.05) / 0.2));
      const [ax, ay] = pos[ln.a], [bx, by] = pos[ln.b];
      ln.l.setAttribute("x1", ax.toFixed(1)); ln.l.setAttribute("y1", ay.toFixed(1));
      ln.l.setAttribute("x2", lerp(ax, bx, p).toFixed(1)); ln.l.setAttribute("y2", lerp(ay, by, p).toFixed(1));
      ln.l.setAttribute("opacity", (p > 0 ? 1 - exE : 0).toFixed(3));
    });
    // label: rises in, the name un-blurs
    const la = clamp((lt - 0.86) / 0.3);
    const ls = spring(lt - 0.86, 0.8, 15);
    fx(s.lab, la * (1 - exE), (1 - oCubic(la)) * 8, `translateY(${((1 - ls) * 26).toFixed(1)}px)`);
    s.nm.style.letterSpacing = `${(0.12 * (1 - oExpo(la)) - 0.01).toFixed(3)}em`;
  },
});
