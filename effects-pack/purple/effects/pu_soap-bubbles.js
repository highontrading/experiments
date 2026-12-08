// Soap Bubbles: thin-film bubbles are blown up around him, drift and wobble as they rise, then pop into droplets.
// Some float behind him (cut-out on top) for depth; the film shimmers pearl, lilac, rose and saffron.
FX.def("pu_soap-bubbles", {
  name: "Soap Bubbles", cat: "decor",
  desc: "Iridescent soap bubbles with a pearl-lilac-saffron thin film swell up around him, wobble as they rise in front of and behind him, and pop one by one into a ring of droplets.",
  use: "Light, playful or dreamy beats: a soft reveal, a 'feel-good' moment or a gentle transition between ideas.",
  needs: ["cut"],
  pre: 0.02, post: 0.1,
  sfx: [["bubble", 0.02, -20, -0.3], ["pv-shimmer", 0.06, -24, 0.2], ["bubble-pop", 0.5, -20, -0.5], ["bubble-pop", 0.62, -19, -0.4], ["bubble-pop", 0.78, -20, 0.6], ["bubble-pop", 0.9, -21, -0.6], ["bubble-pop", 1.02, -19, 0.7]],
  setup(L) {
    // [x, y0, r, birth, pop, behind?, vy]
    const B = [
      [190, 1250, 92, .02, .62, 0, 210], [880, 1150, 70, .06, .78, 0, 240], [118, 1500, 46, .10, .90, 0, 300],
      [948, 1470, 104, .04, 1.02, 0, 180], [300, 1620, 34, .16, .70, 0, 340], [804, 1660, 52, .20, .95, 0, 320],
      [246, 900, 28, .14, .50, 0, 200], [900, 820, 40, .22, 1.08, 0, 170], [668, 1420, 62, .12, .84, 0, 260],
      [150, 700, 22, .24, .80, 0, 150], [990, 1020, 24, .30, .92, 0, 190],
      [470, 1000, 80, .04, .74, 1, 220], [640, 760, 56, .10, .98, 1, 190], [380, 1350, 38, .18, .66, 1, 280],
      [720, 1100, 30, .26, 1.06, 1, 240], [560, 1700, 48, .08, .88, 1, 330],
    ].map((a, i) => ({ x: a[0], y0: a[1], r: a[2] * (a[2] > 40 ? 1.25 : 1.1), b: a[3], pop: a[4], back: a[5], vy: a[6], ph: i * 1.7, sw: 10 + (i % 4) * 6, rot: i * 0.9 }));
    return { B };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt;
    for (const b of s.B) {
      const ctx = b.back ? L.cb : L.cf;
      const tau = lt - b.b; if (tau < 0) continue;
      const x = b.x + Math.sin(tau * 3.1 + b.ph) * b.sw;
      const y = b.y0 - b.vy * tau + 40 * tau * tau;
      const grow = spring(tau, 0.5, 16);                         // blown up with a little overshoot
      const dp = lt - b.pop;
      if (dp < 0) {
        const wob = Math.sin(tau * 9 + b.ph) * 0.045 * (1 - clamp(tau / 0.8) * 0.5);
        drawBubble(ctx, x, y, b.r * grow, b.rot + tau * 1.2, b.back ? 0.82 : 1, wob);
      } else if (dp < 0.18) drawPop(ctx, x, y, b.r, dp / 0.18, b.ph, b.back ? 0.8 : 1);
    }
    function drawBubble(c, x, y, r, rot, a, wob) {
      if (r < 1) return;
      c.save(); c.translate(x, y); c.rotate(rot * 0.15); c.scale(1 + wob, 1 - wob);
      c.globalAlpha = a;
      // body: clear centre, faint lilac film towards the edge
      let g = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
      g.addColorStop(0, "rgba(245,241,250,0)"); g.addColorStop(0.72, "rgba(185,168,242,.05)");
      g.addColorStop(0.93, "rgba(220,211,240,.16)"); g.addColorStop(1, "rgba(245,241,250,.30)");
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      // thin-film band
      const cg = c.createConicGradient(rot, 0, 0);
      cg.addColorStop(0, "rgba(255,181,71,.75)"); cg.addColorStop(0.16, "rgba(245,241,250,.85)");
      cg.addColorStop(0.34, "rgba(185,168,242,.8)"); cg.addColorStop(0.52, "rgba(242,184,216,.6)");
      cg.addColorStop(0.7, "rgba(110,91,214,.75)"); cg.addColorStop(0.86, "rgba(245,241,250,.7)"); cg.addColorStop(1, "rgba(255,181,71,.75)");
      c.strokeStyle = cg;
      c.globalAlpha = a * 0.22; c.lineWidth = r * 0.2; c.beginPath(); c.arc(0, 0, r * 0.89, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = a * 0.9; c.lineWidth = Math.max(1.4, r * 0.035); c.beginPath(); c.arc(0, 0, r - c.lineWidth / 2, 0, Math.PI * 2); c.stroke();
      // window highlight (studio softbox) + small kicker
      c.globalAlpha = a;
      c.save(); c.translate(-r * 0.4, -r * 0.44); c.rotate(-0.7);
      g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
      g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
      c.scale(1, 0.48); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.3, 0, Math.PI * 2); c.fill(); c.restore();
      c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(-r * 0.12, -r * 0.62, Math.max(1, r * 0.045), 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(245,241,250,.42)"; c.lineWidth = Math.max(1, r * 0.04); c.lineCap = "round";
      c.beginPath(); c.arc(0, 0, r * 0.8, 0.25, 1.15); c.stroke();
      c.restore(); c.globalAlpha = 1;
    }
    function drawPop(c, x, y, r, p, ph, a) {
      c.save(); c.translate(x, y);
      // the film snaps: a fast thin ring + a flash
      c.globalAlpha = a * (1 - oCubic(p)) * 0.8;
      c.strokeStyle = "rgba(245,241,250,1)"; c.lineWidth = Math.max(0.8, 2.4 * (1 - p));
      c.beginPath(); c.arc(0, 0, r * (1 + 0.35 * oExpo(p)), 0, Math.PI * 2); c.stroke();
      // droplets
      const rr = rng(Math.floor(ph * 1000) + 7);
      const n = 12;
      for (let i = 0; i < n; i++) {
        const an = i / n * Math.PI * 2 + rr() * 0.4, sp = r * (1.05 + 0.6 * rr()) * oCubic(p);
        const dx = Math.cos(an) * sp, dy = Math.sin(an) * sp + 60 * p * p;
        c.globalAlpha = a * (1 - p) * (0.6 + 0.4 * rr());
        c.fillStyle = i % 5 === 0 ? "rgba(255,181,71,1)" : i % 2 ? "rgba(245,241,250,1)" : "rgba(185,168,242,1)";
        c.beginPath(); c.arc(dx, dy, Math.max(0.8, (2.6 + rr() * 2) * (1 - p * 0.6)), 0, Math.PI * 2); c.fill();
      }
      c.restore(); c.globalAlpha = 1;
    }
  },
});
