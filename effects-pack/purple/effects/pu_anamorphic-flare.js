// Anamorphic Flare: a long horizontal lens streak with mirrored ghosts sweeps across the frame at eye level.
FX.def("pu_anamorphic-flare", {
  name: "Anamorphic Flare", cat: "decor",
  desc: "A cinema anamorphic flare: a razor-thin lilac streak with a warm saffron core sweeps across the frame at eye level, throwing oval ghosts through the lens and lifting the exposure as it passes his face.",
  use: "Hero entrances, reveals and any shot that should suddenly feel like a film; works on any locked-off frame.",
  needs: ["head"],
  params: { label: "ANAMORPHIC  ·  40 MM  ·  T2.3" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-riser", -0.04, -22], ["pv-whoosh", 0.12, -16, -0.6], ["pv-shimmer", 0.42, -18, 0.0], ["pv-glow", 0.5, -19, 0.3]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    cv.style.mixBlendMode = "screen";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1508px;display:flex;align-items:center;gap:16px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--bone);white-space:nowrap;";
    lab.innerHTML = `<span style="width:34px;height:2px;background:var(--lilac);display:inline-block"></span><span>${this.params.label}</span>`;
    return { cv, g: cv.getContext("2d"), lab };
  },
  frame(k, L, s) {
    const g = s.g, lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const [hx, ht, hw, chin] = k.head;
    const eye = ht + (chin - ht) * 0.5;
    // sweep: enters off-frame left, lingers through his face, leaves right
    const sp = clamp((lt + 0.04) / (d + 0.02));
    const q = 2 * sp - 1, m = 0.5 + 0.5 * Math.sign(q) * Math.pow(Math.abs(q), 1.7);
    const sx = lerp(-180, 1260, m * 0.8 + sp * 0.2), sy = eye - 6 + Math.sin(sp * Math.PI) * -14;
    const I = Math.min(oCubic(clamp((lt + 0.04) / 0.18)), 1 - iCubic(clamp((lt - (d - 0.16)) / 0.2)));
    if (I <= 0.001) { s.lab.style.opacity = 0; return; }
    const near = Math.exp(-((sx - hx) ** 2) / (2 * 230 * 230));      // proximity to his face
    const flick = 1 + 0.05 * Math.sin(lt * 37) * Math.sin(lt * 13);   // breathing anamorphic shimmer
    const A = I * flick;
    const ell = (x, y, r, sxx, syy, stops, a = 1) => {
      g.save(); g.translate(x, y); g.scale(sxx, syy);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
      stops.forEach(([o, c, al]) => gr.addColorStop(o, `rgba(${c},${(al * a).toFixed(4)})`));
      g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
    };
    // veiling glare: the whole frame lifts slightly
    g.fillStyle = `rgba(150,130,230,${(0.07 * A * (0.4 + near)).toFixed(4)})`; g.fillRect(0, 0, 1080, 1920);
    // wide haze band
    ell(sx, sy, 170, 7.5, 1, [[0, "185,168,242", 0.5], [0.4, "120,100,220", 0.2], [1, "60,40,160", 0]], A);
    // main streak (spans past both edges)
    ell(sx, sy, 34, 70, 1, [[0, "236,230,255", 1], [0.22, "185,168,242", 0.75], [0.6, "110,91,214", 0.28], [1, "80,60,200", 0]], A);
    // secondary faint streaks above and below (anamorphic double line)
    ell(sx, sy - 34, 6, 120, 1, [[0, "185,168,242", 0.35], [1, "110,91,214", 0]], A);
    ell(sx, sy + 46, 5, 90, 1, [[0, "185,168,242", 0.22], [1, "110,91,214", 0]], A);
    // hot hairline core
    ell(sx, sy, 4.5, 210, 1, [[0, "255,255,255", 1], [0.5, "245,241,250", 0.6], [1, "245,241,250", 0]], A);
    // warm source: saffron bloom around a white-hot point
    ell(sx, sy, 210, 1.25, 1, [[0, "255,228,180", 0.85], [0.12, "255,181,71", 0.55], [0.45, "190,110,90", 0.1], [1, "120,60,120", 0]], A);
    ell(sx, sy, 42, 1, 1, [[0, "255,255,255", 1], [0.5, "255,240,215", 0.7], [1, "255,210,150", 0]], A);
    // vertical starburst whisker (very faint)
    ell(sx, sy, 60, 0.06, 3, [[0, "245,241,250", 0.5], [1, "245,241,250", 0]], A);
    // ghosts: mirrored through the optical centre, vertically-oval (anamorphic) discs and rings
    const C = [540, 960];
    const ghosts = [[-0.45, 46, "185,168,242", 0.16, 0], [-0.8, 92, "110,91,214", 0.12, 1], [-1.25, 30, "255,181,71", 0.14, 0],
      [0.38, 22, "245,241,250", 0.14, 0], [0.62, 64, "185,168,242", 0.1, 1], [-0.2, 14, "245,241,250", 0.2, 0], [1.35, 120, "110,91,214", 0.07, 1]];
    for (const [f, r, c, a, ring] of ghosts) {
      const gx = C[0] + (sx - C[0]) * f, gy = C[1] + (sy - C[1]) * f;
      if (ring) ell(gx, gy, r, 0.78, 1, [[0, c, 0], [0.72, c, a * 0.35], [0.9, c, a], [1, c, 0]], A);
      else ell(gx, gy, r, 0.78, 1, [[0, c, a], [0.7, c, a * 0.8], [1, c, 0]], A);
    }
    // a soft chain of tiny dots along the streak line (iris reflections)
    for (let i = 0; i < 6; i++) {
      const f = -0.1 - i * 0.18, gx = C[0] + (sx - C[0]) * f, gy = sy + (i - 2.5) * 2;
      ell(gx, gy, 7 + i * 1.5, 1.6, 1, [[0, "185,168,242", 0.22], [1, "185,168,242", 0]], A);
    }
    L.video({ filter: `brightness(${(1 + 0.07 * A * near).toFixed(4)}) contrast(${(1 - 0.05 * A * near).toFixed(4)})` });
    const la = k.env(0.24, 0.16);
    fx(s.lab, la * 0.9, 0, `translateX(${((1 - k.inn(0.4, oExpo)) * -30).toFixed(1)}px)`);
  },
});
