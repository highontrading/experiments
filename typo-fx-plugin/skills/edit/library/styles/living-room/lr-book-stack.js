// Book Stack: every word is a cloth-bound book spine slid in at the bottom of a pile that rises, read top to bottom.
VFX.style({
  id: "lr-book-stack", name: "Book Stack", bg: "living-room", family: "kinetic",
  fonts: ["Cormorant Garamond", "DM Sans"],
  desc: "Each spoken word arrives as a cloth-bound book spine with gilt lettering, shoved in under a growing pile of books.",
  use: "Reading lists, book talk, learning and self-improvement clips.",
  needs: [],
  render(c, S) {
    const pages = LR.pages(S.words, { max: 4, chars: 30 });
    const pg = LR.pageAt(pages, S.lt); if (!pg) return;
    const out = LR.out(S);
    const cloth = ["#6e2a22", "#41543a", "#c89b3c", "#283a52", "#e9dcc2", "#5a3a24", "#8a4b2e", "#2f4a44"];
    const base = 1470, bh = 100;
    const n = pg.words.length;
    c.textBaseline = "middle";
    // how many books are in (fractional for the slide)
    let stackLift = 0;
    const books = pg.words.map((w, j) => {
      const k = U.outCubic(U.inv(w.t0 - 0.1, w.t0 + 0.22, S.lt));
      return { w, j, k };
    });
    books.forEach(b => stackLift += b.k);
    // ground shadow
    c.globalAlpha = out * U.smooth(0, 0.3, S.lt);
    LR.glow(c, 540, base + 10, 420, "10,6,3", 0.55, "source-over");
    c.globalAlpha = out;
    // draw from bottom (newest) to top
    let level = 0; // in books, counted from the bottom
    for (let j = n - 1; j >= 0; j--) {
      const b = books[j]; if (b.k <= 0) continue;
      const w = b.w, sd = S.seed * 13 + w.i * 7.7;
      const label = LR.bare(w.w).toUpperCase();
      const fs = 54;
      c.font = U.font(fs, "Cormorant Garamond", 700);
      c.letterSpacing = "6px";
      const tw = c.measureText(label).width;
      const bw = Math.min(920, Math.max(400, tw + 170 + U.hash(sd) * 90));
      const h = bh * (0.88 + U.hash(sd + 1) * 0.24);
      // this book's own slide: from the side, under the pile
      const side = U.hash(sd + 2) > 0.5 ? 1 : -1;
      const x = 540 + LR.j(sd + 3, 30) + side * (1 - b.k) * 900;
      // books below this one push it up: level counts settled books under it
      const y = base - level - h / 2;
      level += h * b.k;
      const rot = LR.j(sd + 4, 0.025) * b.k;
      const col = cloth[Math.floor(U.hash(sd + 5) * cloth.length)];
      const light = col === "#e9dcc2" || col === "#c89b3c";
      c.save(); c.translate(x, y); c.rotate(rot);
      LR.shadow(c, 14, 0.5, 6);
      // spine body with rounded ends
      U.rr(c, -bw / 2, -h / 2, bw, h, 8); c.fillStyle = col; c.fill();
      LR.noShadow(c);
      // cloth shading
      const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
      g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(0.25, "rgba(255,255,255,0.02)"); g.addColorStop(0.8, "rgba(0,0,0,0.1)"); g.addColorStop(1, "rgba(0,0,0,0.35)");
      U.rr(c, -bw / 2, -h / 2, bw, h, 8); c.fillStyle = g; c.fill();
      // page block on the right end
      c.fillStyle = "#efe4cc"; c.fillRect(bw / 2 - 16, -h / 2 + 6, 12, h - 12);
      c.fillStyle = "rgba(120,90,50,0.35)"; for (let k = 0; k < 5; k++) c.fillRect(bw / 2 - 16, -h / 2 + 10 + k * (h - 20) / 5, 12, 1);
      // gilt bands
      const gilt = light ? "#5a3a1c" : "#e6c27a";
      c.fillStyle = gilt; c.globalAlpha = out * 0.85;
      c.fillRect(-bw / 2 + 30, -h / 2 + 10, 3, h - 20); c.fillRect(-bw / 2 + 38, -h / 2 + 10, 1.5, h - 20);
      c.fillRect(bw / 2 - 42, -h / 2 + 10, 1.5, h - 20); c.fillRect(bw / 2 - 36, -h / 2 + 10, 3, h - 20);
      c.globalAlpha = out;
      c.font = U.font(fs, "Cormorant Garamond", 700); c.letterSpacing = "6px"; c.textAlign = "center";
      c.fillStyle = w.emph ? (light ? "#7a1f12" : "#ffd27d") : gilt;
      c.fillText(label, 3, 3);
      c.restore();
    }
    c.letterSpacing = "0px";
  },
});
