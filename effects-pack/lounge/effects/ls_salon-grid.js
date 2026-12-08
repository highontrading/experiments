// Salon Grid: the shot shrinks into the centre frame of a salon hang on the parchment wall; around it, frames of other
// moments of him are hung in an irregular gallery arrangement like the wall behind him, then the centre frame grows back.
FX.def("ls_salon-grid", {
  name: "Salon Grid", cat: "frame",
  desc: "The shot shrinks into the centre frame of a salon-style hang on a lamp-lit parchment wall, while eleven frames of other moments of him hang around it in an irregular gallery arrangement, then it grows back to full screen.",
  use: "Montage beats, 'all the sides of me', recaps, before/after collections or any moment that lists many moments at once.",
  needs: [],
  params: { panels: 12 },
  pre: 0.0, post: 0.04,
  sfx: [["pv-whoosh", 0.0, -18, 0], ["pv-tick", 0.14, -24, -0.4], ["pv-tick2", 0.19, -24, 0.4], ["pv-tick", 0.24, -24, -0.2], ["pv-tick2", 0.29, -24, 0.3], ["pv-tick", 0.34, -24, 0], ["pv-thump", 0.36, -19, 0], ["pv-reverse", 0.84, -20, 0], ["pv-thump", 1.1, -16, 0]],
  setup(L) {
    const root = el("div", "abs", L.OV);
    root.style.cssText = `inset:0;overflow:hidden;background:
      radial-gradient(60% 34% at 16% 46%,rgba(255,170,90,.38),rgba(255,170,90,0)),
      radial-gradient(50% 30% at 82% 40%,rgba(255,226,180,.32),rgba(255,226,180,0)),
      linear-gradient(180deg,#5E4B39 0%,#A88F6F 17%,#DCC8A8 34%,#E6D3B4 50%,#DCC6A3 70%,#A88E6C 100%);`;
    const vign = el("div", "abs", root);
    vign.style.cssText = `inset:0;background:radial-gradient(110% 80% at 50% 48%,rgba(0,0,0,0) 50%,rgba(40,22,8,.45) 100%);z-index:5;pointer-events:none`;
    // frame styles from the real wall: walnut, black, brass; cream mats or full-bleed prints
    const ST = {
      walnut: "linear-gradient(135deg,#5A3A22,#2E1C10 60%,#4A2E19)",
      black: "linear-gradient(135deg,#2A221C,#0F0B08 60%,#241C16)",
      brass: "linear-gradient(135deg,#F3D9A4,#B98A4A 40%,#7E5A2C 70%,#E3C48E)",
    };
    // [x, y, w, h, style, frameW, mat, footage frame, focus cx, cy, crop width, tone]
    const DEF = [
      [80, 400, 190, 240, "black", 9, 18, 40, 551, 820, 300, "bw"],
      [300, 392, 238, 140, "walnut", 8, 0, 300, 560, 1050, 760, "warm"],
      [566, 392, 154, 140, "brass", 6, 14, 96, 860, 1110, 280, "warm"],
      [750, 392, 210, 296, "walnut", 10, 22, 330, 580, 1150, 640, "bw"],
      [80, 668, 190, 190, "brass", 6, 16, 150, 545, 830, 260, "warm"],
      [750, 716, 210, 210, "black", 9, 0, 250, 600, 1250, 700, "col"],
      [80, 886, 190, 300, "walnut", 9, 20, 200, 640, 1300, 700, "col"],
      [750, 954, 210, 166, "black", 8, 16, 60, 880, 1100, 340, "bw"],
      [300, 1150, 192, 290, "black", 9, 18, 270, 560, 1200, 600, "warm"],
      [520, 1150, 200, 200, "brass", 6, 0, 120, 551, 840, 300, "bw"],
      [80, 1214, 190, 226, "black", 8, 16, 350, 551, 880, 360, "col"],
      [750, 1148, 210, 292, "walnut", 10, 0, 20, 700, 1350, 700, "warm"],
    ];
    const TONE = { bw: "grayscale(1) sepia(.22) contrast(1.12) brightness(1.02)", warm: "sepia(.38) saturate(.85) contrast(1.05)", col: "saturate(.92) contrast(1.03)" };
    const mk = (x, y, w, h, st, fw, mat, tone) => {
      const o = el("div", "abs", root);
      o.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${ST[st]};padding:${fw}px;transform-origin:50% 0;
        box-shadow:10px 18px 26px rgba(40,20,6,.42),3px 5px 8px rgba(40,20,6,.35),inset 0 0 0 1px rgba(255,230,190,.12);`;
      const m = el("div", "abs", o);
      m.style.cssText = `position:relative;width:100%;height:100%;background:linear-gradient(180deg,#F4EBDB,#E8DCC6);padding:${mat}px;`;
      const ph = el("div", "abs", m);
      ph.style.cssText = `position:relative;width:100%;height:100%;background-repeat:no-repeat;filter:${TONE[tone]};
        box-shadow:inset 1px 2px 4px rgba(40,20,6,.45);`;
      const gl = el("div", "abs", m);
      gl.style.cssText = `inset:0;background:linear-gradient(155deg,rgba(255,250,240,.16),rgba(255,250,240,0) 42%);pointer-events:none`;
      return { o, m, ph };
    };
    const panels = DEF.map((d, i) => ({ d, i, ...mk(d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[11]) }));
    const main = mk(0, 0, 1080, 1920, "walnut", 0, 0, "col");
    main.ph.style.filter = "none";
    main.o.style.zIndex = 3;
    const M = { x: 300, y: 562, w: 420, h: 560, fw: 12, mat: 26 };
    return { root, vign, panels, main, M };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const on = lt >= 0 && lt < d;
    vis(s.root, on);
    if (!on) return;
    // main frame: full screen -> centre slot -> full screen
    const a = ioQuint(clamp(lt / 0.36)), b = ioCubic(clamp((lt - (d - 0.3)) / 0.3));
    const p = a * (1 - b);
    const M = s.M;
    const x = lerp(0, M.x, p), y = lerp(0, M.y, p), w = lerp(1080, M.w, p), h = lerp(1920, M.h, p);
    const fw = M.fw * p, mat = M.mat * p;
    s.vign.style.opacity = p.toFixed(3);
    const o = s.main.o;
    o.style.left = x.toFixed(2) + "px"; o.style.top = y.toFixed(2) + "px"; o.style.width = w.toFixed(2) + "px"; o.style.height = h.toFixed(2) + "px";
    o.style.padding = fw.toFixed(2) + "px"; s.main.m.style.padding = mat.toFixed(2) + "px";
    o.style.boxShadow = `${(14 * p).toFixed(1)}px ${(24 * p).toFixed(1)}px ${(40 * p).toFixed(1)}px rgba(40,20,6,${(0.5 * p).toFixed(3)})`;
    // photo crop inside the main frame: whole frame -> crop around him (same aspect as the slot's photo)
    const pw = w - 2 * fw - 2 * mat, phh = h - 2 * fw - 2 * mat;
    const cw = lerp(1080, 760, p), ch = cw * phh / pw;
    const cx = lerp(540, 552, p), cy = lerp(960, 1110, p);
    const sc = pw / cw;
    const url = L.srcUrl(k.ft); L.need(url);
    const bg = `url("${url}")`;
    if (s.main.ph.dataset.u !== url) { s.main.ph.style.backgroundImage = bg; s.main.ph.dataset.u = url; }
    s.main.ph.style.backgroundSize = `${(1080 * sc).toFixed(2)}px ${(1920 * sc).toFixed(2)}px`;
    s.main.ph.style.backgroundPosition = `${(-(cx - cw / 2) * sc).toFixed(2)}px ${(-(cy - ch / 2) * sc).toFixed(2)}px`;
    s.main.ph.style.boxShadow = p > 0.01 ? "inset 1px 2px 4px rgba(40,20,6,.45)" : "none";
    // the hang: panels drop onto their nails with a little swing, each showing another (living) moment
    const slow = 1 + 0.018 * ioSine(clamp((lt - 0.3) / 0.7));
    s.panels.forEach(P => {
      const [px, py, pw2, ph2, , pfw, pmat, f0, fcx, fcy, cw2] = P.d;
      const st = 0.12 + ((P.i * 5) % 12) * 0.022;
      const e = clamp((lt - st) / 0.3), sw = spring(lt - st, 0.42, 15);
      const out = clamp((lt - (d - 0.36) - ((P.i * 7) % 12) * 0.008) / 0.16), oe = iCubic(out);
      const vis_ = e > 0 && out < 1;
      vis(P.o, vis_);
      if (!vis_) return;
      const rot = (1 - sw) * ((P.i % 2) ? 5 : -5);
      const dy = (1 - oCubic(e)) * -36;
      P.o.style.opacity = (Math.min(1, e * 3) * (1 - oe)).toFixed(3);
      P.o.style.transform = `translateY(${dy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${((0.92 + 0.08 * oCubic(e)) * (1 - 0.06 * oe)).toFixed(4)})`;
      const iw = pw2 - 2 * pfw - 2 * pmat, ih = ph2 - 2 * pfw - 2 * pmat;
      const cH = cw2 * ih / iw, s2 = iw / cw2 * slow;
      const f = clamp(f0 + Math.floor(lt * 24), 0, 357);
      const u = L.srcUrl(f); L.need(u);
      if (P.ph.dataset.u !== u) { P.ph.style.backgroundImage = `url("${u}")`; P.ph.dataset.u = u; }
      P.ph.style.backgroundSize = `${(1080 * s2).toFixed(1)}px ${(1920 * s2).toFixed(1)}px`;
      P.ph.style.backgroundPosition = `${(iw / 2 - fcx * s2).toFixed(1)}px ${(ih / 2 - fcy * s2).toFixed(1)}px`;
    });
  },
});
