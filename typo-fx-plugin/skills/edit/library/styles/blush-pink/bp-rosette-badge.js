// Rosette Badge: a scalloped cherry rosette badge (like a boutique sale sticker) spins in and
// re-stamps for every word, with the spoken word set big inside and the phrase beneath.
VFX.style({
  id: "bp-rosette-badge", name: "Rosette Badge", bg: "blush-pink", family: "format",
  fonts: ["Bodoni Moda", "Archivo"],
  desc: "A scalloped cherry rosette badge like a boutique sale sticker spins and re-stamps on every word, the spoken word set big inside with the phrase running beneath.",
  use: "Deals, drops, launches and 'new in' announcements.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const act = Math.max(0, U.activeIdx(S.words, lt));
    const w = S.words[act];
    if (lt < w.t0 - 0.08) return;
    const age = lt - w.t0 + 0.06;
    const cx = 540, cy = 1080, R = 230;
    const pop = U.spring(age, 20, 0.42);
    const sc = act === 0 ? U.spring(lt - w.t0 + 0.08, 14, 0.5) : 1 + (1 - pop) * -0.12;
    const spin = Math.sin(S.t * 0.6) * 0.08 + (1 - U.outCubic(age / 0.3)) * 0.35 * (act % 2 ? 1 : -1);
    c.save(); c.globalAlpha = out; c.translate(cx, cy); c.rotate(spin); c.scale(sc, sc);
    // scalloped outer edge
    const N = 22;
    c.beginPath();
    for (let j = 0; j <= N; j++) {
      const a = j / N * Math.PI * 2;
      const a2 = (j + 0.5) / N * Math.PI * 2;
      if (!j) c.moveTo(Math.cos(a) * R, Math.sin(a) * R);
      c.quadraticCurveTo(Math.cos(a2) * R * 1.12, Math.sin(a2) * R * 1.12, Math.cos((j + 1) / N * Math.PI * 2) * R, Math.sin((j + 1) / N * Math.PI * 2) * R);
    }
    c.closePath();
    c.save(); c.shadowColor = "rgba(74,16,38,0.35)"; c.shadowBlur = 30; c.shadowOffsetY = 14;
    const g = c.createRadialGradient(-60, -80, 20, 0, 0, R * 1.1);
    g.addColorStop(0, "#ef3b5d"); g.addColorStop(1, "#a50c26");
    c.fillStyle = g; c.fill(); c.restore();
    c.beginPath(); c.arc(0, 0, R - 26, 0, Math.PI * 2); c.strokeStyle = "rgba(255,230,210,0.85)"; c.lineWidth = 3; c.stroke();
    c.save(); c.setLineDash([3, 9]); c.lineCap = "round"; c.beginPath(); c.arc(0, 0, R - 40, 0, Math.PI * 2); c.lineWidth = 3; c.stroke(); c.restore();
    // stars
    for (const sd of [-1, 1]) BP.sparkle(c, sd * 120, -R * 0.52, 14, "#ffe2b0", 0);
    // the word
    const word = w.w.replace(/[,.!?:;]+$/, "");
    const F = s => U.font(s, "Bodoni Moda", 800, "italic");
    const fs = U.fit(c, word, R * 1.5, 150, F, 40);
    c.font = F(fs); c.textAlign = "center"; c.textBaseline = "alphabetic";
    const wa = U.outCubic(U.inv(0, 0.12, age));
    c.globalAlpha = out * wa;
    c.fillStyle = "#fff2e2"; c.fillText(word, 0, fs * 0.33 + (1 - wa) * 10);
    c.restore();
    // phrase beneath on a cream pill
    const pages = U.pages(S.words, { max: 5, chars: 24 });
    const pg = U.pageAt(pages, lt);
    const PF = s => U.font(s, "Archivo", 700);
    c.save(); c.globalAlpha = out;
    const txt = pg.words.map(x => x.w.toUpperCase()).join(" ");
    c.letterSpacing = "3px";
    const ps = U.fit(c, txt, 820, 40, PF, 22);
    c.font = PF(ps);
    const tw = c.measureText(txt).width;
    const py = cy + R + 90;
    U.rr(c, 540 - tw / 2 - 30, py - ps - 16, tw + 60, ps + 38, (ps + 38) / 2);
    c.fillStyle = "rgba(255,248,240,0.92)"; c.shadowColor = "rgba(74,16,38,0.2)"; c.shadowBlur = 16; c.fill(); c.shadowColor = "transparent";
    let x = 540 - tw / 2; c.textBaseline = "alphabetic";
    for (const wd of pg.words) {
      const s = wd.w.toUpperCase() + " ";
      const ww = c.measureText(s).width;
      const a = U.outCubic(U.inv(wd.t0 - 0.05, wd.t0 + 0.1, lt));
      c.globalAlpha = out * a; c.fillStyle = wd.i === act ? C.cherry : C.berry; c.fillText(s, x, py);
      x += ww;
    }
    c.restore();
  },
});
