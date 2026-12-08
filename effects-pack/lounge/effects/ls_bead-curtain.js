// Bead Curtain: a curtain of amber glass beads swings in from the right on its rod, sways, and swings out to the left as a
// transition. Every bead is a little lens showing a tiny wide-angle view of the room behind it.
FX.def("ls_bead-curtain", {
  name: "Bead Curtain", cat: "frame",
  desc: "A curtain of amber glass beads swings across the frame on its rod, strands trailing and swaying with real lag, and every bead works as a tiny lens holding a miniature view of the room behind it.",
  use: "Transitions into a new scene or topic, 'behind the curtain' reveals, retro or boho moods, and playful entrances.",
  needs: [],
  params: { strands: 18 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -18, 0.6], ["pv-shimmer", 0.08, -19, 0.3], ["pv-glass", 0.2, -21, 0.1], ["pv-shimmer", 0.5, -24, 0], ["pv-whoosh", 0.6, -19, -0.4], ["pv-glass", 0.74, -23, -0.6]],
  setup(L) {
    const NS = 18, GAP = 64, BEAD = 32, STEP = 56, NB = 36;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "inset:0;overflow:hidden;";
    const cv = el("canvas", "", root); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const r = rng(3131);
    const COLS = [
      "radial-gradient(circle at 34% 28%,rgba(255,250,235,.95) 0,rgba(255,250,235,0) 22%),radial-gradient(circle at 50% 55%,rgba(255,160,60,.18),rgba(214,104,20,.62) 80%,rgba(120,50,6,.85) 100%)",
      "radial-gradient(circle at 34% 28%,rgba(255,250,235,.95) 0,rgba(255,250,235,0) 22%),radial-gradient(circle at 50% 55%,rgba(255,200,130,.1),rgba(240,150,60,.5) 80%,rgba(140,70,10,.8) 100%)",
      "radial-gradient(circle at 34% 28%,rgba(255,250,235,.95) 0,rgba(255,250,235,0) 22%),radial-gradient(circle at 50% 55%,rgba(255,240,215,.06),rgba(210,190,150,.3) 80%,rgba(80,60,40,.75) 100%)",
      "radial-gradient(circle at 34% 28%,rgba(255,250,235,.9) 0,rgba(255,250,235,0) 22%),radial-gradient(circle at 50% 55%,rgba(180,194,156,.12),rgba(111,129,96,.55) 80%,rgba(40,52,32,.85) 100%)",
    ];
    const strands = [];
    for (let i = 0; i < NS; i++) {
      const beads = [];
      const yoff = -20 + r() * STEP;
      for (let j = 0; j < NB; j++) {
        const b = el("div", "abs", root);
        const q = r(), ci = q < 0.62 ? 0 : q < 0.82 ? 1 : q < 0.94 ? 2 : 3;
        const sz = BEAD * (0.86 + r() * 0.22);
        b.style.cssText = `left:0;top:0;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;margin:${(-sz / 2).toFixed(1)}px 0 0 ${(-sz / 2).toFixed(1)}px;border-radius:50%;
          background-repeat:no-repeat;box-shadow:0 4px 6px rgba(20,10,3,.45),inset 0 0 0 1px rgba(90,40,6,.45);`;
        beads.push({ b, y: yoff + j * STEP, ci, sz, u: "" });
      }
      strands.push({ x: -12 + i * GAP, beads, ph: r() * 6 });
    }
    return { root, cv, g: cv.getContext("2d"), strands, COLS, STEP };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const on = lt >= 0 && lt < d + 0.06;
    vis(s.root, on);
    if (!on) return;
    // rod position: in from the right, hold, out to the left
    const X = (t) => {
      if (t < 0) return 1180;
      if (t < 0.36) return 1180 * (1 - oCubic(t / 0.36));
      if (t < 0.58) return 0;
      return -1250 * ioCubic(clamp((t - 0.58) / 0.32));
    };
    const V = (t) => (X(t + 0.01) - X(t - 0.01)) / 0.02;      // px / s
    const cover = clamp(1 - Math.abs(X(lt)) / 1180);
    L.video({ blur: 1.6 * cover, filter: `brightness(${(1 - 0.12 * cover).toFixed(3)})` });
    const url = L.srcUrl(k.ft); L.need(url);
    const M = 0.42;
    const c = s.g; c.clearRect(0, 0, 1080, 1920);
    c.lineWidth = 1.2; c.strokeStyle = "rgba(60,30,8,.55)";
    s.strands.forEach((S, i) => {
      // per-strand bend: strands trail the rod with depth-dependent lag, plus a lazy idle sway
      const pos = (y) => {
        const u = clamp(y / 1920);
        const lag = 0.05 + 0.16 * u;
        const drag = -0.06 * V(lt - lag - i * 0.004) * Math.pow(u, 1.3);
        const sway = 10 * Math.sin(lt * 3.1 + S.ph + u * 2.2) * u;
        return X(lt) + S.x + drag + sway;
      };
      // thread + small spacer beads on canvas
      c.beginPath();
      for (let y = -30; y <= 1950; y += 40) { const x = pos(y); y === -30 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      for (let j = 0; j < S.beads.length; j++) {
        const yy = S.beads[j].y + s.STEP / 2, x = pos(yy);
        if (x < -20 || x > 1100) continue;
        c.fillStyle = "rgba(230,140,50,.85)"; c.beginPath(); c.arc(x, yy, 5, 0, 7); c.fill();
        c.fillStyle = "rgba(255,240,210,.8)"; c.beginPath(); c.arc(x - 1.5, yy - 1.6, 1.4, 0, 7); c.fill();
      }
      S.beads.forEach(B => {
        const x = pos(B.y);
        const vis_ = x > -40 && x < 1120;
        B.b.style.display = vis_ ? "block" : "none";
        if (!vis_) return;
        B.b.style.transform = `translate(${x.toFixed(1)}px,${B.y.toFixed(1)}px)`;
        // each bead is a lens: a minified view of the room around it
        const sz = B.sz;
        if (B.u !== url) { B.b.style.backgroundImage = `${s.COLS[B.ci]},url("${url}")`; B.u = url; }
        B.b.style.backgroundSize = `100% 100%,100% 100%,${(1080 * M).toFixed(1)}px ${(1920 * M).toFixed(1)}px`;
        B.b.style.backgroundPosition = `0 0,0 0,${(sz / 2 - x * M).toFixed(1)}px ${(sz / 2 - B.y * M).toFixed(1)}px`;
      });
    });
  },
});
