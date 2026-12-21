// Wave Stat: a dark glass stat tile assembles out of flickering pixel blocks; its number scrambles and resolves,
// a neon sine wave sweeps along the bottom of the frame and a caption types with one word in the accent.
FX.def("wave-stat", {
  name: "Wave Stat", cat: "data",
  desc: "Accent pixel blocks flicker around an empty glass tile that clicks into shape; inside it the number scrambles through digits and resolves with a dial needle sweep, a neon sine wave rolls along the bottom of the frame and a caption types underneath with one word in the accent.",
  use: "One hero stat with a claim ('48 performance', '92% retention'): premium dashboard energy on top of any shot.",
  needs: [],
  params: { label: "Performance", value: "48", unit: "°", caption: "isn't a luxury", hi: "luxury", accent: "A6F23A" },
  pre: 0.04, post: 0.12, dur: 3.8,
  sfx: [["mfx-pixel", 0.0, -13, 0], ["mfx-glass", 0.24, -13, 0], ["mfx-roll", 0.3, -17, 0], ["mfx-lock", 0.78, -12, 0],
        ["mfx-sine-rise", 0.6, -21, 0.2], ["mfx-key", 1.0, -20, 0], ["mfx-key-2", 1.1, -20, 0.05], ["mfx-key", 1.2, -20, 0.1],
        ["mfx-ping-4", 1.32, -18, 0.15], ["mfx-swish", 3.4, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent, NS = "http://www.w3.org/2000/svg", p = this.params;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const pix = el("div", "abs", root); pix.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen";
    const r = rng(5), blocks = [...Array(56)].map(() => ({ b: el("div", "abs", pix), gx: r(), gy: r(), dl: r() * 0.22, sz: r() < 0.3 ? 2 : 1, a: 0.3 + r() * 0.6 }));
    const tile = el("div", "abs mg-glass", root);
    tile.style.cssText += ";width:420px;height:420px;border-radius:92px;overflow:hidden";
    const tsv = MK.svg(tile, 420, 420);
    tsv.innerHTML = `<path class="arc" d="M 80 300 A 150 150 0 0 1 340 300" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="3" stroke-dasharray="3 9"/>
      <line class="nd" x1="210" y1="300" x2="210" y2="170" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>`;
    const glowIn = el("div", "abs", tile); glowIn.style.cssText = `left:0;top:220px;width:420px;height:200px;background:radial-gradient(70% 90% at 50% 100%, ${rgba(A, .75)}, transparent)`;
    const lab = el("div", "abs", tile, p.label); lab.style.cssText = "left:0;top:64px;width:420px;text-align:center;font-family:var(--sans);font-weight:500;font-size:30px;color:rgba(255,255,255,.82)";
    const num = el("div", "abs", tile); num.style.cssText = "left:0;top:150px;width:420px;text-align:center;font-family:var(--grot);font-weight:500;font-size:150px;letter-spacing:-.04em;color:#fff;line-height:1";
    const svg = MK.svg(root);
    svg.innerHTML = `<defs><filter id="ws-g" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
    const wv = [0, 1].map(j => { const q = document.createElementNS(NS, "path"); q.setAttribute("fill", "none"); q.setAttribute("stroke", j ? lighten(A, .55) : A);
      q.setAttribute("stroke-width", j ? 5 : 26); q.setAttribute("stroke-linecap", "round"); if (!j) q.setAttribute("filter", "url(#ws-g)"); svg.appendChild(q); return q; });
    const cap = el("div", "abs", root); cap.style.cssText = "left:0;width:1080px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:500;font-size:56px;letter-spacing:-.02em;color:#fff";
    const words = p.caption.split(" ");
    cap.innerHTML = words.map(w => `<span class="w" style="${w.replace(/[^\w]/g, "") === p.hi ? `color:${A};font-weight:700;text-shadow:0 0 24px ${rgba(A, .7)}` : ""}">${w}</span>`).join(" ");
    const cw = [...cap.querySelectorAll(".w")].map(w => { const cs = splitChars(w, w.textContent); return cs; }).flat();
    return { root, blocks, tile, tsv, nd: tsv.querySelector(".nd"), glowIn, num, wv, cap, cw, A };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt, cy = k.head[3] - 120, out = k.out(0.32, iCubic);
    // pixel blocks flicker in a ring around where the tile forms, then die as it lands
    const G = 40;
    s.blocks.forEach(q => { const u = (t - q.dl) / 0.34;
      if (u <= 0 || u >= 1) { q.b.style.display = "none"; return; }
      const ang = q.gx * Math.PI * 2, rr = 250 + q.gy * 160;
      const gx = Math.round((540 + Math.cos(ang) * rr) / G) * G, gy = Math.round((cy + Math.sin(ang) * rr * 0.9) / G) * G;
      const fl = (Math.floor(k.F / 2 + q.gx * 9) % 3) ? 1 : 0.4;
      q.b.style.cssText = `display:block;left:${gx}px;top:${gy}px;width:${G * q.sz}px;height:${G * q.sz}px;background:${q.gy > .5 ? s.A : lighten(s.A, .4)};opacity:${(bell(u) * q.a * fl).toFixed(3)};box-shadow:0 0 20px ${rgba(s.A, .7)}`; });
    // tile clicks into shape from the pixels (stepped scale = pixel feel), then holds
    const tp = seg(t, 0.12, 0.3), steps = Math.ceil(tp * 5) / 5;
    s.tile.style.left = `${540 - 210}px`; s.tile.style.top = `${cy - 210}px`;
    const sc = t < 0.3 ? 0.7 + 0.3 * steps : 1 + 0.04 * Math.sin(seg(t, 0.3, 0.5) * Math.PI) * (1 - seg(t, 0.3, 0.5));
    s.tile.style.transform = `scale(${(sc * (1 - 0.1 * out)).toFixed(4)})`;
    s.tile.style.opacity = (t < 0.12 ? 0 : (1 - out)).toFixed(3);
    s.glowIn.style.opacity = (0.55 + 0.25 * Math.sin(t * 5)).toFixed(3);
    // number: scrambles, resolves at 0.78 s; dial needle sweeps to the value
    const res = t >= 0.78;
    const r = rng(Math.floor(k.F / 2) + 3);
    const shown = res ? p.value : [...p.value].map(c => /\d/.test(c) ? String(Math.floor(r() * 10)) : c).join("");
    s.num.innerHTML = `${shown}<span style="font-size:70px;vertical-align:top;margin-left:4px">${p.unit}</span>`;
    s.num.style.opacity = seg(t, 0.28, 0.36).toFixed(3);
    s.num.style.filter = res ? glow("#FFFFFF", 0.25) : `blur(${(1.5).toFixed(1)}px)`;
    const v = parseFloat(p.value) || 50, ang = -80 + 160 * clamp(v / 100) * oBack(seg(t, 0.4, 0.9), 1.6);
    s.nd.setAttribute("transform", `rotate(${ang.toFixed(2)} 210 300)`);
    s.nd.style.opacity = (0.35 * seg(t, 0.3, 0.4)).toFixed(3);
    // neon wave along the bottom
    const wa = oCubic(seg(t, 0.55, 1.0)) * (1 - out), yb = cy + 560;
    let d = ""; for (let x = -40; x <= 1120; x += 12) { const u = x / 1080;
      const amp = 70 * wa * (0.6 + 0.4 * Math.sin(u * Math.PI)), y = yb - amp * Math.sin(u * 2.6 * Math.PI - t * 3.2) - 40 * Math.sin(u * Math.PI);
      d += `${x === -40 ? "M" : "L"} ${x} ${y.toFixed(1)} `; }
    const sweep = oCubic(seg(t, 0.55, 1.1));
    s.wv.forEach((q, j) => { q.setAttribute("d", d); q.setAttribute("stroke-dasharray", `${(1500 * sweep).toFixed(0)} 3000`); q.style.opacity = (wa * (j ? 1 : 0.85)).toFixed(3); });
    // caption types
    s.cap.style.top = `${cy + 260}px`;
    s.cw.forEach((c, j) => { const a = seg(t, 0.98 + j * 0.032, 1.05 + j * 0.032);
      c.style.opacity = (a * (1 - out)).toFixed(3); c.style.transform = `translateY(${((1 - oCubic(a)) * 16).toFixed(1)}px)`; });
  },
});
