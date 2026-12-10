// Post Wall: a wall of post tiles (thumbnails pulled from the footage) builds outward behind him in a wave,
// slowly scrolling, while a big serif counter runs up to the total. One tile is the fresh ember-tagged post.
FX.def("post-wall", {
  name: "Post Wall", cat: "ui",
  desc: "A grid of post thumbnails cut from the footage ripples into place behind the speaker and keeps scrolling, while a large serif counter races to the total posts.",
  use: "Consistency, volume and growth claims: '300 posts later', content libraries, portfolio moments.",
  needs: ["cut"],
  params: { total: 1284, label: "POSTS PUBLISHED", weekLabel: "THIS WEEK", week: "+38" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-pop", 0.06, -22, -0.4], ["pv-pop2", 0.12, -22, 0.4], ["pv-pop3", 0.18, -22, -0.2], ["pv-tick", 0.3, -22], ["pv-tick2", 0.5, -22], ["pv-chime", 0.78, -16], ["pv-swipe", 1.0, -19]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const wall = el("div", "abs", L.IB);
    wall.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2200px;";
    const grid = el("div", "abs", wall);
    grid.style.cssText = "left:-34px;top:-150px;width:1148px;height:2500px;transform-origin:50% 40%;";
    const TW = 272, TH = 340, G = 20, C = 4, Rw = 7, r = rng(808);
    const tiles = [];
    for (let row = 0; row < Rw; row++) for (let col = 0; col < C; col++) {
      const t = el("div", "abs", grid);
      const x = col * (TW + G) + (row % 2 ? 0 : 0), y = row * (TH + G);
      t.style.cssText = `left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;border-radius:14px;overflow:hidden;background:#151517;box-shadow:0 18px 40px rgba(0,0,0,.5);border:1px solid rgba(242,237,227,.12);`;
      const img = el("div", "abs", t); img.style.cssText = "inset:0;";
      const meta = el("div", "abs", t);
      meta.style.cssText = "left:14px;bottom:12px;font:500 20px var(--mono);letter-spacing:.12em;color:rgba(242,237,227,.85);text-shadow:0 1px 6px rgba(0,0,0,.6);";
      const views = (r() * 90 + 4).toFixed(1);
      meta.textContent = `▶ ${views}K`;
      const cx = x + TW / 2 - 574, cy = y + TH / 2 - 900;
      tiles.push({ t, img, f: Math.floor(r() * 340) + 10, d: Math.hypot(cx, cy * 0.75), j: r(), mirror: r() > 0.5, zoom: 0.24 + r() * 0.1 });
    }
    // the fresh post
    const hot = tiles[2 * C]; hot.t.style.border = "2px solid var(--ember)";
    const tag = el("div", "abs", hot.t);
    tag.style.cssText = "right:12px;top:12px;padding:6px 12px;border-radius:999px;background:var(--ember);font:700 20px var(--mono);letter-spacing:.14em;color:#fff;";
    tag.textContent = "NEW";
    const shade = el("div", "abs", L.IB);
    shade.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg, rgba(10,10,11,.94) 0%, rgba(10,10,11,.8) 17%, rgba(10,10,11,.25) 30%, rgba(10,10,11,.25) 55%, rgba(10,10,11,.92) 78%, #0A0A0B 100%);";
    const cnt = el("div", "abs", L.OV);
    cnt.style.cssText = "left:66px;top:1318px;font:400 220px/1 var(--serif);letter-spacing:-.035em;color:var(--ivory);white-space:nowrap;font-variant-numeric:tabular-nums;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:76px;top:1282px;font:500 24px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;";
    lab.innerHTML = esc(P.label);
    const side = el("div", "abs", L.OV);
    side.style.cssText = "right:132px;top:1470px;font:500 24px var(--mono);letter-spacing:.16em;color:var(--ivory);white-space:nowrap;text-align:right;";
    side.innerHTML = `<span style='color:var(--muted)'>${esc(P.weekLabel)}</span>&nbsp;&nbsp;${esc(P.week)}`;
    return { wall, grid, tiles, shade, cnt, lab, side, total: Math.round(+P.total) || 0, fit: 0 };
  },
  frame(k, L, s) {
    L.cut(true);
    if (!s.fit && s.cnt.offsetParent) {   // big totals / long labels shrink to fit (measured at the final value once fonts are loaded)
      s.fit = 1;
      const was = s.cnt.textContent; s.cnt.textContent = fmt(s.total); const w = s.cnt.offsetWidth; s.cnt.textContent = was;
      if (w > 600) s.cnt.style.fontSize = `${(220 * 600 / w).toFixed(1)}px`;
      const lw = s.lab.offsetWidth; if (lw > 600) s.lab.style.fontSize = `${(24 * 600 / lw).toFixed(1)}px`;
    }
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // the wall drifts upward and leans back slightly
    s.grid.style.transform = `rotateX(${(6 + 4 * (1 - k.inn(0.5, oCubic))).toFixed(2)}deg) translateY(${(-lt * 70).toFixed(1)}px)`;
    for (const T of s.tiles) {
      const st = 0.0 + T.d / 1300 * 0.24 + T.j * 0.04;
      const sp = spring(lt - st, 0.66, 15);
      const outp = iCubic(clamp((lt - (k.d - 0.27) - (1 - T.d / 1300) * 0.06) / 0.18));
      const vis1 = sp > 0.001 && outp < 0.999;
      T.t.style.display = vis1 ? "block" : "none";
      if (!vis1) continue;
      L.frameEl(T.img, T.f);
      const z = T.zoom, bw = 1080 * z * 1.6, bh = 1920 * z * 1.6;
      T.img.style.backgroundSize = `${bw.toFixed(1)}px ${bh.toFixed(1)}px`;
      T.img.style.backgroundPosition = `${(136 - 540 / 1080 * bw).toFixed(1)}px ${(-0.17 * bh).toFixed(1)}px`;
      T.img.style.transform = T.mirror ? "scaleX(-1)" : "none";
      const sc = (0.7 + 0.3 * sp) * (1 - 0.2 * outp);
      T.t.style.opacity = (clamp(sp * 2) * (1 - outp)).toFixed(3);
      T.t.style.transform = `translateY(${((1 - sp) * 40).toFixed(1)}px) scale(${sc.toFixed(4)})`;
      T.t.style.filter = sp < 0.6 ? `blur(${((0.6 - sp) * 10).toFixed(2)}px)` : "none";
    }
    s.shade.style.opacity = k.env(0.25, 0.2).toFixed(3);
    // counter
    const cp = oQuart(clamp((lt - 0.08) / 0.7));
    const n = Math.round(s.total * cp);
    txt(s.cnt, fmt(n));
    const ea = k.env(0.25, 0.2);
    fx(s.cnt, ea, (1 - ea) * 8, `translateY(${((1 - k.inn(0.35, oExpo)) * 60 + ex * 40).toFixed(1)}px)`);
    fx(s.lab, ea * 0.95, 0, `translateY(${((1 - ea) * 20).toFixed(1)}px)`);
    const sa = clamp((lt - 0.7) / 0.2);
    fx(s.side, oCubic(sa) * (1 - ex), 0, `translateX(${((1 - oExpo(sa)) * 30).toFixed(1)}px)`);
  },
});
