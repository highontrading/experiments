// Billboard: the camera pulls back and the shot turns out to be a giant LED screen on a tower in a violet night city, then pushes back in.
FX.def("pu_billboard", {
  name: "Billboard", cat: "frame",
  desc: "The camera pulls back and swings round: the shot is a glowing LED screen wrapped on a tower in a violet night city, lit by floodlights with a branded footer, then it dollies straight back in.",
  use: "Launches, 'imagine this everywhere' and big-announcement beats: make any shot feel like a city-scale campaign.",
  needs: [],
  params: { footer: "VIBE FX — VOL. 10", footerRight: "NOW SHOWING" },
  pre: 0.0, post: 0.04,
  sfx: [["pv-whoosh", 0.0, -14], ["pv-riser", 0.05, -24], ["pv-thump", 0.38, -15], ["pv-click", 0.4, -19, -0.3], ["pv-click", 0.49, -20], ["pv-click", 0.58, -19, 0.3], ["pv-shimmer", 0.64, -21], ["pv-whip", 0.84, -16], ["pv-thump", 1.12, -16]],
  setup(L) {
    const P = this.params;
    const R = rng(4242);
    const cv = (w, h, sc = 1) => { const c = el("canvas", "", null); c.width = w; c.height = h; c.style.cssText = `position:absolute;left:0;top:0;width:${w * sc}px;height:${h * sc}px;`; return c; };
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#0D0A1C;";
    // ---- sky + far skyline (screen space, slow parallax)
    const far = cv(1080, 1920); root.appendChild(far); far.style.transformOrigin = "540px 900px";
    { const g = far.getContext("2d");
      const sk = g.createLinearGradient(0, 0, 0, 1920);
      sk.addColorStop(0, "#0E0A22"); sk.addColorStop(0.45, "#221A52"); sk.addColorStop(0.72, "#3B3184"); sk.addColorStop(1, "#1A1440");
      g.fillStyle = sk; g.fillRect(0, 0, 1080, 1920);
      // horizon haze glow
      const hz = g.createRadialGradient(540, 1350, 50, 540, 1350, 900); hz.addColorStop(0, "rgba(185,168,242,.28)"); hz.addColorStop(1, "rgba(185,168,242,0)");
      g.fillStyle = hz; g.fillRect(0, 0, 1080, 1920);
      // stars
      for (let i = 0; i < 70; i++) { const x = R() * 1080, y = R() * 760, r = R() * 1.6 + 0.4; g.fillStyle = `rgba(245,241,250,${(0.2 + R() * 0.5).toFixed(2)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      // far skyline
      let x = -20; while (x < 1100) { const w = 40 + R() * 90, h = 260 + R() * 420; const top = 1420 - h;
        g.fillStyle = "#231B52"; g.fillRect(x, top, w, 600);
        for (let yy = top + 14; yy < 1420; yy += 18) for (let xx = x + 8; xx < x + w - 8; xx += 14) if (R() < 0.18) { g.fillStyle = `rgba(220,211,240,${(0.15 + R() * 0.3).toFixed(2)})`; g.fillRect(xx, yy, 5, 7); }
        x += w + 4 + R() * 10; }
      const fog = g.createLinearGradient(0, 1100, 0, 1500); fog.addColorStop(0, "rgba(59,49,132,0)"); fog.addColorStop(1, "rgba(59,49,132,.65)");
      g.fillStyle = fog; g.fillRect(0, 1100, 1080, 820); }
    // ---- mid buildings (screen space, faster parallax)
    const mid = cv(1080, 1920); root.appendChild(mid); mid.style.transformOrigin = "540px 900px";
    { const g = mid.getContext("2d");
      const bld = (x0, w, top, col, roof) => {
        const gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
        g.fillStyle = gr; g.fillRect(x0, top, w, 1920 - top);
        for (let yy = top + 24; yy < 1920; yy += 22) for (let xx = x0 + 14; xx < x0 + w - 14; xx += 15) {
          const v = R(); if (v < 0.34) { g.fillStyle = v < 0.03 ? "rgba(245,241,250,.7)" : `rgba(185,168,242,${(0.08 + v * 0.3).toFixed(2)})`; g.fillRect(xx, yy, 7, 11); } }
        const sh = g.createLinearGradient(0, top, 0, 1920); sh.addColorStop(0, "rgba(13,10,28,0)"); sh.addColorStop(1, "rgba(13,10,28,.55)");
        g.fillStyle = sh; g.fillRect(x0, top, w, 1920 - top);
        g.fillStyle = "rgba(245,241,250,.14)"; g.fillRect(x0, top, w, 2);
        if (roof) { g.fillStyle = col[1]; g.fillRect(x0 + w * 0.3, top - 70, 60, 70); g.fillRect(x0 + w * 0.3 + 26, top - 160, 4, 90);
          g.fillStyle = "rgba(245,241,250,.8)"; g.beginPath(); g.arc(x0 + w * 0.3 + 28, top - 164, 4, 0, 7); g.fill(); }
      };
      bld(-40, 300, 820, ["#1A1440", "#120E2C"], true);
      bld(-60, 200, 1180, ["#130F2E", "#0F0B24"], false);
      bld(840, 280, 640, ["#120E2C", "#1C1644"], true);
      bld(960, 200, 1060, ["#0F0B24", "#151034"], false);
      const base = g.createLinearGradient(0, 1500, 0, 1920); base.addColorStop(0, "rgba(13,10,28,0)"); base.addColorStop(1, "rgba(13,10,28,.85)");
      g.fillStyle = base; g.fillRect(0, 1500, 1080, 420); }
    // ---- the tower with the LED screen (3D group in billboard-local px: the screen is 0..1080 x 0..1920)
    const stage = el("div", "abs", root); stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2600px;perspective-origin:540px 800px;";
    const grp = el("div", "abs", stage); grp.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 960px;";
    const fac = cv(760, 2800, 2); grp.appendChild(fac); fac.style.left = "-220px"; fac.style.top = "-700px";
    { const g = fac.getContext("2d");   // half-res; 1 unit = 2 local px. Screen sits at (110, 350) .. (650, 1310)
      const gr = g.createLinearGradient(0, 0, 760, 0); gr.addColorStop(0, "#211A4C"); gr.addColorStop(0.5, "#1A1440"); gr.addColorStop(1, "#130E2C");
      g.fillStyle = gr; g.fillRect(0, 0, 760, 2800);
      // curtain-wall: fine floor plates and faint lit panes
      for (let yy = 70; yy < 2800; yy += 20) { g.fillStyle = "rgba(8,4,28,.45)"; g.fillRect(0, yy, 760, 2);
        for (let xx = 6; xx < 760; xx += 24) { const v = R(); if (v < 0.22) { g.fillStyle = `rgba(185,168,242,${(0.05 + v * 0.42).toFixed(3)})`; g.fillRect(xx, yy + 5, 18, 11); } } }
      for (let xx = 0; xx < 760; xx += 24) { g.fillStyle = "rgba(8,4,28,.28)"; g.fillRect(xx, 60, 1, 2740); }
      const dk = g.createLinearGradient(0, 1200, 0, 2500); dk.addColorStop(0, "rgba(13,10,28,0)"); dk.addColorStop(1, "rgba(13,10,28,.75)");
      g.fillStyle = dk; g.fillRect(0, 1200, 760, 1600);
      // spill light from the screen onto the facade
      const sp = g.createRadialGradient(380, 830, 200, 380, 830, 700); sp.addColorStop(0, "rgba(220,211,240,.3)"); sp.addColorStop(1, "rgba(220,211,240,0)");
      g.fillStyle = sp; g.fillRect(0, 0, 760, 2800);
      g.fillStyle = "rgba(245,241,250,.22)"; g.fillRect(0, 60, 3, 2740);
      // roof crown
      g.fillStyle = "#0F0B24"; g.fillRect(0, 0, 760, 60); g.fillStyle = "rgba(245,241,250,.3)"; g.fillRect(0, 60, 760, 2);
      g.fillStyle = "#0F0B24"; g.fillRect(300, 0, 160, 30); }
    // bezel + screen
    const bez = el("div", "abs", grp);
    bez.style.cssText = `left:-34px;top:-34px;width:1148px;height:1988px;border-radius:10px;background:linear-gradient(180deg,#2A2256,#120D28);
      box-shadow:0 0 0 2px rgba(245,241,250,.12), 0 0 240px 60px rgba(185,168,242,.28), 0 60px 120px rgba(8,4,28,.6);`;
    const scr = el("div", "abs", grp); scr.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    const led = el("div", "abs", grp);
    led.style.cssText = `left:0;top:0;width:1080px;height:1920px;pointer-events:none;
      background:repeating-linear-gradient(0deg,rgba(13,10,28,.28) 0 2px,transparent 2px 6px),repeating-linear-gradient(90deg,rgba(13,10,28,.2) 0 2px,transparent 2px 6px),
      linear-gradient(120deg,rgba(245,241,250,.10),rgba(245,241,250,0) 40%);`;
    // glint that sweeps across the LED glass
    const gl = el("div", "abs", grp); gl.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;mix-blend-mode:screen;";
    const glb = el("div", "abs", gl); glb.style.cssText = "left:-700px;top:-400px;width:520px;height:2800px;transform-origin:50% 50%;background:linear-gradient(90deg,rgba(245,241,250,0),rgba(245,241,250,.22) 45%,rgba(245,241,250,.32) 50%,rgba(245,241,250,.22) 55%,rgba(245,241,250,0));";
    // floodlights on arms above the screen, with soft cones
    const lamps = [180, 540, 900].map(x => { const a = el("div", "abs", grp);
      a.style.cssText = `left:${x - 8}px;top:-170px;width:16px;height:140px;background:linear-gradient(180deg,#2A2256,#191338);border-radius:4px;`;
      const head = el("div", "abs", a); head.style.cssText = "left:-34px;top:120px;width:84px;height:40px;border-radius:10px 10px 30px 30px;background:#221B45;box-shadow:0 18px 40px 6px rgba(245,241,250,.5);";
      const cone = el("div", "abs", grp);
      cone.style.cssText = `left:${x - 330}px;top:-20px;width:660px;height:900px;background:radial-gradient(60% 100% at 50% 0%,rgba(245,241,250,.22),rgba(245,241,250,0) 70%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);mix-blend-mode:screen;`;
      return cone; });
    // footer band under the screen
    const foot = el("div", "abs", grp);
    foot.style.cssText = `left:0;top:1990px;width:1080px;height:120px;border-radius:8px;background:#161130;box-shadow:inset 0 0 0 2px rgba(245,241,250,.1);
      display:flex;align-items:center;justify-content:space-between;padding:0 46px;font:500 40px var(--mono);letter-spacing:.2em;color:var(--ivory);white-space:nowrap`;
    foot.innerHTML = `<span style="display:flex;align-items:center;gap:26px"><span style="width:26px;height:26px;border-radius:50%;background:var(--saffron);box-shadow:0 0 40px rgba(255,181,71,.9)"></span>${P.footer}</span><span style="color:var(--lilac)">${P.footerRight}</span>`;
    return { root, far, mid, grp, scr, led, bez, cones: lamps, foot, glb };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const pull = ioQuint(clamp(lt / 0.42));                     // pull back
    const push = ioCubic(clamp((lt - 0.84) / (D - 0.84)));       // push back in, lands at t1
    const m = pull * (1 - push);                                  // 0 = full frame, 1 = city
    const drift = clamp((lt - 0.3) / 0.6);
    if (lt >= D || m <= 0.0005) { s.root.style.display = "none"; return; }
    s.root.style.display = "block";
    L.frameEl(s.scr);
    const S = lerp(1, 0.36 - 0.015 * drift, m), rY = -22 * m + 4 * drift * m, rX = 2 * m;
    const cx = lerp(540, 560, m), cy = lerp(960, 840, m);
    s.grp.style.transform = `translate(${(cx - 540).toFixed(2)}px,${(cy - 960).toFixed(2)}px) rotateX(${rX.toFixed(3)}deg) rotateY(${rY.toFixed(3)}deg) scale(${S.toFixed(5)})`;
    s.far.style.transform = `scale(${lerp(1.5, 1.0 + 0.01 * drift, m).toFixed(4)}) translateX(${(-14 * drift * m).toFixed(1)}px)`;
    s.mid.style.transform = `scale(${lerp(2.2, 1.0 + 0.02 * drift, m).toFixed(4)}) translateX(${(-30 * drift * m).toFixed(1)}px)`;
    s.led.style.opacity = clamp(m * 1.4).toFixed(3);
    s.bez.style.opacity = clamp(m * 3).toFixed(3);
    // floodlights switch on one by one, each with a quick flicker
    s.cones.forEach((c, i) => { const a = lt - 0.4 - i * 0.09;
      const fl = a < 0 ? 0 : a < 0.035 ? 0.9 : a < 0.07 ? 0.25 : 1;
      c.style.opacity = (fl * clamp((m - 0.5) * 2.5)).toFixed(3); });
    const gp = ioCubic(clamp((lt - 0.62) / 0.32));
    s.glb.style.transform = `translateX(${(gp * 2200).toFixed(1)}px) rotate(18deg)`;
    s.glb.style.opacity = (gp > 0 && gp < 1 ? 1 : 0).toFixed(2);
    s.foot.style.opacity = clamp((m - 0.4) * 2.5).toFixed(3);
    // a touch of motion blur while the camera travels
    const v = Math.abs(Math.sin(clamp(lt / 0.42) * Math.PI)) * (1 - push) + Math.abs(Math.sin(clamp((lt - 0.84) / (D - 0.84)) * Math.PI));
    const vb = v * 1.6 * clamp((m - 0.25) / 0.3);
    s.root.style.filter = vb > 0.05 ? `blur(${vb.toFixed(2)}px)` : "none";
  },
});
