// Tile Flip: the frame breaks into a grid of tiles that flip over in a diagonal wave to a violet print of the shot, then flip home.
FX.def("pu_tile-flip", {
  name: "Tile Flip", cat: "frame",
  desc: "The whole frame breaks into a grid of 60 tiles that turn over in a diagonal wave, revealing a violet ink print of the same shot on their backs, then ripple back to the live picture.",
  use: "Transitions, section changes and 'switch it up' beats; strong on a cut to a new look.",
  needs: [],
  params: { cols: 6, rows: 10 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -17, -0.3], ["pv-tick", 0.06, -22, -0.4], ["pv-tick2", 0.14, -22, 0], ["pv-tick", 0.22, -22, 0.4], ["pv-pop", 0.36, -20], ["pv-swipe", 0.56, -19, 0.3], ["pv-tick2", 0.7, -22], ["pv-thump", 0.98, -16]],
  setup(L) {
    const C = 6, R = 10, tw = 1080 / C, th = 1920 / R;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "inset:0;background:radial-gradient(80% 60% at 50% 40%,#231B52,#0F0B24);";
    const tiles = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const o = el("div", "abs", root);
      o.style.cssText = `left:${c * tw}px;top:${r * th}px;width:${tw}px;height:${th}px;perspective:1100px;`;
      const inn = el("div", "abs", o);
      inn.style.cssText = "inset:0;transform-style:preserve-3d;";
      const bgcss = `background-size:1080px 1920px;background-position:${-c * tw}px ${-r * th}px;`;
      const fr = el("div", "abs", inn);
      fr.style.cssText = "inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;" + bgcss;
      const bkw = el("div", "abs", inn);
      bkw.style.cssText = "inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotate3d(1,-1,0,180deg);isolation:isolate;overflow:hidden;";
      const bk = el("div", "abs", bkw); bk.style.cssText = "inset:0;filter:grayscale(1) contrast(1.35) brightness(1.3);" + bgcss;
      const tint = el("div", "abs", bkw); tint.style.cssText = "inset:0;background:#7566B8;mix-blend-mode:color;";
      const lift = el("div", "abs", bkw); lift.style.cssText = "inset:0;background:#1B1446;mix-blend-mode:lighten;";
      const sh = el("div", "abs", inn); sh.style.cssText = "inset:0;pointer-events:none;backface-visibility:hidden;";
      const rim = el("div", "abs", bkw); rim.style.cssText = "inset:0;box-shadow:inset 0 0 0 1px rgba(245,241,250,.22);";
      tiles.push({ o, inn, fr, bk, sh, c, r });
    }
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = `left:72px;top:1470px;display:flex;align-items:center;gap:14px;padding:14px 24px 14px 20px;border-radius:999px;white-space:nowrap;
      background:rgba(22,16,52,.6);border:1px solid var(--hair);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
      font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);box-shadow:var(--shadow-sm)`;
    tag.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.8)"></span>6 × 10 <span style="color:var(--lilac)">· WAVE 45°</span>`;
    return { root, tiles, tag, C, R };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const on = lt >= 0 && lt < k.d;
    vis(s.root, on);
    if (!on) { s.tag.style.opacity = 0; return; }
    const url = L.srcUrl(k.ft); L.need(url);
    const bgi = `url("${url}")`;
    const D = s.C - 1 + s.R - 1;
    for (const t of s.tiles) {
      if (t.u !== url) { t.fr.style.backgroundImage = bgi; t.bk.style.backgroundImage = bgi; t.u = url; }
      const d = (t.c + t.r) / D;
      const a1 = oBack(clamp((lt - 0.02 - d * 0.26) / 0.3), 1.3);
      const a2 = oBack(clamp((lt - 0.46 - d * 0.2) / 0.28), 1.3);
      const ang = 180 * (a1 + a2);
      const sn = Math.abs(Math.sin(ang * Math.PI / 180));
      const sc = 1 - 0.12 * sn;
      t.inn.style.transform = (Math.abs(ang - 360) < 0.3 || ang < 0.01) ? "none" : `scale(${sc.toFixed(4)}) rotate3d(1,-1,0,${ang.toFixed(2)}deg)`;
      t.sh.style.background = sn > 0.01 ? `linear-gradient(135deg,rgba(245,241,250,${(0.18 * sn).toFixed(3)}),rgba(13,10,40,${(0.38 * sn).toFixed(3)}))` : "none";
      t.sh.style.transform = ang % 360 > 90 && ang % 360 < 270 ? "rotate3d(1,-1,0,180deg)" : "none";
    }
    const tp = Math.min(oCubic(clamp((lt - 0.22) / 0.25)), 1 - iCubic(clamp((lt - (k.d - 0.22)) / 0.16)));
    fx(s.tag, tp, 0, `translateY(${((1 - tp) * 18).toFixed(1)}px)`);
  },
});
