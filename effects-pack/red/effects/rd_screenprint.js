// Screenprint: a squeegee pulls two inks across him (ivory, then ink black) and he becomes a halftone screenprint on the crimson paper,
// the two passes a few pixels out of register; registration marks and a colour bar frame the print.
FX.def("rd_screenprint", {
  name: "Screenprint", cat: "person",
  desc: "Two squeegee pulls print him onto the crimson wall as a two-ink halftone poster, ivory then ink black, slightly out of register, framed by registration marks and a colour bar.",
  use: "Merch drops, poster moments and art-school energy: when the subject should look like a limited print.",
  needs: ["cut", "plate"],
  params: { label: "Pull 07 / 40|Ivory + Ink on crimson" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["paper", 0.04, -20], ["pv-swipe", 0.16, -18, 0.2], ["paper", 0.2, -22, 0.2], ["pv-thump", 0.44, -17], ["pv-tick2", 0.52, -22, -0.5], ["pv-tick2", 0.58, -22, 0.5], ["pv-swipe", 0.96, -21]],
  setup(L) {
    const P = this.params, [la, lb] = P.label.split("|");
    const plate = el("div", "person", L.IF);
    plate.style.backgroundImage = `url("${L.plateUrl}")`;
    const mk = () => { const c = el("canvas", "", L.IF); c.width = 1080; c.height = 1920; return c; };
    const ivC = mk(), inkC = mk();
    const sq = el("div", "abs", L.IF);   // the squeegee blade
    sq.style.cssText = "left:-20px;width:1120px;height:26px;margin-top:-13px;border-radius:6px;background:linear-gradient(180deg,#2A060B 0%,#0B0708 55%,#1d0a0d 100%);box-shadow:0 18px 30px rgba(20,0,4,.55), inset 0 1px 0 rgba(242,237,227,.25);";
    const sqInk = el("div", "abs", sq);
    sqInk.style.cssText = "left:0;right:0;top:-6px;height:6px;border-radius:3px 3px 0 0;";
    // registration marks (each drawn twice: ivory + ink, offset like the print)
    const marks = [[96, 420], [984, 420], [96, 1540], [984, 1540]].map(([x, y]) => {
      const d = el("div", "abs", L.OV);
      d.style.cssText = `left:${x - 30}px;top:${y - 30}px;width:60px;height:60px;`;
      const svg = (c, dx, dy) => `<svg width="60" height="60" viewBox="-30 -30 60 60" style="position:absolute;left:${dx}px;top:${dy}px;overflow:visible"><circle r="15" fill="none" stroke="${c}" stroke-width="2"/><path d="M-28 0H28M0 -28V28" stroke="${c}" stroke-width="2"/></svg>`;
      d.innerHTML = svg("#F2EDE3", 3, -2) + svg("#0B0708", 0, 0);
      return d;
    });
    const bar = el("div", "abs", L.OV);
    bar.style.cssText = "left:72px;top:1330px;font:500 22px/1.7 var(--mono);letter-spacing:.22em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    bar.innerHTML = `<div style="display:flex;gap:6px;margin-bottom:16px"><i style="display:block;width:34px;height:20px;background:#F2EDE3"></i><i style="display:block;width:34px;height:20px;background:#0B0708"></i><i style="display:block;width:34px;height:20px;background:var(--ember)"></i></div>${la}<br><span style="color:var(--muted)">${lb}</span>`;
    return { plate, ivC, inkC, iv: ivC.getContext("2d"), ink: inkC.getContext("2d"), sq, sqInk, marks, bar, imgs: new Map(), cache: new Map(), work: null };
  },
  img(s, u) { let i = s.imgs.get(u); if (!i) { i = new Image(); i.src = u; s.imgs.set(u, i); } return i; },
  // build the two separations for one footage frame
  separate(s, im, ft) {
    if (s.cache.has(ft)) return s.cache.get(ft);
    const X0 = 160, Y0 = 330, WW = 860, HH = 1590;
    if (!s.work) { s.work = document.createElement("canvas"); s.work.width = WW; s.work.height = HH; }
    const w = s.work.getContext("2d", { willReadFrequently: true });
    w.clearRect(0, 0, WW, HH); w.drawImage(im, -X0, -Y0, 1080, 1920);
    const src = w.getImageData(0, 0, WW, HH).data;
    const ivD = w.createImageData(WW, HH), inD = w.createImageData(WW, HH), iv = ivD.data, ik = inD.data;
    const c1 = Math.cos(0.26), s1 = Math.sin(0.26), c2 = Math.cos(0.785), s2 = Math.sin(0.785), P2 = Math.PI * 2;
    const cell = 9;
    for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) {
      const i = (y * WW + x) * 4, a = src[i + 3];
      if (a < 110) continue;
      const Lm = (0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]) / 255;
      const gx = x + X0, gy = y + Y0;
      // ivory pass: highlights solid, lighter mid-tones as a 15 deg dot screen
      const u1 = (gx * c1 + gy * s1) / cell, v1 = (-gx * s1 + gy * c1) / cell;
      const sc1 = (Math.cos(P2 * u1) * Math.cos(P2 * v1) + 1) / 2;
      const cI = clamp((Lm - 0.40) / 0.26);
      if (cI > sc1) { iv[i] = 242; iv[i + 1] = 237; iv[i + 2] = 227; iv[i + 3] = 255; }
      // ink pass: shadows solid, darker mid-tones as a 45 deg dot screen
      const u2 = (gx * c2 + gy * s2) / cell, v2 = (-gx * s2 + gy * c2) / cell;
      const sc2 = (Math.cos(P2 * u2) * Math.cos(P2 * v2) + 1) / 2;
      const cK = clamp((0.44 - Lm) / 0.3);
      if (cK > sc2) { ik[i] = 11; ik[i + 1] = 7; ik[i + 2] = 8; ik[i + 3] = 255; }
    }
    const mkc = (d) => { const c = document.createElement("canvas"); c.width = WW; c.height = HH; c.getContext("2d").putImageData(d, 0, 0); return c; };
    const out = { iv: mkc(ivD), ink: mkc(inD), X0, Y0 };
    s.cache.clear(); s.cache.set(ft, out);
    return out;
  },
  frame(k, L, s) {
    // pulls: ivory 0.00-0.30 s, ink 0.12-0.44 s; exit wipe in the last 0.26 s
    const pI = ioCubic(clamp((k.lt - 0.0) / 0.3)), pK = ioCubic(clamp((k.lt - 0.13) / 0.31));
    const pX = ioCubic(clamp((k.lt - (k.d - 0.26)) / 0.26));
    const yI = lerp(350, 1960, pI), yK = lerp(350, 1960, pK), yX = lerp(350, 1960, pX);
    const clipTo = (y, top) => `inset(${top.toFixed(0)}px 0 ${Math.max(0, 1920 - y).toFixed(0)}px 0)`;
    const top = pX > 0 ? yX : 0;
    const on = k.lt > 0 && pX < 1;
    [s.plate, s.ivC, s.inkC].forEach(e => vis(e, on));
    if (on) {
      s.plate.style.clipPath = clipTo(Math.max(yI, 0), top);
      s.ivC.style.clipPath = clipTo(yI, top);
      s.inkC.style.clipPath = clipTo(yK, top);
      // misregistration: the ivory screen lands a few px off and creeps as the ink pass settles
      const mis = 1 - 0.35 * oCubic(clamp((k.lt - 0.4) / 0.5));
      s.ivC.style.transform = `translate(${(7 * mis).toFixed(2)}px, ${(-5 * mis).toFixed(2)}px)`;
      s.plate.style.filter = "brightness(.9) saturate(1.05)";
      const im = this.img(s, L.cutUrl(k.ft));
      const draw = () => {
        const sep = this.separate(s, im, k.ft);
        s.iv.clearRect(0, 0, 1080, 1920); s.ink.clearRect(0, 0, 1080, 1920);
        s.iv.drawImage(sep.iv, sep.X0, sep.Y0); s.ink.drawImage(sep.ink, sep.X0, sep.Y0);
      };
      if (im.complete && im.naturalWidth) draw();
      else { const key = `rd_sprint:${k.F}`; loaded.set(key, im.decode().catch(() => {}).then(draw)); L.need(key); }
    }
    // squeegee follows whichever pull is running
    let sy = null, col = "#F2EDE3";
    if (pI > 0 && pI < 1 && k.lt < 0.22) sy = yI;
    else if (pK > 0 && pK < 1) { sy = yK; col = "#0B0708"; }
    else if (pX > 0 && pX < 1) { sy = yX; col = "rgba(0,0,0,0)"; }
    vis(s.sq, sy !== null);
    if (sy !== null) { s.sq.style.top = sy.toFixed(1) + "px"; s.sqInk.style.background = col; s.sq.style.transform = `rotate(${(-1.2).toFixed(2)}deg)`; }
    // marks + bar
    const ma = k.env(0.3, 0.2, oExpo);
    s.marks.forEach((m, i) => { const d = clamp((k.lt - 0.18 - i * 0.04) / 0.25);
      fx(m, oCubic(d) * (1 - k.out(0.2)), 0, `scale(${(0.6 + 0.4 * oBack(d)).toFixed(3)}) rotate(${((1 - oCubic(d)) * -90).toFixed(1)}deg)`); });
    const ba = oCubic(clamp((k.lt - 0.3) / 0.3));
    fx(s.bar, ba * (1 - k.out(0.2)), 0, `translateY(${((1 - oExpo(clamp((k.lt - 0.3) / 0.3))) * 18).toFixed(1)}px)`);
    L.cam({ s: 1 + 0.02 * ioSine(k.p) * (1 - k.out(0.26, ioCubic)) });
  },
});
