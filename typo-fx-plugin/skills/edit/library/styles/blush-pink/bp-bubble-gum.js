// Bubble Gum: a glossy pink gum bubble swells behind the spoken word with the loudness of the
// voice, then pops with a splat as each phrase ends.
VFX.style({
  id: "bp-bubble-gum", name: "Bubble Gum", bg: "blush-pink", family: "voice",
  fonts: ["Baloo 2"],
  desc: "A glossy bubble-gum bubble swells and shrinks behind the spoken word with the loudness of the voice, then pops into a splat when each phrase ends.",
  use: "Cheeky, bratty or fun delivery; the louder you talk, the bigger the bubble.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const pages = U.pages(S.words, { max: 3, chars: 14 });
    const pg = U.pageAt(pages, lt);
    const F = s => U.font(s, "Baloo 2", 800);
    const txt = pg.words.map(w => w.w).join(" ");
    const fs = U.fit(c, txt, 760, 112, F, 50);
    c.font = F(fs);
    const tw = c.measureText(txt).width;
    const cx = 540, cy = 1150;
    // bubble life: grows from the page start, pops at the page end
    const last = pg.words[pg.words.length - 1];
    const isLastPage = pg.i === pages.length - 1;
    const popT = isLastPage ? S.dur + 1 : last.t1 + 0.05;
    const amp = (S.amp() * 0.6 + S.amp(S.t - 0.05) * 0.25 + S.amp(S.t - 0.1) * 0.15);
    const grow = U.outBack(U.inv(pg.t0 - 0.06, pg.t0 + 0.25, lt), 1.8);
    const R = (tw / 2 + 70) * grow * (0.92 + amp * 0.22);
    const sinceP = lt - popT;
    if (sinceP < 0) {
      c.save(); c.globalAlpha = out;
      c.translate(cx, cy - fs * 0.3);
      const wob = Math.sin(S.t * 7) * 0.02 * grow;
      c.scale(1 + wob, 0.62 - wob);
      const g = c.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R);
      g.addColorStop(0, "rgba(255,214,228,0.9)"); g.addColorStop(0.5, "rgba(255,128,172,0.8)"); g.addColorStop(1, "rgba(226,63,122,0.88)");
      c.shadowColor = "rgba(74,16,38,0.25)"; c.shadowBlur = 30; c.shadowOffsetY = 12;
      c.beginPath(); c.arc(0, 0, Math.max(1, R), 0, Math.PI * 2); c.fillStyle = g; c.fill();
      c.shadowColor = "transparent";
      c.fillStyle = "rgba(255,255,255,0.75)"; c.beginPath(); c.ellipse(-R * 0.42, -R * 0.5, R * 0.18, R * 0.09, -0.6, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(-R * 0.62, -R * 0.2, R * 0.04, 0, Math.PI * 2); c.fill();
      c.restore();
    } else if (sinceP < 0.35) {
      // splat: flying gum blobs
      const k = U.outCubic(sinceP / 0.35);
      c.save(); c.globalAlpha = out * (1 - k);
      for (let j = 0; j < 12; j++) {
        const an = j / 12 * Math.PI * 2 + pg.i, d = (tw / 2 + 60) * (0.7 + k * 0.8);
        const bx = cx + Math.cos(an) * d, by = cy - fs * 0.3 + Math.sin(an) * d * 0.6;
        c.fillStyle = j % 2 ? "#ff80ac" : "#e23f7a";
        c.beginPath(); c.ellipse(bx, by, 22 * (1 - k * 0.5), 12, an, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
    // words
    let x = cx - tw / 2;
    const sp = c.measureText(" ").width;
    c.textBaseline = "alphabetic"; c.lineJoin = "round";
    for (const w of pg.words) {
      const ww = c.measureText(w.w).width;
      const k = BP.pop(lt - w.t0 + 0.05, 18, 0.62);
      if (k > 0) {
        c.save(); c.globalAlpha = out * U.clamp(k * 2);
        c.translate(x + ww / 2, cy); c.scale(k, k);
        c.strokeStyle = C.berry; c.lineWidth = 12; c.strokeText(w.w, -ww / 2, 0);
        c.fillStyle = w.emph ? "#fff1c9" : "#fff"; c.fillText(w.w, -ww / 2, 0);
        c.restore();
      }
      x += ww + sp;
    }
  },
});
