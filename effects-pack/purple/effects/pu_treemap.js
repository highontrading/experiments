// Treemap: one block for the whole outfit splits, cut by cut, into nested rectangles sized by their share of the cost.
FX.def("pu_treemap", {
  name: "Treemap", cat: "data",
  desc: "A single block labelled with the total splits cut by cut into nested tiles (pearl, lilac, violet, plum and one saffron) sized by each item's share, with percentages counting up as each tile is carved off.",
  use: "Breakdowns and 'where it all goes' moments: budgets, time, ingredients, audience split, any parts-of-a-whole stat.",
  needs: [],
  params: { total: "$1,240", items: "Sneakers 38, Tee 24, Trousers 21, Shades 11, Chain 6" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-pop", 0.22, -18, -0.3], ["pv-pop2", 0.36, -18, 0.2], ["pv-pop3", 0.5, -18, -0.1], ["pv-pop", 0.64, -17, 0.3], ["pv-tick2", 0.8, -19], ["pv-whoosh", 0.97, -24]],
  setup(L) {
    const X0 = 118, Y0 = 1172, PW = 844, PH = 350;
    const head = el("div", "abs", L.OV);
    head.style.cssText = `left:${X0 + 10}px;top:${Y0 - 92}px;width:${PW - 20}px;height:76px;display:flex;justify-content:space-between;align-items:flex-end;`;
    head.innerHTML = `<div style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted);padding-bottom:10px">THE FIT <span style="color:var(--faint)">·</span> COST SPLIT</div>
      <div style="display:flex;align-items:baseline;gap:14px"><span style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">TOTAL</span><span style="font:400 72px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">$1,240</span></div>`;
    const base = el("div", "abs", L.OV);
    base.style.cssText = `left:${X0 - 14}px;top:${Y0 - 104}px;width:${PW + 28}px;height:${PH + 118}px;border-radius:32px;background:linear-gradient(180deg,rgba(34,27,69,.62),rgba(17,12,40,.7));border:1px solid var(--hair);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:var(--shadow);`;
    const wrap = el("div", "abs", L.OV); wrap.style.cssText = `left:${X0}px;top:${Y0}px;width:${PW}px;height:${PH}px;`;
    const D = [
      { n: "Sneakers", v: 38, bg: "linear-gradient(160deg,#FBF8FE,#E4DCF4)", fg: "#0D0A1C", sub: "rgba(13,10,28,.55)" },
      { n: "Tee", v: 24, bg: "linear-gradient(160deg,#C9BBF6,#A895EC)", fg: "#0D0A1C", sub: "rgba(13,10,28,.55)" },
      { n: "Trousers", v: 21, bg: "linear-gradient(160deg,#7D6AE0,#5B48C4)", fg: "#F5F1FA", sub: "rgba(245,241,250,.62)" },
      { n: "Shades", v: 11, bg: "linear-gradient(160deg,#2B2356,#1B1540)", fg: "#F5F1FA", sub: "rgba(245,241,250,.58)" },
      { n: "Chain", v: 6, bg: "linear-gradient(160deg,#FFC56E,#F5A532)", fg: "#0D0A1C", sub: "rgba(13,10,28,.6)" },
    ];
    // the remainder block before each cut
    const rest = { n: "", v: 100, bg: "linear-gradient(160deg,#2A2154,#191338)", fg: "#F5F1FA", sub: "rgba(245,241,250,.55)" };
    const mk = (d) => { const t = el("div", "abs", wrap);
      t.style.cssText = `border-radius:16px;background:${d.bg};box-shadow:inset 0 1px 0 rgba(255,255,255,.22), 0 10px 26px rgba(8,4,28,.35);overflow:hidden;`;
      t.innerHTML = `<div class="nm" style="position:absolute;left:20px;top:16px;font:500 20px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:${d.sub};white-space:nowrap"></div>
        <div class="pc" style="position:absolute;left:18px;bottom:6px;font:400 64px/1.1 var(--serif);color:${d.fg};letter-spacing:-.01em;white-space:nowrap"></div>`;
      return { t, nm: t.querySelector(".nm"), pc: t.querySelector(".pc"), d }; };
    L.OV.appendChild(head);
    const tiles = D.map(mk), rem = mk(rest);
    wrap.insertBefore(rem.t, wrap.firstChild);
    return { head, base, wrap, tiles, rem, PW, PH };
  },
  frame(k, L, s) {
    const lt = k.lt, PW = s.PW, PH = s.PH;
    const cuts = [0.22, 0.36, 0.5, 0.64];   // carve times
    const g = (i) => oExpo(clamp((lt - cuts[i]) / 0.22));
    // remaining share before each cut: 100, 62, 38, 17
    const remV = [100, 62, 38, 17];
    // split directions: 0 vertical (child takes the left), 1 horizontal (child takes the top)
    const dir = [0, 1, 0, 1];
    let R = { x: 0, y: 0, w: PW, h: PH };
    const rects = [];
    for (let i = 0; i < 4; i++) {
      const f = s.tiles[i].d.v / remV[i], p = g(i);
      const fr = lerp(1, f, p);                       // child starts as the whole block and shrinks to its share
      const C = dir[i] === 0 ? { x: R.x, y: R.y, w: R.w * fr, h: R.h } : { x: R.x, y: R.y, w: R.w, h: R.h * fr };
      const N = dir[i] === 0 ? { x: R.x + C.w, y: R.y, w: R.w - C.w, h: R.h } : { x: R.x, y: R.y + C.h, w: R.w, h: R.h - C.h };
      rects.push({ C, p, on: lt >= cuts[i] });
      if (lt < cuts[i]) { rects.length = i; break; }
      R = N;
    }
    const gap = 5;
    const place = (o, r, op) => { o.t.style.display = op > 0.001 && r.w > 2 * gap && r.h > 2 * gap ? "block" : "none";
      o.t.style.left = (r.x + gap).toFixed(1) + "px"; o.t.style.top = (r.y + gap).toFixed(1) + "px";
      o.t.style.width = Math.max(0, r.w - 2 * gap).toFixed(1) + "px"; o.t.style.height = Math.max(0, r.h - 2 * gap).toFixed(1) + "px"; };
    // tiles carved so far
    s.tiles.forEach((o, i) => {
      if (i < 4) { const rr = rects[i]; if (!rr) { o.t.style.display = "none"; return; } place(o, rr.C, 1); }
      else { if (rects.length < 4) { o.t.style.display = "none"; return; } place(o, R, 1); }
      const w = parseFloat(o.t.style.width), h = parseFloat(o.t.style.height);
      const born = i < 4 ? cuts[i] : cuts[3];
      const cnt = oCubic(clamp((lt - born) / 0.3));
      txt(o.nm, o.d.n); txt(o.pc, Math.round(o.d.v * cnt) + "%");
      const small = h < 120;
      const fs = clamp(Math.min(w / 3.2, h / 1.9), 40, 92);
      o.pc.style.fontSize = (small ? 46 : fs).toFixed(0) + "px";
      o.pc.style.left = small ? "auto" : "18px"; o.pc.style.right = small ? "18px" : "auto";
      o.pc.style.bottom = small ? "10px" : "6px";
      o.nm.style.top = small ? (h / 2 - 12).toFixed(0) + "px" : "16px";
      const la = clamp((lt - born - 0.06) / 0.16);
      o.nm.style.opacity = la.toFixed(3); o.pc.style.opacity = la.toFixed(3);
      o.pc.style.transform = `translateY(${((1 - oCubic(la)) * 12).toFixed(1)}px)`;
    });
    // remainder block (the uncarved whole) shows the running remainder
    if (rects.length < 4) { place(s.rem, R, 1); txt(s.rem.nm, rects.length === 0 ? "The whole fit" : "Rest"); txt(s.rem.pc, remV[rects.length] + "%");
      s.rem.pc.style.fontSize = (rects.length === 0 ? 92 : clamp(Math.min(R.w / 3.2, R.h / 1.9), 40, 92)).toFixed(0) + "px"; s.rem.nm.style.opacity = 1; s.rem.pc.style.opacity = 1; }
    else s.rem.t.style.display = "none";
    // entry / exit for the whole panel
    const sp = spring(lt, 0.7, 15), out = k.out(0.2, iCubic);
    const op = Math.min(clamp(lt / 0.1), 1 - out);
    fx(s.wrap, op, (1 - clamp(sp * 1.3)) * 8 + out * 10, `translateY(${((1 - sp) * 110 + out * 90).toFixed(1)}px) scale(${(0.95 + 0.05 * sp).toFixed(4)})`);
    fx(s.base, op, 0, `translateY(${((1 - sp) * 110 + out * 90).toFixed(1)}px) scale(${(0.95 + 0.05 * sp).toFixed(4)})`);
    s.wrap.style.transformOrigin = s.base.style.transformOrigin = "50% 100%";
    fx(s.head, op * clamp((lt - 0.08) / 0.14), 0, `translateY(${((1 - sp) * 110 + out * 90).toFixed(1)}px)`);
    // largest tile lifts once the map is complete
    const lift = spring(lt - 0.82, 0.6, 18) * (lt > 0.82 ? 1 : 0) * (1 - out);
    const t0 = s.tiles[0].t; if (t0.style.display !== "none") {
      t0.style.transform = `translateY(${(-8 * lift).toFixed(1)}px) scale(${(1 + 0.02 * lift).toFixed(4)})`;
      t0.style.boxShadow = `inset 0 1px 0 rgba(255,255,255,.22), 0 ${(10 + 20 * lift).toFixed(0)}px ${(26 + 30 * lift).toFixed(0)}px rgba(8,4,28,${(0.35 + 0.2 * lift).toFixed(2)})`; }
  },
});
