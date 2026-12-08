// Lock Screen: each phrase drops in as a frosted lock-screen notification that stacks on the
// ones before it.
VFX.style({
  id: "bp-lock-notif", name: "Lock Screen", bg: "blush-pink", family: "format",
  fonts: ["Inter"],
  desc: "Every phrase rises in as a frosted-glass phone notification while the earlier ones tuck behind it into a soft stack.",
  use: "Hot takes, reminders and 'you need to hear this' lines.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 5, chars: 26 });
    let cur = 0; pages.forEach((p, i) => { if (lt >= p.t0 - 0.06) cur = i; });
    const blur = BP.blurred(S, 6);
    const X = 90, Wd = 900, fs = 50, lh = 62, pad = 30, txtX = X + 132, txtW = Wd - 132 - pad;
    c.textBaseline = "alphabetic";
    const cards = [];
    for (let i = 0; i <= cur; i++) {
      c.font = U.font(fs, "Inter", 600);
      const lines = U.lines(c, pages[i].words, txtW);
      cards.push({ i, lines, h: Math.max(144, lines.length * lh + 64), pg: pages[i] });
    }
    const age = lt - pages[cur].t0 + 0.06;
    const drop = U.spring(age, 15, 0.62);
    const baseY = 1060;
    // older cards peek out behind the newest one (iOS stack)
    for (let k = Math.max(0, cards.length - 3); k < cards.length; k++) {
      const cd = cards[k], depth = cards.length - 1 - k;
      // depth eases from (depth-1) to depth as the new card arrives
      const d = depth === 0 ? 0 : depth - 1 + U.clamp(drop);
      let cy = baseY + d * 26, sc = 1 - 0.055 * d, a = depth === 0 ? U.clamp(drop * 1.6) : 1 - U.smooth(1.4, 2, d);
      if (depth === 0) cy = U.lerp(baseY + 160, baseY, drop);
      const hh = depth === 0 ? cd.h : U.lerp(cd.h, cards[cards.length - 1].h, U.clamp(drop));
      const ox = 540;
      c.save(); c.globalAlpha = out * a;
      c.translate(ox, cy + hh); c.scale(sc, sc); c.translate(-ox, -(cy + hh));
      // frosted card
      c.save(); c.shadowColor = "rgba(74,16,38,0.22)"; c.shadowBlur = 40; c.shadowOffsetY = 14;
      U.rr(c, X, cy, Wd, hh, 44); c.fillStyle = "rgba(255,255,255,0.3)"; c.fill(); c.restore();
      c.save(); U.rr(c, X, cy, Wd, hh, 44); c.clip(); c.drawImage(blur, 0, 0, 1080, 1920);
      c.fillStyle = depth ? "rgba(255,240,245,0.78)" : "rgba(255,247,249,0.7)"; c.fillRect(X, cy, Wd, hh); c.restore();
      U.rr(c, X + 1, cy + 1, Wd - 2, hh - 2, 43); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; c.stroke();
      if (depth > 0 && d >= 0.98) { c.restore(); continue; }
      const ca = depth ? 1 - U.clamp(drop * 2) : 1;
      c.globalAlpha = out * a * ca;
      // app icon
      const ix = X + 30, iy = cy + 30, is = 84;
      const g = c.createLinearGradient(ix, iy, ix + is, iy + is); g.addColorStop(0, "#ff7aa8"); g.addColorStop(1, C.rasp);
      U.rr(c, ix, iy, is, is, 22); c.fillStyle = g; c.fill();
      BP.heart(c, ix + is / 2, iy + is / 2 + 1, 20, "#fff", false);
      c.font = U.font(30, "Inter", 500); c.fillStyle = "rgba(42,10,23,0.45)"; c.textAlign = "right";
      c.fillText("now", X + Wd - pad, cy + 52); c.textAlign = "left";
      cd.lines.forEach((ln, li) => ln.words.forEach(w => {
        const wa = U.outCubic(U.inv(w.t0 - 0.04, w.t0 + 0.1, lt));
        if (wa <= 0) return;
        c.globalAlpha = out * a * ca * wa;
        c.font = U.font(fs, "Inter", w.emph ? 800 : 600);
        c.fillStyle = w.emph ? C.rasp : "#2a0a17";
        c.fillText(w.w, txtX + w.x, cy + 74 + li * lh);
      }));
      c.restore();
    }
  },
});
