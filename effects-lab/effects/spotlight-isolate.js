// Spotlight: the house lights drop, a theatrical follow-spot swings in from above, finds him and locks; dust hangs in the beam.
FX.def("spotlight-isolate", {
  name: "Spotlight", cat: "person",
  desc: "The room falls to black as a theatrical follow-spot swings down from above, lands on the speaker with a soft overshoot and holds him in a hazy cone of light full of drifting dust.",
  use: "Hero intros and 'all eyes on me' beats: whenever one person should own the frame.",
  needs: ["cut", "head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-thump", 0.02, -13], ["pv-glow", 0.08, -18], ["pv-shimmer", 0.34, -24, 0.2], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const mk = (parent, blend) => { const c = el("canvas", "", parent); c.width = W; c.height = H;
      c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;${blend ? "mix-blend-mode:" + blend : ""}`; return c; };
    const dark = mk(L.IB), pool = mk(L.IB, "screen"), beam = mk(L.IF, "screen");
    // dust motes: fixed field in beam-space (u = -1..1 across the cone, v = distance along it)
    const r = rng(4242), motes = [...Array(130)].map(() => ({ u: r() * 2 - 1, v: 300 + r() * 2300, z: r(), ph: r() * 6.28, sp: 14 + r() * 40 }));
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1470px;display:flex;align-items:center;gap:16px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<span class="dot"></span><span>SPOT 01</span><span style="color:var(--faint)">—</span><span class="st" style="color:var(--muted)">LOCKED ON</span>`;
    const lab2 = el("div", "abs", L.OV);
    lab2.style.cssText = "right:72px;top:1470px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;text-align:right;";
    lab2.innerHTML = `3200K <span style="color:var(--faint)">·</span> ƒ2.8`;
    return { dark: dark.getContext("2d"), pool: pool.getContext("2d"), beam: beam.getContext("2d"), motes, lab, lab2 };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head;
    const lt = k.lt;
    const ex = k.out(0.22, ioCubic);                         // exit: house lights back up
    const fall = k.inn(0.2, oCubic) * (1 - ex);              // darkness of the room
    // the spot swings in from the right and lands with a slight overshoot
    const land = spring(lt - 0.06, 0.55, 13);
    const S = [W / 2 + 120, -520];                           // lamp, high above frame
    const tx = hx, ty = 980;
    const aimRest = Math.atan2(tx - S[0], ty - S[1]);
    const th = aimRest + (1 - land) * -0.42;
    // iris: opens wide, then tightens as it locks
    const iris = 1 + 0.35 * (1 - oCubic(clamp((lt - 0.1) / 0.5)));
    const on = clamp((lt - 0.05) / 0.08);                    // lamp strike
    const flick = on < 1 ? on * (0.6 + 0.4 * Math.abs(Math.sin(lt * 90))) : 1;
    const I = flick * (1 - ex);
    const tanA = 0.19 * iris, w0 = 60;
    const cone = (g, len = 3200, grow = 0) => { g.beginPath(); g.moveTo(-w0 - grow, 0); g.lineTo(w0 + grow, 0);
      g.lineTo(w0 + grow + len * tanA, len); g.lineTo(-w0 - grow - len * tanA, len); g.closePath(); };
    const toBeam = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.translate(S[0], S[1]); g.rotate(-th); };
    // where the beam axis hits the floor (for the pool)
    const fy = 1760, fdist = (fy - S[1]) / Math.cos(th), fx = S[0] + Math.sin(th) * fdist;

    // 1. room darkness with the cone cut out (behind the person)
    const d = s.dark; d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, W, H);
    if (fall > 0.001) {
      d.globalAlpha = 0.9 * fall; d.fillStyle = "#050506"; d.fillRect(0, 0, W, H);
      d.globalAlpha = 1; d.globalCompositeOperation = "destination-out";
      d.filter = "blur(46px)"; toBeam(d); cone(d);
      d.fillStyle = `rgba(0,0,0,${(0.86 * I).toFixed(3)})`; d.fill();
      d.setTransform(1, 0, 0, 1, 0, 0);
      d.beginPath(); d.ellipse(fx, fy, 470 * iris, 150 * iris, 0, 0, Math.PI * 2); d.fillStyle = `rgba(0,0,0,${(0.9 * I).toFixed(3)})`; d.fill();
      d.filter = "none"; d.globalCompositeOperation = "source-over";
    }
    // 2. pool of light on the floor + wash on the wall (screen, behind the person)
    const p = s.pool; p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, W, H);
    if (I > 0.001) {
      p.globalAlpha = I;
      p.save(); p.translate(fx, fy); p.scale(1, 0.3);
      let g = p.createRadialGradient(0, 0, 0, 0, 0, 500 * iris);
      g.addColorStop(0, "rgba(255,236,206,.42)"); g.addColorStop(0.55, "rgba(255,228,190,.16)"); g.addColorStop(1, "rgba(255,228,190,0)");
      p.fillStyle = g; p.fillRect(-600 * iris, -600 * iris, 1200 * iris, 1200 * iris); p.restore();
      p.save(); p.translate(hx, (ht + chin) / 2 + 260); p.scale(1, 1.9);
      g = p.createRadialGradient(0, 0, 0, 0, 0, 380 * iris);
      g.addColorStop(0, "rgba(255,236,210,.20)"); g.addColorStop(1, "rgba(255,236,210,0)");
      p.fillStyle = g; p.fillRect(-500, -500, 1000, 1000); p.restore();
      p.globalAlpha = 1;
    }
    // 3. volumetric beam + dust (in front of him, screen)
    const b = s.beam; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H);
    if (I > 0.001) {
      toBeam(b);
      b.filter = "blur(28px)";
      let g = b.createLinearGradient(0, 400, 0, 2700);
      g.addColorStop(0, `rgba(255,238,214,${(0.30 * I).toFixed(3)})`); g.addColorStop(0.5, `rgba(255,238,214,${(0.12 * I).toFixed(3)})`); g.addColorStop(1, `rgba(255,238,214,${(0.05 * I).toFixed(3)})`);
      b.fillStyle = g; cone(b); b.fill();
      // brighter edges of the cone (rim of the gobo), like a real ellipsoidal spot
      b.filter = "blur(10px)"; b.strokeStyle = `rgba(255,240,220,${(0.10 * I).toFixed(3)})`; b.lineWidth = 16; cone(b); b.stroke();
      b.filter = "none";
      // dust, lit only inside the beam
      b.globalCompositeOperation = "lighter";
      for (const m of s.motes) {
        const v = m.v + lt * m.sp * (m.z < 0.5 ? -1 : 0.6);
        const half = w0 + v * tanA, x = m.u * half * 0.9 + Math.sin(lt * 1.3 + m.ph) * 10, y = v;
        const edge = 1 - Math.pow(Math.abs(m.u), 3);
        const big = m.z > 0.9;
        const a = I * edge * (big ? 0.10 : 0.30 + 0.45 * m.z) * (0.6 + 0.4 * Math.sin(lt * 4 + m.ph * 3));
        if (a < 0.01) continue;
        const rr = big ? 7 + m.z * 6 : 1.1 + m.z * 1.8;
        b.globalAlpha = clamp(a);
        b.fillStyle = "#FFF4E6";
        b.beginPath(); b.arc(x, y, rr, 0, Math.PI * 2); b.fill();
      }
      b.globalAlpha = 1; b.globalCompositeOperation = "source-over";
      b.setTransform(1, 0, 0, 1, 0, 0);
    }
    // 4. the person stays lit on top of the darkness
    L.cut(true, { filter: `brightness(${(1 + 0.08 * I).toFixed(3)}) contrast(${(1 + 0.06 * I).toFixed(3)})` });
    L.grade({ vignette: 1 + 0.4 * fall });
    L.cam({ s: 1 + 0.025 * oCubic(clamp(lt / 1.0)) * (1 - ex) });
    // labels
    const la = Math.min(oCubic(clamp((lt - 0.36) / 0.24)), 1 - k.out(0.18));
    fx(s.lab, la, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
    fx(s.lab2, la * 0.9, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
    s.lab.querySelector(".st").style.color = land > 0.97 ? "var(--ivory)" : "var(--muted)";
  },
});
