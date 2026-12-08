// Shutter Angle: a cine-camera rotary shutter dial (brass, half-silvered mirror disc with a cut-away sector) turns
// from 45 to 360 degrees; his movement smears with matching motion blur (temporal frame averaging, more frames as the
// angle opens), then the shutter snaps back to 45 and he is crisp again.
FX.def("cs_shutter-angle", {
  name: "Shutter Angle", cat: "camera",
  desc: "A cine-camera rotary shutter dial turns from 45° to 360°: its mirrored disc opens sector by sector while his movement smears with the matching amount of motion blur, then the shutter snaps back to 45° and he is crisp again.",
  use: "Explaining motion blur or a cinematic look, energy and speed moments, or any 'feel the movement' beat.",
  needs: ["cut"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-click", 0.0, -17, -0.4], ["pv-tick", 0.12, -22, -0.4], ["pv-tick2", 0.24, -22, -0.4], ["pv-tick", 0.36, -22, -0.4], ["pv-riser", 0.1, -25], ["pv-whip", 0.78, -17], ["pv-click", 0.82, -15, -0.4]],
  setup(L) {
    // ghost frames for the blur (behind HUD, in world)
    const ghosts = [];
    for (let j = 1; j <= 9; j++) { const g = el("div", "person", L.IF); g.style.backgroundSize = "100% 100%"; ghosts.push(g); }
    const dial = el("div", "abs", L.OV);
    dial.style.cssText = "left:80px;top:1150px;width:330px;height:330px;";
    dial.innerHTML = `
      <div style="position:absolute;left:-14px;top:24px;width:350px;height:330px;border-radius:50%;background:rgba(24,12,4,.55);filter:blur(22px)"></div>
      <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 70% 28%,#4A3828,#241A12 55%,#140E09);
        box-shadow:inset 0 0 0 3px rgba(227,192,138,.65), inset 0 0 0 9px #1A120C, inset 0 0 0 10px rgba(227,192,138,.25), 0 2px 0 rgba(255,236,206,.08)"></div>
      <canvas width="660" height="660" style="position:absolute;left:0;top:0;width:330px;height:330px"></canvas>
      <div class="ang" style="position:absolute;left:0;right:0;top:236px;text-align:center;font:400 60px/1 var(--serif);color:var(--ivory);text-shadow:0 2px 10px rgba(0,0,0,.6)"></div>
      <div style="position:absolute;left:0;right:0;top:300px;text-align:center;font:500 20px var(--mono);letter-spacing:.22em;color:rgba(244,235,221,.7)">SHUTTER</div>`;
    return { ghosts, dial, cv: dial.querySelector("canvas"), ctx: dial.querySelector("canvas").getContext("2d"), ang: dial.querySelector(".ang") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.dial, live); if (!live) { s.ghosts.forEach(g => vis(g, false)); return; }
    // angle: 45 -> 360 (eased, with detents), snaps back at 0.8
    const open = ioCubic(clamp((lt - 0.08) / 0.56));
    const snap = oExpo(clamp((lt - 0.8) / 0.1));
    let A = lerp(45, 360, open);
    A = lerp(A, 45, snap);
    // the footage runs a little fast so movement is visible (he is mid-laugh / leaning)
    const blurAmt = (A - 45) / 315;
    // motion blur: average the previous footage frames (24fps source) -> number of ghosts ~ angle
    const nG = Math.round(blurAmt * 9);
    s.ghosts.forEach((g, j) => {
      const on = j < nG;
      vis(g, on); if (!on) return;
      L.person(g, Math.max(0, k.ft - (j + 1)));
      // a box filter: each ghost gets equal weight in the running average
      g.style.opacity = (1 / (j + 2)).toFixed(3);
      g.style.filter = `blur(${(0.6 + blurAmt * 1.4).toFixed(2)}px)`;
    });
    // background shares the smear (camera shake is subtle): a soft directional blur via the footage blur
    L.video({ blur: 1.6 * blurAmt });
    // dial entrance / exit
    const e = spring(lt, 0.65, 15), out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.dial, clamp(e * 2.5) * (1 - out), 0, `translateY(${((1 - e) * 50 + out * 30).toFixed(1)}px) rotate(${((1 - e) * -20).toFixed(2)}deg) scale(${(0.9 + 0.1 * e).toFixed(3)})`);
    txt(s.ang, `${Math.round(A)}°`);
    // draw the rotary shutter: mirrored disc with an open sector of A degrees, spinning
    const c = s.ctx, R = 128, cx = 330, cy = 250;
    c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 330, 330);
    c.save(); c.translate(165, 125);
    const spin = lt * 14;
    // gate behind (warm light through the aperture)
    const lg = c.createRadialGradient(0, 0, 0, 0, 0, 108); lg.addColorStop(0, "rgba(255,228,180,.95)"); lg.addColorStop(1, "rgba(228,140,70,.5)");
    c.fillStyle = lg; c.beginPath(); c.arc(0, 0, 96, 0, 7); c.fill();
    // mirror blade covers (360 - A)
    const cover = (360 - A) * Math.PI / 180;
    if (cover > 0.001) {
      c.save(); c.rotate(spin);
      const mg = c.createLinearGradient(-96, -96, 96, 96);
      mg.addColorStop(0, "#BFB2A0"); mg.addColorStop(0.35, "#F4ECE0"); mg.addColorStop(0.5, "#8E8274"); mg.addColorStop(0.75, "#D9CEBE"); mg.addColorStop(1, "#5E544A");
      c.fillStyle = mg; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 98, 0, cover); c.closePath(); c.fill();
      // vermilion index on the blade edge
      c.strokeStyle = "#E4572E"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(98, 0); c.stroke();
      c.strokeStyle = "rgba(23,17,12,.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(98 * Math.cos(cover), 98 * Math.sin(cover)); c.stroke();
      c.restore();
    }
    // hub
    const hg = c.createRadialGradient(-4, -5, 1, 0, 0, 18); hg.addColorStop(0, "#FFF1CF"); hg.addColorStop(0.5, "#E3C08A"); hg.addColorStop(1, "#7A5A30");
    c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill();
    // degree ticks on the bezel
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2 - Math.PI / 2, big = i % 9 === 0;
      c.strokeStyle = big ? "rgba(244,235,221,.9)" : "rgba(244,235,221,.35)"; c.lineWidth = big ? 2 : 1;
      c.beginPath(); c.moveTo(Math.cos(a) * 104, Math.sin(a) * 104); c.lineTo(Math.cos(a) * (big ? 116 : 111), Math.sin(a) * (big ? 116 : 111)); c.stroke(); }
    c.restore();
  },
});
