// Reel Cascade: a waterfall of vertical reel thumbnails tumbles down through 3D space behind him, layered in depth
// (far cards small, dim and soft; two huge out-of-focus cards sweep past in the foreground), then clears.
FX.def("reel-cascade", {
  name: "Reel Cascade", cat: "frame",
  desc: "A waterfall of vertical reel thumbnails tumbles through 3D space behind the speaker, layered in depth with soft far cards and huge out-of-focus foreground cards sweeping past.",
  use: "Content volume, 'I post every day', back-catalogue or viral-run moments: show the feed raining down.",
  needs: ["cut", "plate"],
  params: { count: 24 },   // number of falling thumbnails (1-60)
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17, -0.2], ["pv-swipe", 0.12, -21, 0.4], ["pv-swipe", 0.3, -22, -0.4], ["pv-shimmer", 0.2, -22], ["pv-whoosh", 0.5, -21, 0.3]],
  setup(L) {
    L.IB.style.isolation = "isolate";
    const r = rng(5150), N = Math.round(clamp(+this.params.count || 0, 1, 60));
    const mkCard = (parent, i, big) => { const c = el("div", "abs", parent);
      c.style.cssText = `left:-110px;top:-196px;width:220px;height:392px;border-radius:20px;overflow:hidden;background:#111;border:1px solid rgba(242,237,227,.28);box-shadow:0 30px 60px rgba(0,0,0,.6);backface-visibility:visible;`;
      const img = el("div", "abs", c); const zm = 1 + (i * 37 % 5) * 0.35;
      img.style.cssText = `left:0;top:0;width:220px;height:392px;transform-origin:50% 24%;transform:scale(${zm.toFixed(2)});`;
      const g = el("div", "abs", c); g.style.cssText = "left:0;right:0;bottom:0;height:130px;background:linear-gradient(0deg,rgba(0,0,0,.75),transparent);";
      const ui = el("div", "abs", c); ui.style.cssText = "left:16px;right:16px;bottom:16px;display:flex;align-items:center;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.06em;color:var(--ivory);";
      const views = ["1.2M", "804K", "3.1M", "96K", "12.4M", "450K", "2.2M"][i % 7];
      ui.innerHTML = `<span style="display:flex;align-items:center;gap:8px"><svg width="16" height="18" viewBox="0 0 16 18"><path d="M2 1.5v15L14.5 9z" fill="#F2EDE3"/></svg>${views}</span>`;
      if (i === 7) { const b = el("div", "abs", c); b.style.cssText = "left:0;bottom:0;height:5px;width:62%;background:var(--ember);"; }
      return { c, img }; };
    const cards = [...Array(N)].map((_, i) => {
      const z = r();                                     // 0 far .. 1 near
      return { ...mkCard(L.IB, i), z, x: 70 + r() * 940, t: (i / N) * 1.3 - 0.95 + r() * 0.05, f: Math.floor(r() * 340),
        rx: (r() - .5) * 2, ry: (r() - .5) * 2, rz: (r() - .5) * 2, v: 0.8 + r() * 0.5 };
    });
    // two foreground cards (huge, defocused) that sweep past the frame edges, never over his face
    const fg = [[70, -0.1, 40], [1010, 0.3, 300]].map(([x, t, f], i) => ({ ...mkCard(L.IF, 30 + i), x, t, f, z: 1.6, rx: .6, ry: -.4 + i, rz: i ? .7 : -.7, v: 1.1 }));
    return { cards, fg };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const env = k.env(0.15, 0.22);
    // the room falls back a touch so the cascade has depth
    L.video({ hide: true });
    L.plate(true, `brightness(${(1 - 0.35 * env).toFixed(3)}) blur(${(3 * env).toFixed(2)}px)`);
    if (env < 0.001) { L.video({ hide: false }); L.plate(false); }
    const out = iCubic(clamp((lt - (d - 0.22)) / 0.22));
    const place = (cd, isFg) => {
      const a = lt - cd.t;
      if (a < 0) { vis(cd.c, false); return; }
      const depth = isFg ? cd.z : 0.5 + cd.z * 0.65;     // scale
      const g = 900 * depth, v0 = 1250 * depth * cd.v;
      const y = -280 + v0 * a + 0.5 * g * a * a;
      if (y > 2400) { vis(cd.c, false); return; }
      vis(cd.c, true);
      L.frameEl(cd.img, cd.f);
      const tum = a * 1.1;
      const tf = `translate3d(${cd.x.toFixed(1)}px,${y.toFixed(1)}px,0) perspective(1400px) rotateX(${(14 + cd.rx * 32 * tum).toFixed(2)}deg) rotateY(${(cd.ry * 34 * tum).toFixed(2)}deg) rotateZ(${(cd.rz * 26 + cd.rz * 30 * tum).toFixed(2)}deg) scale(${depth.toFixed(3)})`;
      cd.c.style.transform = tf;
      const blur = isFg ? 9 : (1 - cd.z) * 3.2 + out * 6 + (1 - clamp(lt / 0.12)) * 8;
      cd.c.style.filter = `brightness(${(isFg ? 0.75 : 0.45 + 0.55 * cd.z).toFixed(3)})` + (blur > 0.1 ? ` blur(${blur.toFixed(2)}px)` : "");
      cd.c.style.opacity = (clamp(lt / 0.1) * (1 - out)).toFixed(3);
      cd.c.style.zIndex = String(Math.round(cd.z * 100));
    };
    s.cards.forEach(c => place(c, false));
    s.fg.forEach(c => place(c, true));
  },
});
