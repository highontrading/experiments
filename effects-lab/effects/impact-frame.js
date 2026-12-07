// Impact Frame: manga-style hit: the shot strobes between inked and inverted black-and-white with radial speed lines, then holds as a screentone panel.
FX.def("impact-frame", {
  name: "Impact Frame", cat: "camera",
  desc: "A manga impact: a white flash, then the shot strobes every two frames between inked black-and-white and its inverted negative under bursting radial speed lines and hard camera shake, before freezing into a screentone panel that flashes back to colour.",
  use: "Punchlines, hard cuts and reveals: the single biggest hit in an edit, used once.",
  needs: ["head"],
  pre: 0.0, post: 0.04,
  sfx: [["transition-hit", 0.0, -11], ["pv-thump", 0.0, -10], ["impact", 0.02, -15], ["glitch", 0.08, -24], ["pv-whoosh", 0.48, -22], ["pv-reverse", 0.86, -18]],
  setup(L) {
    const tone = el("div", "abs", L.OV);   // screentone (halftone dots) for the held panel
    tone.style.cssText = "inset:0;background:radial-gradient(circle, rgba(10,10,11,.9) 1.4px, transparent 2px) 0 0/8px 8px;mix-blend-mode:multiply;";
    const frameB = el("div", "abs", L.OV);   // panel border
    frameB.style.cssText = "left:28px;top:28px;right:28px;bottom:28px;border:6px solid #0A0A0B;box-shadow:0 0 0 40px #F2EDE3;";
    const flash = el("div", "abs", L.TOP);
    flash.style.cssText = "inset:0;background:#FFFFFF;";
    return { tone, frameB, flash };
  },
  frame(k, L, s) {
    const lt = k.lt, F = Math.round(k.t * 30);
    const [hx, ht, hw, chin] = k.head, cx = hx, cy = (ht + chin) / 2;
    const STROBE = 0.5, END = k.d - 0.11;
    const strobe = lt >= 0.03 && lt < STROBE, held = lt >= STROBE && lt < END;
    const inv = strobe && Math.floor(lt * 15) % 2 === 1;          // flips every 2 frames
    const fImpact = Math.min(359, Math.floor((k.t0 + 0.03) * 24));
    if (held) L.foot(fImpact + 2);
    if (lt < END) {
      L.video({ filter: inv ? "grayscale(1) contrast(3.4) brightness(1.15) invert(1)" : "grayscale(1) contrast(3.4) brightness(1.15)" });
      L.cut(true);   // speed lines go behind him (the cut-out gets the same ink filter)
      L.hud(false);
    }
    // speed lines: re-dealt every 2 frames during the strobe, slowly converging during the hold
    const g = L.cb;
    if (lt >= 0.03 && lt < END) {
      const seed = strobe ? Math.floor(lt * 15) : 999;
      const r = rng(1000 + seed * 37);
      const n = strobe ? 150 : 170;
      const pull = held ? ioSine(clamp((lt - STROBE) / (END - STROBE))) : 0;
      g.fillStyle = inv ? "#0A0A0B" : "#F2EDE3";
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, w = (0.004 + r() * 0.018);
        const rin = (strobe ? 300 : 380) + r() * 420 - pull * 80, rout = 1500;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * rin, cy + Math.sin(a) * rin);
        g.lineTo(cx + Math.cos(a - w) * rout, cy + Math.sin(a - w) * rout);
        g.lineTo(cx + Math.cos(a + w) * rout, cy + Math.sin(a + w) * rout);
        g.closePath(); g.fill();
      }
      // ember focus ring locks onto the face for the held panel
      if (held) {
        const rp = oExpo(clamp((lt - STROBE) / 0.25));
        const c2 = L.cf; c2.strokeStyle = "#FF5A1F"; c2.lineWidth = 5;
        c2.beginPath(); c2.arc(cx, cy, lerp(420, 150, rp), 0, Math.PI * 2); c2.stroke();
      }
    }
    // screentone + panel border only on the held frame
    const hp = held ? clamp((lt - STROBE) / 0.06) : 0;
    s.tone.style.opacity = (hp * 0.22).toFixed(3);
    s.frameB.style.opacity = hp.toFixed(3);
    s.frameB.style.transform = `scale(${(1 + (1 - oExpo(clamp((lt - STROBE) / 0.2))) * 0.05).toFixed(4)})`;
    // flashes: the hit, a mid-strobe pop, and the white-out that hands back to colour at t1
    let fl = 0;
    if (lt < 0.06) fl = 1 - lt / 0.06 * 0.4;
    if (lt >= STROBE && lt < STROBE + 0.08) fl = Math.max(fl, 0.7 * (1 - (lt - STROBE) / 0.08));
    if (lt >= END - 0.03) fl = Math.max(fl, lt < END ? (lt - (END - 0.03)) / 0.03 : 1 - clamp((lt - END) / (k.d + 0.04 - END)));
    s.flash.style.opacity = fl.toFixed(3);
    // camera: punch in, violent jitter on the strobe, slow push on the panel, rest after the white-out
    if (lt < END) {
      const r2 = rng(77 + Math.floor(lt * 15) * 13);
      const sh = strobe ? Math.exp(-(lt - 0.03) * 4) : 0;
      const sc = lt < STROBE ? 1 + 0.16 * oExpo(clamp(lt / 0.06)) : 1.12 + 0.06 * ioSine(clamp((lt - STROBE) / (END - STROBE)));
      L.cam({ s: sc, x: (r2() - 0.5) * 34 * sh, y: (r2() - 0.5) * 34 * sh, r: (r2() - 0.5) * 2.2 * sh, ox: cx, oy: cy });
    }
  },
});
