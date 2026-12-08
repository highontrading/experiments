// Hex Map: a hexagon tile map assembles tile by tile over his knees, each tile a thick little block shaded by value
// (walnut -> sage -> bone), then the top tile lifts out of the map in lamp amber with its value called out.
FX.def("ls_hex-map", {
  name: "Hex Map", cat: "data",
  desc: "A hexagon tile map assembles tile by tile over his knees, each thick little tile shaded by value from walnut through sage to bone, then the top-value tile lifts out of the map in lamp amber with its number called out.",
  use: "Regional or category comparisons, heat-map style stats, 'where it's happening' and any 'one stands out' data beat.",
  needs: [],
  params: { title: "Where it lands", top: 94 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-tick", 0.06, -25, -0.3], ["pv-tick2", 0.12, -25, 0.2], ["pv-tick", 0.18, -25, -0.1], ["pv-tick2", 0.24, -25, 0.3], ["pv-tick", 0.3, -25, -0.2], ["pv-tick2", 0.36, -25, 0.1], ["pv-tick", 0.42, -25, 0], ["pv-pop2", 0.7, -17, 0.2], ["pv-glow", 0.74, -21, 0.2], ["pv-reverse", 1.06, -22, 0]],
  setup(L) {
    const P = this.params;
    const R = 44, HW = Math.sqrt(3) * R, VS = 1.5 * R;
    const OX = 186, OY = 1200;
    // rows of the map (column start offset, count)
    const ROWS = [[2, 4], [1, 7], [0, 9], [1, 8], [2, 5]];
    const SH = ["#2B2219", "#4A4432", "#5E6B4C", "#7E9068", "#B4C29C", "#E4D5BC"];
    const r = rng(2026);
    const root = el("div", "abs", L.OV);
    root.style.cssText = "inset:0;";
    const scrim = el("div", "abs", root);
    scrim.style.cssText = `left:40px;top:1060px;width:1000px;height:520px;background:radial-gradient(closest-side,rgba(18,12,8,.7),rgba(18,12,8,0));`;
    const head = el("div", "abs", root);
    head.style.cssText = `left:96px;top:1112px;display:flex;align-items:baseline;gap:18px;white-space:nowrap;`;
    head.innerHTML = `<span style="font:400 50px/1 var(--serif);color:var(--ivory)">${P.title.replace(/(\S+)$/, "<i>$1</i>")}</span>`;
    const leg = el("div", "abs", root);
    leg.style.cssText = `left:676px;top:1130px;display:flex;align-items:center;gap:10px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted)`;
    leg.innerHTML = `LOW ${SH.map(c => `<span style="width:18px;height:12px;border-radius:2px;background:${c};box-shadow:inset 0 0 0 1px rgba(246,238,223,.15)"></span>`).join("")} HIGH`;
    const hexPath = "polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)";
    const tiles = [];
    let best = null;
    ROWS.forEach(([c0, n], ri) => {
      for (let j = 0; j < n; j++) {
        const col = c0 + j;
        const cx = OX + col * HW + (ri % 2 ? HW / 2 : 0) - (c0 > 0 ? 0 : 0), cy = OY + ri * VS;
        const v = Math.round(12 + r() * 76);
        tiles.push({ cx, cy, v, ri, col });
      }
    });
    // the top tile: near the centre-right
    best = tiles.find(t => t.ri === 2 && t.col === 5); best.v = P.top;
    const mcx = tiles.reduce((a, t) => a + t.cx, 0) / tiles.length, mcy = tiles.reduce((a, t) => a + t.cy, 0) / tiles.length;
    tiles.forEach(t => {
      const g = el("div", "abs", root);
      g.style.cssText = `left:${(t.cx - HW / 2).toFixed(1)}px;top:${(t.cy - R).toFixed(1)}px;width:${HW.toFixed(1)}px;height:${2 * R}px;filter:drop-shadow(0 8px 10px rgba(20,10,3,.5));`;
      const isTop = t === best;
      const col = isTop ? SH[5] : SH[Math.min(5, Math.floor((t.v - 10) / 14))];
      const side = el("div", "abs", g);
      side.style.cssText = `left:3px;top:9px;width:${(HW - 6).toFixed(1)}px;height:${2 * R - 6}px;clip-path:${hexPath};background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.7)),${col};`;
      const face = el("div", "abs", g);
      face.style.cssText = `left:3px;top:3px;width:${(HW - 6).toFixed(1)}px;height:${2 * R - 6}px;clip-path:${hexPath};
        background:linear-gradient(160deg,rgba(255,240,215,.22),rgba(255,240,215,0) 45%,rgba(20,10,3,.18)),${col};
        display:flex;align-items:center;justify-content:center;font:700 20px var(--mono);letter-spacing:.04em;color:${(t.v > 52 || isTop) ? "rgba(29,22,17,.85)" : "rgba(246,238,223,.82)"}`;
      face.textContent = t.v;
      if (isTop) { const am = el("div", "abs", face); am.style.cssText = "inset:0;background:linear-gradient(160deg,#FFC285,#FF9A3C 50%,#E07A20);opacity:0;"; t.am = am;
        const tx = el("span", "", face); tx.textContent = t.v; tx.style.position = "relative"; face.firstChild.textContent = ""; }
      t.g = g; t.face = face; t.isTop = isTop;
      t.order = Math.hypot(t.cx - mcx, (t.cy - mcy) * 1.2) / 360 + r() * 0.12;
    });
    const call = el("div", "abs", root);
    call.style.cssText = `left:${(best.cx - 90).toFixed(1)}px;top:${(best.cy - 150).toFixed(1)}px;width:180px;text-align:center;`;
    call.innerHTML = `<div style="display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:999px;background:rgba(28,20,14,.72);border:1px solid rgba(255,154,60,.6);
      backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);white-space:nowrap;box-shadow:0 12px 30px rgba(20,10,3,.5)">
      <span style="font:400 40px/1 var(--serif);color:var(--amber)">${P.top}</span><span style="font:700 20px var(--mono);letter-spacing:.16em;color:var(--ivory)">TOP</span></div>
      <div style="width:2px;height:30px;margin:4px auto 0;background:linear-gradient(180deg,rgba(255,154,60,.9),rgba(255,154,60,0))"></div>`;
    return { root, scrim, head, leg, tiles, best, call };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = clamp((lt - (d - 0.24)) / 0.22);
    const ui = k.env(0.28, 0.2, oCubic, iCubic);
    s.scrim.style.opacity = ui.toFixed(3);
    fx(s.head, ui, 0, `translateY(${((1 - ui) * 16).toFixed(1)}px)`);
    fx(s.leg, ui, 0, `translateY(${((1 - ui) * 16).toFixed(1)}px)`);
    s.tiles.forEach(t => {
      const st = 0.04 + t.order * 0.5;
      const sp = spring(lt - st, 0.55, 20);
      const out = iCubic(clamp((ex - (1 - t.order) * 0.3) / 0.6));
      const on = lt > st && out < 1;
      vis(t.g, on);
      if (!on) return;
      let lift = 0, sc = 1;
      if (t.isTop) { const u = spring(lt - 0.7, 0.5, 16); lift = 22 * u; sc = 1 + 0.12 * u; t.am.style.opacity = clamp((lt - 0.68) / 0.1).toFixed(3); }
      t.g.style.transform = `translateY(${((1 - sp) * -40 - lift).toFixed(1)}px) scale(${(Math.max(0, (0.4 + 0.6 * sp)) * sc * (1 - out)).toFixed(4)})`;
      t.g.style.opacity = (Math.min(1, (lt - st) / 0.05) * (1 - out)).toFixed(3);
      if (t.isTop) t.g.style.filter = `drop-shadow(0 ${(8 + lift).toFixed(1)}px ${(10 + lift).toFixed(1)}px rgba(20,10,3,.55)) drop-shadow(0 0 ${(18 * clamp((lt - 0.7) / 0.2)).toFixed(1)}px rgba(255,154,60,.55))`;
    });
    const ca = spring(lt - 0.76, 0.55, 18);
    fx(s.call, clamp((lt - 0.76) / 0.06) * (1 - oCubic(ex)), 0, `translateY(${((1 - ca) * 20).toFixed(1)}px) scale(${(0.85 + 0.15 * ca).toFixed(3)})`);
  },
});
