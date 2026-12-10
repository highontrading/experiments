// Falling Sheets: loose pages of sheet music drift down through the studio in three depths (behind him, mid-air,
// close to the lens), each swinging and tumbling like real paper, lit from the window, with motion blur.
FX.def("cs_falling-sheets", {
  name: "Falling Sheets", cat: "decor",
  desc: "Loose pages of aged sheet music drift down through the sunlit studio in three depths, behind him, mid-air and close to the lens, each swinging, tumbling and catching the window light like real paper; one page carries a vermilion pencil ring.",
  use: "Music, creativity, 'paperwork', overwhelm or celebration beats: any moment that wants a gentle shower of paper.",
  needs: ["cut"],
  params: { title: "Nocturne in E♭" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, -0.2], ["paper", 0.04, -17, 0.3], ["paper", 0.3, -19, -0.4], ["pv-swipe", 0.42, -23, 0.5], ["paper", 0.62, -20, 0.1]],
  setup(L) {
    const P = this.params;
    const mkTex = (seed, ring) => {
      const c = document.createElement("canvas"); c.width = 420; c.height = 594; const g = c.getContext("2d"), r = rng(seed);
      const bg = g.createLinearGradient(0, 0, 420, 594); bg.addColorStop(0, "#F4EBDA"); bg.addColorStop(1, "#E6D6BB"); g.fillStyle = bg; g.fillRect(0, 0, 420, 594);
      for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,90,50" : "255,250,240"},${(r() * 0.06).toFixed(3)})`; g.fillRect(r() * 420, r() * 594, 1 + r() * 2, 1); }
      // foxing spots
      for (let i = 0; i < 6; i++) { const x = r() * 420, y = r() * 594, rr = 4 + r() * 14; const fg = g.createRadialGradient(x, y, 0, x, y, rr);
        fg.addColorStop(0, "rgba(150,100,50,.10)"); fg.addColorStop(1, "rgba(150,100,50,0)"); g.fillStyle = fg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
      g.fillStyle = "#2A1E15"; g.textAlign = "center";
      g.font = "italic 400 30px Fraunces"; g.fillText(seed % 2 ? P.title : "Étude, Op. 10", 210, 52);
      g.font = "500 12px Mono"; g.fillText(String(2 + (seed % 7)), 210, 578);
      g.strokeStyle = "rgba(42,30,21,.78)"; g.lineWidth = 1.1;
      for (let s = 0; s < 8; s++) {
        const y0 = 92 + s * 60;
        for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(36, y0 + l * 7); g.lineTo(384, y0 + l * 7); g.stroke(); }
        g.beginPath(); g.moveTo(36, y0); g.lineTo(36, y0 + 28); g.moveTo(384, y0); g.lineTo(384, y0 + 28); g.stroke();
        for (let b = 1; b < 4; b++) { const bx = 36 + b * 87; g.beginPath(); g.moveTo(bx, y0); g.lineTo(bx, y0 + 28); g.stroke(); }
        // clef-ish mark
        g.font = "400 34px DMSerif"; g.textAlign = "left"; g.fillText(s % 2 ? "𝄢" : "𝄞", 40, y0 + 27);
        // notes
        let x = 72;
        while (x < 372) { const step = [3.5, 7, 10.5, 14, 17.5, 21, 24.5][Math.floor(r() * 7)];
          const ny = y0 + 28 - step; g.save(); g.translate(x, ny); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 4.6, 3.3, 0, 0, 6.283);
          r() < 0.3 ? (g.lineWidth = 1.3, g.stroke()) : g.fill(); g.restore();
          g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + 4.2, ny); g.lineTo(x + 4.2, ny - 22); g.stroke();
          x += 14 + r() * 18; if ((x - 36) % 87 < 10) x += 10; }
      }
      if (ring) { g.strokeStyle = "rgba(228,87,46,.85)"; g.lineWidth = 3; g.beginPath(); g.ellipse(250, 290, 70, 30, -0.12, 0.2, 6.6); g.stroke(); }
      return c.toDataURL("image/jpeg", 0.9);
    };
    const T = [mkTex(3, false), mkTex(8, false), mkTex(5, true), mkTex(12, false)];
    const back = (() => { const c = document.createElement("canvas"); c.width = 210; c.height = 297; const g = c.getContext("2d"), r = rng(91);
      g.fillStyle = "#EADFCB"; g.fillRect(0, 0, 210, 297); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,90,50,${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * 210, r() * 297, 1.5, 1); }
      g.strokeStyle = "rgba(42,30,21,.07)"; for (let s = 0; s < 8; s++) for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(18, 46 + s * 30 + l * 3.5); g.lineTo(192, 46 + s * 30 + l * 3.5); g.stroke(); }
      return c.toDataURL("image/jpeg", 0.9); })();
    // sheets: depth layer 0 = behind him, 1 = mid, 2 = near lens
    const spec = [
      // [layer, x0, startT, speed, scale, swingA, swingW, phase, tex]
      [0, 250, -0.2, 1250, 0.55, 70, 5.2, 0.4, 0], [0, 760, -0.04, 1150, 0.5, 80, 4.6, 2.1, 1], [0, 560, 0.2, 1300, 0.48, 60, 5.6, 4.0, 3],
      [1, 880, -0.16, 1650, 0.95, 110, 4.4, 1.0, 2], [1, 150, -0.04, 1750, 0.85, 95, 4.9, 3.3, 3], [1, 640, 0.12, 1600, 0.9, 120, 4.2, 5.2, 0], [1, 980, 0.28, 1800, 0.8, 90, 5.0, 0.2, 1],
      [2, 60, 0.02, 2700, 1.7, 140, 3.6, 2.6, 1], [2, 1000, 0.26, 2900, 1.55, 150, 3.4, 4.6, 0],
    ];
    const layers = [L.IB, L.IF, L.OV].map(par => { const sc = el("div", "abs", par); sc.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:1600px;perspective-origin:540px 800px;"; return sc; });
    const sheets = spec.map((sp, i) => {
      const w = 300, h = 424;
      const o = el("div", "abs", layers[sp[0]]); o.style.cssText = `left:${-w / 2}px;top:${-h / 2}px;width:${w}px;height:${h}px;transform-style:preserve-3d;`;
      const f = el("div", "abs", o); f.style.cssText = `left:0;top:0;width:${w}px;height:${h}px;background:url(${T[sp[8]]}) 0 0/100% 100%;backface-visibility:hidden;border-radius:2px;
        box-shadow:0 18px 40px rgba(24,12,4,.35);`;
      const b = el("div", "abs", o); b.style.cssText = `left:0;top:0;width:${w}px;height:${h}px;background:url(${back}) 0 0/100% 100%;backface-visibility:hidden;transform:rotateY(180deg);border-radius:2px;box-shadow:0 18px 40px rgba(24,12,4,.35);`;
      const shf = el("div", "abs", f); shf.style.cssText = "inset:0;left:0;top:0;width:100%;height:100%;";
      const shb = el("div", "abs", b); shb.style.cssText = "inset:0;left:0;top:0;width:100%;height:100%;";
      return { sp, o, shf, shb };
    });
    return { sheets };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const fade = 1 - oCubic(clamp((lt - (d - 0.16)) / 0.22));
    const LX = 0.62, LY = -0.25, LZ = 0.74;
    for (const sh of s.sheets) {
      const [layer, x0, st, v, scl, A, w, ph] = sh.sp;
      const t = lt - st;
      if (t < 0) { sh.o.style.display = "none"; continue; }
      // falling leaf: pendulum swing; it slows at the swing ends and drops faster through the middle
      const sw = Math.sin(w * t + ph);
      const x = x0 + A * sw;
      const y = -300 * scl + v * t + 60 * scl * Math.cos(2 * (w * t + ph));
      if (y - 300 * scl > 1920) { sh.o.style.display = "none"; continue; }
      sh.o.style.display = "block";
      const rz = 26 * Math.cos(w * t + ph) + 8 * Math.sin(t * 1.7 + ph);
      const rx = 52 + 34 * Math.sin(2 * (w * t + ph));
      const ry = 40 * Math.sin(t * 2.3 + ph * 1.7) + (layer === 2 ? t * 120 : t * 70);
      sh.o.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${scl}) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      // normal of the page after Rz*Rx*Ry applied to (0,0,1)
      const a = rx * Math.PI / 180, b = ry * Math.PI / 180, c = rz * Math.PI / 180;
      let nx = Math.sin(b), ny = -Math.sin(a) * Math.cos(b), nz = Math.cos(a) * Math.cos(b);
      const nx2 = nx * Math.cos(c) - ny * Math.sin(c), ny2 = nx * Math.sin(c) + ny * Math.cos(c);
      const front = nz >= 0, sgn = front ? 1 : -1;
      const lam = Math.max(0, sgn * (nx2 * LX + ny2 * LY + nz * LZ));
      const dark = (1 - lam) * 0.5, hi = Math.pow(lam, 6) * 0.28;
      const shade = `linear-gradient(${(120 + rz).toFixed(0)}deg, rgba(255,244,226,${hi.toFixed(3)}), rgba(40,22,8,${(dark * 0.6).toFixed(3)}) 70%, rgba(40,22,8,${dark.toFixed(3)}))`;
      (front ? sh.shf : sh.shb).style.background = shade;
      // depth treatment: behind = hazed, near = defocused + motion blur
      const speed = v / 1000;
      const blur = layer === 2 ? 5 + speed * 1.2 : layer === 0 ? 0.8 : 0.4 + speed * 0.35;
      const ent = Math.min(clamp(t / 0.08), clamp(lt / 0.1));
      sh.o.style.opacity = (ent * fade * (layer === 0 ? 0.92 : 1)).toFixed(3);
      sh.o.style.filter = `blur(${blur.toFixed(2)}px)${layer === 0 ? " brightness(.9) sepia(.12)" : ""}`;
    }
  },
});
