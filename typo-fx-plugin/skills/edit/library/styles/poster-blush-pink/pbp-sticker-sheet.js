// Sticker Sheet: the studio wall turns into a glossy kiss-cut sticker sheet; every word is its own
// shaped sticker (heart, star, cloud, pill, burst) laid out around the speaker, one peeling up.
VFX.style({
  id: "pbp-sticker-sheet", name: "Sticker Sheet", bg: "blush-pink", family: "format", collection: "poster",
  fonts: ["Fredoka", "Gochi Hand", "Inter"],
  desc: "The wall behind the speaker becomes a glossy kiss-cut sticker sheet: each word appears as its own shaped sticker (heart, star, cloud, pill, burst) in candy colours around him, with the key word peeling off the backing.",
  use: "Playful lists, merch drops and cute brand moments.",
  needs: ["cut"],
  render(c, S) {
    const P = PBP, C = P.C, lt = S.lt, out = P.out(S);
    const B = S.body, H = S.head;
    // backing sheet
    const sa = U.outCubic(U.inv(0, 0.35, lt)) * out;
    c.save(); c.globalAlpha = sa; c.shadowColor = "rgba(90,30,50,0.3)"; c.shadowBlur = 30; c.shadowOffsetY = 12;
    U.rr(c, 40, 270 + (1 - sa) * 80, 1000, 1240, 34); c.fillStyle = "#fff7f4"; c.fill(); c.shadowColor = "transparent";
    c.strokeStyle = "rgba(200,140,160,0.35)"; c.setLineDash([10, 8]); c.lineWidth = 2; U.rr(c, 60, 290 + (1 - sa) * 80, 960, 1200, 24); c.stroke(); c.setLineDash([]);
    c.restore();
    // slots: free areas around him (left / right columns + top corners)
    const n = S.words.length;
    const lx0 = 70, lx1 = Math.max(250, B.x0 - 6), rx0 = Math.min(830, B.x1 + 6), rx1 = 1010;
    const slots = []; const rows = Math.ceil(n / 2);
    const rh = Math.min(240, 1150 / rows);
    for (let r = 0; r < rows; r++) { const y = 320 + rh * (r + 0.5) + (1150 - rh * rows) / 2; slots.push([(lx0 + lx1) / 2, y], [(rx0 + rx1) / 2, y]); }
    const SH = ["heart", "star", "cloud", "pill", "burst", "circle"];
    const COL = ["#ff6fae", "#ffd45e", "#8fe0bd", "#b9a0f2", "#ff8f6b", "#e8203f"];
    const shape = (g, kind, w, h) => {
      g.beginPath();
      if (kind === "heart") { P.heartPath(g, 0, h * 0.04, Math.min(w, h * 1.1) * 0.52); }
      else if (kind === "star") { const p = P.pts.star(0, h * 0.05, Math.min(w, h) * 0.62, 5, 0.6); g.moveTo(p[0][0], p[0][1]); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); }
      else if (kind === "cloud") { [[-0.28, 0.1, 0.3], [0, -0.12, 0.36], [0.28, 0.08, 0.3], [0, 0.18, 0.28]].forEach(([x, y, r]) => { g.moveTo(x * w + r * w, y * h); g.arc(x * w, y * h, r * w, 0, Math.PI * 2); }); }
      else if (kind === "pill") { U.rr(g, -w / 2, -h * 0.3, w, h * 0.6, h * 0.3); }
      else if (kind === "burst") { const p = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = (i % 2 ? 0.42 : 0.52); p.push([Math.cos(a) * r * w, Math.sin(a) * r * h]); } g.moveTo(p[0][0], p[0][1]); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); }
      else { g.arc(0, 0, Math.min(w, h) * 0.5, 0, Math.PI * 2); }
    };
    S.words.forEach((w, i) => {
      const t = lt - w.t0 + 0.06; if (t <= 0 || i >= slots.length) return;
      const [x, y] = slots[i];
      const kind = w.emph ? "burst" : SH[(i + S.seed) % SH.length];
      const sw = Math.min(lx1 - lx0, rx1 - rx0) * 1.0, sh = rh * 0.92;
      const col = w.emph ? "#e8203f" : COL[(i * 2 + S.seed) % COL.length];
      const k = U.outBack(U.clamp(t / 0.25), 2), rot = (U.hash(i * 3.7 + S.seed) - 0.5) * 0.35;
      c.save(); c.globalAlpha = sa; c.translate(x, y); c.rotate(rot); c.scale(k, k);
      // kiss-cut white border + shadow + colour + gloss
      c.save(); c.shadowColor = "rgba(90,30,50,0.28)"; c.shadowBlur = 10; c.shadowOffsetY = w.emph ? 16 : 5; shape(c, kind, sw, sh); c.fillStyle = "#fff"; c.fill(); c.restore();
      c.save(); c.scale(0.9, 0.9); shape(c, kind, sw, sh); c.fillStyle = col; c.fill();
      const gl = c.createLinearGradient(0, -sh / 2, 0, sh / 2); gl.addColorStop(0, "rgba(255,255,255,0.45)"); gl.addColorStop(0.45, "rgba(255,255,255,0.05)"); gl.addColorStop(1, "rgba(0,0,0,0.06)");
      c.fillStyle = gl; c.fill(); c.restore();
      const txt = w.w.replace(/[.,!?;:]+$/, "");
      const fs = U.fit(c, txt, sw * (kind === "star" || kind === "heart" ? 0.56 : 0.72), sh * 0.32, s => U.font(s, "Fredoka", 700), 18);
      c.font = U.font(fs, "Fredoka", 700); c.textAlign = "center"; c.textBaseline = "middle";
      const light = ["#ffd45e", "#8fe0bd"].includes(col);
      c.fillStyle = light ? "#4b2516" : "#fff"; c.fillText(txt, 0, kind === "heart" ? -sh * 0.04 : 2);
      if (w.emph) { // peeling corner
        c.fillStyle = "#f3e6ea"; c.beginPath(); c.moveTo(sw * 0.34, sh * 0.2); c.quadraticCurveTo(sw * 0.2, sh * 0.42, sw * 0.42, sh * 0.44); c.closePath(); c.fill();
      }
      c.restore();
    });
    S.person(c);
    const a = U.outCubic(U.inv(0.3, 0.7, lt)) * out;
    c.globalAlpha = a; c.fillStyle = C.cherry; c.font = U.font(44, "Gochi Hand", 400); c.textAlign = "center"; c.fillText("peel & stick ♡", 540, 1478); c.globalAlpha = 1;
    P.grain(c, S, 0.05);
  },
});
