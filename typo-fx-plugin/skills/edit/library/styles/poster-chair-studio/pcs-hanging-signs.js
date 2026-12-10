// Hanging Signs: walnut boards drop in on cords, one per phrase, each hanging from the one above like a shop
// sign chain beside the sitter; they bounce, swing and settle, with engraved warm-white lettering.
VFX.style({
  id: "pcs-hanging-signs", name: "Hanging Signs", bg: "chair-studio", family: "kinetic", collection: "poster",
  fonts: ["Fraunces", "Inter"],
  desc: "Walnut boards drop in on cords one per phrase, each hanging from the one above, bouncing and swinging into place with engraved warm-white lettering; the key phrase is a tomato board.",
  use: "Menus, step lists, openings and 'now open' announcements.",
  needs: ["cut"], assets: [PCS.TEX("grain.png")],
  render(c, S) {
    const C = PCS.C, ex = PCS.exit(S), hd = S.head, E = PCS.edge(S);
    const pages = U.pages(S.words, { max: 3, chars: 15 });
    const hero = PCS.heroSet(S);
    const avail = PCS.y(S, 1060) - 300, gap = 34;
    const bh = Math.min(140, (avail - gap * pages.length) / pages.length);
    const fam = "Fraunces";
    const ax = 70;
    let y = 300 + gap;
    const boards = pages.map((pg, k) => {
      const txt = pg.words.map(w => PCS.clean(w.w)).join(" ");
      const lim = Math.min(880, Math.max(300, E.L(y, y + bh) - 50 - ax));
      const fs = Math.min(bh * 0.56, PCS.fitW(c, txt, lim - 56, bh * 0.56, s => U.font(s, fam, 700)));
      c.font = U.font(fs, fam, 700); const bw = c.measureText(txt).width + 56;
      const b = { pg, txt, fs, bw, y, k, hot: pg.words.some(w => hero.has(w.i)) }; y += bh + gap; return b;
    });
    // draw bottom-up so upper cords sit over lower boards' tops correctly; compute positions top-down
    const state = boards.map(b => {
      const t = S.lt - b.pg.t0 + 0.1;
      const drop = t <= 0 ? null : (1 - U.clamp(U.spring(t, 13, 0.42), 0, 1.25));
      const sw = t <= 0 ? 0 : Math.sin(t * 7 + b.k) * 0.09 * Math.exp(-t * 2.4) + Math.sin(S.t * 0.9 + b.k) * 0.006;
      return { drop, sw };
    });
    boards.forEach((b, k) => {
      const st = state[k]; if (st.drop === null) return;
      const yy = b.y - st.drop * 260;
      const x = ax + (k % 2) * 22;
      c.save(); c.globalAlpha = ex * U.clamp(1.2 - st.drop);
      // cords: up to the board above (or off the top)
      const cy0 = k === 0 ? 0 : boards[k - 1].y + bh;
      c.strokeStyle = "rgba(40,34,28,0.85)"; c.lineWidth = 2.2;
      [0.2, 0.8].forEach(f => { c.beginPath(); c.moveTo(x + b.bw * f + (k === 0 ? 0 : 0), cy0); c.lineTo(x + b.bw * f, yy + 8); c.stroke(); });
      c.translate(x + b.bw / 2, yy); c.rotate(st.sw); c.translate(-b.bw / 2, 0);
      // shadow on wall
      c.save(); c.filter = "blur(10px)"; c.fillStyle = "rgba(20,30,40,0.32)"; c.fillRect(14, 18, b.bw, bh); c.restore();
      // board: walnut (or tomato) with grain lines and bevel
      const wood = c.createLinearGradient(0, 0, 0, bh);
      if (b.hot) { wood.addColorStop(0, "#f0583c"); wood.addColorStop(1, "#c93a22"); } else { wood.addColorStop(0, "#94603f"); wood.addColorStop(1, "#5f3b24"); }
      c.fillStyle = wood; U.rr(c, 0, 0, b.bw, bh, 8); c.fill();
      if (!b.hot) { c.save(); c.clip(); c.strokeStyle = "rgba(40,20,8,0.22)"; c.lineWidth = 1.3;
        for (let i = 0; i < 9; i++) { c.beginPath(); const gy = bh * (i + 0.5) / 9; c.moveTo(0, gy); for (let xx = 0; xx <= b.bw; xx += 20) c.lineTo(xx, gy + Math.sin(xx * 0.02 + i * 1.7 + b.k) * 3); c.stroke(); } c.restore(); }
      c.strokeStyle = "rgba(255,230,200,0.35)"; c.lineWidth = 2; U.rr(c, 1, 1, b.bw - 2, bh - 2, 8); c.stroke();
      // eyelets
      c.fillStyle = "#d9c79b"; [0.2, 0.8].forEach(f => { c.beginPath(); c.arc(b.bw * f, 10, 5, 0, 7); c.fill(); });
      // engraved letters (dark inner lip + warm white fill)
      c.font = U.font(b.fs, fam, 700); c.textBaseline = "middle"; let xx = 28; const sp = c.measureText(" ").width;
      b.pg.words.forEach(w => { const t = PCS.clean(w.w), ww = c.measureText(t).width;
        if (PCS.on(w, S)) { c.fillStyle = "rgba(30,15,5,0.55)"; c.fillText(t, xx, bh / 2 + 6); c.fillStyle = "#f7efe2"; c.fillText(t, xx, bh / 2 + 4); }
        xx += ww + sp; });
      c.restore();
    });
    S.person(c);
    PCS.grain(c, S, 0.1);
  },
});
