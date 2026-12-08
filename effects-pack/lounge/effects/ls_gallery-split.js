// Gallery Split: one big live portrait of him is split across every frame of the gallery wall; each frame's art turns
// over to its slice (warm silver-gelatin tone, behind the glass), cascading out from his face, then turns back.
FX.def("ls_gallery-split", {
  name: "Gallery Split", cat: "frame",
  desc: "One big live portrait of him is split across the whole gallery wall: frame by frame the prints turn into slices of the same warm-toned image, so the wall becomes a single fragmented portrait behind glass, then the art returns.",
  use: "Big reveals, 'the full picture', portfolio or personal-brand moments, or as a stylish frame transition on any talking-head shot.",
  needs: ["cut"],
  params: { tone: "silver-gelatin" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, 0], ["pv-tick", 0.06, -22, -0.2], ["pv-tick2", 0.1, -22, 0.3], ["pv-tick", 0.14, -23, -0.4], ["pv-tick2", 0.18, -23, 0.4],
    ["pv-shimmer", 0.24, -22, 0], ["pv-glass", 0.5, -23, 0.2], ["pv-reverse", 0.9, -20, 0]],
  setup(L) {
    // gallery frames, outer corners TL TR BR BL (world px, measured on the plate)
    const Q = { A: [[254, 91], [449, 115], [447, 357], [255, 342]], B: [[490, 144], [682, 165], [680, 337], [482, 320]],
      C: [[254, 396], [472, 407], [472, 697], [256, 694]], D: [[505, 375], [672, 385], [670, 595], [504, 590]],
      E: [[714, 254], [794, 261], [792, 375], [714, 370]], F: [[700, 395], [811, 400], [807, 542], [700, 537]],
      G: [[102, 511], [221, 515], [222, 659], [105, 660]], H: [[107, 121], [200, 129], [200, 260], [107, 252]],
      I: [[100, 282], [220, 287], [220, 462], [102, 457]], J: [[512, 624], [654, 627], [652, 752], [514, 750]] };
    const slices = Object.entries(Q).map(([id, q]) => {
      const cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4;
      const ins = id === "E" || id === "H" ? 8 : 10;
      const iq = q.map(([x, y]) => [x + Math.sign(cx - x) * ins, y + Math.sign(cy - y) * ins]);
      const d = el("div", "abs", L.IB);
      d.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-repeat:no-repeat;";
      const g = el("div", "abs", L.IB);   // glass + recess shading on top of the slice
      g.style.cssText = "left:0;top:0;width:1080px;height:1920px;" +
        `background:linear-gradient(118deg, rgba(255,248,235,0) 0%, rgba(255,248,235,0) ${(cx / 10.8 - 6).toFixed(1)}%, rgba(255,248,235,.16) ${(cx / 10.8).toFixed(1)}%, rgba(255,248,235,0) ${(cx / 10.8 + 9).toFixed(1)}%),` +
        `radial-gradient(140% 120% at ${cx}px ${cy}px, rgba(20,10,3,0) 55%, rgba(20,10,3,.35) 100%);`;
      return { id, q, iq, cx, cy, d, g };
    });
    const img = el("div", "abs", L.IB); img.style.display = "none";
    return { slices, img };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    // live portrait mapping: his head centre -> the middle of the wall, scaled up
    const [hx, ht, , hc] = k.head;
    const S = 1.25 * (1 + 0.04 * ioSine(clamp(lt / d)));
    const tx = 490, ty = 462, hy = (ht + hc) / 2;
    L.frameEl(s.img);     // registers + decodes the current footage frame
    const url = L.srcUrl(k.ft);
    const fc = [490, 470];
    const dimIn = oCubic(clamp(lt / 0.25)), dimOut = ioCubic(clamp((lt - (d - 0.2)) / 0.18));
    const dim = dimIn * (1 - dimOut);
    L.video({ filter: `brightness(${(1 - 0.12 * dim).toFixed(3)})` });
    s.slices.forEach(o => {
      const dist = Math.hypot(o.cx - fc[0], o.cy - fc[1]);
      const a0 = 0.02 + dist / 420 * 0.12, b0 = d - 0.22 + (dist / 420) * 0.06;
      const pin = oCubic(clamp((lt - a0) / 0.16)), pout = ioCubic(clamp((lt - b0) / 0.12));
      const on = pin > 0.001 && pout < 0.999;
      vis(o.d, on); vis(o.g, on);
      if (!on) return;
      // wipe: in from the top, out to the bottom
      const q = o.iq, y0 = Math.min(q[0][1], q[1][1]), y1 = Math.max(q[2][1], q[3][1]);
      const top = lerp(y0, y1, pout), bot = lerp(y0, y1, pin);
      const lx = (y) => lerp(q[0][0], q[3][0], clamp((y - q[0][1]) / (q[3][1] - q[0][1])));
      const rx = (y) => lerp(q[1][0], q[2][0], clamp((y - q[1][1]) / (q[2][1] - q[1][1])));
      const ty0 = (x) => lerp(q[0][1], q[1][1], clamp((x - q[0][0]) / (q[1][0] - q[0][0])));
      const by0 = (x) => lerp(q[3][1], q[2][1], clamp((x - q[3][0]) / (q[2][0] - q[3][0])));
      const T = Math.max(top, 0), B2 = bot;
      const pts = [[lx(T), Math.max(T, ty0(lx(T)))], [rx(T), Math.max(T, ty0(rx(T)))], [rx(B2), Math.min(B2, by0(rx(B2)))], [lx(B2), Math.min(B2, by0(lx(B2)))]];
      const cp = `polygon(${pts.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})`;
      o.d.style.clipPath = cp; o.g.style.clipPath = cp;
      const bu = `url("${url}")`;
      if (o.d.dataset.u !== bu) { o.d.style.backgroundImage = bu; o.d.dataset.u = bu; }
      o.d.style.backgroundSize = `${(1080 * S).toFixed(1)}px ${(1920 * S).toFixed(1)}px`;
      o.d.style.backgroundPosition = `${(tx - hx * S).toFixed(1)}px ${(ty - hy * S).toFixed(1)}px`;
      // warm silver-gelatin tone, each print a hair different, flash of light as it turns
      const fl = Math.sin(Math.PI * clamp((lt - a0) / 0.26)) * (1 - pout);
      const r = rng(o.id.charCodeAt(0) * 31)();
      o.d.style.filter = `grayscale(1) sepia(.38) contrast(1.28) brightness(${(0.98 + 0.06 * r + 0.35 * fl).toFixed(3)}) blur(.4px)`;
    });
  },
});
