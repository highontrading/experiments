// Pendulum: the camera is pushed and swings like a weight on a long string, each swing smaller, until it settles level.
FX.def("rd_pendulum", {
  name: "Pendulum", cat: "camera",
  desc: "The whole shot swings like a weight on a long string, arcing left and right with real momentum and a touch of motion blur, each swing smaller than the last, while a fine champagne needle on a hairline protractor reads the angle until everything settles level.",
  use: "Hypnotic beats, 'back and forth' or indecision moments, and playful transitions that should feel physical rather than digital.",
  needs: [],
  params: { amp: 7 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whip", 0.0, -17, -0.3], ["pv-swipe", 0.3, -22, 0.3], ["pv-swipe", 0.6, -25, -0.3], ["pv-tick2", 0.9, -24], ["pv-thump", 1.08, -20]],
  setup(L) {
    // protractor gauge (screen-fixed)
    const g = el("div", "abs", L.OV);
    g.style.cssText = "left:72px;top:1300px;width:300px;height:220px;";
    let ticks = "";
    for (let a = -30; a <= 30; a += 5) {
      const big = a % 15 === 0, r1 = 120, r2 = big ? 100 : 108, rad = (a - 90) * Math.PI / 180;
      ticks += `<line x1="${(150 + r1 * Math.cos(rad)).toFixed(1)}" y1="${(140 + r1 * Math.sin(rad)).toFixed(1)}" x2="${(150 + r2 * Math.cos(rad)).toFixed(1)}" y2="${(140 + r2 * Math.sin(rad)).toFixed(1)}" stroke="rgba(242,237,227,${big ? .85 : .45})" stroke-width="${big ? 2 : 1.4}"/>`;
    }
    g.innerHTML = `<svg width="300" height="150" viewBox="0 0 300 150" style="position:absolute;left:0;top:0;overflow:visible">
        <path d="M ${(150 + 120 * Math.cos(-120 * Math.PI / 180)).toFixed(1)} ${(140 + 120 * Math.sin(-120 * Math.PI / 180)).toFixed(1)} A 120 120 0 0 1 ${(150 + 120 * Math.cos(-60 * Math.PI / 180)).toFixed(1)} ${(140 + 120 * Math.sin(-60 * Math.PI / 180)).toFixed(1)}" fill="none" stroke="rgba(242,237,227,.3)" stroke-width="1"/>
        ${ticks}
        <g class="nd"><line x1="150" y1="140" x2="150" y2="14" stroke="#E6CF9F" stroke-width="2.4" stroke-linecap="round"/><circle cx="150" cy="140" r="6" fill="#E6CF9F"/></g>
      </svg>
      <div class="rd" style="position:absolute;left:0;width:300px;top:170px;text-align:center;font:500 22px/1 var(--mono);letter-spacing:.22em;color:var(--ivory)">0.0°</div>`;
    return { g, nd: g.querySelector(".nd"), rd: g.querySelector(".rd") };
  },
  frame(k, L, s) {
    const A = this.params.amp;
    const T = 0.56, w = 2 * Math.PI / T, lam = 1.7;
    const lt = Math.max(0, k.lt);
    // push: starts at rest with velocity (sine), damped; forced to exactly 0 by t1
    const land = 1 - k.out(0.18, ioCubic);
    const th = A * Math.sin(w * lt) * Math.exp(-lam * lt) * land;
    const vel = A * Math.exp(-lam * lt) * (w * Math.cos(w * lt) - lam * Math.sin(w * lt)) * land;   // deg/s
    // swing about a pivot far above the frame: rotate about frame centre + lateral drift
    const rad = th * Math.PI / 180;
    const ampEnv = A * Math.exp(-lam * lt) * Math.min(1, lt / 0.12) * land;      // smooth cover zoom
    const er = Math.abs(ampEnv) * Math.PI / 180;
    const dx = -Math.sin(rad) * 340;
    const cover = Math.cos(er) + (1920 / 1080) * Math.sin(er) + 2 * Math.abs(Math.sin(er) * 340) / 1080 + 0.004;
    L.cam({ s: Math.max(1, cover), ox: 540, oy: 960, r: th, x: dx, blur: Math.min(2.2, Math.abs(vel) * 0.012) });
    // gauge
    const ga = k.env(0.2, 0.2, oExpo);
    fx(s.g, ga, 0, `translateY(${((1 - ga) * 18).toFixed(1)}px)`);
    s.nd.setAttribute("transform", `rotate(${(th * 4).toFixed(2)} 150 140)`);
    txt(s.rd, `${th >= 0 ? "+" : "−"}${Math.abs(th).toFixed(1)}°`);
  },
});
