// Contact Sheet: the shot pulls back into one frame of a photographer's contact sheet (three strips of negatives on
// ivory paper, edge numbers, sprockets); a crimson grease pencil circles that frame and scrawls a note, then the camera
// dives back into the circled frame, landing on the live shot.
FX.def("rd_contact-sheet", {
  name: "Contact Sheet", cat: "frame",
  desc: "The shot pulls back into one frame of a photographer's contact sheet of twelve frames, a crimson grease pencil circles it and scrawls a note, then the camera dives back into the chosen frame.",
  use: "Picking 'the one': best take, final selects, before/after choices or any moment that should feel hand-picked.",
  needs: [],
  params: { note: "the one.", roll: "Rouge 400 · Roll 03" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -16], ["shutter", 0.05, -22], ["paper", 0.3, -20], ["pv-typing", 0.38, -24, 0.2], ["pv-tick2", 0.68, -22], ["pv-whoosh", 0.86, -18, 0.1]],
  setup(L) {
    const P = this.params;
    const CW = 189, CH = 336, GAP = 12, PADX = 22, SPR = 34, X0 = 122, Y0 = 318, SG = 20;
    const SW = 4 * CW + 3 * GAP + 2 * PADX, SH = CH + 2 * SPR;
    const desk = el("div", "abs", L.OV);
    desk.style.cssText = "inset:0;background:radial-gradient(90% 70% at 50% 45%, #3A0910 0%, #22050A 60%, #140306 100%);";
    const G = el("div", "abs", L.OV);
    G.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const paper = el("div", "abs", G);
    paper.style.cssText = "left:84px;top:232px;width:912px;height:1430px;background:#EFE9DE;border-radius:4px;box-shadow:0 40px 90px rgba(20,0,4,.6), 0 10px 26px rgba(20,0,4,.35);";
    const hdr = el("div", "abs", G);
    hdr.style.cssText = `left:${X0}px;top:262px;width:${SW}px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(11,7,8,.7);white-space:nowrap;`;
    hdr.innerHTML = `<span>${P.roll}</span><span>12 · 08 · 26</span>`;
    const cells = [];
    const sel = 5;
    for (let r = 0; r < 3; r++) {
      const sy = Y0 + r * (SH + SG);
      const strip = el("div", "abs", G);
      strip.style.cssText = `left:${X0}px;top:${sy}px;width:${SW}px;height:${SH}px;background:#120A0B;border-radius:3px;`;
      // sprocket holes + edge print
      let holes = "";
      for (let i = 0; i < 26; i++) { const x = 10 + i * 31.6;
        holes += `<i style="position:absolute;left:${x.toFixed(1)}px;top:10px;width:16px;height:14px;border-radius:3px;background:#EFE9DE;opacity:.92"></i><i style="position:absolute;left:${x.toFixed(1)}px;bottom:10px;width:16px;height:14px;border-radius:3px;background:#EFE9DE;opacity:.92"></i>`; }
      strip.innerHTML = holes;
      for (let c = 0; c < 4; c++) {
        const i = r * 4 + c, x = X0 + PADX + c * (CW + GAP), y = sy + SPR;
        const cell = el("div", "abs", G);
        cell.style.cssText = `left:${x}px;top:${y}px;width:${CW}px;height:${CH}px;background-color:#2A060B;`;
        const num = el("div", "abs", G);
        num.style.cssText = `left:${x + 10}px;top:${y + CH + 7}px;font:700 14px/20px var(--mono);letter-spacing:.14em;color:#E6CF9F;white-space:nowrap;background:#120A0B;padding:0 8px;`;
        num.textContent = `▸ ${12 + i}  ${12 + i}A`;
        cells.push({ cell, x, y, f: [4, 40, 66, 96, 150, 0, 172, 196, 214, 262, 300, 344][i], ex: [1, .9, 1.06, 1, .94, 1, 1.08, .9, 1, 1.04, .92, 1][i] });
      }
    }
    // grease pencil: a loose double loop around the selected frame, plus a note and an underline
    const S = cells[sel], cx = S.x + CW / 2, cy = S.y + CH / 2, rx = CW * 0.78, ry = CH * 0.64;
    const r0 = rng(31);
    let d = "";
    for (let i = 0; i <= 64; i++) { const a = -2.2 + i / 64 * Math.PI * 2 * 1.12, j = 1 + (r0() - 0.5) * 0.03 + i / 64 * 0.06;
      const px = cx + Math.cos(a) * rx * j, py = cy + Math.sin(a) * ry * j; d += (i ? "L" : "M") + px.toFixed(1) + "," + py.toFixed(1); }
    const svg = $(`<svg class="abs" width="1080" height="1920" style="left:0;top:0;overflow:visible">
      <path class="g1" d="${d}" fill="none" stroke="#9E1C2A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>
      <path class="g2" d="${d}" fill="none" stroke="#6E101B" stroke-width="3" stroke-linecap="round" transform="translate(3,-2)" opacity=".7"/>
      <path class="u" d="M${S.x + 210},${S.y + CH + 88} q60,-10 150,-4" fill="none" stroke="#9E1C2A" stroke-width="6" stroke-linecap="round"/></svg>`);
    G.appendChild(svg);
    const note = el("div", "abs", G);
    note.style.cssText = `left:${S.x + 200}px;top:${S.y + CH + 10}px;font:400 74px/1 Hand;color:#9E1C2A;transform:rotate(-7deg);transform-origin:0 50%;white-space:nowrap;`;
    note.textContent = P.note;
    const glen = 3000;
    ["g1", "g2", "u"].forEach(c => { const p = svg.querySelector("." + c); p.style.strokeDasharray = glen; });
    return { desk, G, cells, sel, svg, g1: svg.querySelector(".g1"), g2: svg.querySelector(".g2"), u: svg.querySelector(".u"), note, glen, CW, CH };
  },
  frame(k, L, s) {
    L.hud("min");
    const lt = k.lt, S = s.cells[s.sel];
    s.cells.forEach((c, i) => L.frameEl(c.cell, i === s.sel ? undefined : c.f));
    s.cells.forEach((c, i) => { if (i !== s.sel) c.cell.style.filter = `contrast(1.05) brightness(${(0.92 * c.ex).toFixed(3)})`; });
    // camera: full frame on the selected cell -> natural sheet -> back into the cell
    const Zf = 1080 / s.CW;
    const outP = oQuint(clamp(lt / 0.42)), inP = ioCubic(clamp((lt - 0.86) / (k.d - 0.86)));
    const u = outP * (1 - inP);                   // 0 = cell fills the frame, 1 = whole sheet
    const Z = Math.exp(lerp(Math.log(Zf), 0, u));
    const q = (Zf - Z) / (Zf - 1);
    const sx = lerp(0, S.x, q), sy = lerp(0, S.y, q);
    const Tx = sx - Z * S.x, Ty = sy - Z * S.y;
    s.desk.style.opacity = clamp(u * 3).toFixed(3);
    s.G.style.transform = `translate(${Tx.toFixed(2)}px,${Ty.toFixed(2)}px) scale(${Z.toFixed(5)})`;
    // grease pencil draws on, note writes itself, underline last
    const g = ioCubic(clamp((lt - 0.36) / 0.3));
    s.g1.style.strokeDashoffset = (s.glen * (1 - g * 0.62)).toFixed(1);   // path length ~1860 of 3000
    s.g2.style.strokeDashoffset = (s.glen * (1 - clamp(g * 1.05 - 0.05) * 0.62)).toFixed(1);
    const n = clamp((lt - 0.56) / 0.2);
    s.note.style.clipPath = `inset(0 ${((1 - n) * 100).toFixed(1)}% 0 0)`;
    const uu = oCubic(clamp((lt - 0.74) / 0.12));
    s.u.style.strokeDashoffset = (s.glen * (1 - uu * 0.06)).toFixed(1);
  },
});
