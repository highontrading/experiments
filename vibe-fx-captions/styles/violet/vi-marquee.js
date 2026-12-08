// Marquee sign: a neon box sign with chasing bulbs; the key word glows in multi-line Monoton tubing, the rest in small neon caps.
VFX.style({
  id: "vi-marquee", name: "Neon Marquee", bg: "violet", family: "layout",
  fonts: ["Monoton", "Righteous"],
  desc: "A rounded neon sign box with chasing marquee bulbs frames the line; the key word lights up in triple-stroke Monoton tubing while the other words buzz on in small neon caps.",
  use: "Events, openings, 'now showing' and nightlife promos; turns the caption into a sign.",
  needs: [],
  render(c, S) {
    const { pg } = VI.page(S, { max: 4, chars: 20 });
    if (!pg) return;
    const out = 1 - S.outP, inK = U.outBack(U.inv(0, 0.35, S.lt), 1.3);
    // hero word: emphasised one, else the longest in the page
    let hero = pg.words.find(w => w.emph) || pg.words.reduce((a, w) => (w.w.length > a.w.length ? w : a), pg.words[0]);
    const before = pg.words.filter(w => w.i < hero.i), after = pg.words.filter(w => w.i > hero.i);
    const FH = s => U.font(s, "Monoton", 400), FS = s => U.font(s, "Righteous", 400);
    const ht = hero.w.toUpperCase().replace(/[^A-Z0-9']/g, "");
    const hs = Math.min(150, U.fit(c, ht, 820, 150, FH, 40));
    const ss = 50;
    const cy = 1235, BW = 920, BH = hs + (before.length ? ss * 1.5 : 0) + (after.length ? ss * 1.5 : 0) + 90;
    const X0 = 540 - BW / 2, Y0 = cy - BH / 2;
    c.save(); c.globalAlpha = out * U.clamp(inK);
    c.translate(540, cy); c.scale(0.92 + 0.08 * inK, 0.92 + 0.08 * inK); c.translate(-540, -cy);
    // backing board + tube frame
    U.rr(c, X0, Y0, BW, BH, 40); c.fillStyle = "rgba(10,6,28,0.55)"; c.fill();
    c.lineWidth = 5; c.strokeStyle = "#3ff5ff"; c.shadowColor = "#3ff5ff"; c.shadowBlur = 26; c.stroke(); c.shadowBlur = 8; c.strokeStyle = "#dcffff"; c.lineWidth = 2; c.stroke(); c.shadowBlur = 0;
    // chasing bulbs around the inside
    const per = 2 * (BW + BH) - 80 * 4, n = 44;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per, x, y; const iw = BW - 56, ih = BH - 56, x0 = X0 + 28, y0 = Y0 + 28;
      d = d % (2 * (iw + ih));
      if (d < iw) { x = x0 + d; y = y0; } else if (d < iw + ih) { x = x0 + iw; y = y0 + d - iw; } else if (d < 2 * iw + ih) { x = x0 + iw - (d - iw - ih); y = y0 + ih; } else { x = x0; y = y0 + ih - (d - 2 * iw - ih); }
      const on = (i + Math.floor(S.lt * 12)) % 3 === 0;
      c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = on ? "#fff3b0" : "rgba(255,220,140,0.25)"; if (on) { c.shadowColor = "#ffcc55"; c.shadowBlur = 14; } c.fill(); c.shadowBlur = 0;
    }
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    const lit = (w) => { const dt = S.lt - w.t0 + 0.03; if (dt < 0) return 0; if (dt < 0.25) return U.hash(Math.floor(dt * 40) + w.i * 7) > 0.35 ? 1 : 0.2; return 1; };
    let y = Y0 + 45;
    const small = (ws) => {
      if (!ws.length) return;
      y += ss * 1.2;
      const t = ws.map(w => w.w.toUpperCase());
      c.font = FS(ss); c.letterSpacing = "6px";
      const full = t.join(" "), tw = c.measureText(full).width; let x = 540 - tw / 2;
      c.textAlign = "left";
      ws.forEach((w, j) => {
        const s = t[j] + " ", L = lit(w);
        if (L > 0) { c.globalAlpha = out * U.clamp(inK) * L; c.fillStyle = "#ffd9f6"; c.shadowColor = "#ff3fd8"; c.shadowBlur = 22; c.fillText(t[j], x, y); c.shadowBlur = 0; }
        x += c.measureText(s).width;
      });
      c.letterSpacing = "0px"; c.textAlign = "center"; y += ss * 0.3;
    };
    small(before);
    y += hs * 0.95;
    const L = lit(hero);
    if (L > 0) {
      c.font = FH(hs); c.globalAlpha = out * U.clamp(inK) * L;
      c.fillStyle = "#ff4fd8"; c.shadowColor = "#ff3fd8"; c.shadowBlur = 40; c.fillText(ht, 540, y);
      c.shadowBlur = 10; c.fillStyle = "#ffe0f8"; c.fillText(ht, 540, y); c.shadowBlur = 0;
    }
    y += hs * 0.1;
    small(after);
    c.restore();
  },
});
