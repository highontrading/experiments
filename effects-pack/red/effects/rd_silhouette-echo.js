// Silhouette Echo: hairline contours of his exact outline peel off his body and ripple outward across the crimson wall like rings in water.
(() => {
  const ID = "rd_silhouette-echo";
  // the contours are traced from the cut-out on a canvas inside frame(): decode the window's cut-out frames before rendering starts
  const it = ((window.CFG && CFG.reel && CFG.reel.items) || []).find(x => x.id === ID);
  const IMGS = {};
  if (it) {
    const f0 = Math.max(0, Math.floor((it.t0 - 0.1) * CFG.srcFps)), f1 = Math.min(CFG.srcN - 1, Math.ceil((it.t1 + 0.2) * CFG.srcFps));
    const ps = [];
    for (let f = f0; f <= f1; f++) { const im = new Image(); im.src = cutUrl(f); IMGS[f] = im; ps.push(im.decode().catch(() => {})); }
    const prev = window.ready; window.ready = Promise.resolve(prev).then(() => Promise.all(ps));
  }
  const N = 5, GAP = 0.12, LIFE = 0.62;

  FX.def(ID, {
    name: "Silhouette Echo", cat: "person",
    desc: "Hairline contours traced from his exact outline peel off his body one after another and ripple outward across the crimson wall, thinning and fading like rings in still water, the first one in champagne.",
    use: "Presence, impact and 'the room feels it' beats: a quiet aura for an entrance, a statement or a drop.",
    needs: ["cut", "head"],
    params: { rings: N },
    pre: 0.02, post: 0.1,
    sfx: [["pv-glow", 0.0, -19], ["pv-shimmer", 0.04, -22], ["pv-tick2", 0.14, -24, -0.3], ["pv-tick2", 0.26, -25, 0.3], ["pv-tick2", 0.38, -26, -0.2], ["pv-pad", 0.1, -26]],
    setup(L) {
      const T = document.createElement("canvas"); T.width = 1080; T.height = 1920;
      const g = T.getContext("2d");
      const fade = g.createLinearGradient(0, 300, 0, 520); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)");
      return { T, g, fade };
    },
    frame(k, L, s) {
      const im = IMGS[k.ft];
      if (!im || !im.naturalWidth) return;
      L.need(im.src);
      L.cut(true);
      // the wall settles a little darker so hairlines read like silver point on lacquer
      const dim = k.env(0.18, 0.3);
      L.video({ filter: `brightness(${(1 - 0.14 * dim).toFixed(3)})` });
      L.cut(true, { filter: `brightness(${(1 / (1 - 0.14 * dim)).toFixed(3)})` });
      const [hx] = k.head, px = hx, py = 980;    // ripple centre: his torso
      const g = s.g, cb = L.cb;
      for (let i = N - 1; i >= 0; i--) {
        const age = k.lt - 0.02 - i * GAP;
        if (age <= 0 || age > LIFE) continue;
        const u = age / LIFE, e = oCubic(u);
        const sc = 1 + 0.025 + 0.55 * e;                     // starts just off his edge, grows outward
        const lw = 2.2 / Math.sqrt(sc);                     // hairline, slightly finer as it travels
        const op = Math.min(1, age / 0.06) * (1 - u) ** 1.35 * (i === 0 ? 1 : 0.85 - i * 0.06);
        // ring = dilated silhouette minus the silhouette, at this scale
        g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 1080, 1920);
        g.setTransform(sc, 0, 0, sc, px - px * sc, py - py * sc);
        const d = lw / sc;
        for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; g.drawImage(im, Math.cos(t) * d, Math.sin(t) * d, 1080, 1920); }
        g.globalCompositeOperation = "destination-out";
        g.drawImage(im, 0, 0, 1080, 1920);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = i === 0 ? "#E6CF9F" : "#F2EDE3";
        g.fillRect(0, 0, 1080, 1920);
        // feather the contours out before they reach the title area at the top
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = s.fade; g.fillRect(0, 0, 1080, 520);
        g.globalCompositeOperation = "source-over";
        cb.globalAlpha = clamp(op);
        cb.drawImage(s.T, 0, 0);
      }
      cb.globalAlpha = 1;
      // a breath of camera push as the echoes leave him
      L.cam({ s: 1 + 0.018 * ioSine(clamp(k.lt / 0.7)) * (1 - k.out(0.35, ioCubic)), ox: px, oy: 900 });
    },
  });
})();
