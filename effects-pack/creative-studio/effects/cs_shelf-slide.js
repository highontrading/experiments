// Shelf Slide: six shelves of cloth-bound books slide in from alternating sides and lock into a full wall of spines
// over the shot (walnut boards, gilt titles, window light raking the spines), then slide back out to reveal him.
FX.def("cs_shelf-slide", {
  name: "Shelf Slide", cat: "frame",
  desc: "Six walnut shelves of cloth-bound books glide in from alternating sides with motion blur and lock into a floor-to-ceiling wall of gilt-titled spines over the shot, hold for a beat, then slide back out to reveal him.",
  use: "A bookish transition between scenes or topics: chapters, 'next lesson', reading lists, library and study content.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.08,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["pv-swipe", 0.08, -18, 0.4], ["pv-thump", 0.3, -14], ["paper", 0.34, -20], ["pv-whoosh", 0.72, -17]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    return { cv, g: cv.getContext("2d"), rows: null };
  },
  build(s) {
    const RH = 320, rows = [];
    const cloth = ["#5A2A20", "#7A3B26", "#8C6A48", "#B08A55", "#3E2A1E", "#C8A77A", "#E2D3BB", "#4B3A2A", "#6E4A2E", "#2E211A", "#9A5A36", "#D9C3A0", "#593A24"];
    const titles = ["ATLAS", "LIGHT", "THE STUDIO", "NOTES", "COLOUR", "FORM", "ESSAYS", "GRAIN", "PIANO", "LETTERS", "ROOMS", "PAPER", "VOL. II", "SKETCH"];
    const r = rng(907);
    let accent = 2, teal = 4;
    for (let i = 0; i < 6; i++) {
      const c = document.createElement("canvas"); c.width = 1200; c.height = RH;
      const g = c.getContext("2d");
      // shelf back (deep, warm dark) with soft light from right
      const bg = g.createLinearGradient(0, 0, 1200, 0); bg.addColorStop(0, "#140D08"); bg.addColorStop(1, "#2A1D13");
      g.fillStyle = bg; g.fillRect(0, 0, 1200, RH);
      const base = RH - 30;
      let x = 4;
      while (x < 1196) {
        if (r() < 0.08) {   // a small lying stack
          const n = 3 + Math.floor(r() * 3), w = 150 + r() * 60; let y = base;
          for (let j = 0; j < n; j++) { const h = 22 + r() * 14, col = cloth[Math.floor(r() * cloth.length)];
            const gx = g.createLinearGradient(0, y - h, 0, y); gx.addColorStop(0, col); gx.addColorStop(1, "rgba(20,10,4,1)");
            g.fillStyle = col; g.fillRect(x + (r() - .5) * 10, y - h, w, h);
            g.fillStyle = "rgba(255,240,215,.10)"; g.fillRect(x, y - h, w, 3);
            g.fillStyle = "rgba(20,10,4,.35)"; g.fillRect(x, y - 4, w, 4);
            y -= h; }
          x += w + 8; continue;
        }
        const w = 30 + r() * 42, h = 190 + r() * 90;
        let col = cloth[Math.floor(r() * cloth.length)];
        if (i === accent && x > 600 && x < 700) { col = "#E4572E"; accent = -1; }
        else if (i === teal && x > 250 && x < 330) { col = "#2F5B5E"; teal = -1; }
        const lean = r() < 0.06 ? (r() - .5) * 0.12 : 0;
        g.save(); g.translate(x + w / 2, base); g.rotate(lean);
        // spine with cylindrical shading: dark on the left, highlight toward the right (window side)
        g.fillStyle = col; g.fillRect(-w / 2, -h, w, h);
        const sh = g.createLinearGradient(-w / 2, 0, w / 2, 0);
        sh.addColorStop(0, "rgba(14,7,2,.55)"); sh.addColorStop(0.28, "rgba(14,7,2,.12)"); sh.addColorStop(0.7, "rgba(255,240,220,.14)");
        sh.addColorStop(0.86, "rgba(255,240,220,.04)"); sh.addColorStop(1, "rgba(14,7,2,.4)");
        g.fillStyle = sh; g.fillRect(-w / 2, -h, w, h);
        // cloth weave
        for (let q = 0; q < h / 3; q++) { g.fillStyle = `rgba(${r() < .5 ? "0,0,0" : "255,240,220"},${(r() * 0.05).toFixed(3)})`; g.fillRect(-w / 2, -h + q * 3, w, 1); }
        // gilt bands
        const gilt = "rgba(227,192,138,.85)";
        if (r() < 0.75) { g.fillStyle = gilt; g.fillRect(-w / 2 + 3, -h + 16, w - 6, 2); g.fillRect(-w / 2 + 3, -h + 22, w - 6, 1); g.fillRect(-w / 2 + 3, -24, w - 6, 2); }
        if (r() < 0.4) { g.fillStyle = "rgba(20,10,4,.55)"; g.fillRect(-w / 2, -h + 40, w, 28); g.fillStyle = gilt; g.fillRect(-w / 2 + 3, -h + 42, w - 6, 1); g.fillRect(-w / 2 + 3, -h + 65, w - 6, 1); }
        // title
        const light = ["#E2D3BB", "#D9C3A0", "#C8A77A", "#B08A55"].includes(col);
        g.save(); g.rotate(-Math.PI / 2); g.textBaseline = "middle"; g.textAlign = "left";
        g.fillStyle = light ? "rgba(42,29,19,.85)" : "rgba(227,192,138,.92)";
        const t = titles[Math.floor(r() * titles.length)];
        if (r() < 0.5) { g.font = `500 ${Math.min(17, w * 0.42).toFixed(0)}px Mono`; if (g.letterSpacing !== undefined) g.letterSpacing = "3px"; }
        else { g.font = `italic 400 ${Math.min(30, w * 0.62).toFixed(0)}px Fraunces`; if (g.letterSpacing !== undefined) g.letterSpacing = "0px"; }
        g.fillText(t, 40, 1); g.restore();
        // top edge catch light
        g.fillStyle = "rgba(255,240,215,.16)"; g.fillRect(-w / 2, -h, w, 2);
        g.restore();
        x += w + (r() < 0.12 ? 6 + r() * 14 : 1.5);
      }
      // shadow above the books under the next shelf + board
      const top = g.createLinearGradient(0, 0, 0, 60); top.addColorStop(0, "rgba(8,4,1,.75)"); top.addColorStop(1, "rgba(8,4,1,0)");
      g.fillStyle = top; g.fillRect(0, 0, 1200, 60);
      const bd = g.createLinearGradient(0, base, 0, RH);
      bd.addColorStop(0, "#6B4A2E"); bd.addColorStop(0.12, "#4A3220"); bd.addColorStop(0.7, "#2E1F14"); bd.addColorStop(1, "#1A110A");
      g.fillStyle = bd; g.fillRect(0, base, 1200, RH - base);
      g.fillStyle = "rgba(255,228,180,.35)"; g.fillRect(0, base, 1200, 1.5);
      for (let q = 0; q < 40; q++) { g.fillStyle = `rgba(20,10,4,${(r() * 0.25).toFixed(2)})`; g.fillRect(r() * 1200, base + 4 + r() * 24, 40 + r() * 160, 1); }
      // contact shadow of books on board
      g.fillStyle = "rgba(10,5,2,.45)"; g.fillRect(0, base - 3, 1200, 3);
      rows.push(c);
    }
    s.rows = rows;
  },
  frame(k, L, s) {
    if (!s.rows) this.build(s);
    const g = s.g, lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    if (lt >= d) return;
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 ? 1 : -1;            // odd rows come from the right
      const dIn = 0.02 + i * 0.03, dOut = 0.7 + (5 - i) * 0.03;
      const pin = oQuint(clamp((lt - dIn) / 0.3));
      const pout = ioCubic(clamp((lt - dOut) / 0.26));
      const settle = Math.sin(clamp((lt - dIn - 0.24) / 0.2) * Math.PI) * 6 * (1 - pout);
      const drift = ioSine(clamp((lt - 0.28) / 0.6)) * 26 * -dir;   // rows keep gliding slowly while held (parallax)
      const off = (1 - pin) * 1240 * dir + pout * 1240 * -dir + settle * dir + drift;
      if (Math.abs(off) >= 1240) continue;
      const vel = Math.abs((1 - oQuint(clamp((lt + 0.016 - dIn) / 0.3))) - (1 - pin)) * 1240 + Math.abs(ioCubic(clamp((lt + 0.016 - dOut) / 0.26)) - pout) * 1240;
      const y = i * 320;
      const sx = -60 + off;
      // motion blur: a few ghosts trailing along the move
      const n = vel > 6 ? 4 : 1;
      for (let j = n - 1; j >= 0; j--) {
        g.globalAlpha = j === 0 ? 1 : 0.22;
        g.drawImage(s.rows[i], sx + j * dir * Math.min(vel, 60) * 0.35, y);
      }
      g.globalAlpha = 1;
      // the leading edge casts a soft shadow onto the shot
      const ex = dir > 0 ? sx : sx + 1200;
      const gw = 60, gr = g.createLinearGradient(ex, 0, ex - dir * gw, 0);
      gr.addColorStop(0, "rgba(16,8,3,.55)"); gr.addColorStop(1, "rgba(16,8,3,0)");
      g.fillStyle = gr; g.fillRect(Math.min(ex, ex - dir * gw), y, gw, 320);
    }
    // warm window light raking across the wall
    const wl = g.createLinearGradient(1080, 0, 300, 0);
    wl.addColorStop(0, "rgba(255,214,160,.12)"); wl.addColorStop(1, "rgba(255,214,160,0)");
    g.globalCompositeOperation = "source-atop"; g.fillStyle = wl; g.fillRect(0, 0, 1080, 1920);
    // a slow sunbeam drifts across the spines during the hold
    const bp = ioSine(clamp((lt - 0.22) / 0.6)), bx = lerp(1250, 150, bp);
    g.save(); g.translate(bx, 960); g.rotate(0.32);
    const bm = g.createLinearGradient(-170, 0, 170, 0);
    bm.addColorStop(0, "rgba(255,206,150,0)"); bm.addColorStop(0.5, `rgba(255,206,150,${(0.16 * Math.sin(Math.PI * bp)).toFixed(3)})`); bm.addColorStop(1, "rgba(255,206,150,0)");
    g.fillStyle = bm; g.fillRect(-170, -1300, 340, 2600); g.restore();
    g.globalCompositeOperation = "source-over";
  },
});
