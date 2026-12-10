// Sound On: a muted "Tap for sound" pill rises under him, a fingertip taps it, the mute slash retracts, waves
// unfurl from the speaker and soft rings ripple out while the label flips to "Sound on" with a live meter.
FX.def("pk_sound-on", {
  name: "Sound On", cat: "ui",
  desc: "A cream 'Tap for sound' pill with a muted speaker rises under him; a fingertip taps it, the mute slash pulls away, sound waves unfurl and claret rings ripple across the shot as it flips to 'Sound on' with a live ember meter.",
  use: "Hooks for audio-led reels, 'turn your sound on' prompts and music drops: tell people to listen without saying it.",
  needs: [],
  params: { off: "Tap for sound", on: "Sound on" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -18], ["pv-click", 0.36, -14], ["pv-glow", 0.42, -18], ["pv-chime", 0.5, -20], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params, CY = 1300, H = 108;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:0;top:0;width:1080px;height:1920px;`;
    // ripple rings (behind the pill)
    const rings = [0, 1, 2].map(() => { const r = el("div", "abs", wrap);
      r.style.cssText = "left:0;top:0;width:200px;height:200px;border-radius:50%;border:3px solid rgba(110,26,49,.75);"; return r; });
    const pill = el("div", "abs", wrap);
    pill.style.cssText = `left:540px;top:${CY - H / 2}px;height:${H}px;border-radius:${H / 2}px;overflow:hidden;` +
      `background:linear-gradient(180deg,#FFFCF9,#F8ECE5);border:1px solid rgba(255,255,255,.9);` +
      `box-shadow:0 30px 70px rgba(110,26,49,.34), 0 8px 20px rgba(110,26,49,.18), inset 0 1px 0 #fff;`;
    const well = el("div", "abs", pill);
    well.style.cssText = "left:16px;top:16px;width:76px;height:76px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8E2440,#6E1A31 60%,#55122A);box-shadow:inset 0 1px 0 rgba(255,255,255,.25);";
    well.innerHTML = `<svg width="76" height="76" viewBox="0 0 76 76" style="position:absolute;inset:0">
      <path d="M20 31h8l11-9v32l-11-9h-8z" fill="#FFF7F0" stroke="#FFF7F0" stroke-width="2" stroke-linejoin="round"/>
      <path class="w1" d="M45 31.5a8 8 0 0 1 0 13" fill="none" stroke="#FFF7F0" stroke-width="3.2" stroke-linecap="round"/>
      <path class="w2" d="M49.5 26a15 15 0 0 1 0 24" fill="none" stroke="#FFF7F0" stroke-width="3.2" stroke-linecap="round"/>
      <path class="w3" d="M54 21a22 22 0 0 1 0 34" fill="none" stroke="#FFF7F0" stroke-width="3.2" stroke-linecap="round"/>
      <path class="sl" d="M18 18L58 58" fill="none" stroke="#FFF7F0" stroke-width="4" stroke-linecap="round"/>
      <path class="slb" d="M18 18L58 58" fill="none" stroke="#6E1A31" stroke-width="9" stroke-linecap="round" opacity="0"/></svg>`;
    const svg = well.querySelector("svg");
    // the slash sits on a wine "gap" so it reads cleanly over the speaker
    svg.insertBefore(svg.querySelector(".slb"), svg.querySelector(".sl"));
    const waves = [".w1", ".w2", ".w3"].map(q => svg.querySelector(q));
    waves.forEach(w => { const l = w.getTotalLength ? 40 : 40; w.setAttribute("stroke-dasharray", "40 40"); });
    const slash = svg.querySelector(".sl"), slashB = svg.querySelector(".slb");
    [slash, slashB].forEach(p => p.setAttribute("stroke-dasharray", "57 57"));
    const mkLab = (t) => { const d = el("div", "abs", pill);
      d.style.cssText = "left:114px;top:0;height:108px;display:flex;align-items:center;white-space:nowrap;font:600 36px/1 var(--sans);letter-spacing:-.01em;color:var(--ink);";
      d.textContent = t; return d; };
    const offL = mkLab(P.off), onL = mkLab(P.on);
    const eq = el("div", "abs", pill);
    eq.style.cssText = "right:34px;top:36px;height:36px;display:flex;align-items:flex-end;gap:6px;";
    const bars = [0, 1, 2, 3].map(() => { const b = el("div", "", eq); b.style.cssText = "width:7px;height:36px;border-radius:4px;background:var(--ember);transform-origin:50% 100%;"; return b; });
    // fingertip
    const tip = el("div", "abs", wrap);
    tip.style.cssText = "left:0;top:0;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(255,247,240,.7),rgba(230,163,172,.45) 65%,rgba(201,112,127,.35));" +
      "border:3px solid rgba(110,26,49,.55);box-shadow:0 14px 34px rgba(110,26,49,.35), inset 0 2px 0 rgba(255,255,255,.6);";
    return { wrap, rings, pill, waves, slash, slashB, offL, onL, eq, bars, tip, CY };
  },
  frame(k, L, s) {
    const lt = k.lt, TAP = 0.36, CY = s.CY;
    const ex = k.out(0.2, iCubic);
    // pill: rises on a spring; presses on the tap; width eases between the two labels
    const up = spring(lt, 0.7, 15);
    const press = lt > TAP - 0.06 ? Math.exp(-(lt - TAP + 0.06) * 14) * Math.sin(clamp((lt - TAP + 0.06) / 0.14) * Math.PI) : 0;
    const sw = ioCubic(clamp((lt - TAP - 0.04) / 0.26));
    const w = lerp(420, 400, sw);
    s.pill.style.width = `${w.toFixed(1)}px`;
    s.pill.style.transform = `translateX(-50%) translateY(${((1 - up) * 140 + ex * 120).toFixed(1)}px) scale(${(1.3 * (1 - 0.06 * press - 0.08 * ex)).toFixed(4)})`;
    s.wrap.style.opacity = (clamp(up * 2) * (1 - ex)).toFixed(3);
    s.wrap.style.filter = ex > 0.02 ? `blur(${(ex * 6).toFixed(2)}px)` : "none";
    // labels: off slides up and out, on slides up in
    fx(s.offL, 1 - sw, sw * 4, `translateY(${(-sw * 50).toFixed(1)}px)`);
    fx(s.onL, sw, (1 - sw) * 4, `translateY(${((1 - sw) * 50).toFixed(1)}px)`);
    // slash retracts; waves unfurl one by one
    const sl = ioCubic(clamp((lt - TAP) / 0.16));
    s.slash.setAttribute("stroke-dashoffset", (-57 * sl).toFixed(1));
    s.slashB.setAttribute("stroke-dashoffset", (-57 * sl).toFixed(1));
    s.slashB.setAttribute("opacity", "1");
    s.waves.forEach((wv, i) => {
      const p = oCubic(clamp((lt - TAP - 0.08 - i * 0.07) / 0.18));
      wv.setAttribute("stroke-dashoffset", (40 * (1 - p)).toFixed(1));
      wv.style.visibility = p > 0.001 ? "visible" : "hidden";
    });
    // live meter
    const eqOn = clamp((lt - TAP - 0.2) / 0.15);
    s.eq.style.opacity = eqOn.toFixed(3);
    s.bars.forEach((b, i) => {
      const v = 0.3 + 0.7 * Math.abs(Math.sin(lt * (13 + i * 4.3) + i * 1.7)) * (0.6 + 0.4 * Math.sin(lt * 5 + i));
      b.style.transform = `scaleY(${(eqOn * v + 0.12).toFixed(3)})`;
    });
    // fingertip comes in, presses, lifts away
    const tx = 540 - (w / 2 - 54) * 1.3, ty = CY;
    const tin = oCubic(clamp((lt - 0.16) / 0.18)), tout = iCubic(clamp((lt - TAP - 0.06) / 0.2));
    const tsc = 1.25 - 0.25 * tin - 0.12 * press + 0.2 * tout;
    s.tip.style.opacity = (tin * (1 - tout) * 0.95).toFixed(3);
    s.tip.style.transform = `translate(${(tx - 55 + (1 - tin) * 60 + tout * 40).toFixed(1)}px,${(ty - 55 + (1 - tin) * 80 + tout * 60).toFixed(1)}px) scale(${tsc.toFixed(3)})`;
    // ripples from the speaker
    s.rings.forEach((r, i) => {
      const p = clamp((lt - TAP - 0.06 - i * 0.13) / 0.6);
      const rad = lerp(40, 430, oCubic(p));
      r.style.display = p > 0 && p < 1 ? "block" : "none";
      r.style.transform = `translate(${(tx - 100).toFixed(1)}px,${(ty - 100).toFixed(1)}px) scale(${(rad / 100).toFixed(4)})`;
      r.style.opacity = ((1 - p) * 0.9).toFixed(3);
      r.style.borderWidth = `${(3 * 100 / rad).toFixed(2)}px`;
    });
  },
});
