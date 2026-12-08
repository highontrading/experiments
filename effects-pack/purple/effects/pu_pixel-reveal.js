// Pixel Reveal: the frame snaps into big averaged pixel blocks and resolves step by step to full sharpness, with a resolution readout.
FX.def("pu_pixel-reveal", {
  name: "Pixel Reveal", cat: "frame",
  desc: "The shot snaps into huge colour-averaged pixel blocks, then resolves in six crisp steps (each with a hairline block grid and a resolution readout) until it lands tack-sharp.",
  use: "Reveals, 'loading the real me', before/after and glow-up beats: anything that should resolve into focus.",
  needs: [],
  params: { steps: "96 64 40 24 12 6" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-thump", 0.0, -15], ["pv-tick", 0.2, -20], ["pv-tick2", 0.32, -20], ["pv-tick", 0.44, -19], ["pv-tick2", 0.56, -19], ["pv-tick", 0.68, -18], ["pv-chime", 0.8, -17], ["pv-glass", 0.82, -22]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.cssText = "position:absolute;left:0;top:0;";
    svg.innerHTML = `<filter id="pu-pxr" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
        <feGaussianBlur class="bl" in="SourceGraphic" stdDeviation="20" result="b"/>
        <feFlood class="fl" x="0" y="0" width="2" height="2" flood-color="#fff"/>
        <feComposite class="cp" width="40" height="40"/>
        <feTile result="grid"/>
        <feComposite in="b" in2="grid" operator="in"/>
        <feMorphology class="mo" operator="dilate" radius="20"/>
      </filter>`;
    L.OV.appendChild(svg);
    // hairline block grid over the frame
    const grid = el("div", "abs", L.OV);
    grid.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // readout
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:72px;top:1430px;width:936px;";
    rd.innerHTML = `<div style="display:flex;align-items:flex-end;justify-content:space-between">
        <div><div class="label" style="font-size:20px;color:var(--bone)">Resolving</div>
          <div class="res serif" style="font-size:76px;line-height:1;margin-top:10px;color:var(--ivory);font-variant-numeric:tabular-nums;letter-spacing:-.01em">11 × 20</div></div>
        <div class="label pc" style="font-size:22px;color:var(--ivory);font-variant-numeric:tabular-nums">00%</div></div>
      <div class="segs" style="display:flex;gap:8px;margin-top:22px">${[...Array(6)].map(() => `<div style="flex:1;height:4px;border-radius:2px;background:rgba(245,241,250,.18);overflow:hidden"><b style="display:block;height:100%;background:var(--ivory);transform-origin:0 50%;transform:scaleX(0)"></b></div>`).join("")}</div>`;
    return { svg, bl: svg.querySelector(".bl"), fl: svg.querySelector(".fl"), cp: svg.querySelector(".cp"), mo: svg.querySelector(".mo"),
      grid, rd, res: rd.querySelector(".res"), pc: rd.querySelector(".pc"), segs: [...rd.querySelectorAll(".segs b")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const STEPS = [96, 64, 40, 24, 12, 6];
    const T = [0.0, 0.2, 0.32, 0.44, 0.56, 0.68], END = 0.8;
    let i = -1; T.forEach((t, j) => { if (lt >= t) i = j; });
    const sharp = lt >= END;
    if (!sharp && i >= 0) {
      const b = STEPS[i];
      // sample point in the middle of each block, then grow it to fill the block
      const c = Math.floor(b / 2);
      s.fl.setAttribute("x", c); s.fl.setAttribute("y", c); s.fl.setAttribute("width", 1); s.fl.setAttribute("height", 1);
      s.cp.setAttribute("width", b); s.cp.setAttribute("height", b);
      s.bl.setAttribute("stdDeviation", (b * 0.42).toFixed(1));
      s.mo.setAttribute("radius", (b / 2).toFixed(1));
      L.video({ filter: "url(#pu-pxr)" });
      // grid: hairlines on block edges, fading as blocks get small
      const ga = clamp((b - 10) / 40) * 0.32;
      s.grid.style.backgroundImage = `linear-gradient(90deg,rgba(13,10,28,${ga.toFixed(3)}) 1px,transparent 1px),linear-gradient(0deg,rgba(13,10,28,${ga.toFixed(3)}) 1px,transparent 1px)`;
      s.grid.style.backgroundSize = `${b}px ${b}px`;
      s.grid.style.backgroundPosition = `${-1}px ${-1}px`;
      s.grid.style.opacity = "1";
    } else s.grid.style.opacity = "0";
    // a tiny flash on every step
    const since = i >= 0 ? lt - T[i] : 1;
    const fl = sharp ? Math.max(0, 1 - (lt - END) / 0.18) * 0.12 : Math.max(0, 1 - since / 0.08) * 0.05 * (i > 0 ? 1 : 0);
    L.video({ filter: (sharp ? "" : "url(#pu-pxr) ") + `brightness(${(1 + fl).toFixed(3)})` });
    // readout
    const ea = k.env(0.18, 0.18, oExpo);
    fx(s.rd, ea, (1 - ea) * 6, `translateY(${((1 - ea) * 26).toFixed(1)}px)`);
    const b = sharp ? 1 : STEPS[Math.max(0, i)];
    txt(s.res, sharp ? "1080 × 1920" : `${Math.ceil(1080 / b)} × ${Math.ceil(1920 / b)}`);
    s.res.style.color = sharp ? "var(--saffron)" : "var(--ivory)";
    const pct = sharp ? 100 : Math.round((i + 1) / 7 * 100);
    txt(s.pc, String(pct).padStart(2, "0") + "%");
    s.segs.forEach((g, j) => { const p = oExpo(clamp((lt - (T[j] + 0.12)) / 0.12)); g.style.transform = `scaleX(${p.toFixed(3)})`; });
  },
});
