// Coffee Ring: a mug bottom stamps a coffee-stain ring onto the frame; the shot is seen through it like a vignette
// (the frame outside soaks to a warm coffee wash with a darker tide-line rim), then the stain dries pale and fades away.
FX.def("cs_coffee-ring", {
  name: "Coffee Ring", cat: "frame",
  desc: "A mug bottom stamps down on the frame and leaves a real coffee ring around him: the shot is seen through the ring while everything outside soaks into a warm espresso wash with a dark tide-line rim and a few splashes, then the stain dries pale and fades away.",
  use: "Coffee, morning and 'café talk' moments, a warm handmade vignette to focus on a face, or a tactile transition beat.",
  needs: ["head"],
  params: {},
  pre: 0.02, post: 0.08,
  sfx: [["pv-thump", 0.02, -13, 0], ["pv-glass", 0.04, -22, 0], ["bubble", 0.16, -22, 0], ["pv-pad", 0.3, -24, 0], ["pv-reverse", 0.88, -22, 0]],
  setup(L) {
    const CX = 470, CY = 860, R = 360;
    const mk = (w) => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
    // irregular ring radius
    const r = rng(77), harm = [];
    for (let i = 0; i < 7; i++) harm.push([r() * 0.03 / (1 + i * 0.4), r() * 6.28, 2 + i * 2 + Math.floor(r() * 2)]);
    const rad = (a, k = 1) => R * (1 + harm.reduce((s, [am, ph, f]) => s + am * k * Math.sin(a * f + ph), 0));
    const ring = (g, dr) => { g.beginPath(); for (let i = 0; i <= 360; i++) { const a = i / 360 * Math.PI * 2, rr = rad(a) + dr; i ? g.lineTo(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr * 1.02) : g.moveTo(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr * 1.02); } g.closePath(); };
    // WASH: coffee soaked outside the ring
    const wash = mk(), w = wash.getContext("2d");
    const wg = w.createRadialGradient(CX, CY, R, CX, CY, 1500);
    wg.addColorStop(0, "rgba(160,104,58,1)"); wg.addColorStop(0.2, "rgba(150,98,56,1)"); wg.addColorStop(1, "rgba(96,58,30,1)");
    w.fillStyle = wg; w.fillRect(0, 0, 1080, 1920);
    // blotchy paper absorption
    for (let i = 0; i < 260; i++) { const x = r() * 1080, y = r() * 1920, s = 30 + r() * 160;
      const bg = w.createRadialGradient(x, y, 0, x, y, s); const dk = r() < .5;
      bg.addColorStop(0, dk ? "rgba(90,52,24,.18)" : "rgba(214,170,120,.2)"); bg.addColorStop(1, "rgba(0,0,0,0)"); w.fillStyle = bg; w.fillRect(x - s, y - s, s * 2, s * 2); }
    w.globalCompositeOperation = "destination-out"; w.fillStyle = "#000"; ring(w, 0); w.fill(); w.globalCompositeOperation = "source-over";
    // the tide line: coffee migrates to the edge, so the rim is darkest, fading outward
    const rim = mk(), m = rim.getContext("2d");
    m.filter = "blur(5px)"; m.strokeStyle = "rgba(52,24,8,1)"; m.lineWidth = 16; ring(m, 6); m.stroke(); ring(m, 6); m.stroke();
    m.filter = "blur(1.5px)"; m.strokeStyle = "rgba(60,30,10,.9)"; m.lineWidth = 4; ring(m, 1); m.stroke();
    m.filter = "blur(10px)"; m.strokeStyle = "rgba(110,64,28,.55)"; m.lineWidth = 40; ring(m, 34); m.stroke();
    // a second, offset partial ring (the mug was set down twice) and splash dots
    m.filter = "blur(2px)"; m.strokeStyle = "rgba(80,44,18,.55)"; m.lineWidth = 3;
    m.beginPath(); for (let i = 0; i <= 120; i++) { const a = 3.6 + i / 120 * 2.2, rr = rad(a) * 1.03; const x = CX + 40 + Math.cos(a) * rr, y = CY - 26 + Math.sin(a) * rr; i ? m.lineTo(x, y) : m.moveTo(x, y); } m.stroke();
    m.filter = "none";
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = R * (1.05 + r() * 0.35), x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d, s = 3 + r() * 11;
      m.fillStyle = "rgba(80,44,18,.75)"; m.beginPath(); m.arc(x, y, s, 0, 7); m.fill();
      m.strokeStyle = "rgba(60,30,10,.9)"; m.lineWidth = 1.6; m.beginPath(); m.arc(x, y, s, 0, 7); m.stroke(); }
    const cvW = el("canvas", "", L.OV); cvW.width = 1080; cvW.height = 1920; cvW.style.mixBlendMode = "multiply";
    const cvR = el("canvas", "", L.OV); cvR.width = 1080; cvR.height = 1920; cvR.style.mixBlendMode = "multiply";
    cvW.getContext("2d").drawImage(wash, 0, 0); cvR.getContext("2d").drawImage(rim, 0, 0);
    // a faint wet sheen on the rim, window side
    const gl = el("canvas", "", L.OV); gl.width = 1080; gl.height = 1920; gl.style.mixBlendMode = "screen";
    { const g = gl.getContext("2d"); g.save(); ring(g, -2); g.lineWidth = 3; g.strokeStyle = "rgba(255,226,180,.3)"; g.setLineDash([140, 900]); g.lineDashOffset = -40; g.filter = "blur(1px)"; g.stroke(); g.restore(); }
    // the one vermilion: a tiny pencil note beside the stain
    const note = el("div", "abs", L.OV);
    note.style.cssText = "left:120px;top:1330px;font:400 56px/1 Hand;color:#E4572E;transform:rotate(-7deg);white-space:nowrap;";
    note.textContent = "refill?";
    return { cvW, cvR, gl, note, CX, CY };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // stamp: comes down from slightly larger, lands with a tiny camera jolt
    const st = clamp(lt / 0.1), land = iCubic(st);
    const sc = lerp(1.12, 1, land);
    const jolt = lt > 0.1 ? Math.exp(-(lt - 0.1) * 30) * Math.sin((lt - 0.1) * 70) : 0;
    L.cam({ y: jolt * 7, s: 1 + jolt * 0.006 });
    // soak: the wash spreads in quickly after impact, then dries out over the exit
    const soak = oCubic(clamp((lt - 0.06) / 0.22));
    const dry = ioCubic(clamp((lt - (d - 0.36)) / 0.34));
    const tf = `translate(${s.CX}px, ${s.CY}px) scale(${(sc + dry * 0.02).toFixed(4)}) translate(${-s.CX}px, ${-s.CY}px)`;
    const vis = st > 0 && dry < 1;
    [s.cvW, s.cvR, s.gl].forEach(c => { c.style.display = vis ? "block" : "none"; c.style.transformOrigin = "0 0"; c.style.transform = tf; });
    s.cvW.style.opacity = (soak * 0.8 * (1 - dry)).toFixed(3);
    // rim lands first (the mug's bottom), then darkens as it wicks; it lingers a little longer while drying (tide line)
    s.cvR.style.opacity = (Math.min(1, st * 1.4) * (0.75 + 0.25 * soak) * (1 - dry * dry)).toFixed(3);
    s.cvR.style.filter = dry > 0.01 ? `blur(${(dry * 4).toFixed(2)}px)` : "none";
    s.gl.style.opacity = (soak * (1 - dry) * 0.9).toFixed(3);
    const ni = clamp((lt - 0.34) / 0.2);
    fx(s.note, oCubic(ni) * (1 - dry), 0, `rotate(-7deg) translateY(${((1 - oCubic(ni)) * 10).toFixed(1)}px)`);
    s.note.style.clipPath = `inset(0 ${((1 - ni) * 100).toFixed(1)}% 0 0)`;
  },
});
