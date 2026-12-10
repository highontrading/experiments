// Orbit Ring: a ring of mono type orbits his head in 3D. The far side passes behind him (cut-out on top),
// the near side sweeps in front of his neck; glyphs foreshorten and mirror like letters on a real ring.
FX.def("orbit-ring", {
  name: "Orbit Ring", cat: "person",
  desc: "A tilted ring of type spins around the speaker's head in true 3D: letters foreshorten at the sides, slip behind the head on the far side and sweep in front on the near side, with an ember satellite.",
  use: "Name drops, brand lines and 'all eyes on me' moments; the ring text can be a name, handle or slogan.",
  needs: ["cut", "head"],
  params: { text: "VIBE FX — ORBIT RING — VOL.02 — " },   // repeated to fill the ring (~64 glyphs); end it with " — " so the loop joins
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -17], ["pv-whoosh", 0.04, -18, -0.4], ["pv-shimmer", 0.3, -21, 0.3], ["pv-swipe", 0.98, -19]],
  setup(L) {
    const base = [...String(this.params.text || " ")];
    // repeat to about 64 glyphs (default: 32 x 2); a text longer than that gets a smaller font so the glyphs still fit the ring
    const reps = Math.max(1, Math.round(64 / base.length)), N = base.length * reps, str = [].concat(...Array(reps).fill(base));
    const f = Math.min(1, 64 / N);
    const mk = (parent) => str.map(ch => { const s = el("div", "abs", parent);
      s.style.cssText = `left:0;top:0;width:${40 * f}px;margin-left:${-20 * f}px;margin-top:${-26 * f}px;text-align:center;font:700 ${40 * f}px/${52 * f}px var(--mono);color:var(--ivory);will-change:transform;`;
      s.textContent = ch; return s; });
    return { back: mk(L.IB), front: mk(L.IF), N };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt;
    const [hx, ht, hw, chin] = k.head;
    const ein = spring(lt - 0.01, 0.7, 12), eo = k.out(0.22, iCubic);
    const R = 325 * (0.55 + 0.45 * ein) * (1 + 0.35 * eo);
    const tilt = 0.24 + (1 - clamp(ein)) * 0.3;
    const cx = hx, cy = (ht + chin) / 2 + 40 - eo * 120;
    const rot = -(lt * 2.4 + 2.2 * oExpo(clamp(lt / 0.5)));     // fast spin-up that settles into a steady orbit
    const op = clamp(ein * 1.6) * (1 - eo);
    const blur = eo * 6;
    const c1 = L.cb, c2 = L.cf;
    // hairline ring: far half behind him, near half in front
    const ring = (c, from, to, a) => { c.save(); c.strokeStyle = `rgba(242,237,227,${a.toFixed(3)})`; c.lineWidth = 2; c.beginPath();
      c.ellipse(cx, cy, R * 1.12, R * 1.12 * tilt, 0, from, to); c.stroke(); c.restore(); };
    ring(c1, Math.PI, Math.PI * 2, 0.22 * op); ring(c2, 0, Math.PI, 0.4 * op);
    for (let i = 0; i < s.N; i++) {
      const th = rot - (i / s.N) * Math.PI * 2;
      const x = cx + Math.cos(th) * R, z = Math.sin(th), y = cy + z * R * tilt;
      const depth = 1 + 0.22 * z;                    // nearer = bigger
      const sx = z;                                   // facing: 1 front, 0 edge-on, -1 mirrored at the back
      const front = z >= 0;
      const tf = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(depth * (Math.abs(sx) < 0.06 ? 0.06 * Math.sign(sx || 1) : sx)).toFixed(3)},${depth.toFixed(3)})`;
      const a = op * (front ? 1 : 0.55);
      const F = s.front[i], B = s.back[i];
      if (front) { fx(F, a, blur, tf); B.style.opacity = "0"; } else { fx(B, a, blur, tf); F.style.opacity = "0"; }
    }
    // ember satellite on a faster, slightly wider orbit
    const st = rot * 1.7 + 1.2, sz = Math.sin(st), sxp = cx + Math.cos(st) * R * 1.12, syp = cy + sz * R * 1.12 * tilt;
    const c = sz >= 0 ? c2 : c1;
    c.save(); c.globalAlpha = op; c.fillStyle = "#FF5A1F"; c.shadowColor = "rgba(255,90,31,.8)"; c.shadowBlur = 18;
    c.beginPath(); c.arc(sxp, syp, 8 * (1 + 0.25 * sz), 0, 7); c.fill(); c.restore();
  },
});
