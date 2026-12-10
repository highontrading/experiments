// Ink Spill: a cut-glass inkwell drops onto the front of the piano top, tips over, and glossy black ink pools along the edge,
// rolls over it and runs down the lacquered front in a slow, beading rivulet that catches the window light.
FX.def("cs_ink-spill", {
  name: "Ink Spill", cat: "decor",
  desc: "A small cut-glass inkwell lands on the piano, wobbles and tips over: glossy black ink pools along the edge of the lid, rolls over it and creeps down the lacquered front in a slow beading rivulet, catching the window light as it goes.",
  use: "Oops moments, writing and creative-mess beats, 'it spilled over' metaphors, or a quietly dramatic opener.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-glass", 0.02, -17, -0.6], ["pv-tick2", 0.24, -18, -0.6], ["pv-glass", 0.34, -16, -0.6], ["bubble", 0.42, -21, -0.6], ["pv-pad", 0.5, -24, -0.5], ["pv-reverse", 1.02, -23, -0.5]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const cache = {};
    const f0 = Math.floor((L.item.t0) * 24), f1 = Math.ceil((L.item.t1 + 0.1) * 24);
    for (let f = Math.max(0, f0); f <= Math.min(359, f1); f++) { const u = L.srcUrl(f); L.need(u); const im = new Image(); im.src = u; im.decode().catch(() => {}); cache[f] = im; }
    return { cv, g: cv.getContext("2d"), cache };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const ex = k.out(0.16, iCubic), op = clamp(lt / 0.04) * (1 - ex);
    if (op <= 0.001) return;
    const EDGE = 676, PX = 180;          // piano top front edge, the bottle's resting spot
    g.globalAlpha = op;
    // everything is built at 1x around the bottle's spot, then scaled up so it reads at phone size
    g.translate(PX, EDGE); g.scale(2.15, 2.15); g.translate(-PX, -EDGE);
    // ---------- ink on the lid and down the front (behind the bottle)
    const pool = oCubic(clamp((lt - 0.36) / 0.3));
    const run = clamp((lt - 0.46) / 0.62);
    const L1 = 170 * (1 - Math.pow(1 - run, 1.6));        // main rivulet length (slows as it thins)
    const L3 = 110 * (1 - Math.pow(1 - clamp((lt - 0.54) / 0.52), 1.8));
    const L2 = 64 * oCubic(clamp((lt - 0.66) / 0.42));     // a second, thinner trickle
    const ink = (path) => {
      g.save(); g.shadowColor = "rgba(10,5,2,.6)"; g.shadowBlur = 5; g.shadowOffsetX = -1; g.shadowOffsetY = 1;
      g.fillStyle = "#120B07"; path(); g.fill(); g.restore();
      // wet sheen: body gradient + a window highlight on the right
      const gr = g.createLinearGradient(PX - 70, 0, PX + 40, 0);
      gr.addColorStop(0, "rgba(40,26,18,0)"); gr.addColorStop(0.7, "rgba(60,44,32,.12)"); gr.addColorStop(1, "rgba(40,26,18,0)");
      g.fillStyle = gr; path(); g.fill();
    };
    if (pool > 0) {
      // pool on the lid seen at a grazing angle, wrapping over the edge in a fat rounded lip
      const pw = 12 + 22 * pool;
      const lip = clamp((lt - 0.44) / 0.12);
      const pth = () => { g.beginPath();
        // irregular flat pool: a noisy half-ellipse (seen at a grazing angle)
        for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI, rr = 1 + 0.18 * Math.sin(a * 5 + 1.3) + 0.1 * Math.sin(a * 11);
          const x = PX - 22 + Math.cos(a) * pw * rr, y = EDGE - 5 + Math.sin(a) * (7 + 3 * pool) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.lineTo(PX - 22 + pw, EDGE);
        g.quadraticCurveTo(PX - 22 + pw * 0.6, EDGE + 7 * lip, PX - 22, EDGE + 9 * lip);
        g.quadraticCurveTo(PX - 22 - pw * 0.6, EDGE + 7 * lip, PX - 22 - pw, EDGE);
        g.closePath(); };
      ink(pth);
      // rivulets
      const riv = (x, len, w, ph) => {
        if (len < 2) return;
        const top = EDGE + 4, tipY = top + len, wob = (y) => x + Math.sin((y - top) * 0.035 + ph) * 2.5;
        const tw0 = w * 0.62;                   // the stream thins below the lip...
        const twA = (y) => { const t = clamp((y - top) / Math.max(1, len)); return tw0 * lerp(1.25, 0.5, t) * (1 + 0.1 * Math.sin((y - top) * 0.09 + ph * 3)); }; const tw = tw0;
        const br = w * 0.62;                    // ...and gathers into a teardrop bead at the front
        const pth2 = () => { g.beginPath();
          g.moveTo(x - w * 1.6, top - 4);
          g.bezierCurveTo(x - w * 1.1, top + 6, wob(top + 14) - tw, top + 14, wob(top + 24) - tw, top + 24);
          for (let y = top + 24; y <= tipY - br; y += 6) g.lineTo(wob(y) - twA(y), y);
          g.arc(wob(tipY - br), tipY - br, br, Math.PI, 0, true);
          for (let y = tipY - br; y >= top + 24; y -= 6) g.lineTo(wob(y) + twA(y), y);
          g.bezierCurveTo(wob(top + 14) + tw, top + 14, x + w * 1.1, top + 6, x + w * 1.6, top - 4);
          g.closePath(); };
        // a darker wet sheen on the lacquer beside the stream
        g.save(); g.globalAlpha *= 0.35; g.filter = "blur(3px)"; g.fillStyle = "#0A0503"; g.fillRect(wob(top) - w * 1.6, top + 10, w * 3.2, Math.max(0, len - 16)); g.restore();
        ink(pth2);
        // the window: a long soft highlight on the right flank and a hot specular on the bead
        g.save(); g.filter = "blur(0.4px)"; g.strokeStyle = "rgba(255,240,215,.7)"; g.lineWidth = 0.7; g.setLineDash([26, 5, 9, 14, 4, 10]); g.globalAlpha *= 0.75; g.beginPath();
        for (let y = top + 20; y <= tipY - br; y += 6) { const X = wob(y) + twA(y) * 0.6; y > top + 20 ? g.lineTo(X, y) : g.moveTo(X, y); } g.stroke(); g.restore();
        g.strokeStyle = "rgba(255,246,230,.8)"; g.lineWidth = 0.7; g.beginPath(); g.arc(wob(tipY - br), tipY - br, br * 0.7, -0.9, 0.3); g.stroke();
      };
      riv(PX - 40, L1, 6.5, 0.4);
      riv(PX - 78, L2, 3.7, 2.1);
      riv(PX - 14, L3, 2.4, 1.2);
      // the window reflected in the wet pool
      g.save(); g.filter = "blur(2px)"; g.fillStyle = `rgba(255,236,206,${(0.45 * pool).toFixed(3)})`; g.beginPath(); g.ellipse(PX - 22 + pw * 0.45, EDGE - 6, pw * 0.28, 2.6, 0, 0, 7); g.fill(); g.restore();
      // highlight along the pool's front edge
      g.strokeStyle = "rgba(255,240,215,.5)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(PX - 22, EDGE - 5, pw - 4, 5, 0, Math.PI * 1.05, Math.PI * 1.9); g.stroke();
    }
    // ---------- the inkwell: lands, wobbles, tips onto its side toward the left
    const land = clamp(lt / 0.16), fall = lt < 0.16 ? 1 - iCubic(land) : 0;
    const bounce = lt > 0.16 ? Math.abs(Math.sin((lt - 0.16) * 26)) * Math.exp(-(lt - 0.16) * 18) * 10 : 0;
    const wob = lt > 0.16 && lt < 0.26 ? Math.sin((lt - 0.16) / 0.1 * Math.PI) * 9 : 0;
    const tip = lt > 0.24 ? -96 * (1 - Math.cos(Math.PI * clamp((lt - 0.24) / 0.16))) / 2 + (lt > 0.4 ? Math.exp(-(lt - 0.4) * 16) * Math.sin((lt - 0.4) * 40) * 4 : 0) : 0;
    const ang = (wob + tip) * Math.PI / 180;
    const BW = 46, BH = 40;
    // pivot on the bottom-left corner while tipping
    g.save(); g.translate(PX - BW / 2, EDGE - 200 * fall - bounce); g.rotate(ang); g.translate(BW / 2, 0);
    g.save(); g.rotate(-ang); g.filter = "blur(4px)"; g.fillStyle = "rgba(20,10,4,.5)"; g.beginPath(); g.ellipse(-8, 2, 36, 5, 0, 0, 7); g.fill(); g.restore();
    // squat glass body with rounded shoulders and a short neck
    const body = () => { g.beginPath(); g.moveTo(-BW / 2 + 6, 0); g.quadraticCurveTo(-BW / 2, 0, -BW / 2, -6); g.lineTo(-BW / 2, -BH + 16);
      g.quadraticCurveTo(-BW / 2, -BH, -10, -BH); g.lineTo(-10, -BH - 12); g.lineTo(10, -BH - 12); g.lineTo(10, -BH);
      g.quadraticCurveTo(BW / 2, -BH, BW / 2, -BH + 16); g.lineTo(BW / 2, -6); g.quadraticCurveTo(BW / 2, 0, BW / 2 - 6, 0); g.closePath(); };
    g.save(); body(); g.clip();
    // refraction: the room seen through the glass, displaced and slightly magnified
    { const im = s.cache[Math.min(359, k.ft)]; if (im && im.complete && im.naturalWidth) { g.save(); g.rotate(-ang); const m = g.getTransform();
        g.globalAlpha *= 0.85; g.setTransform(m.a * 1.0, m.b, m.c, m.d, m.e, m.f);
        // draw the footage around the bottle mirrored horizontally (a lens flips the background)
        g.scale(-1.25, 1.25); g.drawImage(im, PX - 70, EDGE - 70, 140, 80, -56, -64, 112, 64); g.restore(); } }
    g.fillStyle = "rgba(236,226,210,.12)"; g.fillRect(-60, -80, 120, 90);
    // ink inside: its surface stays level with the world, draining as it pours
    const drain = clamp((lt - 0.34) / 0.34);
    g.save(); g.rotate(-ang);
    const lvl = lerp(-BH * 0.62, 4, drain);
    const cx = Math.sin(-ang) * 20;
    g.fillStyle = "#130B07"; g.fillRect(-90 + cx, lvl, 180, 120);
    g.fillStyle = "rgba(255,236,206,.35)"; g.fillRect(-90 + cx, lvl, 180, 1.5);
    g.restore();
    g.restore();
    // glass edges, thick base, speculars from the window
    g.strokeStyle = "rgba(246,236,220,.6)"; g.lineWidth = 1.3; body(); g.stroke();
    g.fillStyle = "rgba(246,236,220,.35)"; g.fillRect(-BW / 2 + 4, -5, BW - 8, 4);
    g.fillStyle = "rgba(255,252,242,.85)"; g.beginPath(); g.roundRect(BW / 2 - 8, -BH + 14, 3.5, BH - 24, 2); g.fill();
    g.fillStyle = "rgba(255,252,242,.35)"; g.beginPath(); g.roundRect(-BW / 2 + 4, -BH + 16, 2.5, BH - 26, 2); g.fill();
    // the one vermilion: a small paper label
    g.fillStyle = "rgba(238,226,204,.94)"; g.fillRect(-BW / 2 + 9, -BH * 0.6, BW - 18, 14);
    g.fillStyle = "#E4572E"; g.fillRect(-BW / 2 + 9, -BH * 0.6, BW - 18, 2.5);
    g.fillStyle = "rgba(40,26,16,.8)"; g.font = "700 7px Mono"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("INK", 0, -BH * 0.6 + 8.5);
    // cut-glass facets
    g.strokeStyle = "rgba(255,248,236,.3)"; g.lineWidth = 0.8; [-BW / 4, 0, BW / 4].forEach(x => { g.beginPath(); g.moveTo(x, -3); g.lineTo(x, -BH + 10); g.stroke(); });
    // black screw cap: on the neck until the tip, then it pops off (drawn in world space below)
    if (lt < 0.3) { const cg = g.createLinearGradient(-12, 0, 12, 0); cg.addColorStop(0, "#0E0905"); cg.addColorStop(0.7, "#3A2C22"); cg.addColorStop(1, "#120B07");
      g.fillStyle = cg; g.beginPath(); g.roundRect(-12, -BH - 24, 24, 14, 3); g.fill(); g.fillStyle = "rgba(255,240,220,.25)"; for (let q = -8; q <= 8; q += 4) g.fillRect(q, -BH - 22, 1, 10); }
    g.restore();
    if (lt >= 0.3) { const ca = lt - 0.3, cxp = PX - 30 - 70 * oCubic(clamp(ca / 0.5)), cyp = EDGE - 12 - Math.abs(Math.sin(ca * 9)) * 26 * Math.exp(-ca * 5);
      g.save(); g.translate(cxp, cyp); g.rotate(-ca * 9); g.fillStyle = "#1A120C"; g.beginPath(); g.roundRect(-12, -7, 24, 14, 3); g.fill();
      g.fillStyle = "rgba(255,240,220,.3)"; g.fillRect(-10, -6, 20, 2); g.restore(); }
    // ink streaming out of the mouth onto the lid during the tip
    const st = clamp((lt - 0.33) / 0.05) * (1 - clamp((lt - 0.6) / 0.12));
    if (st > 0.01) {
      const mx = PX - BW / 2 + Math.cos(ang - Math.PI / 2) * (BH + 10) + Math.cos(ang) * BW / 2, my = EDGE + Math.sin(ang - Math.PI / 2) * (BH + 10) + Math.sin(ang) * BW / 2;
      g.fillStyle = "#0E0805"; g.beginPath(); g.moveTo(mx, my - 6 * st); g.quadraticCurveTo(mx - 18, my, mx - 26, EDGE - 4); g.lineTo(mx - 8, EDGE - 4); g.quadraticCurveTo(mx - 4, my + 2, mx, my + 6 * st); g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
  },
});
