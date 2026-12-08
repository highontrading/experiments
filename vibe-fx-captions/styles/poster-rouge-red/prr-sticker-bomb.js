// Sticker Bomb: slap stickers on the wall around him, each phrase written in marker on a different sticker.
VFX.style({
  id: "prr-sticker-bomb", name: "Sticker Bomb", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Permanent Marker", "Inter", "Caveat"],
  desc: "Each phrase is scrawled in marker on a slap sticker that smacks onto the wall around him: HELLO-my-name-is tags, die-cut circles and vinyl rectangles with glossy sheen and curled shadows.",
  use: "Fun lists, shout-outs, merch and community content with a street-sticker energy.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const pages = U.pages(S.words, { max: 2, chars: 12 });
    const L = U.layer("prr-sb"), g = L.c;
    const lx = 205, rx = 875;
    const slots = [[lx - 20, 420], [rx + 10, 400], [lx - 40, 690], [rx + 30, 660], [lx - 30, 960], [rx + 20, 930], [lx - 20, 1230], [rx + 10, 1210], [S.W / 2, 1420]];
    const types = ["hello", "round", "rect", "hello", "rect", "round", "rect", "hello", "round"];
    pages.forEach((pg, pi) => {
      if (lt < pg.t0 - 0.04) return;
      const k = U.inv(pg.t0 - 0.04, pg.t0 + 0.08, lt), sc = 1 + 0.2 * (1 - U.outCubic(k));
      const [sx, sy] = slots[Math.min(pi, slots.length - 1)];
      const type = types[(pi + S.seed) % types.length];
      const txt = pg.words.map(w => w.w).join(" "), emph = pg.words.some(w => w.emph);
      g.save(); g.translate(Math.min(Math.max(sx, 175), 905), sy); g.rotate((U.hash(pi * 3 + S.seed) - 0.5) * 0.3); g.scale(sc * 0.82, sc * 0.82);
      g.shadowColor = "rgba(8,0,2,0.5)"; g.shadowBlur = 16; g.shadowOffsetY = 8;
      let bodyY = 0, bw = 330, bh = 220, ink = "#141012";
      if (type === "round") {
        g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 160, 0, Math.PI * 2); g.fill(); g.shadowColor = "transparent";
        g.fillStyle = emph ? K.acid : K.bone; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.fill(); bw = 260; bh = 180;
      } else if (type === "rect") {
        g.fillStyle = "#fff"; U.rr(g, -190, -115, 380, 230, 26); g.fill(); g.shadowColor = "transparent";
        g.fillStyle = emph ? K.acid : K.black; U.rr(g, -180, -105, 360, 210, 18); g.fill(); ink = emph ? "#141012" : K.bone; bw = 320; bh = 170;
      } else {
        g.fillStyle = "#fff"; U.rr(g, -200, -135, 400, 270, 22); g.fill(); g.shadowColor = "transparent";
        g.fillStyle = K.cobalt; g.save(); U.rr(g, -200, -135, 400, 270, 22); g.clip(); g.fillRect(-200, -135, 400, 92); g.fillRect(-200, 112, 400, 23); g.restore();
        g.fillStyle = "#fff"; g.textAlign = "center"; g.font = U.font(50, "Inter", 900); g.fillText("HELLO", 0, -82);
        g.font = U.font(28, "Caveat", 700); g.fillText("my name is", 0, -52);
        g.fillStyle = "#faf7f0"; g.fillRect(-190, -40, 380, 150); bodyY = 34; bw = 350; bh = 130;
      }
      const fs = U.fit(g, txt, bw, 92, s => U.font(s, "Permanent Marker", 400), 30);
      g.font = U.font(fs, "Permanent Marker", 400); g.textAlign = "center"; g.fillStyle = emph && type === "hello" ? K.red : ink;
      g.fillText(txt, 0, bodyY + fs * 0.36);
      // gloss
      g.globalCompositeOperation = "source-atop"; const gl = g.createLinearGradient(-200, -150, 200, 150);
      gl.addColorStop(0.3, "rgba(255,255,255,0)"); gl.addColorStop(0.42, "rgba(255,255,255,0.28)"); gl.addColorStop(0.5, "rgba(255,255,255,0)");
      g.fillStyle = gl; g.fillRect(-220, -170, 440, 340);
      g.restore();
    });
    PRR.erode(g, S, 13, 1, 1.2, 0.18);
    PRR.light(g, S, 0.25);
    PRR.personShadow(g, S, 24, 14, 18, 0.45);
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.2);
  },
});
