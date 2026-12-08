// Bean Drop: a pour of glossy roasted coffee beans tumbles in from the top of frame, falls past him with motion blur
// and bounces, skitters and settles across the concrete floor and the rug with real physics and contact shadows.
FX.def("cs_bean-drop", {
  name: "Bean Drop", cat: "decor",
  desc: "A pour of glossy, dark-roasted coffee beans tumbles in from the top of frame with motion blur, then bounces, skitters and spins to rest across the concrete floor and the Persian rug, each with its own crease, sheen and soft contact shadow.",
  use: "Coffee content, 'spill the beans' reveals, abundance and launch moments, or a tactile, playful transition beat.",
  needs: [],
  params: { count: 150 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["tap", 0.36, -17, -0.3], ["tap", 0.4, -19, 0.2], ["click", 0.44, -20, -0.1], ["tap", 0.48, -19, 0.4], ["click", 0.52, -21, -0.4], ["tap", 0.58, -20, 0.1], ["click", 0.66, -23, 0.3], ["tap", 0.76, -24, -0.2]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    // bean sprite (drawn once at 2x): body, crease, sheen
    const S = document.createElement("canvas"); S.width = 96; S.height = 72; const g = S.getContext("2d");
    g.translate(48, 36);
    const body = g.createRadialGradient(10, -10, 2, 0, 0, 36);
    body.addColorStop(0, "#6A4226"); body.addColorStop(0.35, "#3E2412"); body.addColorStop(0.8, "#22130A"); body.addColorStop(1, "#140B05");
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 36, 26, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#140A04"; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(-30, 4); g.bezierCurveTo(-12, -10, 10, 12, 30, -4); g.stroke();
    g.strokeStyle = "rgba(160,110,70,.45)"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-28, 8); g.bezierCurveTo(-10, -5, 10, 16, 30, 1); g.stroke();
    const sh = g.createRadialGradient(14, -12, 0, 14, -12, 16);
    sh.addColorStop(0, "rgba(255,236,206,.5)"); sh.addColorStop(1, "rgba(255,236,206,0)");
    g.fillStyle = sh; g.beginPath(); g.ellipse(14, -12, 16, 8, -0.3, 0, Math.PI * 2); g.fill();
    // beans: launch time, x, landing y (floor depth), spin, size
    const r = rng(4242), B = [];
    const n = this.params.count;
    for (let i = 0; i < n; i++) {
      const u = r(), x = u < 0.5 ? 70 + r() * 260 : 540 + r() * 200;
      const gy = u < 0.5 ? 1450 + r() * 64 : 1480 + r() * 106;     // keep the pour off his face
      B.push({ t0: r() * 0.22, x, vx: (r() - .5) * 220, gy, y0: -40 - r() * 160, w: (r() - .5) * 24, a0: r() * 6.28, sz: lerp(0.62, 1.0, (gy - 1400) / 180) * (0.85 + r() * 0.3), e: 0.2 + r() * 0.12, kick: (r() - .5) * 700 });
    }
    return { cv, g: cv.getContext("2d"), S, B };
  },
  // deterministic integration from release to time t
  sim(b, t) {
    const G = 6000, dt = 1 / 240, slide = Math.pow(0.05, dt);
    let x = b.x, y = b.y0, vx = b.vx, vy = 3000, a = b.a0, w = b.w, hits = 0, onFloor = false;
    const n = Math.floor(t / dt);
    for (let i = 0; i < n; i++) {
      if (!onFloor) {
        vy += G * dt; y += vy * dt; x += vx * dt; a += w * dt;
        if (y >= b.gy) { y = b.gy; hits++;
          if (vy < 260 || hits > 3) { vy = 0; onFloor = true; }
          else { vy = -Math.min(vy * b.e, 560) * (hits > 1 ? 0.45 : 1); vx = vx * 0.5 + (hits === 1 ? b.kick : 0); w = w * 0.4 + vx * 0.03; } }
      } else {                                   // skitter along the floor and stop
        vx *= slide; x += vx * dt; a += vx * dt / 9;
        if (Math.abs(vx) < 4) break;
      }
    }
    return { x, y, vx, vy, a, rest: onFloor && Math.abs(vx) < 30, hits };
  },
  frame(k, L, s) {
    const g = s.g, lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    if (lt >= d + 0.1) return;
    const fade = 1 - ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    if (fade <= 0) return;
    for (const b of s.B) {
      const t = lt - b.t0; if (t <= 0) continue;
      const p = this.sim(b, t);
      const near = clamp(1 - (b.gy - p.y) / 400);
      const op = 1;   // beans appear from the top edge of the HUD scrim region softly       // contact shadow strength
      const sz = b.sz * 0.27;
      // contact shadow on the floor
      g.globalAlpha = fade * (0.15 + 0.55 * near);
      g.fillStyle = "rgba(20,10,4,1)";
      g.beginPath(); g.ellipse(p.x - 3, b.gy + 12 * sz, 30 * sz * (1.4 - 0.4 * near), 9 * sz, 0, 0, Math.PI * 2); g.fill();
      // motion blur: ghosts along velocity while falling fast
      const sp = Math.hypot(p.vx, p.vy), ghosts = p.rest ? 0 : Math.min(4, Math.floor(sp / 500));
      for (let j = ghosts; j >= 0; j--) {
        const k2 = j * 0.006;
        g.globalAlpha = fade * op * (j === 0 ? 1 : 0.22);
        g.save(); g.translate(p.x - p.vx * k2, p.y - p.vy * k2); g.rotate(p.a - b.w * k2 * 3);
        g.scale(sz, sz * (p.rest ? 0.86 : 1));
        g.drawImage(s.S, -48, -36 - 18);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  },
});
