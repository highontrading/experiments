// Sky Portal: a surreal arched opening is cut into the seamless behind the sitter, revealing a bright blue sky,
// and the line floats inside it in warm white serif, as if the studio wall opened onto somewhere else.
VFX.style({
  id: "pcs-sky-portal", name: "Sky Portal", bg: "chair-studio", family: "reveal", collection: "poster",
  fonts: ["DM Serif Display", "Inter"],
  desc: "An arched opening cuts into the studio wall behind the sitter and swings open onto a bright blue sky, with the line floating inside it in warm-white serif.",
  use: "Escape, freedom and 'imagine if' lines; travel and dreaming.",
  needs: ["cut"], assets: [PCS.TEX("sky.jpg"), PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head;
    const sky = S.img(PCS.TEX("sky.jpg"));
    const op = U.inOut(U.inv(0.0, 0.6, S.lt));
    // arch: left of / above the head, tall
    const x0 = 70, x1 = Math.min(1010, Math.max(640, hd.x1 + 120)), top = 318, bot = PCS.y(S, 1390);
    const w = x1 - x0, r = w / 2;
    const path = (cc, inset = 0) => { cc.beginPath(); cc.moveTo(x0 + inset, bot); cc.lineTo(x0 + inset, top + r); cc.arc(x0 + r, top + r, r - inset, Math.PI, 0); cc.lineTo(x1 - inset, bot); cc.closePath(); };
    // reveal grows from the centre line outwards (two doors)
    c.save(); c.globalAlpha = ex;
    c.save(); path(c); c.clip();
    c.beginPath(); c.rect(x0 + r * (1 - op), 0, w * op, S.H); c.clip();
    if (sky) { const dx = Math.sin(S.t * 0.05) * 20; c.drawImage(sky, x0 - 40 + dx, top - 20, w + 80, (w + 80) * 1024 / 768); }
    else { c.fillStyle = "#5c9ae6"; c.fillRect(x0, top, w, bot - top); }
    // inner reveal depth: the wall's thickness on the left and top (shadowed jamb)
    const g = c.createLinearGradient(x0, 0, x0 + 40, 0); g.addColorStop(0, "rgba(30,45,60,0.55)"); g.addColorStop(1, "rgba(30,45,60,0)");
    c.fillStyle = g; c.fillRect(x0, top, 40, bot - top);
    const g2 = c.createLinearGradient(0, top, 0, top + 80); g2.addColorStop(0, "rgba(30,45,60,0.45)"); g2.addColorStop(1, "rgba(30,45,60,0)");
    c.fillStyle = g2; c.fillRect(x0, top, w, 80);
    // the words float in the sky
    const fontAt = (q, s) => U.font(s, "DM Serif Display", 400, q.emph ? "italic" : "normal");
    const zw = Math.max(320, Math.min(w - 80, PCS.edge(S).L(top + r * 0.5, PCS.y(S, 1000)) - x0 - 50));
    const zones = [{ x: x0 + 44, y: top + r * 0.32, w: w - 88, h: hd.y0 - top - r * 0.32 + hd.h * 0.1, align: "center" }, { x: x0 + 44, y: hd.y0 + hd.h * 0.1, w: zw, h: PCS.y(S, 1030) - hd.y0, align: "left" }];
    const B = PCS.memo("portal|" + S.text + "|" + PCS.zkey(zones), () => PCS.zoneFlow(c, S.words, zones, fontAt, { lhK: 0.98, gapK: 0.24, heroK: 1.4, max: 160, capK: 0.78, isHero: q => q.emph }));
    B.lines.forEach(ln => ln.words.forEach(q => {
      const a = U.outCubic(PCS.inn(q, S, 0.5)); if (a <= 0) return;
      c.save(); c.globalAlpha = ex * a; c.font = fontAt(q, ln.size); c.fillStyle = "#fffaf0";
      c.shadowColor = "rgba(20,50,100,0.35)"; c.shadowBlur = 24; c.shadowOffsetY = 8;
      c.fillText(q.w, q.x, ln.y + (1 - a) * 30); c.restore();
    }));
    c.restore();
    // crisp lit edge of the opening
    c.lineWidth = 3; c.strokeStyle = `rgba(255,255,255,${0.7 * op})`; path(c, -1); c.stroke();
    c.restore();
    // sky light spills onto the floor in front of the opening
    c.save(); c.globalAlpha = 0.25 * op * ex; c.globalCompositeOperation = "screen";
    const sg = c.createLinearGradient(0, bot, 0, bot + 260); sg.addColorStop(0, "rgba(120,170,240,1)"); sg.addColorStop(1, "rgba(120,170,240,0)");
    c.fillStyle = sg; c.beginPath(); c.moveTo(x0, bot); c.lineTo(x1, bot); c.lineTo(x1 + 120, bot + 260); c.lineTo(x0 - 60, bot + 260); c.closePath(); c.fill(); c.restore();
    PCS.occlude(c, S, PCS.CHAIR);
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
