// Black & White Room: the room fades to a grainy silver print like the photos on the wall; he stays in colour; photo-caption type.
VFX.style({
  id: "lr-mono-room", name: "Silver Print", bg: "living-room", family: "person",
  fonts: ["Libre Caslon Text", "DM Sans"],
  desc: "The room drains into a grainy black-and-white print like the photos on his wall while he stays in full colour, captioned like a gallery photograph.",
  use: "Making the speaker pop on a key statement, or a reflective, documentary moment.",
  needs: ["cut"],
  render(c, S) {
    const out = LR.out(S);
    const k = U.inOut(U.inv(0, 0.6, S.lt)) * (1 - U.inOut(S.outP));
    // a wipe of silver from left to right
    const B = U.layer("lr-mono");
    B.c.drawImage(S.footage, 0, 0);
    B.c.globalCompositeOperation = "saturation"; B.c.fillStyle = "#808080"; B.c.fillRect(0, 0, 1080, 1920);
    B.c.globalCompositeOperation = "soft-light"; B.c.fillStyle = "rgba(40,40,40,0.55)"; B.c.fillRect(0, 0, 1080, 1920);
    B.c.globalCompositeOperation = "source-over";
    LR.grain(B.c, S, 0.22);
    if (k < 1) {
      B.c.globalCompositeOperation = "destination-in";
      const g = B.c.createLinearGradient(-300 + k * 1700, 0, k * 1700, 0);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
      B.c.fillStyle = g; B.c.fillRect(0, 0, 1080, 1920);
    }
    c.drawImage(B.cv, 0, 0);
    LR.vignette(c, 0.45 * k, 0.4);
    S.person(c);
    // caption: gallery photo caption, left aligned
    const pages = LR.pages(S.words, { max: 7, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const F = (s, w) => U.font(s, "Libre Caslon Text", 400, w && w.emph ? "italic" : "normal");
    const L = LR.layout(c, pg.words, 820, 72, F, 2, 40);
    const lh = L.size * 1.25, x0 = 100, yb = 1420, y0 = yb - (L.lines.length - 1) * lh;
    c.save(); c.globalAlpha = out * U.smooth(0, 0.3, S.lt);
    const sh = c.createLinearGradient(0, y0 - 200, 0, 1600); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(0.5, "rgba(0,0,0,0.5)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = sh; c.fillRect(0, y0 - 200, 1080, 1600 - y0 + 200); c.restore();
    const ak = U.outCubic(U.inv(0.1, 0.6, S.lt));
    c.globalAlpha = out * ak; c.fillStyle = "rgba(255,255,255,0.75)"; c.font = U.font(20, "DM Sans", 600);
    U.spaced(c, "UNTITLED, LIVING ROOM", x0, y0 - L.size - 22, 5);
    c.fillRect(x0, y0 - L.size - 8, 60 * ak, 1.5);
    L.lines.forEach((ln, li) => ln.words.forEach(w => {
      const kk = U.inv(w.t0 - 0.05, w.t0 + 0.2, S.lt); if (kk <= 0) return;
      c.save(); c.globalAlpha = out * kk; c.font = F(L.size, w); LR.shadow(c, 12, 0.7, 2, "0,0,0");
      c.fillStyle = w.emph ? "#ffbf6e" : "#f4f1ec"; c.fillText(w.w, x0 + w.x, y0 + li * lh); c.restore();
    }));
  },
});
