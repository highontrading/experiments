// Aura Tile: a glass app tile rises inside a flowing neon aura loop; it flips through states (icon, title, star
// rating) and on every switch the aura, glow and wash change colour.
FX.def("aura-tile", {
  name: "Aura Tile", cat: "ui",
  desc: "A glossy app-style tile rises inside a flowing neon aura: a soft loop of light that circulates and breathes around it; the tile flips through states (icon, title, star rating) with a kick, and on every switch the aura, the glow and the shot's wash shift to the next colour.",
  use: "Feature or product benefits in sequence ('advantage, faster, unstoppable'), app or gear reviews, tier upgrades.",
  needs: [],
  params: { states: [{ title: "Advantage", sub: "peak performance", color: "21D19F", icon: "chip", stars: 3 },
                     { title: "Faster", sub: "high speed", color: "B8F23A", icon: "bolt", stars: 4 },
                     { title: "Unstoppable", sub: "maximum power", color: "9B5CFF", icon: "gem", stars: 5 }] },
  pre: 0.04, post: 0.12, dur: 2.8,
  sfx: [["mfx-swipe", 0.0, -18, 0], ["mfx-glass", 0.16, -13, 0], ["mfx-bloom", 0.1, -18, 0], ["mfx-ping-2", 0.9, -14, -0.1],
        ["mfx-shimmer", 0.92, -22, 0], ["mfx-ping-4", 1.6, -13, 0.1], ["mfx-shimmer", 1.62, -21, 0], ["mfx-ping-6", 1.62, -20, 0.1], ["mfx-whoosh", 2.4, -22, 0]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const wash = el("div", "abs", root); wash.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen";
    const svg = MK.svg(root);
    svg.innerHTML = `<defs><filter id="at-g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
      <filter id="at-g2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
    const mk = (w, f) => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke-width", w);
      p.setAttribute("stroke-linecap", "round"); if (f) p.setAttribute("filter", f); svg.appendChild(p); return p; };
    const aura = [mk(60, "url(#at-g)"), mk(16, "url(#at-g2)"), mk(4), mk(2.5)];
    const tile = el("div", "abs", root);
    tile.style.cssText = "width:380px;height:440px;border-radius:72px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.35)";
    const top_ = el("div", "abs", tile); top_.style.cssText = "left:0;top:0;width:380px;height:250px";
    const bot = el("div", "abs", tile); bot.style.cssText = "left:0;top:250px;width:380px;height:190px;background:linear-gradient(180deg,#14171B,#0B0D10);text-align:center";
    const ttl = el("div", "", bot); ttl.style.cssText = "margin-top:30px;font-family:var(--sans);font-weight:800;font-style:italic;font-size:46px;letter-spacing:-.03em;color:#fff";
    const sub = el("div", "", bot); sub.style.cssText = "margin-top:6px;font-family:var(--sans);font-weight:500;font-size:28px;color:rgba(255,255,255,.7)";
    const stars = el("div", "", bot); stars.style.cssText = "margin-top:12px;font-size:30px;letter-spacing:6px;color:#fff";
    const ICON = {
      chip: `<rect x="-62" y="-62" width="124" height="124" rx="18" fill="#1B1F24" stroke="#3A4048" stroke-width="4"/><rect x="-30" y="-30" width="60" height="60" rx="8" fill="#2C333B"/>${[-44, -22, 0, 22, 44].map(v => `<rect x="${v - 4}" y="-80" width="8" height="18" rx="3" fill="#8A929C"/><rect x="${v - 4}" y="62" width="8" height="18" rx="3" fill="#8A929C"/><rect x="-80" y="${v - 4}" width="18" height="8" rx="3" fill="#8A929C"/><rect x="62" y="${v - 4}" width="18" height="8" rx="3" fill="#8A929C"/>`).join("")}`,
      bolt: `<path d="M 14 -86 L -52 10 L -6 10 L -20 86 L 52 -14 L 6 -14 Z" fill="#1B1F24" stroke="#3A4048" stroke-width="4" stroke-linejoin="round"/>`,
      gem: `<path d="M -70 -24 L -36 -66 L 36 -66 L 70 -24 L 0 74 Z" fill="#1B1F24" stroke="#3A4048" stroke-width="4" stroke-linejoin="round"/><path d="M -70 -24 L 70 -24 M -36 -66 L -16 -24 L 0 74 L 16 -24 L 36 -66" fill="none" stroke="#3A4048" stroke-width="4"/>`,
    };
    const icons = this.params.states.map(st => { const s2 = MK.svg(top_, 380, 250); s2.innerHTML = `<g transform="translate(190 128)">${ICON[st.icon] || ICON.chip}</g>`; return s2; });
    return { root, wash, aura, tile, top_, ttl, sub, stars, icons, cur: -1 };
  },
  frame(k, L, s) {
    const st = this.params.states, cy = k.head[3] - 30, t = k.lt;
    const SW = [0, 0.88, 1.58].slice(0, st.length);
    let i = 0; SW.forEach((a, j) => { if (t >= a) i = j; });
    const into = t - SW[i], prev = Math.max(0, i - 1);
    const cp = i === 0 ? 1 : oCubic(clamp(into / 0.18));
    const col = "#" + (i === 0 ? st[0].color : mixHex(st[prev].color, st[i].color, cp).slice(1));
    const out = k.out(0.34, iCubic);
    // tile: rises with a spring; a kick + flash on each switch
    const rise = spring(t - 0.06, 0.55, 12);
    const kick = i > 0 ? Math.exp(-into * 12) * Math.sin(into * 34) * 0.06 : 0;
    s.tile.style.left = `${540 - 190}px`; s.tile.style.top = `${cy - 220}px`;
    s.tile.style.transform = `translateY(${((1 - rise) * 260 + out * 60).toFixed(1)}px) scale(${(0.9 + 0.1 * rise + kick).toFixed(4)})`;
    s.tile.style.opacity = (clamp(t / 0.1) * (1 - out)).toFixed(3);
    s.top_.style.background = `linear-gradient(170deg, ${lighten(col, .78)}, ${lighten(col, .45)})`;
    if (s.cur !== i) { s.cur = i; txt(s.ttl, st[i].title); txt(s.sub, st[i].sub); s.stars.innerHTML = "★".repeat(st[i].stars) + `<span style="opacity:.3">${"★".repeat(5 - st[i].stars)}</span>`; }
    s.icons.forEach((ic, j) => { const on = j === i ? cp : j === prev && i > 0 ? 1 - cp : 0;
      ic.style.opacity = on.toFixed(3); ic.style.transform = `translateY(${((1 - on) * (j === i ? 30 : -30)).toFixed(1)}px) scale(${(0.85 + 0.15 * on).toFixed(3)})`; });
    s.ttl.style.opacity = s.sub.style.opacity = (i === 0 ? oCubic(seg(t, 0.25, 0.45)) : cp).toFixed(3);
    // aura: a breathing superellipse loop around the tile; light circulates along it
    const a0 = oCubic(seg(t, 0.1, 0.55)) * (1 - out);
    const R = 300, n = 90; let d = "";
    for (let j = 0; j <= n; j++) { const u = j / n * Math.PI * 2, c = Math.cos(u), sn = Math.sin(u);
      const br = 1 + 0.05 * Math.sin(u * 3 + t * 2.2) + 0.04 * Math.sin(u * 2 - t * 1.6);
      const px = Math.sign(c) * Math.pow(Math.abs(c), 0.62) * R * 0.92 * br, py = Math.sign(sn) * Math.pow(Math.abs(sn), 0.62) * R * 1.08 * br;
      const rot = 0.25 * Math.sin(t * 0.9), X = px * Math.cos(rot) - py * Math.sin(rot), Y = px * Math.sin(rot) + py * Math.cos(rot);
      d += `${j ? "L" : "M"} ${(540 + X).toFixed(1)} ${(cy + Y).toFixed(1)} `; }
    const flow = t * 900;
    s.aura.forEach((p, j) => {
      p.setAttribute("d", d);
      p.setAttribute("stroke", j === 3 ? "#FFFFFF" : j === 2 ? lighten(col, .5) : col);
      p.setAttribute("stroke-dasharray", j === 0 ? "1400 600" : j === 1 ? "900 1100" : "700 1300");
      p.setAttribute("stroke-dashoffset", (-flow * (j === 3 ? 1.2 : 1)).toFixed(1));
      p.style.opacity = (a0 * [0.75, 0.9, 0.9, 0.7][j] * (1 + (i > 0 ? 0.4 * Math.exp(-into * 6) : 0))).toFixed(3);
    });
    s.wash.style.background = `radial-gradient(60% 40% at 50% ${((cy / 1920) * 100).toFixed(1)}%, ${rgba(col, .38)}, transparent)`;
    s.wash.style.opacity = a0.toFixed(3);
  },
});
