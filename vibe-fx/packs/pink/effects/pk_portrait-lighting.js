// Portrait Lighting: an iPhone-style portrait-lighting dial cycles Natural > Studio > Contour > Stage; on Stage the set falls to deep claret.
FX.def("pk_portrait-lighting", {
  name: "Portrait Lighting", cat: "camera",
  desc: "A frosted-wine portrait-lighting dial clicks through Natural, Studio, Contour and Stage light: the face brightens, the contours deepen, then the blush set drops away into a deep claret stage with a soft spotlight.",
  use: "Openers and 'glow up' beats: when the look of the shot itself is the point.",
  needs: ["cut", "head"],
  params: { modes: "Natural, Studio, Contour, Stage" },
  pre: 0.0, post: 0.12,
  sfx: [["pv-glass", 0.02, -18], ["pv-tick", 0.30, -16, 0.1], ["pv-tick2", 0.52, -16, 0.15], ["pv-thump", 0.74, -14], ["pv-pad", 0.74, -24], ["pv-reverse", 1.02, -22]],
  setup(L) {
    // stage background: deep claret with a soft spotlight pool behind him
    const stage = el("div", "abs", L.BG);
    stage.style.cssText = "inset:0;background:radial-gradient(80% 26% at 50% 0%, #D98A9B 0%, #C26A80 38%, rgba(160,60,88,0) 100%), radial-gradient(46% 30% at 50% 36%, #9A2C49 0%, #74203A 45%, #4C1022 100%);";
    const floor = el("div", "abs", stage);
    floor.style.cssText = "left:140px;width:800px;top:1760px;height:150px;border-radius:50%;background:radial-gradient(closest-side, rgba(255,214,222,.16), rgba(255,214,222,0));";
    // contour shading (multiply) + studio fill (screen) over the footage
    const contour = el("div", "abs", L.IF);
    contour.style.cssText = "inset:0;mix-blend-mode:multiply;background:radial-gradient(38% 46% at 50% 44%, rgba(255,255,255,0) 40%, rgba(122,36,62,.55) 100%);";
    const fill = el("div", "abs", L.IF);
    fill.style.cssText = "inset:0;mix-blend-mode:screen;";
    // face bracket
    const br = el("div", "abs", L.OV);
    br.innerHTML = `<svg width="200" height="236" viewBox="0 0 240 280" style="position:absolute;left:-100px;top:-118px;overflow:visible">
      <g fill="none" stroke="#FFF7F0" stroke-width="3" stroke-linecap="round"><path d="M4 40 V4 H40 M200 4 H236 V40 M236 240 V276 H200 M40 276 H4 V240"/></g></svg>`;
    // mode chip
    const chip = el("div", "abs pill", L.OV);
    chip.style.cssText += ";left:540px;top:1268px;height:62px;padding:0 26px;gap:12px;white-space:nowrap;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--ink);background:rgba(255,247,240,.9);";
    chip.innerHTML = `<span class="dot"></span><span class="lb">Natural Light</span>`;
    // dial
    const panel = el("div", "abs glass-wine", L.OV);
    panel.style.cssText += ";left:200px;top:1356px;width:680px;height:176px;border-radius:44px;overflow:hidden;";
    panel.innerHTML = `<div style="position:absolute;left:0;right:0;bottom:20px;text-align:center;font:500 20px var(--mono);letter-spacing:.3em;color:rgba(255,247,240,.62)">PORTRAIT · f/2.8</div>`;
    const strip = el("div", "abs", panel); strip.style.cssText = "left:340px;top:22px;height:100px;width:0;";
    const cube = (mode) => {
      const top = "28,6 47,17 28,28 9,17", lf = "9,17 28,28 28,50 9,39", rt = "28,28 47,17 47,39 28,50";
      const f = "#FFF7F0", st = `stroke="#FFF7F0" stroke-width="1.8" stroke-linejoin="round"`;
      const parts = mode === 0 ? `<polygon points="${top}" fill="none" ${st}/><polygon points="${lf}" fill="none" ${st}/><polygon points="${rt}" fill="none" ${st}/>`
        : mode === 1 ? `<polygon points="${top}" fill="${f}" ${st}/><polygon points="${lf}" fill="rgba(255,247,240,.35)" ${st}/><polygon points="${rt}" fill="rgba(255,247,240,.35)" ${st}/>`
        : mode === 2 ? `<polygon points="${top}" fill="rgba(255,247,240,.35)" ${st}/><polygon points="${lf}" fill="${f}" ${st}/><polygon points="${rt}" fill="none" ${st}/>`
        : `<polygon points="${top}" fill="${f}" ${st}/><polygon points="${lf}" fill="${f}" ${st}/><polygon points="${rt}" fill="${f}" ${st}/>`;
      return `<svg width="56" height="56" viewBox="0 0 56 56">${parts}</svg>`;
    };
    const icons = [0, 1, 2, 3].map(i => { const d = el("div", "abs", strip);
      d.style.cssText = `left:${i * 128 - 46}px;top:4px;width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid rgba(255,247,240,.28);background:${i === 3 ? "rgba(42,11,20,.55)" : "rgba(255,247,240,.06)"}`;
      d.innerHTML = cube(i); return d; });
    const ring = el("div", "abs", panel);
    ring.style.cssText = "left:286px;top:18px;width:108px;height:108px;border-radius:50%;border:2.5px solid #E2C18A;box-shadow:0 0 0 6px rgba(226,193,138,.12);";
    return { stage, contour, fill, br, chip, lb: chip.querySelector(".lb"), panel, strip, icons, ring };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // dial position: 0 Natural, 1 Studio, 2 Contour, 3 Stage
    const sw = (a, d = 0.13) => ioCubic(clamp((lt - a) / d));
    const m = sw(0.28) + sw(0.50) + sw(0.72);
    const ex = k.out(0.22, ioSine), e = 1 - ex;
    const bump = (i) => Math.max(0, 1 - Math.abs(m - i));
    const studio = bump(1) * e, contour = bump(2) * e, stage = clamp(m - 2) * e;
    // looks
    const br = 1 + 0.08 * studio - 0.03 * contour, ct = 1 + 0.03 * studio + 0.14 * contour + 0.1 * stage;
    if (studio + contour + stage > 0.001) L.video({ filter: `brightness(${br.toFixed(3)}) contrast(${ct.toFixed(3)}) saturate(${(1 - 0.06 * contour).toFixed(3)})` });
    s.contour.style.opacity = (contour * 0.9 + stage * 0.35).toFixed(3);
    const [hx, ht, hw, chin] = k.head;
    s.fill.style.background = `radial-gradient(260px 300px at ${hx}px ${(ht + chin) / 2}px, rgba(255,240,232,.42), rgba(255,240,232,0) 70%)`;
    s.fill.style.opacity = (studio * 0.9 + stage * 0.5).toFixed(3);
    s.stage.style.opacity = stage > 0.001 ? 1 : 0;
    if (stage > 0.001) { L.video({ opacity: 1 - stage }); L.cut(true); }
    L.cam({ s: 1 + 0.035 * ioSine(clamp(lt / 0.9)) * e });
    // UI
    const ui = Math.min(k.inn(0.26, oExpo), 1 - k.out(0.18, iCubic));
    const rise = (1 - spring(lt, 0.72, 15)) * 90 + k.out(0.18, iCubic) * 60;
    fx(s.panel, ui, 0, `translateY(${rise.toFixed(1)}px)`);
    const cr = (1 - spring(lt - 0.05, 0.7, 15)) * 60 + k.out(0.18, iCubic) * 40;
    const mi = Math.round(m);
    txt(s.lb, ["Natural", "Studio", "Contour", "Stage"][mi] + " Light");
    // chip pops on each mode change
    const ch = [0.28, 0.5, 0.72].reduce((a, t) => a + Math.sin(clamp((lt - t - 0.06) / 0.16) * Math.PI) * 0.06, 0);
    fx(s.chip, ui, 0, `translate(-50%, ${cr.toFixed(1)}px) scale(${(1 + ch).toFixed(3)})`);
    s.strip.style.transform = `translateX(${(-m * 128).toFixed(2)}px)`;
    s.icons.forEach((d, i) => { const dd = Math.abs(i - m);
      d.style.opacity = clamp(1 - dd * 0.38, 0.25, 1).toFixed(3);
      d.style.transform = `scale(${(1.08 - Math.min(dd, 1) * 0.2).toFixed(3)})`; });
    // face bracket locks on
    const bl = spring(lt - 0.04, 0.6, 16);
    const bo = Math.min(clamp((lt - 0.04) / 0.1), 1 - k.out(0.16));
    s.br.style.transform = `translate(${hx.toFixed(1)}px,${((ht + chin) / 2 + 6).toFixed(1)}px) scale(${lerp(1.5, 1, bl).toFixed(3)})`;
    s.br.style.opacity = (bo * (0.95 - 0.35 * clamp((lt - 0.4) / 0.3))).toFixed(3);
  },
});
