// Rain on Glass: a pane of wet glass sits in front of the lens. Every bead is a tiny lens holding an inverted image of the
// shot; a few beads break loose and run, leaving a clear trail. The scene behind softens, then the pane drifts out of focus.
FX.def("rd_rain-glass", {
  name: "Rain on Glass", cat: "decor",
  desc: "Rain beads land on a pane in front of the lens, each drop refracting a tiny upside-down image of the shot, while a few break loose and run down leaving clear trails.",
  use: "Moody pauses, longing or 'meanwhile, outside' beats: instant weather and atmosphere without leaving the studio.",
  needs: [],
  params: { drops: 96 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pad", 0.0, -20], ["pv-tick", 0.04, -24, -0.4], ["pv-tick", 0.12, -25, 0.5], ["pv-tick2", 0.22, -25, -0.1], ["pv-glass", 0.38, -20, 0.2], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const pane = el("div", "abs", L.OV); pane.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    const mist = el("div", "abs", pane);
    mist.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 60% at 50% 45%, rgba(242,237,227,.03), rgba(242,237,227,.09));";
    const r = rng(6061), drops = [];
    const mk = (x, y, rad, big) => {
      const d = el("div", "abs", pane);
      const w = rad * 2, h = rad * 2 * (1.04 + r() * 0.1);
      d.style.cssText = `left:${(x - rad).toFixed(1)}px;top:${(y - h / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;overflow:hidden;` +
        `border-radius:${(46 + r() * 8).toFixed(0)}% ${(46 + r() * 8).toFixed(0)}% ${(48 + r() * 6).toFixed(0)}% ${(48 + r() * 6).toFixed(0)}% / ${(40 + r() * 6).toFixed(0)}% ${(40 + r() * 6).toFixed(0)}% ${(58 + r() * 4).toFixed(0)}% ${(58 + r() * 4).toFixed(0)}%;` +
        `box-shadow:0 ${(rad * 0.18 + 1).toFixed(1)}px ${(rad * 0.25 + 1).toFixed(1)}px rgba(20,0,4,.38);transform-origin:50% 50%;`;
      // refracted, inverted image of the shot (a drop is a tiny fisheye lens)
      const img = el("div", "abs", d);
      const iw = w * 1.35, ih = iw * 1920 / 1080, par = -(x - 540) / 1080 * iw * 0.55, pay = -(y - 960) / 1920 * ih * 0.35;
      img.style.cssText = `left:${(rad - iw / 2 + par).toFixed(1)}px;top:${(h / 2 - ih / 2 + pay).toFixed(1)}px;width:${iw.toFixed(1)}px;height:${ih.toFixed(1)}px;` +
        `transform:rotate(180deg);filter:brightness(1.12) contrast(1.12) saturate(1.05);`;
      // lens shading: dark upper rim, light caught in the belly, a sharp specular
      const sh = el("div", "abs", d);
      sh.style.cssText = `inset:0;border-radius:inherit;background:` +
        `radial-gradient(circle at 34% 26%, rgba(255,250,242,.95) 0 ${big ? 5 : 7}%, rgba(255,250,242,0) ${big ? 10 : 14}%),` +
        `radial-gradient(ellipse 70% 45% at 52% 84%, rgba(255,238,228,.32), rgba(255,238,228,0) 70%),` +
        `radial-gradient(ellipse at 50% 50%, rgba(20,0,4,0) 52%, rgba(20,0,4,.55) 100%);` +
        `box-shadow:inset 0 ${(rad * 0.16 + 1).toFixed(1)}px ${(rad * 0.22 + 1).toFixed(1)}px rgba(20,0,4,.45), inset 0 -1px 2px rgba(255,240,232,.35);`;
      const o = { d, img, x, y, rad, h, t: r() * 0.32, z: r() };
      drops.push(o); return o;
    };
    const N = 96;
    for (let i = 0; i < N; i++) {
      let x = 40 + r() * 1000, y = 380 + r() * 1300;
      const q = r();
      let rad = q < 0.62 ? 4 + r() * 6 : q < 0.9 ? 10 + r() * 9 : 20 + r() * 14;
      // keep the face readable: only fine mist over it
      if (x > 440 && x < 640 && y > 340 && y < 590) rad = Math.min(rad, 6);
      mk(x, y, rad, rad > 18);
    }
    // runners: large drops that break loose and slide
    const runners = [[196, 520, 17], [884, 640, 19], [338, 1080, 15], [770, 1150, 16]].map(([x, y, rad], i) => {
      const o = mk(x, y, rad, true); o.t = 0.05 + i * 0.05; o.run = { start: 0.26 + i * 0.06, dist: 520 + i * 70, seed: i * 7 + 3 }; return o; });
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ember);margin-bottom:16px"></div>Ext. — Rain<br><span style="color:var(--muted)">Through the glass</span>`;
    return { pane, mist, drops, runners, lab };
  },
  frame(k, L, s) {
    const lt = k.lt, a = k.inn(0.22, oCubic);
    const ex = k.out(0.2, iCubic);
    // the room behind the glass softens and cools in value (not in hue)
    L.video({ blur: 2.6 * a * (1 - ex), filter: `brightness(${(1 - 0.12 * a * (1 - ex)).toFixed(3)}) saturate(${(1 - 0.08 * a * (1 - ex)).toFixed(3)})` });
    // the pane: drifts toward the lens and out of focus on exit
    fx(s.pane, 1 - ex, 9 * ex, `scale(${(1 + 0.12 * ex).toFixed(4)})`);
    fx(s.mist, a, 0);
    const c = L.cf;
    // fine mist: hundreds of micro beads on the pane
    { const rr = rng(9191); c.save(); c.globalAlpha = (1 - ex);
      for (let i = 0; i < 520; i++) {
        const x = rr() * 1080, y = 360 + rr() * 1400, br = 0.8 + rr() * 1.8, ti = rr() * 0.3;
        if (lt < ti) continue;
        const ap = clamp((lt - ti) / 0.1);
        c.fillStyle = `rgba(20,0,4,${(0.28 * ap).toFixed(3)})`; c.beginPath(); c.arc(x, y + 0.7, br, 0, Math.PI * 2); c.fill();
        c.fillStyle = `rgba(255,246,236,${(0.5 * ap).toFixed(3)})`; c.beginPath(); c.arc(x - br * 0.2, y - br * 0.25, br * 0.5, 0, Math.PI * 2); c.fill();
      }
      c.restore(); }
    for (const o of s.drops) {
      L.frameEl(o.img);
      const hp = clamp((lt - o.t) / 0.12);
      const on = lt >= o.t;
      o.d.style.display = on ? "block" : "none";
      if (!on) continue;
      // impact: lands slightly wide and flat, settles round
      const sx = 1 + 0.35 * (1 - oCubic(hp)), sy = 1 - 0.22 * (1 - oCubic(hp));
      let dy = 0, dx = 0;
      if (o.run) {
        const rp = clamp((lt - o.run.start) / 0.62);
        // stick-slip: accelerates with small hesitations
        const e = iQuad(rp) * 0.8 + 0.2 * (rp - Math.sin(rp * Math.PI * 4) / (Math.PI * 4));
        dy = o.run.dist * e;
        dx = Math.sin(e * 6 + o.run.seed) * 6 * e;
        if (rp > 0) {
          // the clear trail it leaves, beaded at the edges
          c.save();
          c.globalAlpha = 1 - ex;
          const x0 = o.x, y0 = o.y;
          const g = c.createLinearGradient(0, y0, 0, y0 + dy);
          g.addColorStop(0, "rgba(242,237,227,0)"); g.addColorStop(0.7, "rgba(242,237,227,.18)"); g.addColorStop(1, "rgba(242,237,227,.26)");
          c.strokeStyle = g; c.lineWidth = o.rad * 0.55; c.lineCap = "round";
          c.beginPath();
          for (let j = 0; j <= 20; j++) { const e2 = e * j / 20; c.lineTo(x0 + Math.sin(e2 * 6 + o.run.seed) * 6 * e2, y0 + o.run.dist * e2); }
          c.stroke();
          const rr = rng(o.run.seed * 101);
          for (let j = 0; j < 9; j++) {
            const f = rr(); if (f * o.run.dist > dy - o.rad) continue;
            const by = y0 + f * o.run.dist, bx = x0 + Math.sin(f * 6 + o.run.seed) * 6 * f + (rr() - 0.5) * o.rad * 0.8, br = 1.5 + rr() * 2.5;
            c.fillStyle = "rgba(20,0,4,.35)"; c.beginPath(); c.arc(bx, by + 0.8, br, 0, Math.PI * 2); c.fill();
            c.fillStyle = "rgba(255,246,236,.55)"; c.beginPath(); c.arc(bx - br * 0.25, by - br * 0.3, br * 0.45, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        }
        // a running drop stretches into a tear shape
        const st = clamp((lt - o.run.start) / 0.2);
        o.d.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${(sx * (1 - 0.12 * st)).toFixed(3)},${(sy * (1 + 0.28 * st)).toFixed(3)})`;
      } else {
        o.d.style.transform = `scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      }
      o.d.style.opacity = clamp(hp * 3).toFixed(3);
    }
    const la = k.env(0.3, 0.2, oExpo);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
  },
});
