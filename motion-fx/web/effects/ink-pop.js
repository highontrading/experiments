// Ink Pop: a hand-drawn ink blob whips in with a smear, squashes on landing and blinks; boiling hand-drawn rings
// ripple out of it and a heavy word pops up beside it.
FX.def("ink-pop", {
  name: "Ink Pop", cat: "decor",
  desc: "A wobbly accent ink blob with two little eyes whips in from the edge as a long smear, squashes as it lands and blinks, while two boiling hand-drawn rings ripple out of it and a heavy word pops up beside it with an accent comma.",
  use: "Introducing a character, a team, a 'who' ('employees', 'clients', 'my agents'): a friendly, hand-made accent for clean footage.",
  needs: [],
  params: { label: "employees", punct: ",", accent: "F2122F", eyes: true, theme: "light" },
  pre: 0.02, post: 0.12, dur: 3.4,
  sfx: [["mfx-whip", 0.0, -12, -0.6], ["mfx-blob", 0.2, -11, -0.3], ["mfx-ring", 0.24, -16, -0.3], ["mfx-ring", 0.42, -21, -0.2],
        ["mfx-pop", 0.5, -15, 0.2], ["mfx-key", 0.56, -20, 0.25], ["mfx-pop", 1.4, -24, -0.3], ["mfx-whip", 3.1, -15, 0.4]],
  setup(L) {
    const A = "#" + this.params.accent, NS = "http://www.w3.org/2000/svg";
    const ink = this.params.theme === "light" ? "#0E0F12" : "#F4F5F7";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    const rings = [0, 1].map(() => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke", A);
      p.setAttribute("stroke-linecap", "round"); svg.appendChild(p); return p; });
    const bw = el("div", "abs", root); bw.style.cssText = "left:0;top:0;width:0;height:0";
    const bsv = MK.svg(bw, 400, 400); bsv.style.left = "-200px"; bsv.style.top = "-200px";
    const blob = document.createElementNS(NS, "path"); blob.setAttribute("fill", A); bsv.appendChild(blob);
    const core = document.createElementNS(NS, "path"); core.setAttribute("fill", "#0B0B0E"); bsv.appendChild(core);
    const eyes = [0, 1].map(() => { const e = document.createElementNS(NS, "rect"); e.setAttribute("fill", "#FFFFFF"); e.setAttribute("rx", 9); bsv.appendChild(e); return e; });
    const lab = el("div", "abs", root);
    lab.style.cssText = `white-space:pre;font-family:var(--sans);font-weight:800;font-size:96px;letter-spacing:-.045em;line-height:1;color:${ink}`;
    lab.innerHTML = `${this.params.label}<span style="color:${A}">${this.params.punct}</span>`;
    return { root, rings, bw, blob, core, eyes, lab, A };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const cx = 330, cy = this.params.y ?? ((k.head[1] + k.head[3]) / 2 - 60), boil = Math.floor(k.F / 3);   // hand-drawn lines "boil" every 3 frames
    const wob = (R, n, amp, seed, sx = 1, sy = 1) => { const r = rng(seed * 7919 + 17); const ph = [...Array(4)].map(() => r() * 6.28);
      let d = ""; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2;
        const rr = R * (1 + amp * (0.5 * Math.sin(3 * a + ph[0]) + 0.3 * Math.sin(5 * a + ph[1]) + 0.2 * Math.sin(2 * a + ph[2])));
        d += `${i ? "L" : "M"} ${(200 + Math.cos(a) * rr * sx).toFixed(1)} ${(200 + Math.sin(a) * rr * sy).toFixed(1)} `; } return d + "Z"; };
    // whip in from the left edge: position spring + smear stretch along x
    const t = k.lt, sp = spring(t, 0.55, 13), sp2 = spring(t + 1 / 30, 0.55, 13);
    const ex = iCubic(seg(k.t, k.t1 - 0.3, k.t1));
    const x = lerp(-260, cx, sp) + ex * 900, vx = (sp2 - sp) * (cx + 260) * 30 + ex * 2400;
    const stretch = 1 + Math.min(Math.abs(vx) / 900, 2.2);
    const land = seg(t, 0.17, 0.42), squash = Math.sin(land * Math.PI) * (1 - land) * 0.45;
    s.bw.style.transform = `translate(${x.toFixed(1)}px, ${cy}px) scale(${(stretch * (1 + squash)).toFixed(3)}, ${(1 / stretch * (1 - squash)).toFixed(3)})`;
    mblur(s.bw, Math.min(Math.abs(vx) / 80, 24), 0);
    s.blob.setAttribute("d", wob(104, 48, 0.09, boil));
    s.core.setAttribute("d", wob(82, 40, 0.07, boil + 99, 1, 1));
    // eyes (blink once at 1.4 s); they look toward the word
    const blink = 1 - 0.9 * bell(seg(t, 1.38, 1.5));
    s.eyes.forEach((e, i) => { const h = 46 * blink; e.setAttribute("x", 186 + i * 34 + 8); e.setAttribute("y", 200 - h / 2 + 4); e.setAttribute("width", 18); e.setAttribute("height", h.toFixed(1));
      e.style.display = this.params.eyes ? "block" : "none"; });
    // rings ripple out of the landing point
    s.rings.forEach((r, i) => {
      const u = seg(t, 0.22 + i * 0.16, 0.95 + i * 0.16);
      if (u <= 0 || u >= 1) { r.setAttribute("d", ""); return; }
      const R = 120 + oCubic(u) * (150 + i * 40);   // stays inside the frame
      const d = wob(R, 60, 0.035, boil + i * 31).replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, a, b) => `${(+a - 200 + cx).toFixed(1)} ${(+b - 200 + cy).toFixed(1)}`);
      r.setAttribute("d", d); r.setAttribute("stroke-width", (9 * (1 - u) + 2).toFixed(1)); r.setAttribute("stroke-opacity", ((1 - u) * 0.9).toFixed(3));
    });
    // word pops in beside the blob
    const wo = spring(t - 0.46, 0.5, 15), wx = ex * 300;
    s.lab.style.left = `${cx + 170}px`; s.lab.style.top = `${cy - 50}px`;
    s.lab.style.transformOrigin = "0% 60%";
    s.lab.style.transform = `translateX(${wx.toFixed(1)}px) scale(${Math.max(0, wo).toFixed(4)}) rotate(${((1 - clamp(wo)) * -8).toFixed(2)}deg)`;
    s.lab.style.opacity = (clamp((t - 0.46) / 0.05) * (1 - ex)).toFixed(3);
    mblur(s.lab, ex * 20, 0);
  },
});
