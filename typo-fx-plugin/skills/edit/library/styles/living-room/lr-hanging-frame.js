// Hanging Frame: the caption is a framed print hanging from a nail on picture wire; it swings in and gets nudged on every new page.
VFX.style({
  id: "lr-hanging-frame", name: "Hanging Frame", bg: "living-room", family: "kinetic",
  fonts: ["Libre Caslon Text", "DM Sans"],
  desc: "A walnut picture frame drops onto a nail on a wire and swings like a pendulum; the words are printed on its cream mat and each new phrase knocks it swinging again.",
  use: "Home, lifestyle and interior content, or any line you want to feel like a little framed motto.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 7, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const F = (s, w) => U.font(s, "Libre Caslon Text", w && w.emph ? 400 : 400, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 600, 62, F, 3, 36);
    const lh = L.size * 1.3;
    const fw = 760, fh = Math.max(250, L.lines.length * lh + 150);
    const nail = { x: 540, y: 1050 };
    // drop + damped pendulum; each page change adds a knock
    const drop = U.outBack(U.inv(0, 0.42, S.lt), 1.4);
    let ang = 0.16 * Math.exp(-S.lt * 2.2) * Math.cos(S.lt * 6.5 + 0.4);
    pages.forEach((q, i) => { if (i > 0) { const d = S.lt - q.t0 + 0.05; if (d > 0) ang += 0.06 * Math.exp(-d * 3) * Math.sin(d * 8); } });
    ang *= 1;
    const exitY = U.inCubic(S.outP) * 60;
    c.save(); c.globalAlpha = out;
    // nail
    c.fillStyle = "#2a1c12"; c.beginPath(); c.arc(nail.x, nail.y, 7, 0, 7); c.fill();
    c.fillStyle = "rgba(255,230,190,0.6)"; c.beginPath(); c.arc(nail.x - 2, nail.y - 2, 2.5, 0, 7); c.fill();
    c.translate(nail.x, nail.y - (1 - drop) * 520 + exitY); c.rotate(ang);
    const top = 120; // wire drop
    // shadow on the wall
    c.save(); c.shadowColor = "rgba(10,6,3,0.6)"; c.shadowBlur = 36; c.shadowOffsetX = 14; c.shadowOffsetY = 22; c.fillStyle = "#2a190d"; c.fillRect(-fw / 2, top, fw, fh); c.restore();
    // wire
    c.strokeStyle = "rgba(210,190,160,0.9)"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-fw * 0.36, top + 30); c.lineTo(0, 0); c.lineTo(fw * 0.36, top + 30); c.stroke();
    // frame moulding
    const g = c.createLinearGradient(-fw / 2, top, fw / 2, top + fh);
    g.addColorStop(0, "#6b4428"); g.addColorStop(0.5, "#3e2615"); g.addColorStop(1, "#2a190d");
    c.fillStyle = g; c.fillRect(-fw / 2, top, fw, fh);
    c.strokeStyle = "rgba(255,210,150,0.25)"; c.lineWidth = 2; c.strokeRect(-fw / 2 + 2, top + 2, fw - 4, fh - 4);
    const b = 30;
    LR.paper(c, -fw / 2 + b, top + b, fw - 2 * b, fh - 2 * b, "#f4ead8", 0.14);
    // inner bevel shadow
    c.strokeStyle = "rgba(60,35,15,0.35)"; c.lineWidth = 6; c.strokeRect(-fw / 2 + b + 3, top + b + 3, fw - 2 * b - 6, fh - 2 * b - 6);
    // glass sheen
    const sh = c.createLinearGradient(-fw / 2, top, fw / 2, top + fh);
    sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.45, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,255,255,0.12)"); sh.addColorStop(0.58, "rgba(255,255,255,0)");
    // text
    const ty0 = top + fh / 2 - (L.lines.length - 1) * lh / 2 + L.size * 0.32;
    c.textBaseline = "alphabetic";
    L.lines.forEach((ln, li) => {
      const x0 = -ln.width / 2, y = ty0 + li * lh;
      ln.words.forEach(w => {
        const k = U.inv(w.t0 - 0.05, w.t0 + 0.2, S.lt); if (k <= 0) return;
        c.globalAlpha = out * k; c.font = F(L.size, w);
        c.fillStyle = w.emph ? "#9a4a1c" : "#2a1d12"; c.fillText(w.w, x0 + w.x, y);
      });
    });
    c.globalAlpha = out; c.fillStyle = sh; c.fillRect(-fw / 2 + b, top + b, fw - 2 * b, fh - 2 * b);
    c.restore();
  },
});
