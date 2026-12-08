// Label Maker: each line is punched letter by letter into glossy embossed label tape and stuck across the shot.
VFX.style({
  id: "plr-label-maker", name: "Label Maker", bg: "living-room", collection: "poster", family: "material",
  fonts: ["Oswald"],
  desc: "Glossy plastic label-maker tape in red, black, blue and green feeds out as he speaks, every letter punched up in raised white, and each finished strip is cut and stuck crookedly across the wall and his shirt.",
  use: "Organising tips, labels for things, systems, definitions and 'call it what it is' lines.",
  needs: [],
  assets: PLR.A("grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const TAPES = ["#c8261e", "#18181a", "#1f4fa0", "#24683c", "#c8261e", "#18181a"];
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("lm" + P.segKey(S), () => P.flow(ms, S.words, {
      maxW: 800, maxH: 1100, size: 96, min: 44, lh: 1.75, gap: 0.6, txt: w => w.w.toUpperCase(), maxLines: 6,
      font: (s) => U.font(s, "Oswald", 600), ls: (s) => s * 0.16,
    }));
    let y = 360 + L.s;
    L.lines.forEach((ln, li) => {
      y = P.skipHead(S, y, L.lh, 690, 1000);
      const first = ln.items[0].w;
      if (S.lt < first.t0 - 0.08) { y += L.lh; return; }
      const tape = TAPES[(li + S.seed) % TAPES.length];
      const th = L.s * 1.28, padX = L.s * 0.55;
      // how far the tape has fed: up to the end of the last revealed letter
      let fed = 0, full = ln.width + padX * 2;
      ln.items.forEach(it => {
        const n = it.t.length, d = Math.max(0.15, Math.min(0.32, it.w.t1 - it.w.t0));
        const q = U.inv(it.w.t0 - 0.05, it.w.t0 - 0.05 + d, S.lt);
        if (q > 0) fed = padX + it.x + it.width * q;
      });
      const done = fed >= padX + ln.width - 1;
      const tw = done ? full : fed + padX * 0.4;
      const cx = 540 + P.j(li * 7 + S.seed, 50), rot = P.j(li * 3 + S.seed, 0.05);
      c.save(); c.globalAlpha = out; c.translate(cx, y - L.s * 0.36); c.rotate(rot);
      const x0 = -full / 2;
      // tape body with angled cut ends
      c.save(); P.shadow(c, 10, 0.5, 5, 2);
      c.beginPath(); c.moveTo(x0, -th / 2); c.lineTo(x0 + tw, -th / 2); c.lineTo(x0 + tw - (done ? 10 : 0), th / 2); c.lineTo(x0 + 10, th / 2); c.closePath();
      c.fillStyle = tape; c.fill(); P.noShadow(c);
      c.clip();
      // plastic gloss
      let gr = c.createLinearGradient(0, -th / 2, 0, th / 2);
      gr.addColorStop(0, "rgba(255,255,255,0.32)"); gr.addColorStop(0.18, "rgba(255,255,255,0.06)"); gr.addColorStop(0.55, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.3)");
      c.fillStyle = gr; c.fillRect(x0, -th / 2, full, th);
      // subtle crinkle lines across the tape
      c.strokeStyle = "rgba(255,255,255,0.06)"; c.lineWidth = 1; for (let k = 0; k < 30; k++) { const xx = x0 + U.hash(li * 50 + k) * full; c.beginPath(); c.moveTo(xx, -th / 2); c.lineTo(xx + 6, th / 2); c.stroke(); }
      // embossed letters, punched one at a time
      c.textBaseline = "middle";
      ln.items.forEach(it => {
        const n = it.t.length, d = Math.max(0.15, Math.min(0.32, it.w.t1 - it.w.t0));
        const q = U.inv(it.w.t0 - 0.05, it.w.t0 - 0.05 + d, S.lt); if (q <= 0) return;
        const shown = Math.ceil(n * q - 1e-6);
        c.font = it.f; c.letterSpacing = it.ls + "px";
        const t = it.t.slice(0, shown), lx = x0 + padX + it.x, yy = L.s * 0.04;
        c.fillStyle = "rgba(0,0,0,0.45)"; c.fillText(t, lx + 2, yy + 3);
        c.fillStyle = "rgba(255,255,255,0.55)"; c.fillText(t, lx - 1, yy - 1);
        c.fillStyle = it.w.emph ? "#fff3b0" : "#f4f1ea"; c.fillText(t, lx, yy);
        c.letterSpacing = "0px";
      });
      c.restore();
      c.restore();
      y += L.lh;
    });
    P.grain(c, S, 0.06);
  },
});
