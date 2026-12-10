// Film Leader: a 35mm cassette rolls in across the floor and stops; its amber leader is drawn out to the right with a
// title written on it in grease pencil, then it zips back in and the cassette rolls away.
FX.def("cs_film-leader", {
  name: "Film Leader", cat: "text",
  desc: "A steel 35mm film cassette rolls in across the floor and stops with a wobble; its translucent amber leader slides out to the right with a title hand-written on it in cream grease pencil, then zips back in as the cassette rolls away.",
  use: "Titles, chapter starts, 'take one', behind-the-scenes and any analogue or filmmaking moment.",
  needs: [],
  params: { title: "take one" },
  pre: 0.0, post: 0.12,
  sfx: [["pv-swipe", 0.0, -18, -0.6], ["pv-tick", 0.2, -22, -0.5], ["pv-whoosh", 0.22, -19, 0.1], ["pv-tick2", 0.62, -22, 0.4], ["pv-reverse", 0.86, -18, 0], ["pv-swipe", 0.98, -21, -0.6]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    return { cv, ctx: cv.getContext("2d") };
  },
  frame(k, L, s) {
    const TITLE = (k.params && k.params.title) || "take one";
    const lt = k.lt, d = k.d, c = s.ctx;
    c.clearRect(0, 0, 1080, 1920);
    if (lt > d + 0.1) return;
    const R = 100, FLOOR = 1468, CY = FLOOR - R;
    const RX = 200;                                  // rest position
    // cassette roll in (from off-left, decelerating with a small settle), roll out at the end
    const rin = clamp(lt / 0.26), rout = clamp((lt - (d - 0.2)) / 0.2);
    const settle = lt > 0.26 ? Math.sin((lt - 0.26) * 30) * Math.exp(-(lt - 0.26) * 12) * 6 : 0;
    let cx = lerp(-140, RX, oQuart(rin)) + settle - iCubic(rout) * 420;
    // pull out / zip back
    const pull = lt < d - 0.26 ? oQuint(clamp((lt - 0.2) / 0.42)) : 1 - iCubic(clamp((lt - (d - 0.26)) / 0.12));
    const LEN = 740 * pull;
    const roll = (cx - RX) / R - LEN / R * 0.35;     // rotation: rolling + counter-spin when film is drawn
    // ---- leader strip (behind the cassette, exits at its lower-right lip)
    const SH = 172, sy = FLOOR - SH - 4, sx = cx + 10;
    if (LEN > 4) {
      const ex = sx + LEN;
      // contact shadow on the floor
      c.save(); c.filter = "blur(8px)"; c.fillStyle = "rgba(24,12,4,.45)"; c.fillRect(sx - 10, FLOOR - 16, LEN + 8, 18); c.restore();
      c.save();
      // strip outline with the tapered leader tongue
      const tong = Math.min(150, LEN);
      const path = () => {
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex - tong, sy);
        c.bezierCurveTo(ex - tong * 0.4, sy, ex - tong * 0.25, sy + SH * 0.42, ex, sy + SH * 0.44);
        c.lineTo(ex, sy + SH); c.lineTo(sx, sy + SH); c.closePath();
      };
      path(); c.clip();
      const g = c.createLinearGradient(0, sy, 0, sy + SH);
      g.addColorStop(0, "rgba(214,128,56,.66)"); g.addColorStop(0.2, "rgba(190,104,42,.6)"); g.addColorStop(0.7, "rgba(160,80,30,.62)"); g.addColorStop(1, "rgba(120,56,20,.7)");
      c.fillStyle = g; c.fillRect(sx, sy, LEN, SH);
      // sprocket holes (punched through: show the room)
      c.globalCompositeOperation = "destination-out";
      const pitch = 36;
      for (let x = ex - 22; x > sx - pitch; x -= pitch) {
        [sy + 11, sy + SH - 30].forEach(y => { c.beginPath(); c.roundRect(x - 11, y, 22, 19, 4); c.fill(); });
      }
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "rgba(255,220,170,.45)"; c.lineWidth = 1.2;
      for (let x = ex - 22; x > sx - pitch; x -= pitch) [sy + 11, sy + SH - 30].forEach(y => { c.beginPath(); c.roundRect(x - 11, y, 22, 19, 4); c.stroke(); });
      // edge print (mono), like latent edge numbers
      c.font = "500 20px Mono"; c.fillStyle = "rgba(255,214,160,.55)"; c.textBaseline = "middle";
      c.fillText(`12  ▸  VBX 400`, ex - 400, sy + 44); c.fillText(`▸ 13`, ex - 640, sy + 44);
      // the title in grease pencil (moves with the film)
      c.save();
      c.translate(ex - 190, sy + SH * 0.58); c.rotate(-0.035);
      c.font = "400 112px Hand"; c.textAlign = "right"; c.textBaseline = "middle";
      c.fillStyle = "rgba(40,16,4,.35)"; c.fillText(TITLE, 2, 3);
      c.fillStyle = "#F6EBD8"; c.fillText(TITLE, 0, 0);
      // a vermilion underline swash
      c.strokeStyle = "#E4572E"; c.lineWidth = 5; c.lineCap = "round";
      const tw = c.measureText(TITLE).width;
      c.lineWidth = 6; c.beginPath(); c.moveTo(-tw, 46); c.quadraticCurveTo(-tw * 0.5, 58, 4, 40); c.stroke();
      c.restore();
      // window light: sheen across the acetate + bright top edge
      const shx = sx + (lt * 820) % (LEN + 400) - 200;
      const sg = c.createLinearGradient(shx - 120, 0, shx + 120, 0);
      sg.addColorStop(0, "rgba(255,230,190,0)"); sg.addColorStop(0.5, "rgba(255,230,190,.22)"); sg.addColorStop(1, "rgba(255,230,190,0)");
      c.fillStyle = sg; c.fillRect(sx, sy, LEN, SH);
      c.fillStyle = "rgba(255,222,180,.5)"; c.fillRect(sx, sy, LEN, 2);
      c.restore();
    }
    // ---- cassette: a steel cylinder seen 3/4 (axis toward the camera), body receding up-left
    if (cx > -R * 3) {
      const DX = -64, DY = -40, RX = R * 0.62;
      const fx0 = cx, fy0 = CY;
      // floor shadow (falls down-left)
      c.save(); c.filter = "blur(12px)"; c.fillStyle = "rgba(24,12,4,.6)"; c.beginPath(); c.ellipse(cx - 40, FLOOR - 4, R * 1.25, 16, 0, 0, 7); c.fill(); c.restore();
      // body hull: stamp ellipses from back to front
      const bodyCol = (t) => t;
      c.save();
      const N = 26;
      for (let i = N; i >= 0; i--) {
        const t = i / N, x = fx0 + DX * t, y = fy0 + DY * t;
        const g = c.createLinearGradient(x - RX, y - R, x + RX, y + R);
        g.addColorStop(0, "#3A3129"); g.addColorStop(0.35, "#8C8174"); g.addColorStop(0.62, "#D9CFC0"); g.addColorStop(0.72, "#FFF6E8"); g.addColorStop(0.82, "#A69A8B"); g.addColorStop(1, "#4A4037");
        c.fillStyle = g; c.beginPath(); c.ellipse(x, y, RX, R, 0, 0, 7); c.fill();
      }
      // printed label band around the body (cream with sepia stripes), rotates with the roll
      const t0 = 0.18, t1 = 0.86;
      c.save();
      c.beginPath();
      for (let i = 0; i <= 26; i++) { const t = lerp(t0, t1, i / 26); c.ellipse(fx0 + DX * t, fy0 + DY * t, RX - 0.5, R - 0.5, 0, 0, 7); }
      c.clip();
      c.fillStyle = "rgba(236,226,208,.9)"; c.fillRect(fx0 + DX - RX - 10, fy0 + DY - R - 10, -DX + 2 * RX + 20, -DY + 2 * R + 20);
      // stripes at fixed body angles + roll; only the camera-facing half is visible
      for (let kk = 0; kk < 10; kk++) {
        const ph = kk / 10 * Math.PI * 2 + roll;
        const cs_ = Math.cos(ph), sn = Math.sin(ph);
        if (cs_ < -0.15) continue;   // back side
        const ox = RX * sn * 0.98, oy = -R * Math.cos(ph + Math.PI / 2) * 0.98;
        c.strokeStyle = kk % 5 === 0 ? "rgba(140,106,72,.95)" : "rgba(140,106,72,.35)"; c.lineWidth = kk % 5 === 0 ? 14 : 2;
        c.beginPath(); c.moveTo(fx0 + DX * t0 + ox, fy0 + DY * t0 + oy); c.lineTo(fx0 + DX * t1 + ox, fy0 + DY * t1 + oy); c.stroke();
      }
      // shading over the label (same cylinder light)
      const sh = c.createLinearGradient(fx0 - RX, fy0 - R, fx0 + RX, fy0 + R);
      sh.addColorStop(0, "rgba(20,12,6,.55)"); sh.addColorStop(0.5, "rgba(20,12,6,0)"); sh.addColorStop(0.7, "rgba(255,248,236,.35)"); sh.addColorStop(1, "rgba(20,12,6,.4)");
      c.fillStyle = sh; c.fillRect(fx0 + DX - RX - 10, fy0 + DY - R - 10, -DX + 2 * RX + 20, -DY + 2 * R + 20);
      c.restore();
      // felt-lipped light-trap slot where the film exits (lower right of the body)
      c.fillStyle = "#1A120C"; c.beginPath(); c.ellipse(fx0 + RX * 0.86 + DX * 0.5, fy0 + R * 0.5 + DY * 0.5, 8, 44, -0.5, 0, 7); c.fill();
      // front end cap: dark ridged rim, recessed face, spool hub protruding
      c.translate(fx0, fy0);
      let g = c.createLinearGradient(-RX, -R, RX, R);
      g.addColorStop(0, "#2A221C"); g.addColorStop(0.6, "#5A4E44"); g.addColorStop(0.8, "#B9AC9A"); g.addColorStop(1, "#3A3028");
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, RX, R, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(255,244,226,.6)"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, RX - 1, R - 1, 0, -1.3, 0.5); c.stroke();
      g = c.createRadialGradient(-6, -10, 4, 0, 0, R * 0.8);
      g.addColorStop(0, "#3E342C"); g.addColorStop(1, "#16100C");
      c.fillStyle = g; c.beginPath(); c.ellipse(1, 0, RX * 0.8, R * 0.8, 0, 0, 7); c.fill();
      // ridged rim ticks turning with the roll
      c.strokeStyle = "rgba(200,186,166,.35)"; c.lineWidth = 2;
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + roll; c.beginPath(); c.moveTo(Math.cos(a) * RX * 0.84, Math.sin(a) * R * 0.84); c.lineTo(Math.cos(a) * RX * 0.95, Math.sin(a) * R * 0.95); c.stroke(); }
      // spool hub (protrudes toward camera: slight offset) with a slot that shows the rotation
      c.translate(6, 4);
      g = c.createRadialGradient(-3, -4, 1, 0, 0, 26); g.addColorStop(0, "#5A4C40"); g.addColorStop(1, "#120C08");
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 18, 28, 0, 0, 7); c.fill();
      c.save(); c.rotate(roll); c.fillStyle = "#0A0604"; c.fillRect(-3, -20, 6, 40); c.restore();
      c.strokeStyle = "rgba(255,240,215,.45)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 18, 28, 0, -1.2, 0.4); c.stroke();
      c.restore();
    }
  },
});
