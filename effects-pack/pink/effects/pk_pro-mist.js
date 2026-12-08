// Pro-Mist: a diffusion-filter dial clicks from 1/8 to 1/2 and the shot blooms like a Black Pro-Mist: highlights
// (his tee, skin) halate in warm cream, contrast softens, then it all clears back to crisp.
FX.def("pk_pro-mist", {
  name: "Pro-Mist", cat: "camera",
  desc: "A claret lens-filter dial turns from 1/8 to 1/2 and the shot blooms like a Black Pro-Mist: only the highlights (the tee, the skin) halate into a warm cream glow, blacks lift a touch and the image turns dreamy before clearing back to crisp.",
  use: "Dreamy, nostalgic and romantic beats, beauty and fashion close-outs: the in-camera diffusion look without a filter.",
  needs: [],
  params: { steps: ["1/8", "1/4", "1/2"] },
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.0, -20], ["pv-glow", 0.06, -20], ["pv-tick2", 0.38, -18, -0.5], ["pv-tick2", 0.66, -18, -0.5], ["pv-pad", 0.4, -22], ["pv-shimmer", 0.72, -22], ["pv-reverse", 1.26, -22]],
  setup(L) {
    const P = this.params;
    const b1 = el("div", "abs", L.OV);   // tight halation
    b1.style.cssText = "inset:0;background-size:100% 100%;mix-blend-mode:screen;filter:brightness(.62) contrast(5) saturate(.5) sepia(.45) blur(26px);";
    const b2 = el("div", "abs", L.OV);   // wide veil
    b2.style.cssText = "inset:0;background-size:100% 100%;mix-blend-mode:screen;filter:brightness(.66) contrast(3.4) sepia(.6) blur(70px);";
    // the dial
    const D = 236, cx = 184, cy = 1296;
    const dial = el("div", "abs", L.OV);
    dial.style.cssText = `left:${cx - D / 2}px;top:${cy - D / 2}px;width:${D}px;height:${D + 96}px;transform-origin:${D / 2}px ${D / 2}px;`;
    const knurl = Array.from({ length: 90 }, (_, i) => `<rect x="${D / 2 - 1.6}" y="3" width="3.2" height="15" rx="1.2" fill="${i % 2 ? "#8E2440" : "#4A1225"}" transform="rotate(${i * 4} ${D / 2} ${D / 2})"/>`).join("");
    const marks = Array.from({ length: 36 }, (_, i) => `<rect x="${D / 2 - 0.9}" y="28" width="1.8" height="${i % 3 ? 5 : 9}" fill="${i % 3 ? "rgba(42,11,20,.3)" : "rgba(42,11,20,.6)"}" transform="rotate(${i * 10} ${D / 2} ${D / 2})"/>`).join("");
    dial.innerHTML = `
      <div style="position:absolute;left:0;top:0;width:${D}px;height:${D}px;border-radius:50%;box-shadow:var(--shadow);"></div>
      <svg class="rot" width="${D}" height="${D}" viewBox="0 0 ${D} ${D}" style="position:absolute;left:0;top:0;overflow:visible">
        <defs><radialGradient id="pm-ring" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#9B3550"/><stop offset=".6" stop-color="#6E1A31"/><stop offset="1" stop-color="#3E0F1D"/></radialGradient></defs>
        <circle cx="${D / 2}" cy="${D / 2}" r="${D / 2}" fill="url(#pm-ring)"/>
        ${knurl}
        <circle cx="${D / 2}" cy="${D / 2}" r="${D / 2 - 22}" fill="rgba(255,247,240,.92)"/>
        <circle cx="${D / 2}" cy="${D / 2}" r="${D / 2 - 22}" fill="none" stroke="rgba(184,137,74,.75)" stroke-width="1.5"/>
        ${marks}
        ${P.steps.map((t, i) => `<text x="${D / 2}" y="52" text-anchor="middle" font-family="Mono" font-weight="500" font-size="16" letter-spacing="1" fill="rgba(42,11,20,.62)" transform="rotate(${-i * 60} ${D / 2} ${D / 2})">${t}</text>`).join("")}
      </svg>
      <svg width="${D}" height="${D}" style="position:absolute;left:0;top:0;overflow:visible"><path d="M${D / 2 - 9} -14 L${D / 2 + 9} -14 L${D / 2} 0 Z" fill="#FF5A1F"/></svg>
      <div style="position:absolute;left:0;top:${D / 2 - 27}px;width:${D}px;text-align:center;font:italic 400 56px/1 var(--serif);color:var(--wine)"><span class="val">1/8</span></div>
      <div style="position:absolute;left:-20px;width:${D + 40}px;top:${D + 26}px;text-align:center;font:700 20px var(--mono);letter-spacing:.24em;color:var(--ink);white-space:nowrap">BLACK PRO-MIST</div>
      <div style="position:absolute;left:-20px;width:${D + 40}px;top:${D + 58}px;text-align:center;font:500 18px var(--mono);letter-spacing:.24em;color:var(--muted);white-space:nowrap">STRENGTH · 67MM</div>`;
    return { b1, b2, dial, rot: dial.querySelector(".rot"), val: dial.querySelector(".val"), steps: P.steps };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // dial position: 0 -> 1/8, step to 1/4 at .38, 1/2 at .66 (springy clicks)
    const st = (t0) => spring(lt - t0, 0.55, 22);
    const pos = 0.0 + st(0.38) * 1 + st(0.66) * 1;
    const idx = lt < 0.4 ? 0 : lt < 0.68 ? 1 : 2;
    txt(s.val, s.steps[idx]);
    s.rot.style.transform = `rotate(${(pos * 60).toFixed(2)}deg)`;
    const ein = spring(lt, 0.7, 14), ex = k.out(0.2, iCubic);
    fx(s.dial, clamp(lt / 0.08) * (1 - ex), (1 - clamp(ein * 1.4)) * 6 + ex * 6,
      `translateX(${((1 - ein) * -260 - ex * 120).toFixed(1)}px) rotate(${((1 - ein) * -50).toFixed(2)}deg) scale(${(0.9 + 0.1 * ein).toFixed(4)})`);
    // diffusion strength follows the dial, then clears
    const lvl = [0.35, 0.65, 1][idx] * 0 + lerp(0.3, 1, clamp(pos / 2));
    const amt = lvl * oCubic(clamp(lt / 0.25)) * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.3)));
    L.frameEl(s.b1); L.frameEl(s.b2);
    s.b1.style.opacity = (1.0 * amt).toFixed(3);
    s.b2.style.opacity = (0.7 * amt).toFixed(3);
    vis(s.b1, amt > 0.002); vis(s.b2, amt > 0.002);
    L.video({ filter: `contrast(${(1 - 0.14 * amt).toFixed(3)}) brightness(${(1 + 0.025 * amt).toFixed(3)}) saturate(${(1 - 0.06 * amt).toFixed(3)})` });
    L.grade({ vignette: 1 - 0.3 * amt });
    L.cam({ s: 1 + 0.025 * ioSine(clamp(lt / d)) * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.3))) });
  },
});
