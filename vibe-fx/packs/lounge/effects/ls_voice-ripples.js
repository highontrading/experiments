// Voice Ripples: fine concentric parchment arcs (every fourth one lamp amber) ripple out from his mouth to both sides,
// spawned on a syllable rhythm, each carrying a small waveform that swells with the voice. They never cross his face.
FX.def("ls_voice-ripples", {
  name: "Voice Ripples", cat: "person",
  desc: "Fine concentric parchment and amber arcs ripple out from his mouth on both sides, spawned on the rhythm of his syllables and carrying a tiny waveform, like visible sound travelling through the warm room.",
  use: "Make a spoken line feel loud, resonant or important: quotes, announcements, voice-overs, podcast and audio content.",
  needs: ["head"],
  params: {},
  pre: 0.0, post: 0.1,
  sfx: [["pv-glow", 0.0, -20, 0], ["pv-pad", 0.08, -24, 0], ["pv-shimmer", 0.4, -25, 0.2], ["pv-reverse", 0.9, -26, 0]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920; cv.style.mixBlendMode = "screen";
    const r = rng(3131), R = [];
    // syllable rhythm: bursts of 3-4 quick rings with small gaps
    let t = 0.02, i = 0;
    while (t < 1.0) { const burst = 2 + Math.floor(r() * 3);
      for (let b = 0; b < burst && t < 1.0; b++) { R.push({ t, amp: 0.45 + r() * 0.55, ph: r() * 6.28, amber: i % 4 === 2 }); t += 0.045 + r() * 0.025; i++; }
      t += 0.04 + r() * 0.05; }
    return { cv, g: cv.getContext("2d"), R };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.clearRect(0, 0, 1080, 1920);
    const [hx, ht, hw, chin] = k.head;
    const mx = hx + 8, my = ht + (chin - ht) * 0.86;
    const ecx = hx, ecy = (ht + chin) / 2 + 4, erx = hw + 26, ery = (chin - ht) / 2 + 30;
    const fade = 1 - iCubic(clamp((lt - (d - 0.22)) / 0.22));
    const sides = [[-0.85, 0.62], [Math.PI - 0.62, Math.PI + 0.85]];
    g.lineCap = "round";
    s.R.forEach((ri) => {
      const age = lt - ri.t; if (age <= 0 || ri.t > d - 0.3) return;
      const life = 0.95, q = age / life; if (q >= 1) return;
      const rad = 96 + 620 * oCubic(q);
      const a = ri.amp * Math.pow(1 - q, 1.4) * clamp(age / 0.05) * fade;
      if (a < 0.01) return;
      g.strokeStyle = ri.amber ? `rgba(255,154,60,${(0.95 * a).toFixed(3)})` : `rgba(246,238,223,${(0.85 * a).toFixed(3)})`;
      g.lineWidth = (ri.amber ? 3.2 : 2.6) * (1 - q * 0.35);
      g.shadowColor = ri.amber ? "rgba(255,154,60,.6)" : "rgba(255,230,190,.35)"; g.shadowBlur = 8;
      const wob = 4.5 * ri.amp * (1 - q);
      sides.forEach(([a0, a1]) => {
        const N = 64; let pen = false; g.beginPath();
        for (let j = 0; j <= N; j++) {
          const th = lerp(a0, a1, j / N);
          // taper the ends of each arc
          const tp = Math.sin(Math.PI * j / N);
          const rr = rad + wob * Math.sin(th * 9 + age * 18 + ri.ph) * tp;
          const x = mx + Math.cos(th) * rr, y = my + Math.sin(th) * rr * 0.92;
          const inHead = ((x - ecx) / erx) ** 2 + ((y - ecy) / ery) ** 2 < 1;
          if (inHead || tp < 0.08) { pen = false; continue; }
          if (!pen) { g.moveTo(x, y); pen = true; } else g.lineTo(x, y);
        }
        g.stroke();
      });
    });
    g.shadowBlur = 0;
  },
});
