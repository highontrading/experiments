// Cloud Drift: soft, sunlit cream-and-blush cumulus drift through the set in parallax: far clouds behind him, a cloud
// bank rolling in around his feet and one big defocused cloud sailing past the lens. Dreamy, then they drift away.
FX.def("pk_cloud-drift", {
  name: "Cloud Drift", cat: "decor",
  desc: "Soft volumetric cumulus in cream and blush drift through the set in parallax: far clouds float behind him, a cloud bank rolls in around his feet and a big out-of-focus cloud sails past the lens.",
  use: "Dreamy, 'head in the clouds', soft-launch or daydream moments: whenever the mood should float.",
  needs: ["cut"],
  pre: 0.04, post: 0.12,
  sfx: [["pv-pad", 0.0, -20], ["pv-whoosh", 0.02, -22, -0.4], ["pv-shimmer", 0.18, -24, 0.3], ["pv-whoosh", 0.9, -24, 0.5]],
  setup(L) {
    // build each cloud once as a pre-shaded sprite: blush underside, cream body, warm-white sunlit crown
    const make = (w0, h, seed, n, soft = 0) => {
      const pad = 70 + soft * 3, w = w0;
      const r = rng(seed), raw = document.createElement("canvas"); raw.width = w + pad * 2; raw.height = h + pad * 2;
      const g = raw.getContext("2d"); g.translate(pad, pad);
      const puffs = [];
      for (let i = 0; i < n; i++) {
        const u = 0.1 + 0.8 * r(), cen = 1 - Math.abs(u - 0.5) * 1.5;
        const R = h * (0.12 + 0.17 * cen + 0.06 * r());
        puffs.push({ x: u * w, y: h * 0.7 - R * (0.35 + 0.5 * r()) * cen, R });
      }
      const layer = (col, dy, sc, blur, a) => {
        g.filter = `blur(${blur}px)`; g.globalAlpha = a; g.fillStyle = col;
        for (const p of puffs) { g.beginPath(); g.arc(p.x, p.y + dy * p.R, p.R * sc, 0, Math.PI * 2); g.fill(); }
      };
      layer("#E7B3BB", 0.06, 1.0, 14, 1);      // shaded underside (the set's own rose, deepened)
      layer("#F6DCDD", -0.1, 0.9, 12, 1);      // body
      layer("#FFF4EE", -0.24, 0.72, 12, 1);    // lit
      layer("#FFFCF8", -0.36, 0.46, 16, 0.9);  // crown highlight
      g.filter = "none"; g.globalAlpha = 1;
      // flatten and feather the base like a real cumulus
      g.globalCompositeOperation = "destination-out";
      const fg = g.createLinearGradient(0, h * 0.62, 0, h * 0.9);
      fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(1, "rgba(0,0,0,1)");
      g.fillStyle = fg; g.fillRect(-pad, h * 0.62, w + pad * 2, h + pad);
      g.globalCompositeOperation = "source-over";
      if (!soft) return raw;
      // bake the depth-of-field blur once (no per-frame canvas filters)
      const c = document.createElement("canvas"); c.width = raw.width; c.height = raw.height;
      const g2 = c.getContext("2d"); g2.filter = `blur(${soft}px)`; g2.drawImage(raw, 0, 0); return c;
    };
    const S = {
      far1: make(760, 360, 17, 26, 1), far2: make(640, 300, 41, 22, 2), far3: make(420, 200, 77, 16, 3), far4: make(380, 180, 133, 14, 4),
      bank1: make(1300, 520, 5, 38, 3), bank2: make(1200, 460, 93, 34, 2), lens: make(900, 420, 61, 26, 16),
    };
    const haze = el("div", "abs", L.IB);
    haze.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 45% at 50% 38%, rgba(255,247,240,.55), rgba(255,247,240,0) 70%);";
    return { S, haze };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, S = s.S;
    const ex = k.out(0.32, ioCubic);
    const inA = spring(lt + 0.04, 0.9, 7.5);           // a slow, calm arrival
    // sprite draw: x centre, y centre, scale, alpha, blur
    const draw = (g, c, x, y, sc, a) => {
      if (a <= 0.003) return;
      g.globalAlpha = clamp(a);
      g.drawImage(c, x - c.width * sc / 2, y - c.height * sc / 2, c.width * sc, c.height * sc);
    };
    const cb = L.cb, cf = L.cf;
    const fade = (1 - ex);
    // FAR (behind him): small, slow, slightly cooler and softer
    draw(cb, S.far1, 180 + (1 - inA) * -620 + lt * 40 + ex * -120, 610 - ex * 40, 1.0, 0.95 * clamp(inA * 1.4) * fade, 1.2);
    draw(cb, S.far2, 900 + (1 - inA) * 560 - lt * 34 + ex * 140, 860 - ex * 30, 0.95, 0.92 * clamp(inA * 1.4) * fade, 1.6);
    draw(cb, S.far3, 160 + (1 - inA) * -400 + lt * 60 + ex * -80, 1150 - ex * 20, 0.9, 0.85 * clamp(inA * 1.4) * fade, 2.2);
    draw(cb, S.far4, 960 + (1 - inA) * 380 - lt * 26 + ex * 90, 470 - ex * 30, 0.9, 0.7 * clamp(inA * 1.4) * fade);
    // BANK (in front of his legs): rolls in from below and sinks away again
    const bk = spring(lt - 0.02, 0.86, 8.5);
    const sink = iCubic(ex) * 260;
    draw(cf, S.bank2, 760 - lt * 50, 1690 + (1 - bk) * 360 + sink, 1.05, 0.96 * clamp(bk * 1.5) * fade, 1.5);
    draw(cf, S.bank1, 330 + lt * 60, 1760 + (1 - bk) * 420 + sink, 1.1, 1.0 * clamp(bk * 1.5) * fade, 2.5);
    // LENS cloud: big, close and defocused, crossing the lower left of frame
    const lp = ioSine(clamp((lt + 0.05) / (k.d + 0.1)));
    draw(cf, S.lens, lerp(-420, 380, lp), 1600 - 30 * lp, 1.3, 0.85 * Math.sin(Math.PI * clamp(lp * 1.1)));
    cb.globalAlpha = cf.globalAlpha = 1;
    // the air softens: a little lift and haze, the camera floats up a touch
    const e = k.env(0.4, 0.32, ioSine, ioSine);
    s.haze.style.opacity = (0.7 * e).toFixed(3);
    L.video({ filter: `brightness(${(1 + 0.04 * e).toFixed(3)}) saturate(${(1 - 0.06 * e).toFixed(3)})` });
    L.cam({ s: 1 + 0.02 * e, y: -14 * ioSine(clamp(lt / k.d)) * (1 - ex) });
  },
});
