// Service Bell: a polished brass service bell drops onto the piano top, is struck twice (the plunger snaps down, the dome dips
// and shivers), and fine sound ripples ring out across the room.
FX.def("cs_service-bell", {
  name: "Service Bell", cat: "decor",
  desc: "A polished brass hotel service bell drops onto the piano top and is struck twice: the plunger snaps down, the dome dips and shivers, and fine rings of sound ripple out across the sunlit room, gently warping the air they pass through.",
  use: "Punchlines, 'order up', 'ding!' or attention moments: announcing something, calling time or landing a joke.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.08,
  sfx: [["pv-pop", 0.03, -20, -0.6], ["pv-tick2", 0.1, -20, -0.6], ["ding", 0.3, -12, -0.5], ["ding", 0.6, -14, -0.5], ["pv-reverse", 0.98, -23, -0.4]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    return { cv, g: cv.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const X = 196, BASE = 676;            // sitting on the front edge of the piano top
    const ex = k.out(0.16, iCubic);
    // drop in: falls onto the piano with a small bounce
    const tf = clamp(lt / 0.16);
    const fall = lt < 0.16 ? (1 - iCubic(tf)) : 0;
    const bnc = lt >= 0.16 ? Math.abs(Math.sin((lt - 0.16) * 22)) * Math.exp(-(lt - 0.16) * 14) * 16 : 0;
    const yOff = -260 * fall - bnc - ex * 40;
    const op = clamp(lt / 0.05) * (1 - ex);
    if (op <= 0.001) return;
    // strikes at 0.3 and 0.6
    const hit = (t0) => { const a = lt - t0; return a < 0 ? 0 : Math.exp(-a * 10) * (a < 0.04 ? a / 0.04 : 1); };
    const h1 = hit(0.3), h2 = hit(0.6), h = Math.max(h1, h2);
    const plunge = Math.max(lt > 0.28 && lt < 0.36 ? Math.sin((lt - 0.28) / 0.08 * Math.PI) : 0, lt > 0.58 && lt < 0.66 ? Math.sin((lt - 0.58) / 0.08 * Math.PI) : 0);
    const shiver = (Math.sin(lt * 140) * 1.6 * h1 + Math.sin(lt * 150 + 1) * 1.4 * h2);
    const dip = plunge * 5;
    // ---- sound ripples (drawn first, behind the bell): thin rings spreading over the room, slightly elliptical in perspective
    const rings = [[0.3, 0], [0.34, 1], [0.39, 2], [0.45, 5], [0.6, 3], [0.64, 4], [0.69, 6]];
    rings.forEach(([t0, i]) => {
      const a = lt - t0; if (a <= 0 || a > 0.9) return;
      const R = 40 + oCubic(clamp(a / 0.9)) * 980, al = (1 - clamp(a / 0.9)) ** 1.6 * (i === 0 || i === 3 ? 0.85 : 0.62) * (1 - ex);
      g.save(); g.translate(X, BASE - 70 + yOff); g.scale(1, 0.78);
      // halation glow under the line
      g.strokeStyle = `rgba(255,214,170,${(al * 0.35).toFixed(3)})`; g.lineWidth = 9; g.filter = "blur(5px)";
      g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.stroke(); g.filter = "none";
      g.strokeStyle = i === 0 ? `rgba(228,87,46,${al.toFixed(3)})` : `rgba(246,236,220,${al.toFixed(3)})`; g.lineWidth = i === 0 || i === 3 ? 3 : 2;
      g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.stroke();
      g.restore();
    });
    g.save(); g.globalAlpha = op; g.translate(X + shiver, BASE + yOff);
    // contact shadow on the piano top (falls left), tighter when sitting
    const air = clamp(-yOff / 120);
    g.save(); g.filter = `blur(${(6 + air * 14).toFixed(1)}px)`; g.fillStyle = `rgba(20,10,4,${(0.6 - air * 0.4).toFixed(3)})`;
    g.beginPath(); g.ellipse(-14 - shiver, -yOff * 0.0 + 4 - (yOff < 0 ? yOff : 0) * 1, 92 + air * 30, 11, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // vermilion felt pad peeking under the base
    g.fillStyle = "#B8401F"; g.beginPath(); g.ellipse(0, -2, 82, 8, 0, 0, Math.PI * 2); g.fill();
    // ebony base: a short lacquered drum with a brass rim
    const bg = g.createLinearGradient(-80, 0, 80, 0);
    bg.addColorStop(0, "#120B06"); bg.addColorStop(0.55, "#2A1D14"); bg.addColorStop(0.82, "#5C4636"); bg.addColorStop(1, "#1A110A");
    g.fillStyle = bg; g.beginPath(); g.moveTo(-80, -6); g.lineTo(-80, -26); g.ellipse(0, -26, 80, 12, 0, Math.PI, 0); g.lineTo(80, -6); g.ellipse(0, -6, 80, 12, 0, 0, Math.PI); g.closePath(); g.fill();
    const rim = g.createLinearGradient(-78, 0, 78, 0);
    rim.addColorStop(0, "#6E4E26"); rim.addColorStop(0.5, "#C99A58"); rim.addColorStop(0.8, "#FFE7B8"); rim.addColorStop(1, "#8A6331");
    g.strokeStyle = rim; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -26, 78, 11, 0, 0, Math.PI * 2); g.stroke();
    // brass dome (dips and squashes when struck)
    const sq = 1 - dip * 0.012;
    g.save(); g.translate(0, -28 + dip * 0.6); g.scale(1 + dip * 0.006, sq);
    // polished brass: a mirror of the room. Bright wall/window above a sharp horizon, dark piano below, hot rim at the lip
    const dome = () => { g.beginPath(); g.ellipse(0, 0, 70, 80, 0, Math.PI, 0); g.closePath(); };
    const vg = g.createLinearGradient(0, -80, 0, 0);
    vg.addColorStop(0, "#FFF1CF"); vg.addColorStop(0.25, "#EBC27C"); vg.addColorStop(0.5, "#C38E46"); vg.addColorStop(0.56, "#4A2E12");
    vg.addColorStop(0.8, "#2C1A0A"); vg.addColorStop(0.92, "#7A5426"); vg.addColorStop(1, "#E8BE78");
    g.fillStyle = vg; dome(); g.fill();
    g.save(); dome(); g.clip();
    // cylindrical shading: dark on the left (away from the window), bright on the right
    const hg = g.createLinearGradient(-70, 0, 70, 0);
    hg.addColorStop(0, "rgba(20,10,2,.62)"); hg.addColorStop(0.35, "rgba(20,10,2,.12)"); hg.addColorStop(0.62, "rgba(255,240,210,0)"); hg.addColorStop(0.9, "rgba(255,240,210,.22)"); hg.addColorStop(1, "rgba(20,10,2,.35)");
    g.fillStyle = hg; g.fillRect(-80, -90, 160, 92);
    // the window: a sharp bright streak bending with the dome
    g.fillStyle = `rgba(255,252,240,${(0.85 + h * 0.15).toFixed(3)})`;
    g.beginPath(); g.moveTo(30, -70); g.quadraticCurveTo(50, -40, 52, -10); g.lineTo(44, -10); g.quadraticCurveTo(40, -42, 24, -72); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,250,236,.95)"; g.beginPath(); g.ellipse(14, -70, 9, 4, -0.3, 0, 7); g.fill();
    g.restore();
    // lip highlight
    g.strokeStyle = "rgba(255,232,190,.7)"; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 70, 9, 0, 0.1, Math.PI - 0.1); g.stroke();
    g.restore();
    // plunger: chrome-brass stem and button, snaps down on each strike
    const py = -28 - 80 * sq + dip * 0.6 - 4 + plunge * 12;
    const stg = g.createLinearGradient(-5, 0, 5, 0); stg.addColorStop(0, "#5A3E1E"); stg.addColorStop(0.6, "#F0D49A"); stg.addColorStop(1, "#7A5428");
    g.fillStyle = stg; g.fillRect(-5, py - 20, 10, 24);
    const bt = g.createRadialGradient(6, py - 30, 2, 0, py - 24, 22);
    bt.addColorStop(0, "#FFF6DE"); bt.addColorStop(0.35, "#E8C383"); bt.addColorStop(1, "#6E4C22");
    g.fillStyle = bt; g.beginPath(); g.ellipse(0, py - 24, 20, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(60,40,18,.6)"; g.beginPath(); g.ellipse(0, py - 20, 20, 5, 0, 0, Math.PI); g.fill();
    // a warm flash of halation on the dome at each strike
    if (h > 0.02) { g.globalCompositeOperation = "screen"; const fl = g.createRadialGradient(30, -90, 0, 30, -90, 120);
      fl.addColorStop(0, `rgba(255,214,160,${(0.5 * h).toFixed(3)})`); fl.addColorStop(1, "rgba(255,190,130,0)"); g.fillStyle = fl; g.fillRect(-120, -220, 260, 240); g.globalCompositeOperation = "source-over"; }
    g.restore();
  },
});
