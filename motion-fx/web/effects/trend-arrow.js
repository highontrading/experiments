// Trend Arrow: a glass tile with a white arrow pointing right; the arrow swings down (or up) with a spring while it
// turns red (or green), a glowing ribbon of light swoops behind the tile, and a caption lands the verdict.
FX.def("trend-arrow", {
  name: "Trend Arrow", cat: "data",
  desc: "A dark glass tile lands with a crisp white arrow pointing straight ahead; the arrow swings down (or up) with a spring as it burns into the accent, a glowing ribbon of light swoops through the frame behind the tile and a two-part caption lands the verdict with the key word in the accent.",
  use: "Going up or going down: profits, reach, prices, motivation ('Your profits aren't growing'). Set dir to 'up' for the win.",
  needs: [],
  params: { dir: "down", caption: "Your profits aren't", word: "growing", accent: "FF2A3D" },
  pre: 0.04, post: 0.12, dur: 2.6,
  sfx: [["mfx-swipe", 0.0, -17, 0], ["mfx-glass", 0.12, -13, 0], ["mfx-whoosh", 0.55, -15, -0.4], ["mfx-tape-stop", 0.62, -16, 0],
        ["mfx-sub-kick", 0.66, -14, 0], ["mfx-key", 0.95, -21, 0], ["mfx-key-2", 1.05, -21, 0.05], ["mfx-ping-1", 1.3, -20, 0.1], ["mfx-swish", 2.25, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent, NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    svg.innerHTML = `<defs><filter id="ta-g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
      <filter id="ta-g2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
    const rib = [60, 14, 4].map((w, j) => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-width", w); p.setAttribute("stroke", j === 2 ? lighten(A, .55) : A); if (j < 2) p.setAttribute("filter", j ? "url(#ta-g2)" : "url(#ta-g)"); svg.appendChild(p); return p; });
    const tile = el("div", "abs mg-glass", root); tile.style.cssText += ";width:320px;height:320px;border-radius:76px";
    const tsv = MK.svg(tile, 320, 320);
    tsv.innerHTML = `<g class="ar"><path d="M 92 160 L 228 160 M 178 110 L 228 160 L 178 210" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const cap = el("div", "abs", root);
    cap.style.cssText = "left:0;width:1080px;text-align:center;white-space:pre;font-family:var(--sans);color:#F4F5F7;line-height:1.05";
    cap.innerHTML = `<div class="a" style="font-weight:500;font-size:52px;letter-spacing:-.02em;opacity:.85">${this.params.caption}</div><div class="b" style="font-weight:800;font-size:108px;letter-spacing:-.045em;color:${A}">${this.params.word}</div>`;
    return { root, rib, tile, ar: tsv.querySelector(".ar"), arp: tsv.querySelector("path"), a: cap.querySelector(".a"), b: cap.querySelector(".b"), cap, A };
  },
  frame(k, L, s) {
    const t = k.lt, cy = k.head[3] - 160, up = this.params.dir === "up", out = k.out(0.32, iCubic);
    // tile lands
    const land = spring(t, 0.55, 14);
    s.tile.style.left = `${540 - 160}px`; s.tile.style.top = `${cy - 160}px`;
    s.tile.style.transform = `translateY(${((1 - land) * 120).toFixed(1)}px) scale(${(0.8 + 0.2 * land).toFixed(4)})`;
    s.tile.style.opacity = (clamp(t / 0.08) * (1 - out)).toFixed(3);
    // the arrow swings and burns into the accent
    const sw = spring(t - 0.55, 0.42, 13), burn = oCubic(seg(t, 0.55, 0.85));
    s.ar.setAttribute("transform", `rotate(${((up ? -45 : 45) * sw).toFixed(2)} 160 160)`);
    s.arp.setAttribute("stroke", mixHex("#FFFFFF", s.A, burn));
    s.tile.style.boxShadow = `0 30px 80px rgba(0,0,0,.5), inset 0 1.5px 0 rgba(255,255,255,.14), 0 0 0 2px ${rgba(s.A, .55 * burn)}, 0 0 ${(70 * burn).toFixed(0)}px ${rgba(s.A, .55 * burn)}`;
    s.ar.style.filter = burn > 0.02 ? `drop-shadow(0 0 14px ${rgba(s.A, .9 * burn)})` : "none";
    // ribbon of light swoops behind, in the arrow's direction
    const y0 = cy - (up ? -520 : 520), y1 = cy + (up ? -620 : 620);
    const d = `M -120 ${y0} C 300 ${y0}, 380 ${cy - (up ? 120 : -120) * 0}, 560 ${cy} S 900 ${y1}, 1200 ${y1}`;
    const rp = seg(t, 0.5, 1.15), rv = ioCubic(rp) * (1 - out);
    s.rib.forEach((p, j) => { p.setAttribute("d", d);
      p.setAttribute("stroke-dasharray", `${(2600 * rv).toFixed(0)} 4000`);
      p.style.opacity = ([0.6, 0.85, 0.9][j] * clamp(rp * 4) * (1 - out) * (0.85 + 0.15 * Math.sin(t * 6 + j))).toFixed(3); });
    // caption: lead fades up, verdict word punches
    s.cap.style.top = `${cy + 230}px`;
    const ca = oCubic(seg(t, 0.9, 1.15)), cb = spring(t - 1.2, 0.5, 15);
    s.a.style.opacity = (ca * (1 - out)).toFixed(3); s.a.style.transform = `translateY(${((1 - ca) * 20).toFixed(1)}px)`;
    s.b.style.opacity = (clamp((t - 1.2) / 0.05) * (1 - out)).toFixed(3);
    s.b.style.transform = `scale(${Math.max(0, cb).toFixed(4)})`;
    s.b.style.filter = glow(s.A, 0.3);
  },
});
