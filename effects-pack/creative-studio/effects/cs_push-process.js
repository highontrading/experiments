// Push Process: a 35mm film canister rises over the piano and spins from its printed "ISO 400" side to the side
// hand-marked "PUSH +2 · 1600" in vermilion grease pencil; the shot pushes two stops (clumpy grain, contrast,
// warmth climb), then the canister spins back and the image pulls back to normal.
FX.def("cs_push-process", {
  name: "Push Process", cat: "camera",
  desc: "A 35mm film canister rises over the piano and spins from its printed ISO 400 label to the side hand-marked PUSH +2 · 1600 in vermilion grease pencil; the shot pushes two stops as grain clumps and contrast and warmth climb, then it spins back and the image pulls back to normal.",
  use: "Turning it up a notch, intensity, grit, 'pushing harder' or hype beats: a gritty analogue boost that returns cleanly.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, -0.5], ["pv-click", 0.16, -18, -0.5], ["pv-swipe", 0.24, -19, -0.4], ["pv-riser", 0.26, -21], ["pv-thump", 0.46, -15], ["pv-reverse", 0.82, -20, -0.3], ["pv-tick", 0.96, -22, -0.5]],
  setup(L) {
    // label strip = full wrap of the canister (front: printed ISO 400; back: grease-pencil push marking)
    const SW = 720, SH = 200;
    const st = document.createElement("canvas"); st.width = SW; st.height = SH; const g = st.getContext("2d");
    g.fillStyle = "#EFE4D0"; g.fillRect(0, 0, SW, SH);
    g.fillStyle = "#241A12"; g.fillRect(0, 0, SW, 34); g.fillRect(0, SH - 34, SW, 34);
    g.fillStyle = "#C8A77A"; g.fillRect(0, 34, SW, 4); g.fillRect(0, SH - 38, SW, 4);
    // front panel (centred at x=180)
    g.fillStyle = "#F4EBDD"; g.font = "500 15px Mono"; g.textAlign = "center"; g.fillText("DARKROOM · 35MM", 180, 23);
    g.fillStyle = "#17110C"; g.font = "400 92px Serif"; g.fillText("400", 180, 132);
    g.font = "500 16px Mono"; g.fillText("ISO · 36 EXP", 180, 152);
    g.fillStyle = "#F4EBDD"; g.font = "500 14px Mono"; g.fillText("COLOUR NEGATIVE", 180, SH - 12);
    // DX code pattern on the side
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 3 === 1 ? "#EFE4D0" : "#9A9086"; g.fillRect(300 + i * 5, 50, 4, 100); }
    // back panel (centred at x=540): the photographer's push marking
    g.fillStyle = "#17110C"; g.font = "500 15px Mono"; g.fillText("DARKROOM · 35MM", 540, 23);
    g.fillStyle = "rgba(23,17,12,.4)"; g.font = "400 44px Serif"; g.fillText("400", 540, 82);
    g.strokeStyle = "#E4572E"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(500, 72); g.lineTo(580, 64); g.stroke();
    g.save(); g.translate(540, 0); g.rotate(-0.06);
    g.fillStyle = "#E4572E"; g.font = "400 46px Hand"; g.fillText("PUSH +2", 0, 124);
    g.font = "400 34px Hand"; g.fillText("@ 1600", 4, 156);
    g.restore();
    const cv = el("canvas", "", L.OV); cv.width = 260; cv.height = 340; cv.style.cssText = "position:absolute;left:0;top:0;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:0;top:0;display:flex;align-items:center;gap:12px;padding:12px 18px;border-radius:999px;white-space:nowrap;
      background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 26px rgba(24,12,4,.45);
      font:500 22px var(--mono);letter-spacing:.16em;color:var(--ivory);`;
    lab.innerHTML = `<span class="a">ISO 400</span><span style="color:var(--tan)">→</span><span class="b" style="color:var(--tan)">+0</span>`;
    // clumpy grain tiles (low-res noise upscaled = big clumps)
    const tiles = [0, 1, 2].map(s => { const c = document.createElement("canvas"); c.width = 270; c.height = 480; const x = c.getContext("2d"), im = x.createImageData(270, 480), r = rng(500 + s * 97);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255 * (r() < 0.3 ? 1 : 0.5); im.data[i] = v; im.data[i + 1] = v * 0.97; im.data[i + 2] = v * 0.9; im.data[i + 3] = 255; }
      x.putImageData(im, 0, 0); return c; });
    const gr = el("canvas", "", null); L.OV.insertBefore(gr, L.OV.firstChild); gr.width = 540; gr.height = 960; gr.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;mix-blend-mode:overlay;";
    return { st, SW, SH, cv, c: cv.getContext("2d"), lab, la: lab.querySelector(".a"), lb: lab.querySelector(".b"), tiles, gr, gg: gr.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // push amount: climbs 0.3..0.62, holds, pulls back 0.8..1.08
    const push = ioCubic(clamp((lt - 0.3) / 0.32)) * (1 - ioCubic(clamp((lt - 0.8) / 0.28)));
    if (push > 0.002) {
      L.video({ filter: `contrast(${(1 + 0.42 * push).toFixed(3)}) saturate(${(1 + 0.28 * push).toFixed(3)}) sepia(${(0.16 * push).toFixed(3)}) brightness(${(1 - 0.04 * push).toFixed(3)})` });
      L.grade({ grain: 1 + 1.6 * push, vignette: 1 + 0.5 * push });
      const t = s.tiles[k.F % 3], gg = s.gg, r = rng(k.F * 31 + 5);
      gg.clearRect(0, 0, 540, 960); gg.imageSmoothingEnabled = true;
      gg.drawImage(t, -Math.floor(r() * 40), -Math.floor(r() * 40), 600, 1040);
      s.gr.style.opacity = (0.5 * push).toFixed(3); s.gr.style.display = "block";
    } else s.gr.style.display = "none";
    // canister: rises, spins to the marked side (0.24..0.46), spins back (0.82..1.0), drops away
    const inP = spring(lt - 0.02, 0.62, 13), outP = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const spin = ioCubic(clamp((lt - 0.24) / 0.24)) * (1 - ioCubic(clamp((lt - 0.82) / 0.2)));
    const rot = spin * Math.PI + Math.sin(Math.PI * clamp((lt - 0.24) / 0.24)) * 0.08;   // radians of wrap rotation
    const CX = 180, CY = 1190;                           // canister centre on screen
    const ty = (1 - inP) * 260 + outP * 220, al = clamp(lt / 0.08) * (1 - outP);
    s.cv.style.transform = `translate(${CX - 130}px,${(CY - 170 + ty).toFixed(1)}px) rotate(${(-4 + (1 - clamp(inP)) * 10).toFixed(2)}deg)`;
    s.cv.style.opacity = al.toFixed(3);
    const c = s.c, Wd = 150, Hb = 200, x0 = 55, y0 = 70;
    c.clearRect(0, 0, 260, 340);
    // contact/drop shadow (falls left: light from the window)
    const sg = c.createRadialGradient(118, 300, 6, 118, 300, 110); sg.addColorStop(0, "rgba(24,12,4,.42)"); sg.addColorStop(1, "rgba(24,12,4,0)");
    c.save(); c.translate(118, 300); c.scale(1, 0.25); c.translate(-118, -300); c.fillStyle = sg; c.fillRect(0, 200, 260, 200); c.restore();
    // cylinder body: map each column to the label wrap
    const R = Wd / 2, off = (rot / (2 * Math.PI)) * s.SW;
    for (let i = 0; i < Wd; i++) {
      const u = (i + 0.5 - R) / R, a = Math.asin(clamp(u, -1, 1));
      let sx = ((a / (2 * Math.PI)) * s.SW + 180 + off) % s.SW; if (sx < 0) sx += s.SW;
      c.drawImage(s.st, sx, 0, 1, s.SH, x0 + i, y0, 1, Hb);
    }
    // cylinder shading: dark on the left, specular band toward the window side
    const sh = c.createLinearGradient(x0, 0, x0 + Wd, 0);
    sh.addColorStop(0, "rgba(24,12,4,.62)"); sh.addColorStop(0.25, "rgba(24,12,4,.18)"); sh.addColorStop(0.62, "rgba(255,244,226,0)");
    sh.addColorStop(0.76, "rgba(255,244,226,.38)"); sh.addColorStop(0.84, "rgba(255,244,226,.08)"); sh.addColorStop(1, "rgba(24,12,4,.35)");
    c.fillStyle = sh; c.fillRect(x0, y0, Wd, Hb);
    // metal caps (top with spool knob, bottom) and the felt lip
    const metal = (y, h) => { const mg = c.createLinearGradient(x0 - 4, 0, x0 + Wd + 4, 0);
      mg.addColorStop(0, "#4A4038"); mg.addColorStop(0.3, "#9A9086"); mg.addColorStop(0.72, "#EDE6DA"); mg.addColorStop(0.85, "#B9B0A4"); mg.addColorStop(1, "#5C534A");
      c.fillStyle = mg; c.fillRect(x0 - 4, y, Wd + 8, h); };
    metal(y0 - 14, 16); metal(y0 + Hb - 2, 16);
    const eg = c.createLinearGradient(x0, 0, x0 + Wd, 0); eg.addColorStop(0, "#6A6056"); eg.addColorStop(0.7, "#F2ECE2"); eg.addColorStop(1, "#7A7066");
    c.fillStyle = eg; c.beginPath(); c.ellipse(x0 + R, y0 - 14, R + 4, 10, 0, 0, 6.283); c.fill();
    c.fillStyle = "#2A221B"; c.fillRect(x0 + R - 15, y0 - 44, 30, 30);                       // spool knob
    c.fillStyle = "#4E443B"; c.beginPath(); c.ellipse(x0 + R, y0 - 44, 15, 5, 0, 0, 6.283); c.fill();
    c.fillStyle = "rgba(255,240,220,.35)"; c.fillRect(x0 + R + 6, y0 - 42, 4, 26);
    c.fillStyle = "#1A120C"; c.fillRect(x0 + Wd - 6, y0 + 40, 10, 120);                     // felt-lipped film slot
    c.fillStyle = "#3A2A1C"; c.fillRect(x0 + Wd + 4, y0 + 52, 22, 96);                       // film leader tongue
    c.fillStyle = "rgba(255,220,180,.18)"; for (let j = 0; j < 6; j++) c.fillRect(x0 + Wd + 8, y0 + 58 + j * 15, 6, 7);
    // readout pill
    const lp = oQuint(clamp((lt - 0.18) / 0.24));
    txt(s.la, spin > 0.5 ? "ISO 1600" : "ISO 400");
    const stops = Math.round(push * 2);
    txt(s.lb, stops > 0 ? `PUSH +${stops}` : "BOX SPEED");
    s.lb.style.color = stops >= 2 ? "var(--cream)" : "var(--tan)";
    fx(s.lab, lp * (1 - outP), 0, `translate(${(72 + (1 - lp) * -20).toFixed(1)}px,${(CY + 150 + ty * 0.6).toFixed(1)}px)`);
    // the push also gives a tiny gate weave
    if (push > 0.01) L.cam({ x: Math.sin(k.F * 2.1) * 1.2 * push, y: Math.cos(k.F * 1.7) * 1.0 * push, s: 1 + 0.012 * push });
  },
});
