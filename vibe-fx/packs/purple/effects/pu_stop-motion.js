// Stop Motion: the footage drops to 8 fps with hand-animated jitter, a lilac onion-skin ghost and an exposure-sheet strip.
FX.def("pu_stop-motion", {
  name: "Stop Motion", cat: "camera",
  desc: "The footage drops to choppy 8 fps like hand-animated stop-motion, with per-frame jitter, a lilac onion-skin ghost of the last frame and a glass exposure-sheet strip that steps one thumbnail per frame.",
  use: "Playful or handmade beats, 'frame by frame' explanations, or to make a simple pose feel crafted and tactile.",
  needs: ["cut"],
  params: { fps: 8 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-tick", 0.157, -21], ["pv-tick2", 0.282, -23], ["pv-tick", 0.407, -22], ["pv-tick2", 0.532, -23],
        ["pv-tick", 0.657, -22], ["pv-tick2", 0.782, -23], ["pv-tick", 0.907, -22], ["pv-reverse", 1.0, -20]],
  setup(L) {
    const defs = el("div", "abs", L.IB);
    defs.style.cssText = "width:0;height:0;overflow:hidden;";
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="puSMonion" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 .73  0 0 0 0 .66  0 0 0 0 .95  0 0 0 1 0"/></filter></svg>`;
    const ghost = el("div", "person", L.IB);
    ghost.style.filter = "url(#puSMonion) blur(0.6px)";
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:66px;top:1308px;width:900px;height:262px;border-radius:30px;background:linear-gradient(180deg, rgba(34,27,69,.62), rgba(18,13,42,.7));border:1px solid var(--hair);backdrop-filter:blur(24px) saturate(1.2);-webkit-backdrop-filter:blur(24px) saturate(1.2);box-shadow:0 30px 80px rgba(8,4,28,.55), 0 8px 24px rgba(8,4,28,.35), inset 0 1px 0 rgba(255,255,255,.08);overflow:hidden;";
    const head = el("div", "abs", card);
    head.style.cssText = "left:30px;right:30px;top:22px;height:30px;display:flex;justify-content:space-between;align-items:center;font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted);text-transform:uppercase;white-space:nowrap;";
    head.innerHTML = `<span>Exposure sheet · <b class="fps" style="color:var(--ivory);font-weight:700">24</b> fps</span><span>Frame <b class="fr" style="color:var(--ivory);font-weight:700">000</b></span>`;
    const win = el("div", "abs", card);
    win.style.cssText = "left:0;right:0;top:66px;height:176px;overflow:hidden;";
    const sp = el("div", "abs", win);   // sprocket rows
    sp.style.cssText = "left:0;top:0;width:900px;height:176px;";
    const strip = el("div", "abs", win);
    strip.style.cssText = "left:0;top:0;width:900px;height:176px;";
    const PITCH = 118, CW = 102, CH = 132, N = 9;
    const cells = [];
    for (let j = 0; j < N; j++) {
      const c = el("div", "abs", strip);
      c.style.cssText = `top:14px;width:${CW}px;height:${CH}px;border-radius:8px;background-color:#1A1438;background-repeat:no-repeat;box-shadow:0 8px 18px rgba(8,4,28,.45), inset 0 0 0 1px rgba(245,241,250,.14);`;
      const n = el("div", "abs", strip);
      n.style.cssText = `top:150px;width:${CW}px;text-align:center;font:500 20px var(--mono);letter-spacing:.12em;color:var(--faint);`;
      cells.push({ c, n });
    }
    // sprocket holes, scrolling with the strip
    const holes = [];
    for (let j = 0; j < 22; j++) { const h = el("div", "abs", strip);
      h.style.cssText = "top:0px;width:22px;height:9px;border-radius:3px;background:rgba(245,241,250,.16);"; holes.push(h); }
    // playhead (the one saffron hit)
    const ph = el("div", "abs", win);
    ph.style.cssText = `left:${450 - CW / 2 - 5}px;top:9px;width:${CW + 10}px;height:${CH + 10}px;border-radius:12px;border:3px solid var(--saffron);box-shadow:0 0 24px rgba(255,181,71,.35);`;
    // edge fades so cells slide in and out of soft light
    const fade = el("div", "abs", win);
    fade.style.cssText = "inset:0;background:linear-gradient(90deg, rgba(20,15,46,.95), rgba(20,15,46,0) 22%, rgba(20,15,46,0) 78%, rgba(20,15,46,.95));";
    return { ghost, card, strip, cells, holes, ph, fps: head.querySelector(".fps"), fr: head.querySelector(".fr"), PITCH, CW, N };
  },
  frame(k, L, s) {
    const FPSs = 8, D = k.d, lt = k.lt;
    const ea = k.env(0.22, 0.18, oExpo, iCubic);
    // the frame-rate drop happens 0.1 s in, and it returns to 24 fps just before the exit ends
    const choppy = lt >= 0.1 && lt < D - 0.05;
    const n = Math.floor(k.t * FPSs + 1e-6);         // held-frame index
    const held = n / FPSs, phase = k.t - held;
    const f24 = Math.floor(held * 24 + 1e-6);
    if (choppy) {
      L.foot(f24);
      // hand-animated wobble: every held frame sits a hair off, with a tiny exposure flicker
      const r = rng(9001 + n * 31);
      const jx = (r() - 0.5) * 6, jy = (r() - 0.5) * 4, jr = (r() - 0.5) * 0.5, ev = 1 + (r() - 0.5) * 0.07;
      L.cam({ x: jx, y: jy, r: jr, s: 1.012 });
      L.video({ filter: `brightness(${ev.toFixed(3)}) contrast(1.03)` });
      // onion skin: the previous held frame as a lilac ghost behind him
      const pf = Math.max(0, Math.floor((n - 1) / FPSs * 24 + 1e-6));
      L.cut(true);
      L.person(s.ghost, pf);
      const r2 = rng(9001 + (n - 1) * 31);
      const gx = (r2() - 0.5) * 6 - jx, gy = (r2() - 0.5) * 4 - jy;
      s.ghost.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px)`;
      s.ghost.style.opacity = (0.34 * ea).toFixed(3);
      vis(s.ghost, true);
    } else vis(s.ghost, false);
    // fps readout counts down 24 -> 8 as the drop lands
    const dropP = clamp((lt - 0.02) / 0.16);
    const fpsV = lt > D - 0.05 ? 24 : [24, 16, 12, 8][Math.min(3, Math.floor(dropP * 4))];
    txt(s.fps, String(fpsV).padStart(2, "0"));
    txt(s.fr, String(n).padStart(3, "0"));
    // card
    fx(s.card, Math.min(1, ea * 1.4), (1 - ea) * 10, `translateY(${((1 - ea) * 70).toFixed(1)}px) scale(${(0.97 + 0.03 * ea).toFixed(4)})`);
    // strip: steps one cell per held frame (a 2-frame eased snap, like a film advance)
    const snap = 1 - oQuint(clamp(phase / 0.075));
    const off = s.PITCH * snap * (choppy ? 1 : 0);
    const mid = (s.N - 1) / 2;
    s.cells.forEach((C, j) => {
      const rel = j - mid, idx = n + rel;
      const x = 450 - s.CW / 2 + rel * s.PITCH + off;
      C.c.style.left = x.toFixed(1) + "px"; C.n.style.left = x.toFixed(1) + "px";
      const ff = clamp(Math.floor(idx / FPSs * 24 + 1e-6), 0, 357);
      L.frameEl(C.c, ff);
      C.c.style.backgroundSize = "207px 368px"; C.c.style.backgroundPosition = "-58px -60px";
      const cur = rel === 0;
      C.c.style.filter = cur ? "none" : rel > 0 ? "brightness(.52)" : "brightness(.78)";
      txt(C.n, String(Math.max(0, idx)).padStart(3, "0"));
      C.n.style.color = cur ? "var(--ivory)" : "var(--faint)";
    });
    s.holes.forEach((h, j) => {
      const x = ((j * 44 + off) % 968) - 34;
      h.style.left = x.toFixed(1) + "px";
    });
    // playhead pulses each time a frame lands
    const pulse = 1 + 0.04 * (1 - oCubic(clamp(phase / 0.12))) * (choppy ? 1 : 0);
    s.ph.style.transform = `scale(${pulse.toFixed(4)})`;
  },
});
