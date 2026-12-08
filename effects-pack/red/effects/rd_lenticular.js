// Lenticular: the frame turns into a ridged lenticular print; tilting it flips strip by strip between two of his poses.
FX.def("rd_lenticular", {
  name: "Lenticular", cat: "frame",
  desc: "The whole frame becomes a ridged lenticular print: as it tilts, a sheen rolls across the ridges and the picture flips strip by strip between him facing camera and him in profile.",
  use: "Before/after, two moods or two looks of the same person: a tactile flip that feels like a collectible print.",
  needs: [],
  params: { poseB: 150, pitch: 18 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -19], ["pv-swipe", 0.16, -18, 0.4], ["pv-swipe", 0.5, -19, -0.4], ["pv-swipe", 0.76, -19, 0.4], ["pv-reverse", 1.0, -21, -0.2]],
  setup(L) {
    const P = this.params, n = Math.ceil(1080 / P.pitch);
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const strips = [];
    for (let i = 0; i < n; i++) {
      const d = el("div", "abs", wrap);
      d.style.cssText = `left:${i * P.pitch}px;top:0;width:${P.pitch}px;height:1920px;background-size:1080px 1920px;background-position:${-i * P.pitch}px 0;background-repeat:no-repeat;`;
      strips.push(d);
    }
    // the ridges: one lens per strip, lit from the left
    const ridge = el("div", "abs", L.IF);
    ridge.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:repeating-linear-gradient(90deg,rgba(255,244,236,.20) 0px,rgba(255,244,236,.05) 3px,rgba(0,0,0,0) ${P.pitch * 0.45}px,rgba(20,0,4,.16) ${P.pitch * 0.8}px,rgba(20,0,4,.30) ${P.pitch}px);`;
    // a sheen that rolls across with the tilt
    const sheen = el("div", "abs", L.IF);
    sheen.style.cssText = "left:-600px;top:-200px;width:900px;height:2400px;mix-blend-mode:screen;background:linear-gradient(90deg,transparent,rgba(246,236,222,.08) 30%,rgba(246,236,222,.30) 50%,rgba(246,236,222,.08) 70%,transparent);transform-origin:50% 50%";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1420px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>Lenticular · 2 views<br>
      <span style="display:inline-flex;gap:16px;align-items:center;color:var(--muted)"><span class="va">View A</span><span style="display:inline-block;width:70px;height:2px;background:var(--hair);position:relative"><span class="kn" style="position:absolute;top:-5px;width:12px;height:12px;border-radius:50%;background:var(--champagne)"></span></span><span class="vb">View B</span></span>`;
    return { wrap, strips, ridge, sheen, lab, kn: lab.querySelector(".kn"), va: lab.querySelector(".va"), vb: lab.querySelector(".vb") };
  },
  frame(k, L, s) {
    const P = this.params, n = s.strips.length;
    const url = L.srcUrl(P.poseB); L.need(url);
    // tilt: 0 = view A (live footage), 1 = view B (profile). Four flips, each a sweep across the lenses.
    const flips = [[0.16, 0.24], [0.5, 0.22], [0.76, 0.2], [1.0, 0.16]];
    let tilt = 0;
    flips.forEach(([t0, d], j) => { const q = ioCubic(clamp((k.lt - t0) / d)); tilt += (j % 2 ? -1 : 1) * q; });
    const ea = k.env(0.16, 0.16);                 // ridges and sheen presence
    const spread = 0.55;                          // how far the flip front leads across the frame
    s.strips.forEach((d, i) => {
      if (d.dataset.u !== url) { d.style.backgroundImage = `url("${url}")`; d.dataset.u = url; }
      const x = i / (n - 1);
      // each lens sees B for a fraction of its width; the front travels left to right
      const local = clamp((tilt * (1 + spread) - x * spread));
      const f = (tilt >= 0) ? local : 0;
      const w = f * P.pitch;
      d.style.display = w > 0.2 ? "block" : "none";
      d.style.clipPath = `inset(0 ${(P.pitch - w).toFixed(2)}px 0 0)`;
    });
    // ridge texture with a soft breathing intensity as the print tilts
    const motion = Math.abs(Math.sin(tilt * Math.PI));
    fx(s.ridge, ea * (0.75 + 0.25 * motion));
    const sx = -700 + (tilt + k.p * 0.6) * 900;
    fx(s.sheen, ea * (0.35 + 0.65 * motion), 0, `translateX(${sx.toFixed(1)}px) rotate(14deg)`);
    // the print itself tilts a touch (camera roll + push)
    const roll = Math.sin(tilt * Math.PI) * 0.7 + (tilt - 0.5) * 0.4 * ea;
    L.cam({ s: 1 + 0.035 * ea, r: roll * ea, ox: 540, oy: 960 });
    L.video({ filter: `contrast(${(1 + 0.06 * ea).toFixed(3)})` });
    // label
    const la = k.env(0.3, 0.16, oExpo);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
    s.kn.style.left = (clamp(tilt) * 58).toFixed(1) + "px";
    s.va.style.color = tilt < 0.5 ? "var(--ivory)" : "var(--muted)";
    s.vb.style.color = tilt >= 0.5 ? "var(--ivory)" : "var(--muted)";
  },
});
