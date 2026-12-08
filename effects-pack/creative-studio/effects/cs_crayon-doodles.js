// Crayon Doodles: wax-crayon doodles (a crown on his head, a scribbled sun, stars and hearts) draw themselves around him in the
// exact hand of the kids' drawings pinned on the wall, boil like hand-drawn animation, then scribble back off.
FX.def("cs_crayon-doodles", {
  name: "Crayon Doodles", cat: "decor",
  desc: "Waxy kids'-crayon doodles draw themselves around him stroke by stroke, a wobbly crown landing on his head, a scribble-filled sun with spinning rays, stars and hearts, all boiling gently like hand-drawn animation before they un-draw.",
  use: "Wholesome, funny or proud moments: parenting, kids, crowning a win, or anything playful that should feel hand-made.",
  needs: ["head"],
  params: {},
  pre: 0.0, post: 0.06,
  sfx: [["pv-pop", 0.03, -20, 0.0], ["pv-typing", 0.06, -24, -0.2], ["pv-pop2", 0.16, -19, 0.35], ["pv-pop3", 0.3, -20, -0.35], ["pv-shimmer", 0.42, -22, 0.2], ["pv-reverse", 0.98, -22, 0]],
  setup(L) {
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    const o = off.getContext("2d");
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    // wax-on-tooth grain: speckles removed from strokes so they read as crayon on paper
    const gt = document.createElement("canvas"); gt.width = gt.height = 192;
    { const g = gt.getContext("2d"), r = rng(5150);
      for (let i = 0; i < 2600; i++) { const x = r() * 192, y = r() * 192, w = 0.8 + r() * 2.6, h = 0.6 + r() * 1.2;
        g.fillStyle = `rgba(0,0,0,${(0.35 + r() * 0.6).toFixed(2)})`; g.fillRect(x, y, w, h); } }
    const grain = o.createPattern(gt, "repeat");
    const R = rng(808);
    const wob = (pts, amt, seed) => { const r = rng(seed); const a = r() * 6.28, b = r() * 6.28;
      return pts.map(([x, y], i) => [x + amt * Math.sin(i * 0.31 + a), y + amt * Math.cos(i * 0.27 + b)]); };
    const star = (sz, seed) => { const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? sz * 0.42 : sz;
        p.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      p.push([p[1][0] * 0.9, p[1][1] * 0.9]);    // the kid overshoots the closing corner
      return wob(densify(p, 6), sz * 0.04, seed); };
    const heart = (sz, seed) => { const p = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI * 2 + 0.05;
        p.push([sz * 16 * Math.sin(t) ** 3 / 16, -sz * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]); }
      return wob(p, sz * 0.05, seed); };
    const circle = (rad, seed, turns = 1.12) => { const p = [], N = 70; for (let i = 0; i <= N * turns; i++) { const a = i / N * Math.PI * 2 - 2.2;
        const rr = rad * (1 + 0.06 * Math.sin(a * 3 + seed)); p.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.96]); } return wob(p, rad * 0.03, seed); };
    const scribble = (rad, seed) => { const p = [], r = rng(seed); let dir = 1;
      for (let y = -rad * 0.82; y <= rad * 0.82; y += rad * 0.17) { const w = Math.sqrt(Math.max(0, rad * rad * 0.8 - y * y));
        p.push([-w * dir + (r() - .5) * 8, y + (r() - .5) * 6]); p.push([w * dir + (r() - .5) * 8, y + rad * 0.08 + (r() - .5) * 6]); dir = -dir; }
      return densify(p, 8); };
    const crown = (w, h, seed) => { const p = [[-w / 2, 0], [-w / 2 - 4, -h], [-w / 4, -h * 0.45], [0, -h * 1.12], [w / 4, -h * 0.45], [w / 2 + 3, -h * 0.98], [w / 2, 0], [-w / 2 - 6, 2]];
      return wob(densify(p, 6), 2.5, seed); };
    function densify(p, step) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step)); for (let j = 1; j <= n; j++) out.push([lerp(x0, x1, j / n), lerp(y0, y1, j / n)]); } return out; }
    const rays = (rad, n, len) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.2;
        out.push(densify([[Math.cos(a) * (rad + 14), Math.sin(a) * (rad + 14)], [Math.cos(a) * (rad + 14 + len), Math.sin(a) * (rad + 14 + len)]], 5)); } return out; };
    // waxy, muted crayon colours (the kids' palette on the wall); the one vermilion goes to the hearts
    const C = { ochre: "#D8A43C", red: "#E4572E", blue: "#5D7C93", green: "#7E9455", brown: "#8C6A48" };
    const D = [];
    // [kind, x, y, scale/rot, colour, width, t0 (draw start), dur]
    D.push({ k: "crown", pts: crown(136, 78, 3), fill: scribble(52, 31).map(([x, y]) => [x * 1.25, y * 0.6 - 34]), col: C.ochre, w: 11, t: 0.02, dur: 0.24, head: true });
    D.push({ k: "sun", pts: circle(62, 7), fill: scribble(60, 17), rays: rays(62, 11, 34), col: C.ochre, col2: "#E08A34", w: 11, t: 0.08, dur: 0.34, x: 842, y: 520 });
    D.push({ k: "star", pts: star(46, 11), col: C.blue, w: 10, t: 0.14, dur: 0.18, x: 640, y: 470 });
    D.push({ k: "star", pts: star(38, 12), col: C.green, w: 10, t: 0.22, dur: 0.16, x: 175, y: 905 });
    D.push({ k: "heart", pts: heart(44, 21), col: C.red, w: 11, t: 0.18, dur: 0.2, x: 248, y: 690 });
    D.push({ k: "heart", pts: heart(30, 22), col: C.red, w: 10, t: 0.3, dur: 0.16, x: 880, y: 1020 });
    D.push({ k: "star", pts: star(30, 13), col: C.ochre, w: 9, t: 0.34, dur: 0.14, x: 915, y: 760 });
    D.push({ k: "star", pts: star(34, 14), col: C.brown, w: 9, t: 0.38, dur: 0.14, x: 205, y: 1260 });
    return { off, o, cv, g: cv.getContext("2d"), grain, D };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, o = s.o, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1080, 1920);
    if (lt < 0 || lt > d + 0.05) return;
    const boil = Math.floor(k.F / 3);   // hand-drawn "boil": the line re-jitters on threes
    const exitP = clamp((lt - (d - 0.2)) / 0.18);
    // one crayon line: several thin passes with jitter and pressure, drawn up to fraction f of its length
    const line = (pts, f, col, w, seed, al = 1) => {
      if (f <= 0) return;
      const n = Math.max(2, Math.floor(pts.length * clamp(f)));
      for (let pass = 0; pass < 4; pass++) {
        const r = rng(seed * 31 + pass * 7 + boil * 101);
        o.strokeStyle = col; o.globalAlpha = (pass === 0 ? 0.9 : 0.5) * al; o.lineWidth = w * (pass === 0 ? 0.78 : 0.42 + r() * 0.3);
        o.lineCap = "round"; o.lineJoin = "round";
        const jx = (r() - .5) * 2.6, jy = (r() - .5) * 2.6;
        o.beginPath();
        for (let i = 0; i < n; i++) { const [x, y] = pts[i]; const q = (r() - .5) * 1.4; i ? o.lineTo(x + jx + q, y + jy + q) : o.moveTo(x + jx, y + jy); }
        o.stroke();
      }
      o.globalAlpha = 1;
    };
    s.D.forEach((D, i) => {
      // draw-on; exit = un-draw in reverse, quickly, staggered
      let f = oCubic(clamp((lt - D.t) / D.dur));
      const ex = clamp((exitP * 1.25) - (s.D.length - 1 - i) * 0.03);
      f = Math.min(f, 1 - iCubic(ex));
      if (f <= 0) return;
      let x = D.x, y = D.y, rot = 0, sc = 1;
      if (D.head) { const [hx, ht, hw] = k.head; x = hx + 14; y = ht + 36; rot = -0.05 + (hx - 428) * -0.002; sc = clamp(hw / 74, 0.92, 1.08); }
      // a little life once drawn: stars twinkle, hearts beat, the sun turns
      const held = clamp((lt - D.t - D.dur) / 0.1);
      if (D.k === "star") { rot += 0.12 * Math.sin(lt * 7 + i) * held; sc *= 1 + 0.08 * Math.sin(lt * 11 + i * 2) * held; }
      if (D.k === "heart") sc *= 1 + 0.1 * Math.pow(Math.max(0, Math.sin(lt * 9 + i)), 6) * held;
      o.save(); o.translate(x, y); o.rotate(rot); o.scale(sc, sc);
      if (D.k === "sun") {
        line(D.fill, clamp(f * 1.6 - 0.45), D.col2, 7, 300 + i, 0.8);
        line(D.pts, clamp(f * 1.6), D.col, D.w, 10 + i);
        o.save(); o.rotate(lt * 0.9);
        D.rays.forEach((ry, j) => line(ry, clamp(f * 2.2 - 0.9 - j * 0.04), D.col, D.w * 0.9, 50 + j));
        o.restore();
      } else if (D.k === "crown") {
        line(D.pts, clamp(f * 1.3), D.col, D.w, 70);
        line(D.fill, clamp(f * 1.5 - 0.55), D.col, 6, 71, 0.55);
        // three little jewels on the points: the middle one vermilion-red
        const tips = [[-72, -78], [0, -88], [70, -76]];
        tips.forEach(([tx, ty], j) => { const jf = clamp(f * 3 - 2.1 - j * 0.15); if (jf <= 0) return;
          const cpts = []; for (let a = 0; a <= 13; a += 0.4) { const rr = 9 - a * 0.55; cpts.push([tx + Math.cos(a) * rr, ty - 12 + Math.sin(a) * rr]); }
          line(cpts, jf, j === 1 ? "#C9472A" : "#D8A43C", 8, 90 + j); });
      } else line(D.pts, f, D.col, D.w, 20 + i);
      o.restore();
    });
    // wax on tooth: knock speckles out of every stroke
    o.globalCompositeOperation = "destination-out"; o.globalAlpha = 0.7; o.fillStyle = s.grain; o.fillRect(0, 0, 1080, 1920);
    o.globalCompositeOperation = "source-over"; o.globalAlpha = 1;
    // a faint warm bloom like wax catching the window light, then the strokes
    g.globalAlpha = 0.35; g.filter = "blur(3px)"; g.drawImage(s.off, 0, 0); g.filter = "none"; g.globalAlpha = 1;
    g.drawImage(s.off, 0, 0);
  },
});
