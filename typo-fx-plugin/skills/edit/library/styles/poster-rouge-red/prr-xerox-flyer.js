// Xerox Flyer: a punk photocopy on acid-yellow paper, crushed toner, copier streaks, pasted-up headline strips.
VFX.style({
  id: "prr-xerox-flyer", name: "Xerox Flyer", bg: "rouge-red", family: "format", collection: "poster",
  fonts: ["Anton", "Special Elite"],
  desc: "The frame becomes a cheap photocopied gig flyer on acid-yellow paper: him in crushed black toner, copier streaks and edge burn, with the line pasted on as crooked white strips of cut-out headline type.",
  use: "Underground, music, events and DIY energy; anything that should feel handed out on the street.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    // the copy: white page, thresholded person
    const X = U.layer("prr-xx"), x = X.c;
    x.fillStyle = "#fff"; x.fillRect(0, 0, S.W, S.H);
    x.filter = "grayscale(1) brightness(1.15) contrast(4.5)"; x.drawImage(S.personCanvas, 0, 0); x.filter = "none";
    // copier streaks + edge burn
    for (let i = 0; i < 7; i++) { const xx = U.hash(i * 3.7 + S.seed) * S.W; x.fillStyle = `rgba(0,0,0,${0.04 + U.hash(i) * 0.1})`; x.fillRect(xx, 0, 1 + U.hash(i * 5) * 5, S.H); }
    const eg = x.createLinearGradient(0, 0, 70, 0); eg.addColorStop(0, "rgba(0,0,0,0.85)"); eg.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = eg; x.fillRect(0, 0, 70, S.H);
    const eg2 = x.createLinearGradient(S.W, 0, S.W - 50, 0); eg2.addColorStop(0, "rgba(0,0,0,0.7)"); eg2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = eg2; x.fillRect(S.W - 50, 0, 50, S.H);
    // headline strips pasted on before copying
    const fontFn = s => U.font(s, "Anton", 400);
    const words = PRR.up(S.words);
    const yTop = Math.max(S.map(0, 1150)[1], 1000), yBot = 1480;
    const fb = PRR.fitBox(c, words, 880, yBot - yTop, fontFn, 170, 1.22, 40, 0.22);
    fb.lines.forEach((ln, li) => {
      const y = yTop + fb.asc + li * fb.lh, x0 = S.W / 2 - ln.width / 2 + (li % 2 ? 30 : -30);
      ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        const r = (U.hash(w.i * 3 + S.seed) - 0.5) * 0.06;
        x.save(); x.translate(x0 + w.x + w.width / 2, y - fb.asc / 2); x.rotate(r);
        x.fillStyle = w.emph ? "#000" : "#fff"; PRR.tornPath(x, -w.width / 2 - 16, -fb.asc / 2 - 16, w.width + 32, fb.asc + 32, w.i + 3, 1.5, 9); x.fill();
        x.strokeStyle = "#000"; x.lineWidth = 2; x.stroke();
        x.font = fontFn(fb.size); x.fillStyle = w.emph ? "#fff" : "#000"; x.textAlign = "center"; x.fillText(w.w, 0, fb.asc / 2);
        x.restore();
      });
    });
    x.font = U.font(30, "Special Elite", 400); x.fillStyle = "#000";
    x.fillText("FREE ENTRY · BRING A FRIEND · NO PHOTOS", 90, 340);
    x.fillText("doors 9pm — the red room, basement", 90, 380);
    // toner noise
    PRR.erode(x, S, 6 + Math.floor(S.t * 4), 1, 0.45, 0.22);
    // print onto acid paper
    c.fillStyle = "#e4ef3c"; c.fillRect(0, 0, S.W, S.H);
    const im = PRR.img(S, "paper.jpg");
    if (im) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.5; c.fillStyle = PRR.pat(c, im, 0, 0, 1); c.fillRect(0, 0, S.W, S.H); c.restore(); }
    c.save(); c.globalAlpha = out; c.globalCompositeOperation = "multiply"; c.drawImage(X.cv, 0, 0); c.restore();
    if (out < 1) { c.save(); c.globalAlpha = 1 - out; c.drawImage(S.footage, 0, 0); c.restore(); }
    PRR.grain(c, S, 0.35, "multiply");
  },
});
