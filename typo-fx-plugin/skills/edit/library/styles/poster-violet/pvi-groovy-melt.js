// Groovy Melt: 70s liquid lettering. The lockup is drawn in triple outline (acid fill, tangerine and
// hot-pink rims) and then rippled like warm wax by a slow horizontal-slice wave; it sits behind him.
VFX.style({
  id: "pvi-groovy-melt", name: "Groovy Melt", bg: "violet", collection: "poster", family: "kinetic",
  fonts: ["Shrikhand", "Caveat"],
  desc: "Seventies triple-outline lettering in acid yellow, tangerine and hot pink ripples like melting wax behind him, each new word oozing in with a big liquid wobble that settles into a slow groove.",
  use: "Feel-good, retro and music-related lines; anything with a groove.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const F = s => U.font(s, "Shrikhand", 400);
    const G = PVI.stack(c, S.words, { id: "gm", font: F, maxW: 980, maxH: 860, maxSize: 260, lh: 0.88, top: 300, gap: 0.2, capH: 0.7 });
    // warm the wall a touch
    c.save(); const g = c.createLinearGradient(0, 200, 0, 1300); g.addColorStop(0, "rgba(255,120,60,0.10)"); g.addColorStop(1, "rgba(255,60,160,0.0)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
    const L = U.layer("pvi-gm"), lc = L.c;
    lc.textBaseline = "alphabetic"; lc.lineJoin = "round";
    let wob = 0;
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.4); if (k <= 0) return;
      wob = Math.max(wob, (1 - k) * 1);
      lc.save(); lc.globalAlpha = U.clamp(k * 2.5);
      const sy = U.lerp(0.4, 1, U.outElastic(k));
      lc.translate(w.x, w.base); lc.scale(1, sy);
      lc.font = F(w.size);
      lc.strokeStyle = "#3a0f5e"; lc.lineWidth = w.size * 0.36; lc.strokeText(w.w, w.size * 0.04, w.size * 0.06);
      lc.strokeStyle = C.pink; lc.lineWidth = w.size * 0.3; lc.strokeText(w.w, 0, 0);
      lc.strokeStyle = C.tang; lc.lineWidth = w.size * 0.17; lc.strokeText(w.w, 0, 0);
      lc.fillStyle = w.emph ? C.mint : C.acid; lc.fillText(w.w, 0, 0);
      // inner gloss
      lc.save(); lc.globalCompositeOperation = "source-atop"; lc.globalAlpha = 0.35; lc.fillStyle = "#fff";
      lc.fillRect(-20, -w.size * 0.7, w.width + 40, w.size * 0.16); lc.restore();
      lc.restore();
    });
    // liquid slice warp
    const amp = 10 + 26 * wob, st = 6;
    c.save(); c.globalAlpha = out;
    for (let y = 240; y < 1400; y += st) {
      const dx = Math.sin(y * 0.018 + S.t * 2.2) * amp + Math.sin(y * 0.047 - S.t * 1.3) * amp * 0.35;
      c.drawImage(L.cv, 0, y, 1080, st, dx, y, 1080, st);
    }
    c.restore();
    S.person(c);
    PVI.grain(c, S, 0.08);
  },
});
