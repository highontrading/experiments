// Cast Shadow Type: a big cream word stands on the floor behind him and throws a long soft shadow up the wall that swings like a moving sun.
FX.def("pk_cast-shadow-type", {
  name: "Cast Shadow Type", cat: "text",
  desc: "A giant cream serif word rises out of the floor behind him and casts a long, soft claret shadow up the paper wall; as a warm sun arcs across, the shadow swings from one side to the other and the light warms, then the word sinks back into the floor.",
  use: "Golden hour, time passing, 'all day' and mood titles: whenever a word should feel physically lit inside the set.",
  needs: ["cut"],
  params: { word: "SOLEIL", from: [16, 40], to: [19, 52] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -22], ["pv-thump", 0.14, -14], ["pv-glow", 0.24, -20], ["pv-pad", 0.3, -24], ["pv-tick2", 0.6, -24, 0.4], ["pv-reverse", 1.0, -21]],
  setup(L) {
    const P = this.params;
    const BASE = 1548;   // baseline on the floor, just in front of the sweep
    const room = el("div", "abs", L.IB);
    room.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // the cast shadow on the wall (multiply, soft, fading as it climbs)
    const sh = el("div", "abs", room);
    sh.style.cssText = `left:0;width:1080px;top:${BASE - 1000}px;height:1000px;transform-origin:540px 1000px;mix-blend-mode:multiply;
      -webkit-mask-image:linear-gradient(0deg,#000 0%,rgba(0,0,0,.85) 55%,rgba(0,0,0,.1) 100%);mask-image:linear-gradient(0deg,#000 0%,rgba(0,0,0,.85) 55%,rgba(0,0,0,.1) 100%);`;
    const shT = el("div", "abs", sh);
    shT.style.cssText = "left:0;right:0;bottom:-20px;text-align:center;white-space:nowrap;font:400 300px/1 DMSerif;letter-spacing:.0em;color:rgba(118,30,56,.5);";
    shT.textContent = P.word;
    // contact shadow where the letters meet the floor
    const ct = el("div", "abs", room);
    ct.style.cssText = `left:120px;width:840px;top:${BASE - 14}px;height:30px;border-radius:50%;background:radial-gradient(closest-side, rgba(110,26,49,.38), rgba(110,26,49,0));`;
    // the word itself: cream letterforms with a little thickness, rising out of a slot in the floor
    const slot = el("div", "abs", room);
    slot.style.cssText = `left:0;width:1080px;top:${BASE - 420}px;height:420px;overflow:hidden;`;
    const row = el("div", "abs", slot);
    row.style.cssText = "left:0;right:0;bottom:-20px;text-align:center;white-space:nowrap;font:400 300px/1 DMSerif;letter-spacing:.0em;";
    const letters = [...P.word].map(c => { const s = el("span", "", row, c);
      s.style.cssText = "display:inline-block;color:#FFF7F0;text-shadow:0 1px 0 #F4E2DA,0 2px 0 #EBD2C8,0 3px 0 #E2C2B8,0 4px 0 #D9B2A8,0 6px 10px rgba(110,26,49,.18);"; return s; });
    // warm daylight wash that follows the sun
    const wash = el("div", "abs", L.OV);
    wash.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:soft-light;";
    // sun dial (top right): an arc, an ember sun travelling along it, the time ticking
    const dial = el("div", "abs", L.OV);
    dial.style.cssText = "left:742px;top:440px;width:250px;";
    dial.innerHTML = `<svg width="250" height="130" viewBox="-125 -118 250 130" style="display:block;overflow:visible">
        <path d="M-108,0 A108,108 0 0,1 108,0" fill="none" stroke="rgba(42,11,20,.45)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
        <line x1="-122" y1="0" x2="122" y2="0" stroke="rgba(42,11,20,.4)" stroke-width="1.5"/>
        <g class="sun"><circle r="22" fill="rgba(255,90,31,.18)"/><circle r="12" fill="#FF5A1F"/></g></svg>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:12px">
        <div class="tm" style="font:400 58px/1 var(--serif);color:var(--ink)">16:40</div>
        <div style="font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted)">SUN · W</div></div>`;
    return { room, sh, ct, row, letters, wash, dial, sun: dial.querySelector(".sun"), tm: dial.querySelector(".tm") };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, P = this.params, n = s.letters.length;
    const ex = k.out(0.22, iCubic);
    // letters rise from the floor slot, centre-out, and sink back on exit
    let up = 0;
    s.letters.forEach((c, i) => {
      const ci = Math.abs(i - (n - 1) / 2);
      const a = spring(lt - 0.02 - ci * 0.04, 0.78, 15);
      const o = clamp(ex * 1.25 - ci * 0.08);
      c.style.transform = `translateY(${((1 - a) * 330 + o * 330).toFixed(1)}px)`;
      up += clamp(a) * (1 - o) / n;
    });
    // the sun sweeps left to right; the shadow swings the other way and stretches when the sun is low
    const sp = ioSine(clamp((lt - 0.12) / (k.d - 0.2)));
    const az = lerp(-1, 1, sp);                         // -1 sun left (west) .. 1 right
    const elev = 1 - Math.abs(az) * 0.55;                // highest at the middle
    const skew = az * 34;
    const len = lerp(3.3, 2.1, elev) * up;
    s.sh.style.transform = `skewX(${skew.toFixed(2)}deg) scaleY(${Math.max(0.001, len).toFixed(4)})`;
    s.sh.style.filter = `blur(${(5 + (1 - elev) * 6).toFixed(1)}px)`;
    s.sh.style.opacity = (up * (0.9 - 0.25 * (1 - elev))).toFixed(3);
    s.ct.style.opacity = up.toFixed(3);
    // warm light, coming from the sun side
    const wa = k.env(0.25, 0.22, oCubic, iCubic);
    const sx = lerp(-80, 1160, sp);
    s.wash.style.background = `radial-gradient(70% 55% at ${sx.toFixed(0)}px 520px, rgba(255,196,140,${(0.55 * wa).toFixed(3)}), rgba(255,170,120,0) 70%)`;
    L.video({ filter: `sepia(${(0.08 * wa).toFixed(3)}) brightness(${(1 + 0.03 * wa).toFixed(3)})` });
    // dial: sun on the arc, time ticks
    const ang = Math.PI * (1 - sp);
    s.sun.setAttribute("transform", `translate(${(Math.cos(ang) * 108).toFixed(1)},${(-Math.sin(ang) * 108).toFixed(1)})`);
    const m0 = P.from[0] * 60 + P.from[1], m1 = P.to[0] * 60 + P.to[1], m = Math.round(lerp(m0, m1, sp));
    txt(s.tm, `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`);
    const di = k.inn(0.3, oExpo);
    fx(s.dial, Math.min(1, di * 1.5) * (1 - k.out(0.18)), (1 - di) * 6, `translateY(${((1 - di) * -24).toFixed(1)}px)`);
  },
});
