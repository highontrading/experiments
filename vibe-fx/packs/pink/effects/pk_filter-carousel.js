// Filter Carousel: an in-camera filter strip rises at the bottom; each swipe snaps a new round preview into the
// capture ring and the whole shot re-grades to match, then the strip drops away and the grade returns to clean.
FX.def("pk_filter-carousel", {
  name: "Filter Carousel", cat: "ui",
  desc: "A camera-app filter carousel rises under him; three swipes snap Rosé, Champagne and Claret into the capture ring and the live shot re-grades with each one before snapping back to clean.",
  use: "Editing, colour-grade and 'which version?' beats: show a look change the way people actually try them on their phone.",
  needs: [],
  params: { filters: "Original|Rosé|Champagne|Claret|Velvet" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-tick", 0.3, -20, 0.3], ["pv-tick2", 0.56, -20, 0.1], ["pv-tick", 0.82, -19, -0.1], ["pv-pop3", 0.86, -22], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const names = this.params.filters.split("|");
    // [brightness, contrast, saturate, sepia, hue-rotate deg]
    const G = [[1, 1, 1, 0, 0], [1.05, 0.95, 1.12, 0.1, -7], [1.07, 0.9, 0.82, 0.34, -2], [0.88, 1.18, 1.12, 0.26, -10], [0.97, 1.16, 0.7, 0.08, 0]];
    const gs = (g) => `brightness(${g[0].toFixed(3)}) contrast(${g[1].toFixed(3)}) saturate(${g[2].toFixed(3)}) sepia(${g[3].toFixed(3)}) hue-rotate(${g[4].toFixed(2)}deg)`;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:1300px;width:1080px;height:260px;";
    // soft wine floor-glow behind the strip so it sits on the shot
    const scrim = el("div", "abs", root);
    scrim.style.cssText = "left:-40px;top:40px;width:1160px;height:220px;background:radial-gradient(60% 55% at 50% 60%,rgba(74,14,32,.28),rgba(74,14,32,0) 75%);";
    const strip = el("div", "abs", root);
    strip.style.cssText = "left:0;top:0;width:1080px;height:260px;";
    const SP = 158, D = 112;
    const thumbs = names.map((n, i) => {
      const c = el("div", "abs", strip);
      c.style.cssText = `left:${540 - D / 2 + i * SP}px;top:${150 - D / 2}px;width:${D}px;height:${D}px;border-radius:50%;overflow:hidden;` +
        `box-shadow:0 10px 24px rgba(110,26,49,.28), inset 0 0 0 2px rgba(255,247,240,.85);background:#d9a0a8;`;
      const img = el("div", "abs", c);
      const sc = D / 430;   // crop: head & shoulders
      img.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:translate(${(-325 * sc).toFixed(2)}px,${(-300 * sc).toFixed(2)}px) scale(${sc.toFixed(4)});filter:${gs(G[i])};`;
      const rim = el("div", "abs", c);
      rim.style.cssText = "inset:0;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,247,240,.9), inset 0 -10px 18px rgba(74,14,32,.18);";
      return { c, img };
    });
    // the fixed capture ring
    const ring = el("div", "abs", root);
    ring.style.cssText = `left:${540 - 82}px;top:${150 - 82}px;width:164px;height:164px;border-radius:50%;border:7px solid #FFF7F0;` +
      `box-shadow:0 14px 34px rgba(110,26,49,.32), inset 0 0 0 1px rgba(110,26,49,.12);`;
    const rec = el("div", "abs", ring);
    rec.style.cssText = "right:6px;top:6px;width:16px;height:16px;border-radius:50%;background:var(--ember);box-shadow:0 0 0 4px #FFF7F0;";
    // filter name pill above the ring
    const pill = el("div", "abs pill", root);
    pill.style.cssText += ";left:540px;top:-24px;height:72px;padding:0 30px;width:290px;justify-content:center;overflow:hidden;background:linear-gradient(180deg,#FFFBF7,#F8ECE5);border:1px solid rgba(255,255,255,.9);backdrop-filter:none;-webkit-backdrop-filter:none;";
    const nm = names.map(n => { const d = el("div", "abs", pill);
      d.style.cssText = "left:0;right:0;top:0;height:72px;display:flex;align-items:center;justify-content:center;gap:12px;white-space:nowrap;";
      d.innerHTML = `<span style="font:italic 400 44px/1 var(--serif);color:var(--wine)">${n}</span>`; return d; });
    const cap = el("div", "abs label", root);
    cap.style.cssText += ";left:0;width:1080px;top:246px;text-align:center;font-size:20px;color:var(--cream);letter-spacing:.3em;text-shadow:0 2px 12px rgba(74,14,32,.5);";
    return { G, gs, root, scrim, strip, thumbs, ring, pill, nm, cap, SP, names };
  },
  frame(k, L, s) {
    const lt = k.lt, n = s.names.length;
    // three swipes, each a quick eased snap
    const sw = (t0) => ioQuint(clamp((lt - t0) / 0.2));
    let pos = sw(0.26) + sw(0.52) + sw(0.78);
    const ex = k.out(0.22, iCubic);
    // grade: continuous blend between neighbouring looks, eased back to clean on exit
    const i0 = Math.floor(pos), i1 = Math.min(n - 1, i0 + 1), f = pos - i0;
    let g = mix(s.G[i0], s.G[i1], f);
    g = mix(g, s.G[0], ex);
    const neutral = g.every((v, j) => Math.abs(v - s.G[0][j]) < 1e-4);
    L.video({ filter: neutral ? "" : s.gs(g) });
    // strip rises on a spring, drops on exit
    const up = spring(lt - 0.0, 0.72, 15);
    const y = (1 - up) * 260 + ex * 300;
    fx(s.root, clamp(up * 2) * (1 - ex), 0, `translateY(${y.toFixed(1)}px)`);
    s.strip.style.transform = `translateX(${(-pos * s.SP).toFixed(1)}px)`;
    s.thumbs.forEach((t, i) => {
      L.frameEl(t.img);
      const dd = Math.abs(i - pos);
      const sc = lerp(1.32, 0.86, clamp(dd)) * (1 - 0.06 * clamp(dd - 1));
      t.c.style.transform = `scale(${sc.toFixed(4)})`;
      t.c.style.opacity = clamp(1.25 - 0.32 * dd).toFixed(3);
    });
    // name pill: each name slides through as its filter passes the ring
    const pIn = oBack(clamp((lt - 0.08) / 0.3), 1.4);
    s.pill.style.transform = `translate(-50%,0) scale(${(0.7 + 0.3 * pIn).toFixed(4)})`;
    s.pill.style.opacity = clamp(pIn * 1.5).toFixed(3);
    s.nm.forEach((d, i) => {
      const dd = i - pos;
      d.style.opacity = clamp(1 - Math.abs(dd) * 2.2).toFixed(3);
      d.style.transform = `translateX(${(dd * 120).toFixed(1)}px)`;
    });
    const ca = clamp((lt - 0.2) / 0.3);
    fx(s.cap, oCubic(ca), 0);
    txt(s.cap, `${String(Math.round(pos) + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}   ·   SWIPE FOR LOOKS`);
  },
});
