// Tintype: a collodion pour floods across the shot and he develops into an 1860s tintype plate (silver-brown tones,
// Petzval edge swirl, poured emulsion edges, tarnish ring, specks); a magnesium flash snaps him back to colour.
FX.def("cs_tintype", {
  name: "Tintype", cat: "person",
  desc: "A collodion pour floods across the shot and he develops into an 1860s tintype: silver-brown tones gaining density, swirling poured-emulsion edges, a faint tarnish ring and dust; then a magnesium flash snaps him back to colour.",
  use: "Throwbacks, 'old soul', heritage and history beats, or giving any portrait an antique, collectible feel.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-pad", 0.0, -22], ["pv-shimmer", 0.04, -20], ["paper", 0.1, -22], ["camera-flash", 0.9, -15], ["pv-thump", 0.92, -17]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const M = document.createElement("canvas"); M.width = 540; M.height = 960;
    const T = document.createElement("canvas"); T.width = 1080; T.height = 1920;
    const frames = {};
    for (let f = 0; f <= Math.ceil((L.item.t1 + 0.12) * 24); f++) { const im = new Image(); im.src = L.srcUrl(f); frames[f] = im; }
    const flash = el("div", "abs", L.OV); flash.style.cssText = "inset:0;background:radial-gradient(120% 90% at 60% 40%,#FFF6E6,#F4D9B0 70%,#E8B880);";
    return { cv, g: cv.getContext("2d"), M, m: M.getContext("2d"), T, t: T.getContext("2d"), frames, flash, deco: null };
  },
  // static plate dressing (edges, pour streaks, tarnish, dust) drawn once
  buildDeco(s) {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const g = c.getContext("2d"), r = rng(1861);
    // poured emulsion edge: dark japanned iron showing past a wobbly emulsion border
    g.fillStyle = "#120C08"; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = "destination-out";
    g.filter = "blur(18px)";
    g.beginPath();
    const N = 140, cx = 540, cy = 960;
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const k = 1 / Math.max(Math.abs(ca) / 500, Math.abs(sa) / 900);   // rounded-rect-ish radius
      const rr = Math.min(k, 1040) * (0.985 + 0.02 * Math.sin(a * 7 + 1.3) + 0.012 * Math.sin(a * 19));
      const x = cx + ca * rr, y = cy + sa * rr; if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.fill(); g.filter = "none"; g.globalCompositeOperation = "source-over";
    // heavy plate vignette
    const v = g.createRadialGradient(540, 860, 300, 540, 900, 1150);
    v.addColorStop(0, "rgba(18,12,8,0)"); v.addColorStop(0.6, "rgba(18,12,8,.25)"); v.addColorStop(1, "rgba(18,12,8,.85)");
    g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
    // pour streaks / comets near the edges
    for (let i = 0; i < 26; i++) {
      const side = Math.floor(r() * 4), t = r();
      let x = side === 0 ? 40 + r() * 60 : side === 1 ? 980 + r() * 60 : t * 1080, y = side < 2 ? t * 1920 : side === 2 ? 40 + r() * 60 : 1820 + r() * 60;
      g.strokeStyle = `rgba(${r() < .5 ? "230,210,180" : "30,20,12"},${(0.08 + r() * 0.16).toFixed(2)})`; g.lineWidth = 1 + r() * 4;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (r() - .5) * 160, y + (r() - .5) * 160, x + (r() - .5) * 220, y + (r() - .5) * 220, x + (r() - .5) * 260, y + (r() - .5) * 260); g.stroke();
    }
    // tarnish ring (warm amber / rose bloom just inside the edges)
    const tr = g.createRadialGradient(540, 920, 520, 540, 920, 980);
    tr.addColorStop(0, "rgba(200,140,70,0)"); tr.addColorStop(0.55, "rgba(205,140,72,.16)"); tr.addColorStop(0.75, "rgba(170,90,80,.12)"); tr.addColorStop(1, "rgba(200,140,70,0)");
    g.fillStyle = tr; g.fillRect(0, 0, 1080, 1920);
    // dust, pits and fine scratches
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < .6 ? "240,228,206" : "14,9,5"},${(0.2 + r() * 0.5).toFixed(2)})`; g.beginPath(); g.arc(r() * 1080, r() * 1920, 0.6 + r() * 2.2, 0, 7); g.fill(); }
    for (let i = 0; i < 14; i++) { const x = r() * 1080, y = r() * 1920; g.strokeStyle = `rgba(240,228,206,${(0.1 + r() * 0.2).toFixed(2)})`; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 300, y + (r() - .2) * 500); g.stroke(); }
    s.deco = c;
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const snap = 0.92;
    const fl = clamp((lt - (snap - 0.02)) / 0.02) * (1 - oCubic(clamp((lt - snap) / 0.16)));
    fx(s.flash, lt < d + 0.08 ? fl * 0.92 : 0);
    if (lt >= snap) return;
    if (!s.deco) this.buildDeco(s);
    let im = s.frames[k.ft]; if (!im) { im = new Image(); im.src = L.srcUrl(k.ft); s.frames[k.ft] = im; }
    L.need(L.srcUrl(k.ft));
    const paint = () => this.paint(k, s, im);
    if (im.complete && im.naturalWidth) paint(); else im.decode().then(paint).catch(() => {});
  },
  paint(k, s, im) {
    const lt = k.lt, g = s.g, t = s.t, m = s.m;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    // develop: pale and flat first, then gaining density
    const dev = oCubic(clamp((lt - 0.1) / 0.6));
    const push = 1 + 0.04 * ioSine(clamp(lt / 0.9));
    t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 1080, 1920);
    const tone = `grayscale(1) sepia(.5) saturate(.75) contrast(${lerp(0.75, 1.5, dev).toFixed(3)}) brightness(${lerp(1.3, 0.86, dev).toFixed(3)})`;
    // Petzval lens: soft, swirly edges around a sharp centre
    t.filter = tone + " blur(6px)";
    t.setTransform(push * 1.02, 0, 0, push * 1.02, 540 * (1 - push * 1.02), 860 * (1 - push * 1.02));
    t.drawImage(im, 0, 0, 1080, 1920);
    if (!s.S) { s.S = document.createElement("canvas"); s.S.width = 1080; s.S.height = 1920; }
    const q = s.S.getContext("2d");
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, 1080, 1920);
    q.filter = tone; q.setTransform(push, 0, 0, push, 540 * (1 - push), 860 * (1 - push)); q.drawImage(im, 0, 0, 1080, 1920);
    q.filter = "none"; q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = "destination-in";
    q.save(); q.translate(560, 980); q.scale(1, 1.55);
    const rg = q.createRadialGradient(0, 0, 200, 0, 0, 520); rg.addColorStop(0, "#000"); rg.addColorStop(1, "rgba(0,0,0,0)");
    q.fillStyle = rg; q.fillRect(-1100, -1100, 2200, 2200); q.restore();
    q.globalCompositeOperation = "source-over";
    t.filter = "none"; t.setTransform(1, 0, 0, 1, 0, 0);
    t.drawImage(s.S, 0, 0);
    t.drawImage(s.deco, 0, 0);
    // collodion pour mask: an organic front flooding from the top-left corner
    const R = lerp(0, 2500, oCubic(clamp((lt - 0.02) / 0.36)));
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, 540, 960);
    m.filter = "blur(4px)"; m.fillStyle = "#000"; m.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = -0.25 + i / 90 * (Math.PI / 2 + 0.5);
      const rr = (R + 70 * Math.sin(a * 9 + lt * 6) + 40 * Math.sin(a * 23 - lt * 4)) / 2;
      const x = -40 + Math.cos(a) * rr, y = -40 + Math.sin(a) * rr; if (i) m.lineTo(x, y); else m.moveTo(-40, -40), m.lineTo(x, y);
    }
    m.closePath(); m.fill(); m.filter = "none";
    t.globalCompositeOperation = "destination-in"; t.drawImage(s.M, 0, 0, 1080, 1920); t.globalCompositeOperation = "source-over";
    g.drawImage(s.T, 0, 0);
    // wet leading edge: a faint bright meniscus along the front
    if (R < 2400) {
      g.save(); g.globalCompositeOperation = "screen"; g.strokeStyle = "rgba(240,220,190,.35)"; g.lineWidth = 10; g.filter = "blur(6px)"; g.beginPath();
      for (let i = 0; i <= 90; i++) { const a = -0.25 + i / 90 * (Math.PI / 2 + 0.5); const rr = R + 70 * Math.sin(a * 9 + lt * 6) + 40 * Math.sin(a * 23 - lt * 4);
        const x = -80 + Math.cos(a) * rr, y = -80 + Math.sin(a) * rr; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke(); g.restore();
    }
  },
});
