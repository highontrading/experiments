// Aspect Switch: paper-white mats close in and reshape the frame 9:16 -> 4:5 -> 1:1 and back to 9:16, with crop
// brackets, a thirds grid while it moves and a rolling serif ratio label.
FX.def("sc_aspect-switch", {
  name: "Aspect Switch", cat: "camera",
  desc: "Paper-white gallery mats glide in and reshape the frame from 9:16 to 4:5 to 1:1 and back, with crisp crop brackets, a thirds grid flashing during each move and a serif ratio label rolling to the new format.",
  use: "Talking about formats, cropping for different platforms, or as a stylish reframing beat between sections.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.08, -18], ["pv-click", 0.3, -18], ["pv-swipe", 0.44, -19], ["pv-click", 0.64, -18], ["pv-whip", 0.82, -18], ["pv-tick", 1.0, -22]],
  setup(L) {
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;box-shadow:0 0 0 2400px rgba(234,239,241,.96),inset 0 0 0 1.5px rgba(18,24,32,.75),inset 0 10px 30px rgba(38,56,70,.18);";
    const grid = el("div", "abs", box);
    grid.style.cssText = "inset:0;background:linear-gradient(90deg,transparent calc(33.33% - 1px),rgba(255,255,255,.8) calc(33.33% - 1px),rgba(255,255,255,.8) calc(33.33% + 1px),transparent calc(33.33% + 1px),transparent calc(66.66% - 1px),rgba(255,255,255,.8) calc(66.66% - 1px),rgba(255,255,255,.8) calc(66.66% + 1px),transparent calc(66.66% + 1px)),linear-gradient(0deg,transparent calc(33.33% - 1px),rgba(255,255,255,.8) calc(33.33% - 1px),rgba(255,255,255,.8) calc(33.33% + 1px),transparent calc(33.33% + 1px),transparent calc(66.66% - 1px),rgba(255,255,255,.8) calc(66.66% - 1px),rgba(255,255,255,.8) calc(66.66% + 1px),transparent calc(66.66% + 1px));";
    const br = [0, 1, 2, 3].map(i => { const b = el("div", "abs", box);
      b.style.cssText = `width:56px;height:56px;border:0 solid #121820;${i < 2 ? "top:-10px" : "bottom:-10px"};${i % 2 ? "right:-10px" : "left:-10px"};
        border-${i < 2 ? "top" : "bottom"}-width:5px;border-${i % 2 ? "right" : "left"}-width:5px;`; return b; });
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;width:1080px;top:0;display:flex;flex-direction:column;align-items:center;";
    lab.innerHTML = `<div style="height:100px;overflow:hidden;position:relative;width:400px">
        <div class="roll" style="position:absolute;left:0;width:400px;top:0"></div></div>
      <div class="sub" style="display:flex;align-items:center;gap:12px;font:500 22px var(--mono);letter-spacing:.22em;color:var(--slate);margin-top:6px"><span class="dot"></span><span class="st"></span></div>`;
    const R = [["9:16", "REELS · STORIES"], ["4:5", "FEED PORTRAIT"], ["1:1", "SQUARE POST"], ["9:16", "REELS · STORIES"]];
    const roll = lab.querySelector(".roll");
    roll.innerHTML = R.map(r => `<div style="height:100px;font:400 100px/100px var(--serif);color:var(--ink);text-align:center;letter-spacing:-.01em">${r[0].replace(":", "<i style='color:var(--slate)'>:</i>")}</div>`).join("");
    return { box, grid, br, lab, roll, st: lab.querySelector(".st"), R };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // rect per format, centred on the figure
    const F = [[0, 0, 1080, 1920], [110, 360, 860, 1075], [100, 520, 880, 880], [0, 0, 1080, 1920]];
    const T = [0.1, 0.44, 0.8];          // transition starts
    const dur = 0.28;
    let a = 0, p = 0;
    for (let i = 0; i < 3; i++) if (lt >= T[i]) { a = i; p = clamp((lt - T[i]) / dur); }
    const e = p >= 1 ? 1 : ioQuint(p) + Math.sin(p * Math.PI) * 0;
    const A = F[a], B = F[a + 1];
    const sp = spring((lt - T[a]) / 1, 0.72, 16);   // tiny settle on the rect
    const r = A.map((v, i) => lerp(v, B[i], lt < T[0] ? 0 : clamp(sp)));
    const mv = lt >= T[0] && p < 1 ? Math.sin(p * Math.PI) : 0;
    const ent = oExpo(clamp(lt / 0.14));
    const ex = iCubic(clamp((lt - (d - 0.12)) / 0.12));
    s.box.style.left = r[0].toFixed(1) + "px"; s.box.style.top = r[1].toFixed(1) + "px";
    s.box.style.width = r[2].toFixed(1) + "px"; s.box.style.height = r[3].toFixed(1) + "px";
    const full = (r[2] > 1070);
    s.box.style.opacity = (full ? clamp((1080 - r[2]) / 10) : 1).toFixed(3);
    s.grid.style.opacity = (mv * 0.8).toFixed(3);
    s.br.forEach((b, i) => { b.style.opacity = (ent * (1 - ex)).toFixed(3); });
    // the brackets also live on the full frame at the start/end: draw them on the front canvas when the box is hidden
    if (full) {
      const c = L.cf, al = ent * (1 - ex) * (1 - clamp((1080 - r[2]) / 10));
      if (al > 0) { c.save(); c.globalAlpha = al; c.strokeStyle = "#121820"; c.lineWidth = 5; const m = 70, q = 56, y0 = 370, y1 = 1580;
        [[m, y0, 1, 1], [1080 - m, y0, -1, 1], [m, y1, 1, -1], [1080 - m - 60, y1, -1, -1]].forEach(([x, y, sx, sy]) => {
          c.beginPath(); c.moveTo(x, y + sy * q); c.lineTo(x, y); c.lineTo(x + sx * q, y); c.stroke(); });
        c.fillStyle = "#121820"; c.font = "500 24px Mono"; c.textBaseline = "middle"; c.fillText(lt < 0.5 ? "9:16  ·  REELS" : "9:16  ·  BACK", m + 22, y0 + 34);
        c.restore(); }
    }
    // ratio label (rolls to the next format mid-transition)
    const idx = lt < T[0] ? 0 : a + (p > 0.5 ? 1 : 0) - (p > 0.5 ? 0 : 0);
    const rollY = (lt < T[0] ? 0 : a + oQuint(clamp((p - 0.25) / 0.6))) * 100;
    s.roll.style.transform = `translateY(${(-rollY).toFixed(1)}px)`;
    txt(s.st, s.R[Math.min(3, lt < T[0] ? 0 : a + (p > 0.5 ? 1 : 0))][1]);
    const by = full ? 1450 : Math.min(1450, r[1] + r[3] + 20);
    const ly = clamp(by, 0, 1450);
    fx(s.lab, ent * (1 - ex) * clamp((1080 - r[2]) / 70) * (a === 2 && lt >= T[2] ? 1 - clamp(p * 3) : 1), 0, `translateY(${(ly + (1 - ent) * 30).toFixed(1)}px)`);
  },
});
