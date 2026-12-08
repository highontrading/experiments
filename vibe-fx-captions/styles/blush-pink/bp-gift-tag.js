// Gift Tag: a cream gift tag hangs from a satin bow and swings gently; each phrase is
// handwritten on it in berry ink, and the tag sways again whenever a new phrase lands.
VFX.style({
  id: "bp-gift-tag", name: "Gift Tag", bg: "blush-pink", family: "format",
  fonts: ["Homemade Apple"],
  desc: "A cream gift tag hangs from a raspberry satin bow and swings on its string while each phrase is handwritten onto it in berry ink.",
  use: "Gift guides, thank-yous, dedications and sweet personal notes.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 4, chars: 18 });
    const pg = U.pageAt(pages, lt);
    const px = 540, py = 640;
    const drop = U.outBack(U.inv(0, 0.45, lt), 1.3);
    const age = lt - pg.t0;
    const swing = 0.1 * Math.exp(-age * 3) * Math.sin(age * 9) * (pg.i ? 1 : 0) + 0.07 * Math.exp(-lt * 2.5) * Math.sin(lt * 8) + Math.sin(S.t * 1.3) * 0.015;
    const tw = 600, th = 400, str = 70;
    c.save(); c.globalAlpha = out * U.clamp(drop * 2);
    c.translate(px, py - (1 - drop) * 200); c.rotate(swing);
    // string
    c.strokeStyle = "#b08a5a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-14, str * 0.5, 0, str); c.moveTo(4, 0); c.quadraticCurveTo(14, str * 0.5, 0, str); c.stroke();
    // tag: rect with clipped top corners
    const x0 = -tw / 2, y0 = str - 10, cut = 80;
    const shape = () => { c.beginPath(); c.moveTo(x0 + cut, y0); c.lineTo(x0 + tw - cut, y0); c.lineTo(x0 + tw, y0 + cut); c.lineTo(x0 + tw, y0 + th - 18); c.quadraticCurveTo(x0 + tw, y0 + th, x0 + tw - 18, y0 + th); c.lineTo(x0 + 18, y0 + th); c.quadraticCurveTo(x0, y0 + th, x0, y0 + th - 18); c.lineTo(x0, y0 + cut); c.closePath(); };
    c.save(); c.shadowColor = "rgba(74,16,38,0.28)"; c.shadowBlur = 30; c.shadowOffsetY = 16; c.shadowOffsetX = 8 * Math.sin(swing * 10);
    shape(); const g = c.createLinearGradient(0, y0, 0, y0 + th); g.addColorStop(0, "#fff8ef"); g.addColorStop(1, "#f5e7d6"); c.fillStyle = g; c.fill(); c.restore();
    // deckle inner border
    c.save(); c.translate(0, 0); c.setLineDash([2, 7]); c.lineCap = "round"; c.lineWidth = 3; c.strokeStyle = "rgba(194,24,91,0.5)";
    c.beginPath(); c.moveTo(x0 + cut + 8, y0 + 22); c.lineTo(x0 + tw - cut - 8, y0 + 22); c.lineTo(x0 + tw - 22, y0 + cut + 8); c.lineTo(x0 + tw - 22, y0 + th - 22); c.lineTo(x0 + 22, y0 + th - 22); c.lineTo(x0 + 22, y0 + cut + 8); c.closePath(); c.stroke(); c.restore();
    // grommet hole
    c.beginPath(); c.arc(0, y0 + 40, 15, 0, Math.PI * 2); c.fillStyle = "#e3c27a"; c.fill();
    c.beginPath(); c.arc(0, y0 + 40, 9, 0, Math.PI * 2); c.fillStyle = "#e9a8b8"; c.fill();
    // bow at pivot
    c.save(); c.translate(0, -6);
    const bow = (sd) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(sd * 30, -50, sd * 95, -40, sd * 80, 0); c.bezierCurveTo(sd * 95, 40, sd * 30, 40, 0, 0); c.closePath(); };
    for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * 30, 70); c.lineTo(sd * 52, 62); c.lineTo(sd * 12, 0); c.closePath(); c.fillStyle = "#a3124c"; c.fill();
      bow(sd); const bg = c.createLinearGradient(0, -40, 0, 40); bg.addColorStop(0, "#f05a92"); bg.addColorStop(0.5, C.rasp); bg.addColorStop(1, "#8e0f42"); c.fillStyle = bg; c.fill();
    }
    c.beginPath(); c.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2); c.fillStyle = "#b3155a"; c.fill();
    c.restore();
    // handwriting
    const F = s => U.font(s, "Homemade Apple", 400);
    const size = BP.fitWords(c, pg.words, 500, 66, F, 30);
    const L = BP.block(c, pg.words, { font: F(size), maxW: 500, lh: size * 1.55, cx: 0, cy: y0 + th / 2 + 34 }, pg);
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.05; if (dt <= 0) continue;
      const k = U.inOut(dt / Math.max(0.25, w.w.length * 0.05));
      c.save(); c.beginPath(); c.rect(w.x - 10, w.y - size * 1.4, (w.width + 30) * k, size * 2.2); c.clip();
      c.fillStyle = w.emph ? C.rasp : C.berry; c.fillText(w.w, w.x, w.y);
      c.restore();
    }
    c.restore();
  },
});
