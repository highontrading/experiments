// TLR Viewfinder: we look down the folding hood of a twin-lens reflex onto its bright square ground glass (mirrored
// image, fresnel rings, grid, focusing spot); focus snaps in, the picture flips upright and the square opens out.
FX.def("cs_tlr-viewfinder", {
  name: "TLR Viewfinder", cat: "camera",
  desc: "We look down the folding hood of a twin-lens reflex onto its bright square ground glass: a mirrored, softly vignetted image with fresnel rings, a fine grid and a focusing spot; focus snaps in, the picture flips upright and the square opens out to the full shot.",
  use: "Photography and film-camera content, 'through my lens' moments, framing a shot, or a classy analogue intro.",
  needs: [],
  params: { label: "6×6 · 80MM · f/2.8" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-click", 0.0, -16], ["shutter", 0.02, -22], ["pv-tick", 0.3, -24], ["pv-tick2", 0.4, -24], ["pv-swipe", 0.6, -18], ["pv-whoosh", 0.84, -17]],
  setup(L) {
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;overflow:hidden;";
    const hood = el("div", "abs", root); hood.style.cssText = "inset:0;";
    // hood interior: four satin-black walls in perspective, lit from the right
    const SQ = { x: 120, y: 540, w: 840 };
    const wall = (pts, bg) => { const w = el("div", "abs", hood); w.style.cssText = `inset:0;background:${bg};clip-path:polygon(${pts});`; return w; };
    wall(`0 0,1080px 0,${SQ.x + SQ.w}px ${SQ.y}px,${SQ.x}px ${SQ.y}px`, "linear-gradient(180deg,#0E0906,#2A1E15)");
    wall(`0 1920px,1080px 1920px,${SQ.x + SQ.w}px ${SQ.y + SQ.w}px,${SQ.x}px ${SQ.y + SQ.w}px`, "linear-gradient(0deg,#0B0705,#1D140D)");
    wall(`0 0,${SQ.x}px ${SQ.y}px,${SQ.x}px ${SQ.y + SQ.w}px,0 1920px`, "linear-gradient(90deg,#080503,#18100A)");
    wall(`1080px 0,${SQ.x + SQ.w}px ${SQ.y}px,${SQ.x + SQ.w}px ${SQ.y + SQ.w}px,1080px 1920px`, "linear-gradient(270deg,#3A2A1C,#24180F)");
    // fold creases on the hood walls
    hood.insertAdjacentHTML("beforeend", `<svg style="position:absolute;inset:0" width="1080" height="1920"><g stroke="rgba(255,236,206,.10)" stroke-width="2" fill="none">
      <path d="M0 0 L${SQ.x} ${SQ.y}"/><path d="M1080 0 L${SQ.x + SQ.w} ${SQ.y}"/><path d="M0 1920 L${SQ.x} ${SQ.y + SQ.w}"/><path d="M1080 1920 L${SQ.x + SQ.w} ${SQ.y + SQ.w}"/>
      <path d="M540 0 L540 ${SQ.y}" stroke="rgba(0,0,0,.4)"/><path d="M540 1920 L540 ${SQ.y + SQ.w}" stroke="rgba(0,0,0,.4)"/></g></svg>
      <div style="position:absolute;left:${SQ.x - 14}px;top:${SQ.y - 14}px;width:${SQ.w + 28}px;height:${SQ.w + 28}px;border-radius:10px;background:linear-gradient(135deg,#6E5A44,#D9C3A0 30%,#4A3A2A 55%,#E3C08A 80%,#5A4632);box-shadow:0 0 40px rgba(0,0,0,.7)"></div>
      <div style="position:absolute;left:72px;top:${SQ.y + SQ.w + 46}px;width:936px;display:flex;justify-content:space-between;font:500 22px var(--mono);letter-spacing:.22em;color:rgba(244,235,221,.55)"><span>${this.params.label}</span><span><span style="color:var(--ember)">●</span>&nbsp; FOCUS</span></div>`);
    // the glass (grows to full frame on the open-out)
    const glass = el("div", "abs", root); glass.style.cssText = "overflow:hidden;border-radius:4px;perspective:1600px;background:#120C08;";
    const flip = el("div", "abs", glass); flip.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const img = el("div", "abs", flip); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    const over = el("div", "abs", glass); over.style.cssText = "inset:0;";
    over.innerHTML = `
      <div style="position:absolute;inset:0;background:repeating-radial-gradient(circle at 50% 50%,rgba(255,255,255,0) 0 9px,rgba(255,250,240,.05) 10px,rgba(255,255,255,0) 11px)"></div>
      <div style="position:absolute;inset:0;background:radial-gradient(75% 75% at 50% 50%,rgba(255,244,226,.10),rgba(20,12,6,0) 45%,rgba(20,12,6,.55) 100%)"></div>
      <div class="grid" style="position:absolute;inset:0"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(225deg,rgba(255,246,230,.16) 0%,rgba(255,246,230,0) 28%);"></div>
      <div style="position:absolute;inset:0;box-shadow:inset 0 0 50px rgba(15,8,3,.6)"></div>
      <div class="spot" style="position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;border:1.5px solid rgba(20,12,6,.45);
        background:repeating-conic-gradient(rgba(255,250,240,.0) 0 10deg,rgba(255,250,240,.18) 10deg 20deg)"></div>`;
    const grid = over.querySelector(".grid");
    [1, 2].forEach(i => { grid.insertAdjacentHTML("beforeend", `<div style="position:absolute;left:${i * 33.333}%;top:0;bottom:0;width:1.5px;background:rgba(20,12,6,.45)"></div><div style="position:absolute;top:${i * 33.333}%;left:0;right:0;height:1.5px;background:rgba(20,12,6,.45)"></div>`); });
    return { root, hood, glass, flip, img, over, spot: over.querySelector(".spot"), SQ };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d; vis(s.root, live);
    if (!live) return;
    L.frameEl(s.img);
    const SQ = s.SQ;
    // entry: the hood rises around a shrinking frame
    const inn = oExpo(clamp(lt / 0.2));
    const open = ioCubic(clamp((lt - 0.84) / (d - 0.84)));
    const q = Math.max(0, inn - open) ;     // 0 = full frame, 1 = square ground glass
    const x = lerp(0, SQ.x, q), y = lerp(0, SQ.y, q), w = lerp(1080, SQ.w, q), h = lerp(1920, SQ.w, q);
    Object.assign(s.glass.style, { left: x.toFixed(1) + "px", top: y.toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px" });
    // the image inside: full frame mapped so the 1080 crop centred at y=1000 fills the square
    const sc = lerp(1, SQ.w / 1080, q), cyc = lerp(960, 1000, q);
    const ix = w / 2 - 540 * sc, iy = h / 2 - cyc * sc;
    // flip: starts mirrored (rotateY 180), turns upright
    const fl = ioCubic(clamp((lt - 0.58) / 0.24));
    const rot = 180 * (1 - fl) * clamp(lt / 0.001);
    s.flip.style.transformOrigin = `${(w / 2).toFixed(1)}px ${(h / 2).toFixed(1)}px`;
    s.flip.style.transform = `rotateY(${rot.toFixed(2)}deg)`;
    s.img.style.transform = `translate(${ix.toFixed(1)}px, ${iy.toFixed(1)}px) scale(${sc.toFixed(5)})`;
    s.img.style.transformOrigin = "0 0";
    // focus pull on the ground glass, with the microprism spot shimmering until sharp
    const foc = 1 - ioCubic(clamp((lt - 0.16) / 0.32));
    const flipDim = 1 - 0.35 * Math.sin(Math.PI * fl);
    s.img.style.filter = `blur(${(foc * 7 * q).toFixed(2)}px) brightness(${(1.06 * flipDim).toFixed(3)}) contrast(1.04)`;
    fx(s.over, q);
    fx(s.spot, q * (0.35 + 0.65 * foc), 0, `rotate(${(lt * 90).toFixed(1)}deg)`);
    fx(s.hood, q);
  },
});
