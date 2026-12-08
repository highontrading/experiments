// Nine Grid: hairlines cut the frame into a 3x3 grid, the panes part like a contact sheet and each one pushes in on its own detail, then everything closes seamlessly back to the shot.
FX.def("rd_nine-grid", {
  name: "Nine Grid", cat: "frame",
  desc: "Ivory hairlines slice the shot into a 3x3 grid, the nine panes part on thin oxblood gutters and each one pushes in on its own detail at its own pace (face, hands, chain, shoulders), then they glide shut back into one seamless frame.",
  use: "Outfit breakdowns, detail-heavy looks and rhythmic beat drops: show the whole and the details in one move.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -19], ["pv-tick", 0.06, -21, -0.4], ["pv-tick", 0.1, -21, 0.4], ["pv-glass", 0.18, -19], ["pv-pop2", 0.32, -22], ["pv-whip", 0.98, -20]],
  setup(L) {
    const bg = el("div", "abs", L.OV);
    bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#14030" + "6;";
    // per tile: [zoom, target point (frame px) that ends up centred in the pane, delay]; each pane becomes its own close-up
    const Z = [
      [2.0, 500, 440, 0.10], [1.25, 540, 470, 0.00], [2.6, 590, 440, 0.12],
      [1.6, 380, 900, 0.06], [1.15, 540, 880, 0.03], [1.8, 700, 900, 0.08],
      [2.0, 400, 1300, 0.14], [1.3, 560, 1500, 0.05], [2.4, 660, 1280, 0.16]];
    const tiles = Z.map((z, i) => {
      const c = i % 3, r = Math.floor(i / 3);
      const t = el("div", "abs", L.OV);
      t.style.cssText = `left:${c * 360}px;top:${r * 640}px;width:360px;height:640px;overflow:hidden;transform-origin:50% 50%;`;
      // focal point f so that the target lands in the pane centre C at full zoom: f = (P z - C) / (z - 1)
      const Cx = c * 360 + 180, Cy = r * 640 + 320, fxp = (z[1] * z[0] - Cx) / (z[0] - 1), fyp = (z[2] * z[0] - Cy) / (z[0] - 1);
      const inner = el("div", "abs", t);
      inner.style.cssText = `left:${-c * 360}px;top:${-r * 640}px;width:1080px;height:1920px;transform-origin:${fxp.toFixed(1)}px ${fyp.toFixed(1)}px;`;
      const n = el("div", "abs", t);
      n.style.cssText = `left:14px;top:${r === 0 ? 352 : 14}px;padding:7px 8px 7px 11px;border-radius:999px;background:rgba(20,0,4,.42);font:500 20px/1 var(--mono);letter-spacing:.18em;color:var(--ivory);`;
      n.textContent = String(i + 1).padStart(2, "0");
      const hl = el("div", "abs", t);
      hl.style.cssText = "inset:0;box-shadow:inset 0 0 0 1px rgba(242,237,227,.28);";
      return { t, inner, n, hl, z, c, r };
    });
    tiles[1].n.style.color = "var(--champagne)";
    const lines = [0, 1, 2, 3].map(i => { const d = el("div", "abs", L.OV);
      d.style.cssText = i < 2 ? `left:${360 * (i + 1)}px;top:0;width:1.5px;height:1920px;margin-left:-0.75px;background:var(--ivory);transform-origin:50% 50%;`
        : `left:0;top:${640 * (i - 1)}px;width:1080px;height:1.5px;margin-top:-0.75px;background:var(--ivory);transform-origin:50% 50%;`;
      return d; });
    return { bg, tiles, lines };
  },
  frame(k, L, s) {
    // 1) hairlines draw out from the centre
    const lp = oExpo(clamp(k.lt / 0.16));
    const ex = k.out(0.24, ioCubic);
    const open = oCubic(clamp((k.lt - 0.1) / 0.2)) * (1 - ex);
    s.lines.forEach((d, i) => fx(d, (1 - open) * 0.9 * clamp(k.lt / 0.04) * (1 - ex), 0, i < 2 ? `scaleY(${lp.toFixed(4)})` : `scaleX(${lp.toFixed(4)})`));
    fx(s.bg, k.lt > 0 ? 1 : 0);
    // 2) panes part on gutters and each pushes in on its own detail
    s.tiles.forEach(T => {
      L.frameEl(T.inner);
      const [zm, , , dl] = T.z;
      const zp = spring(k.lt - 0.16 - dl, 0.8, 11) * (1 - ex);
      const sc = 1 + (zm - 1) * zp;
      T.inner.style.transform = `scale(${sc.toFixed(4)})`;
      const ts = 1 - 0.034 * open;   // tile shrinks a little -> gutters
      const dx = (T.c - 1) * 6 * open, dy = (T.r - 1) * 6 * open;
      T.t.style.transform = `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${ts.toFixed(4)})`;
      T.t.style.borderRadius = (8 * open).toFixed(1) + "px";
      T.t.style.boxShadow = open > 0.01 ? `0 18px 40px rgba(20,0,4,${(0.5 * open).toFixed(3)})` : "none";
      T.t.style.opacity = k.lt > 0 ? 1 : 0;
      const na = clamp((k.lt - 0.3 - dl) / 0.2) * (1 - k.out(0.3, iCubic));
      fx(T.n, oCubic(na), 0, `translateY(${((1 - oExpo(na)) * 8).toFixed(1)}px)`);
      fx(T.hl, open * 0.9);
    });
    // the close-ups own the top row while the grid is open; the title comes back as it closes
    L.hud(open > 0.3 ? "min" : "full");
  },
});
