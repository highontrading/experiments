// Piano Hammers: the upright's upper front panel turns to glass, revealing the action inside: felt hammers rising
// in a rippling arpeggio against bronze-framed strings that shimmer as they are struck, then the wood returns.
FX.def("cs_piano-hammers", {
  name: "Piano Hammers", cat: "decor",
  desc: "The upright piano's front panel melts into glass and reveals its action: a row of cream felt hammers strike the strings in a rippling arpeggio, each string shivering with a warm glint, before the walnut closes back over.",
  use: "Music, rhythm or 'what's going on inside' beats; a crafted reveal of how something works.",
  needs: ["cut"],
  params: { notes: "C4 · E4 · G4 · C5" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -19, -0.5], ["pv-tick", 0.26, -20, -0.6], ["pv-tick2", 0.36, -20, -0.5], ["pv-tick", 0.46, -20, -0.4], ["pv-tick2", 0.56, -19, -0.3], ["pv-chime", 0.62, -21, -0.4], ["pv-reverse", 1.0, -23, -0.5]],
  setup(L) {
    const X0 = 18, Y0 = 700, X1 = 326, Y1 = 988, Wd = X1 - X0, Hd = Y1 - Y0;
    // static interior (cavity, bronze plate, tuning pins, strings) on an offscreen canvas
    const st = document.createElement("canvas"); st.width = Wd; st.height = Hd; const g = st.getContext("2d");
    let gr = g.createLinearGradient(0, 0, Wd, 0); gr.addColorStop(0, "#1c130c"); gr.addColorStop(1, "#2a1d13");
    g.fillStyle = gr; g.fillRect(0, 0, Wd, Hd);
    // bronze plate band with pins
    gr = g.createLinearGradient(0, 0, 0, 58); gr.addColorStop(0, "#5a4026"); gr.addColorStop(.5, "#9b764a"); gr.addColorStop(1, "#4a331d");
    g.fillStyle = gr; g.fillRect(0, 6, Wd, 52);
    for (let i = 0; i < 7; i++) { const cx = 24 + i * 44; const rg = g.createRadialGradient(cx - 3, 28, 2, cx, 32, 14); rg.addColorStop(0, "#6a4a2a"); rg.addColorStop(1, "#3a2615");
      g.fillStyle = rg; g.beginPath(); g.ellipse(cx, 32, 13, 9, 0, 0, 7); g.fill(); }
    for (let x = 6; x < Wd; x += 7) for (let r = 0; r < 2; r++) { const y = 12 + r * 38 + ((x / 7) % 2) * 4;
      g.fillStyle = "#d8c39a"; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); g.fillStyle = "rgba(20,12,6,.6)"; g.fillRect(x - 1, y + 1.5, 2.4, 2); }
    // lower bronze bridge rail
    gr = g.createLinearGradient(0, Hd - 120, 0, Hd - 104); gr.addColorStop(0, "#6b4c2c"); gr.addColorStop(1, "#3a2816");
    g.fillStyle = gr; g.fillRect(0, Hd - 120, Wd, 14);
    // hammer rail (felt-covered, sepia)
    g.fillStyle = "#3b2a1b"; g.fillRect(0, Hd - 24, Wd, 10);
    g.fillStyle = "rgba(200,167,122,.25)"; g.fillRect(0, Hd - 24, Wd, 2);
    const strings = [];
    for (let x = 4; x < Wd - 2; x += 4.6) { const bass = x < Wd * 0.34; strings.push({ x, bass }); }
    // dark cavity depth: soft inner shadow top/right (light comes from the window, screen-right, so the right wall is in shade)
    const wrap = el("div", "abs", L.IB); wrap.style.cssText = `left:${X0}px;top:${Y0}px;width:${Wd}px;height:${Hd}px;border-radius:8px;overflow:hidden;`;
    const cv = el("canvas", "", wrap); cv.width = Wd; cv.height = Hd;
    const glass = el("div", "abs", wrap);
    glass.style.cssText = `left:0;top:0;width:${Wd}px;height:${Hd}px;border-radius:8px;box-shadow:inset -18px 0 30px rgba(10,6,3,.7),inset 0 22px 30px rgba(10,6,3,.75),inset 10px 0 18px rgba(255,220,170,.08),inset 0 0 0 2px rgba(23,17,12,.9),inset 0 0 0 3px rgba(227,192,138,.22);`;
    const ghost = el("div", "abs", wrap); ghost.style.cssText = `left:${-X0}px;top:${-Y0}px;width:1080px;height:1920px;opacity:.16;mix-blend-mode:screen;`;
    const sheen = el("div", "abs", wrap);
    sheen.style.cssText = `left:-200px;top:-40px;width:140px;height:${Hd + 80}px;background:linear-gradient(90deg,rgba(255,240,215,0),rgba(255,240,215,.16) 45%,rgba(255,240,215,.05) 60%,rgba(255,240,215,0));transform:skewX(-18deg);`;
    const lab = el("div", "abs", L.IB);
    lab.style.cssText = `left:${X0 + 22}px;top:${Y1 + 92}px;white-space:nowrap;text-shadow:0 1px 10px rgba(24,12,4,.85)`;
    lab.innerHTML = `<div style="display:flex;align-items:baseline;gap:14px"><span class="dot" style="width:9px;height:9px;box-shadow:0 0 10px var(--ember);transform:translateY(-8px)"></span><span class="nt" style="font:italic 400 64px var(--serif);color:var(--cream);line-height:1">C4</span></div>
      <div style="font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted);margin-top:6px">FELT · ACTION</div>`;
    return { ghost, X0, Y0, Wd, Hd, st, strings, wrap, cv, g: cv.getContext("2d"), glass, sheen, lab, nt: lab.querySelector(".nt") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Wd = s.Wd, Hd = s.Hd, g = s.g;
    L.cut(true);
    const a = oCubic(clamp(lt / 0.24)), b = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const op = a * (1 - b);
    vis(s.wrap, op > 0.002); vis(s.lab, op > 0.002);
    if (op <= 0.002) return;
    // glass reveal: grows from a soft ellipse in the middle of the panel
    const r = 40 + 420 * a * (1 - b * 0.0);
    const m = `radial-gradient(ellipse ${r.toFixed(0)}px ${(r * 0.9).toFixed(0)}px at 50% 60%, #000 55%, transparent 100%)`;
    s.wrap.style.webkitMaskImage = m; s.wrap.style.maskImage = m;
    s.wrap.style.opacity = (1 - b).toFixed(3);
    g.clearRect(0, 0, Wd, Hd); g.drawImage(s.st, 0, 0);
    // hammer timing: an arpeggio wave left -> right, then a second, shorter ripple
    const N = 18, hw = Wd / N, hit = new Array(N).fill(0);
    for (let i = 0; i < N; i++) {
      const t1 = 0.24 + (i / N) * 0.36, t2 = 0.66 + ((N - 1 - i) / N) * 0.22;
      const f = (t) => { const u = (lt - t) / 0.16; return u <= 0 || u >= 1 ? 0 : (u < 0.35 ? oCubic(u / 0.35) : 1 - ioSine((u - 0.35) / 0.65)); };
      hit[i] = Math.max(f(t1), i % 2 === 0 ? f(t2) * 0.85 : 0);
    }
    // strings: vibrate after their hammer struck
    s.strings.forEach((st, j) => {
      const hi = Math.min(N - 1, Math.floor(st.x / hw));
      const t1 = 0.24 + (hi / N) * 0.36, since = lt - t1 - 0.05;
      const vib = since > 0 ? Math.exp(-since * 5) : 0;
      const amp = vib * 1.6;
      g.strokeStyle = st.bass ? `rgba(196,142,84,${(.55 + vib * .4).toFixed(3)})` : `rgba(226,214,196,${(.42 + vib * .5).toFixed(3)})`;
      g.lineWidth = st.bass ? 2.1 : 1.1;
      g.beginPath();
      for (let y = 58; y <= Hd - 24; y += 12) { const ox = Math.sin(y * 0.045 + lt * 90 + j) * amp * Math.sin(Math.PI * (y - 58) / (Hd - 82)); y === 58 ? g.moveTo(st.x + ox, y) : g.lineTo(st.x + ox, y); }
      g.stroke();
      if (vib > 0.05) { g.strokeStyle = `rgba(255,214,160,${(vib * .35).toFixed(3)})`; g.lineWidth = 4; g.beginPath(); g.moveTo(st.x, 80); g.lineTo(st.x, Hd - 40); g.stroke(); }
    });
    // dampers row
    for (let i = 0; i < N; i++) { const x = i * hw + hw * 0.18; const lift = hit[i] * 5;
      g.fillStyle = "rgba(120,96,70,.6)"; g.fillRect(x + hw * 0.3, Hd - 152 - lift, 1.2, 30);
      g.fillStyle = "#4a3624"; g.beginPath(); g.roundRect(x + hw * 0.08, Hd - 170 - lift, hw * 0.48, 16, 3); g.fill(); g.fillStyle = "rgba(226,211,187,.22)"; g.fillRect(x + hw * 0.08, Hd - 170 - lift, hw * 0.48, 1.5); }
    // hammers: shank + felt head; a strike pushes the head up and back (smaller)
    for (let i = 0; i < N; i++) {
      const h = hit[i], cx = i * hw + hw / 2, sc = 1 - 0.1 * h, top = Hd - 108 - 30 * h;
      g.fillStyle = "#6b4e33"; g.fillRect(cx - 1.4, top + 26 * sc, 2.8, Hd - 24 - (top + 26 * sc));
      const w = hw * 0.7 * sc, hh = 46 * sc;
      // contact shadow on the bridge rail
      g.fillStyle = `rgba(10,6,3,${(.35 - h * .15).toFixed(3)})`; g.fillRect(cx - w / 2 - 2, top + hh, w + 4, 4);
      const fg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      fg.addColorStop(0, "#b9a684"); fg.addColorStop(.6, "#efe3cc"); fg.addColorStop(1, "#fff4e0");
      g.fillStyle = fg; g.beginPath(); g.roundRect(cx - w / 2, top, w, hh, [w / 2, w / 2, 2, 2]); g.fill();
      g.fillStyle = "rgba(140,106,72,.85)"; g.fillRect(cx - w / 2, top + hh * 0.62, w, hh * 0.16);
      if (i === 12) { g.fillStyle = "rgba(228,87,46,.9)"; g.fillRect(cx - w / 2, top + hh * 0.62, w, hh * 0.16); }
    }
    // warm window light from the right across the interior
    const lg = g.createLinearGradient(0, 0, Wd, 0); lg.addColorStop(0, "rgba(255,220,170,0)"); lg.addColorStop(1, "rgba(255,214,160,.10)");
    g.fillStyle = lg; g.fillRect(0, 0, Wd, Hd);
    // glass sheen sweeps once
    const sp = ioCubic(clamp((lt - 0.08) / 0.7));
    s.sheen.style.transform = `translateX(${(sp * (Wd + 340)).toFixed(1)}px) skewX(-18deg)`;
    // label: current note
    const notes = this.params.notes.split(" · "), ni = clamp(Math.floor((lt - 0.24) / 0.09), 0, notes.length - 1);
    txt(s.nt, notes[ni]); L.frameEl(s.ghost);
    const li = oQuint(clamp((lt - 0.16) / 0.26));
    fx(s.lab, li * (1 - b), 0, `translateY(${((1 - li) * 14).toFixed(1)}px)`);
  },
});
