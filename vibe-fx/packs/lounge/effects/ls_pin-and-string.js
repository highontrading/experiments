// Pin and String: brass map pins punch into five gallery frames, an amber thread strings itself pin to pin like an
// investigation board (with a little sag and spring), typed paper tags flag each clue, then the thread snaps back.
FX.def("ls_pin-and-string", {
  name: "Pin and String", cat: "data",
  desc: "Brass map pins punch into five of the gallery frames behind him and an amber thread strings itself from pin to pin like a detective's evidence board, with typed paper tags flagging each clue.",
  use: "Connecting ideas, 'here's how it all links up' explanations, theories, case studies and story beats with several parts.",
  needs: ["cut"],
  params: { tags: ["WHO", "WHAT", "WHERE", "WHY"] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-tick", 0.04, -18, -0.6], ["pv-tick2", 0.11, -18, -0.3], ["pv-tick", 0.18, -18, 0.1], ["pv-tick2", 0.25, -19, 0.0], ["pv-tick", 0.32, -18, 0.4], ["pv-swipe", 0.2, -24, -0.2], ["pv-swipe", 0.44, -24, 0.3], ["paper", 0.5, -22, 0], ["pv-reverse", 0.9, -22, 0]],
  setup(L) {
    const P = this.params;
    // pins sit on the cream mats / prints of the real frames: G, C, J, D, F
    const PINS = [
      { x: 166, y: 528, t: 0.04, tag: P.tags[0], tx: -40, ty: 26, rot: -4 },     // G
      { x: 352, y: 452, t: 0.11, tag: P.tags[1], tx: -58, ty: 26, rot: 3 },      // C
      { x: 588, y: 410, t: 0.18, tag: P.tags[2], tx: -10, ty: 26, rot: -3 },     // D
      { x: 572, y: 650, t: 0.25, tag: null },                                    // J
      { x: 758, y: 424, t: 0.32, tag: P.tags[3], tx: -42, ty: 26, rot: 4 },      // F
    ];
    const LINKS = [[0, 1, 0.16], [1, 2, 0.24], [1, 3, 0.3], [2, 4, 0.38], [3, 4, 0.44], [0, 3, 0.5]];
    const pins = PINS.map(p => {
      const sh = el("div", "abs", L.IB);
      sh.style.cssText = `left:${p.x - 9}px;top:${p.y - 9}px;width:18px;height:18px;border-radius:50%;background:rgba(20,10,3,.55);filter:blur(3px);`;
      const d = el("div", "abs", L.IB);
      d.style.cssText = `left:${p.x - 9}px;top:${p.y - 9}px;width:18px;height:18px;border-radius:50%;
        background:radial-gradient(circle at 34% 30%,#FFF6DF 0%,#F0D49A 22%,#C49A55 55%,#7A5426 100%);
        box-shadow:inset -1px -2px 2px rgba(60,36,12,.6),0 0 0 .5px rgba(60,36,12,.6);`;
      let tag = null;
      if (p.tag) {
        tag = el("div", "abs", L.IB);
        tag.style.cssText = `left:${p.x + p.tx}px;top:${p.y + p.ty}px;padding:7px 12px 6px;white-space:nowrap;transform-origin:${-p.tx}px ${-p.ty}px;
          background:linear-gradient(180deg,#F8F1E3,#EADFC9);color:#2A1D12;font:700 20px SpaceMono;letter-spacing:.14em;border-radius:2px;
          box-shadow:3px 6px 10px rgba(20,10,3,.45),inset 0 0 0 1px rgba(120,90,50,.18);`;
        tag.textContent = p.tag;
      }
      return { ...p, d, sh, tagEl: tag };
    });
    return { pins, LINKS };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, c = L.cb;
    const ex = clamp((lt - (k.d - 0.22)) / 0.2), exE = iCubic(ex);
    // pins: punch in from the lens (big, high shadow) to flush with the wall
    s.pins.forEach((p, i) => {
      const a = clamp((lt - p.t) / 0.16), e = oExpo(a);
      const out = clamp((ex - i * 0.08) / 0.5), oe = oCubic(out);
      const on = lt >= p.t && out < 1;
      vis(p.d, on); vis(p.sh, on);
      if (p.tagEl) vis(p.tagEl, on);
      if (!on) return;
      const sc = 2.6 - 1.6 * e + oe * 0.8;
      fx(p.d, Math.min(1, a * 4) * (1 - oe), (1 - e) * 2.5, `scale(${sc.toFixed(3)})`);
      const lift = (1 - e) * 26 + oe * 14;
      fx(p.sh, Math.min(1, a * 3) * (0.35 + 0.65 * e) * (1 - oe), 0, `translate(${(lift * 0.6).toFixed(1)}px,${(lift * 1.1).toFixed(1)}px) scale(${(1 + (1 - e) * 1.5).toFixed(3)})`);
      if (p.tagEl) {
        const ta = clamp((lt - p.t - 0.1) / 0.3);
        const sw = spring(lt - p.t - 0.1, 0.32, 16);
        const rot = p.rot + (1 - sw) * -28 + Math.sin(lt * 7 + i) * 0.6;
        fx(p.tagEl, Math.min(1, ta * 3) * (1 - oe), 0, `rotate(${rot.toFixed(2)}deg) scale(${(0.6 + 0.4 * sw).toFixed(3)})`);
      }
    });
    // amber thread between pins: quadratic sag that springs taut after it lands
    const pt = (i) => s.pins[i];
    s.LINKS.forEach(([a, b, t0], li) => {
      const A = pt(a), B = pt(b);
      const drawP = oCubic(clamp((lt - t0) / 0.2));
      const back = clamp((ex - li * 0.05) / 0.45), bE = ioCubic(back);
      const p = drawP * (1 - bE);
      if (p <= 0.001) return;
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const settle = lt - t0 - 0.2;
      const sag = len * (0.07 + (settle > 0 ? 0.05 * Math.exp(-settle * 7) * Math.cos(settle * 26) : 0.04));
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 + sag;
      const q = (u) => { const v = 1 - u; return [v * v * A.x + 2 * v * u * mx + u * u * B.x, v * v * A.y + 2 * v * u * my + u * u * B.y]; };
      const N = 40;
      const path = (dx, dy) => { c.beginPath(); for (let j = 0; j <= N; j++) { const [x, y] = q(p * j / N); j ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy); } };
      c.save(); c.lineCap = "round";
      c.filter = "blur(2.5px)"; c.strokeStyle = "rgba(20,10,3,.42)"; c.lineWidth = 3; path(5, 9); c.stroke();
      c.filter = "none";
      c.strokeStyle = "#E3832D"; c.lineWidth = 3.2; path(0, 0); c.stroke();
      c.strokeStyle = "rgba(255,196,130,.75)"; c.lineWidth = 1.1; path(-0.6, -0.8); c.stroke();
      // twisted-fibre texture: tiny highlights along the thread
      c.fillStyle = "rgba(255,226,180,.55)";
      for (let j = 2; j < N * p; j += 2) { const [x, y] = q(j / N); c.fillRect(x - 0.7, y - 1.4, 1.4, 1.4); }
      c.restore();
    });
  },
});
