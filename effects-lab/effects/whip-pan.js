// Whip Pan: the camera whips off the speaker onto the empty set and snaps back, with true horizontal motion blur.
FX.def("whip-pan", {
  name: "Whip Pan", cat: "camera",
  desc: "The camera whips sideways off the speaker into the empty room with a hard horizontal motion smear, then snaps back onto them and settles, tracked by a sliding heading tape.",
  use: "Fast transitions, 'meanwhile' beats or energy hits between two thoughts.",
  needs: ["plate"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-whip", 0.07, -13, -0.4], ["pv-tick", 0.4, -22, 0.3], ["pv-whip", 0.57, -13, 0.4], ["pv-thump", 0.88, -17]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<defs>
      <filter id="wp-mb" x="-5%" y="0%" width="110%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0" edgeMode="duplicate"/></filter>
      <filter id="wp-mb2" x="-20%" y="-50%" width="140%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter></defs>`;
    L.BG.appendChild(svg);
    // film strip: [plate][footage][plate][footage] so any offset in [-2W, W] is covered seamlessly
    const strip = el("div", "abs", L.BG);
    strip.style.cssText = "left:-1080px;top:0;width:4320px;height:1920px;";
    const tiles = [-1, 0, 1, 2].map(i => { const d = el("div", "abs", strip);
      d.style.cssText = `left:${(i + 1) * 1080}px;top:0;width:1080px;height:1920px;background-size:100% 100%;`;
      return d; });
    // heading tape
    const tape = el("div", "abs", L.OV);
    tape.style.cssText = "left:150px;top:1452px;width:780px;height:120px;overflow:hidden;" +
      "-webkit-mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);";
    const ticks = el("div", "abs", tape);
    let h = "";
    for (let a = -120; a <= 240; a += 5) {
      const x = a * 8, big = a % 30 === 0, mid = a % 15 === 0;
      h += `<div style="position:absolute;left:${x}px;top:${big ? 30 : mid ? 38 : 44}px;width:2px;height:${big ? 30 : mid ? 22 : 14}px;margin-left:-1px;background:${big ? 'var(--ivory)' : 'var(--faint)'}"></div>`;
      if (big) h += `<div style="position:absolute;left:${x}px;top:72px;width:120px;margin-left:-60px;text-align:center;font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted)">${String(((a % 360) + 360) % 360).padStart(3, "0")}</div>`;
    }
    ticks.innerHTML = h + `<div style="position:absolute;left:-1000px;width:4000px;top:60px;height:1px;background:var(--hair)"></div>`;
    const mk = el("div", "abs", L.OV);
    mk.style.cssText = "left:540px;top:1440px;width:3px;height:64px;margin-left:-1.5px;background:var(--ember);box-shadow:0 0 14px rgba(255,90,31,.7);border-radius:2px";
    const read = el("div", "abs", L.OV);
    read.style.cssText = "left:150px;width:780px;top:1396px;text-align:center;font:500 22px var(--mono);letter-spacing:.2em;color:var(--ivory);white-space:nowrap";
    return { strip, tiles, tape, ticks, mk, read, fb: svg.querySelector("#wp-mb feGaussianBlur"), fb2: svg.querySelector("#wp-mb2 feGaussianBlur") };
  },
  frame(k, L, s) {
    const W = 1080;
    // pan position u (in screen widths): 0 = speaker, 1 = empty set to the right
    const pos = (lt) => {
      const a = ioQuint(clamp((lt - 0.06) / 0.34)), b = ioQuint(clamp((lt - 0.55) / 0.32));
      let u = a - b;
      // landing overshoot + settle after each whip
      const q1 = lt - 0.40, q2 = lt - 0.87;
      if (q1 > 0 && lt < 0.57) u += 0.045 * Math.sin(q1 * 18) * Math.exp(-q1 * 9);
      if (q2 > 0) u -= 0.04 * Math.sin(q2 * 18) * Math.exp(-q2 * 10);
      // slow drift while parked on the empty room
      u += 0.03 * Math.sin(Math.PI * clamp((lt - 0.4) / 0.31));
      return u;
    };
    const u = pos(k.lt);
    const v = pos(k.lt + 1 / 60) - pos(k.lt - 1 / 60);   // widths per frame
    const speed = Math.abs(v) * W;                                // px per frame
    const moving = Math.abs(u) > 0.0005 || speed > 0.5;
    if (moving) {
      L.video({ hide: true });
      vis(s.strip, true);
      // tiles: plate, footage, plate, footage
      s.tiles.forEach((d, i) => { if (i % 2 === 1) L.frameEl(d, k.ft); else {
        L.need(L.plateUrl); if (!d.dataset.p) { d.style.backgroundImage = `url("${L.plateUrl}")`; d.dataset.p = 1; } } });
      const ox = -u * W;
      s.strip.style.transform = `translateX(${ox.toFixed(1)}px)`;
      const sd = Math.min(150, speed * 0.32);
      s.fb.setAttribute("stdDeviation", `${sd.toFixed(1)} ${(sd * 0.025).toFixed(2)}`);
      s.strip.style.filter = sd > 0.4 ? `url(#wp-mb) brightness(${(1 + Math.min(0.1, sd / 1200)).toFixed(3)})` : "none";
      // physical camera: roll into the whip and a slight zoom so the rolled edges stay covered
      const nv = clamp(speed / 520);
      L.cam({ s: 1 + 0.035 * nv, r: -Math.sign(v) * 1.4 * nv, y: 10 * nv, ox: 540, oy: 960 });
    } else vis(s.strip, false);
    // heading tape: 90 degrees per screen width
    const ea = k.env(0.16, 0.16, oExpo, iCubic);
    const hd = u * 90;
    s.ticks.style.transform = `translateX(${(390 - hd * 8).toFixed(1)}px)`;
    const tb = Math.min(10, speed * 0.04);
    s.fb2.setAttribute("stdDeviation", `${tb.toFixed(2)} 0`);
    s.ticks.style.filter = tb > 0.3 ? "url(#wp-mb2)" : "none";
    fx(s.tape, ea, 0, `translateY(${((1 - ea) * 24).toFixed(1)}px)`);
    fx(s.mk, ea, 0, `scaleY(${(0.3 + 0.7 * ea).toFixed(3)})`);
    const hdn = ((Math.round(hd) % 360) + 360) % 360;
    s.read.innerHTML = `<span style="color:var(--muted)">PAN</span>&nbsp;&nbsp;${String(hdn).padStart(3, "0")}°&nbsp;&nbsp;<span style="color:var(--muted)">·&nbsp;&nbsp;${String(Math.round(Math.abs(v) * 90 * 30)).padStart(3, "0")}°/S</span>`;
    fx(s.read, ea, 0, `translateY(${((1 - ea) * 16).toFixed(1)}px)`);
  },
});
