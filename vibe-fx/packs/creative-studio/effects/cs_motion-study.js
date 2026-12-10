// Motion Study: a Muybridge-style plate deals out over the scene: twelve numbered sepia frames of his sip, each cut
// out against a ruled black backdrop, on an aged mount with a plate caption; then the grid collapses back into the live shot.
FX.def("cs_motion-study", {
  name: "Motion Study", cat: "person",
  desc: "A Muybridge-style plate deals out over the scene: twelve numbered sepia frames of him raising and sipping his coffee, each against a ruled black backdrop on an aged card mount, then the grid collapses back into the live shot.",
  use: "Breaking down a movement, routine or process; 'step by step', habits, or any beat that rewards studying a gesture.",
  needs: ["cut"],
  params: { title: "MOTION STUDY · PLATE 412", sub: "Man sipping coffee, seated" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -16], ["shutter", 0.06, -22], ["pv-tick", 0.1, -24], ["pv-tick2", 0.16, -24], ["pv-tick", 0.22, -24], ["pv-tick2", 0.28, -24], ["shutter", 0.34, -23], ["pv-whoosh", 0.92, -19]],
  setup(L) {
    const P = this.params;
    const sheet = el("div", "abs", L.OV);
    sheet.style.cssText = "left:48px;top:372px;width:984px;height:1158px;border-radius:6px;background:radial-gradient(120% 90% at 80% 10%,#efe2cb,#dccaa9 70%,#cdb892);box-shadow:var(--shadow);";
    const cap = el("div", "abs", sheet);
    cap.style.cssText = "left:28px;right:28px;bottom:16px;display:flex;justify-content:space-between;align-items:baseline;color:#33261B;white-space:nowrap";
    cap.innerHTML = `<span style="font:700 20px var(--mono);letter-spacing:.24em">${P.title}</span><span style="font:italic 400 34px var(--serif)">${P.sub}</span>`;
    const CW = 300, CH = 262, GX = 14, GY = 14, X0 = 24, Y0 = 24, sc = 0.5, OX = 262, OY = 640;
    const cells = [];
    for (let i = 0; i < 12; i++) {
      const c = i % 3, r = Math.floor(i / 3), x = X0 + c * (CW + GX), y = Y0 + r * (CH + GY);
      const cell = el("div", "abs", sheet);
      cell.style.cssText = `left:${x}px;top:${y}px;width:${CW}px;height:${CH}px;overflow:hidden;border-radius:2px;background:#17110C;box-shadow:0 2px 0 rgba(255,250,235,.4),0 -1px 0 rgba(60,40,20,.5);`;
      const rule = el("div", "abs", cell);
      rule.style.cssText = `left:0;top:0;width:${CW}px;height:${CH}px;background:repeating-linear-gradient(0deg,rgba(226,211,187,.42) 0 1.5px,transparent 1.5px 22px),repeating-linear-gradient(90deg,rgba(226,211,187,.42) 0 1.5px,transparent 1.5px 22px);background-position:${(-i * 3) % 22}px 6px;`;
      const p = el("div", "person", cell);
      p.style.transformOrigin = "0 0"; p.style.transform = `scale(${sc}) translate(${-OX}px,${-OY}px)`;
      p.style.filter = "sepia(.85) saturate(.9) contrast(1.15) brightness(1.02)";
      const vg = el("div", "abs", cell); vg.style.cssText = `left:0;top:0;width:${CW}px;height:${CH}px;box-shadow:inset 0 0 40px rgba(23,17,12,.8);background:radial-gradient(90% 80% at 55% 45%,rgba(140,106,72,0),rgba(60,36,16,.35));`;
      const n = el("div", "abs", cell); n.textContent = String(i + 1);
      n.style.cssText = `left:12px;top:8px;font:700 22px var(--mono);color:var(--bone);letter-spacing:.1em;`;
      const dim = el("div", "abs", cell); dim.style.cssText = `left:0;top:0;width:${CW}px;height:${CH}px;background:#17110C;opacity:0;`;
      cells.push({ cell, p, x, y, f: 58 + i * 8, n, dim });
    }
    const tick = el("div", "abs", sheet);   // the moving vermilion frame marker (the one accent)
    tick.style.cssText = `left:0;top:0;width:${CW}px;height:${CH}px;border:3px solid #E4572E;border-radius:3px;box-shadow:0 0 18px rgba(228,87,46,.35);`;
    return { sheet, cells, cap, CW, CH, tick };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const si = oQuint(clamp(lt / 0.2)), so = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    vis(s.sheet, si > 0 && so < 1);
    if (si <= 0 || so >= 1) return;
    const push = 1 + 0.03 * ioSine(clamp((lt - 0.4) / (d - 0.7)));
    fx(s.sheet, Math.min(1, si * 1.5) * (1 - clamp((so - 0.4) / 0.35)), 0, `translateY(${((1 - si) * 60).toFixed(1)}px) scale(${((0.96 + 0.04 * si) * push).toFixed(4)})`);
    s.sheet.style.transformOrigin = "50% 50%";
    fx(s.cap, oCubic(clamp((lt - 0.3) / 0.2)) * (1 - so), 0);
    // collapse target: every plate flies to the centre plate position and grows toward the live framing
    const cx = 24 + 314, cy = 24 + 276;
    // playback: a highlight runs 1 -> 12 through the plate (zoetrope read-out) once every frame has landed
    const PL0 = 0.44, play = (lt - PL0) / 0.042, act = lt >= PL0 && play < 12 ? Math.floor(play) : -1;
    vis(s.tick, act >= 0 && so < 0.3);
    if (act >= 0) { const c = s.cells[act]; s.tick.style.transform = `translate(${c.x}px,${(c.y - 4).toFixed(1)}px)`; }
    s.cells.forEach((c, i) => {
      L.person(c.p, c.f);
      const on = i === act, pastHold = lt >= PL0;
      c.dim.style.opacity = (pastHold && act >= 0 && !on ? 0.22 : 0).toFixed(3);
      c.n.style.color = on ? "#E4572E" : "var(--bone)";
      const t0 = 0.06 + i * 0.024, a = spring(lt - t0, 0.7, 16);
      const ap = clamp((lt - t0) / 0.1);
      const dx = (cx - c.x) * so, dy = (cy - c.y) * so;
      const scl = (0.82 + 0.18 * Math.min(a, 1.06)) * (1 + so * 0.4) * (i === act ? 1.03 : 1);
      fx(c.cell, ap * (1 - so * so), so * 6, `translate(${dx.toFixed(1)}px,${(dy + (1 - Math.min(a, 1)) * 30 - (i === act ? 4 : 0)).toFixed(1)}px) scale(${scl.toFixed(4)}) rotate(${((1 - Math.min(a, 1)) * (i % 2 ? 4 : -4)).toFixed(2)}deg)`);
    });
  },
});
