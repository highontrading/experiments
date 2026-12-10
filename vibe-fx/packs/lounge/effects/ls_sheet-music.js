// Sheet Music: a strip of cream manuscript paper slides in over his lap; the staff scrolls left past an amber playhead
// and ink notes land on it one by one in the rhythm of his speech (with the words underlaid like lyrics), as if his
// voice were being transcribed as melody, then the strip slides away.
FX.def("ls_sheet-music", {
  name: "Sheet Music", cat: "data",
  desc: "A strip of cream manuscript paper slides in and its staff scrolls past an amber playhead while ink notes drop onto the lines in the rhythm of his speech, beamed in pairs with his words underlaid like lyrics, his voice transcribed as a melody.",
  use: "Rhythm, flow and tone of voice, music or podcast content, 'listen to how this sounds' moments, or making a spoken line feel musical.",
  needs: [],
  params: { label: "Voice, transcribed", tempo: 96, words: ["say", "it", "like", "you", "mean", "it,", "they'll", "hear", "it"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0.4], ["paper", 0.04, -20, 0.4], ["pv-tick", 0.22, -24, 0], ["pv-tick2", 0.42, -24, 0], ["pv-tick", 0.62, -24, 0], ["pv-tick2", 0.82, -24, 0], ["pv-chime", 1.0, -21, 0], ["pv-whoosh", 1.12, -20, -0.2]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    // paper texture strip
    const pw = 900, ph = 300, pt = document.createElement("canvas"); pt.width = pw; pt.height = ph;
    const g = pt.getContext("2d"), r = rng(222);
    const bg = g.createLinearGradient(0, 0, 0, ph); bg.addColorStop(0, "#F5EDDC"); bg.addColorStop(1, "#E8DABF");
    g.fillStyle = bg;
    g.beginPath(); g.moveTo(0, 3);   // deckled top/bottom edges
    for (let x = 0; x <= pw; x += 6) g.lineTo(x, 2 + r() * 3);
    for (let x = pw; x >= 0; x -= 6) g.lineTo(x, ph - 2 - r() * 3);
    g.closePath(); g.fill();
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "130,100,60" : "255,255,255"},${(r() * 0.06).toFixed(3)})`; g.fillRect(r() * pw, r() * ph, 1 + r() * 2, 1); }
    const vg = g.createRadialGradient(pw * 0.3, ph * 0.2, 20, pw * 0.5, ph * 0.5, pw * 0.7);
    vg.addColorStop(0, "rgba(255,255,255,0)"); vg.addColorStop(1, "rgba(150,110,60,.18)");
    g.globalCompositeOperation = "source-atop"; g.fillStyle = vg; g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = "source-over";
    // the melody: [time, diatonic step from the bottom line (E4 = 0), kind]
    const steps = [2, 4, 5, 7, 6, 4, 3, 5, 8, 7, 5, 6];
    const kinds = ["e", "e", "q", "e", "e", "q", "q", "e", "e", "q", "e", "h"];
    const notes = []; let t = 0.22;
    steps.forEach((st, i) => { notes.push({ t, st, k: kinds[i], i, up: st < 4 }); t += kinds[i] === "e" ? 0.058 : kinds[i] === "q" ? 0.085 : 0.1; });
    // beam consecutive eighths in pairs; the pair shares the first note's stem direction
    for (let i = 0; i < notes.length - 1; i++) if (notes[i].k === "e" && notes[i + 1].k === "e" && notes[i].beamTo === undefined && notes[i].beamFrom === undefined) {
      notes[i].beamTo = i + 1; notes[i + 1].beamFrom = i; notes[i + 1].up = notes[i].up; }
    return { cv, pt, pw, ph, notes };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const c = s.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    if (lt >= d + 0.05) return;
    const X0 = 90, Y0 = 1160, PW = s.pw, PH = s.ph;
    const sin = oExpo(clamp(lt / 0.3)), sout = iCubic(clamp((lt - (d - 0.25)) / 0.2));   // fully off by d-0.05, so the reel's last frame is clean
    if (sout >= 1) return;
    const ox = (1 - sin) * 1000 - sout * 1100, rot = (-1.6 + (1 - sin) * 4) * Math.PI / 180;
    c.globalAlpha = clamp(lt / 0.05) * (1 - sout * 0.6);
    c.translate(X0 + PW / 2 + ox, Y0 + PH / 2); c.rotate(rot); c.translate(-PW / 2, -PH / 2);
    // paper + shadow
    c.save(); c.shadowColor = "rgba(20,10,3,.5)"; c.shadowBlur = 40; c.shadowOffsetY = 22; c.drawImage(s.pt, 0, 0); c.restore();
    const ink = "#2B2219", inkSoft = "rgba(43,34,25,.55)";
    const SY = 148, GAP = 24, bot = SY + 2 * GAP;            // staff: 5 lines centred at SY
    const yOf = (st) => bot - st * GAP / 2;
    const PX = 660, V = 880;                                  // playhead x (paper coords), scroll speed px/s
    const scroll = Math.max(0, lt - 0.22) * V;
    // header
    c.fillStyle = inkSoft; c.font = "500 15px Mono"; c.textAlign = "left";
    c.fillText(P.label.toUpperCase().split("").join(String.fromCharCode(8202)), 28, 38);
    c.textAlign = "right"; c.font = "italic 400 26px Serif"; c.fillStyle = ink; c.fillText(`= ${P.tempo}`, PW - 28, 42);
    // tiny crotchet before the tempo
    c.beginPath(); c.ellipse(PW - 98, 36, 7, 5, -0.35, 0, Math.PI * 2); c.fill(); c.fillRect(PW - 92, 10, 1.8, 26);
    // staff lines (clip to the inner page so the scroll reads as passing under margins)
    c.save(); c.beginPath(); c.rect(24, 60, PW - 48, PH - 70); c.clip();
    c.strokeStyle = "rgba(43,34,25,.62)"; c.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(24, SY - 2 * GAP + i * GAP); c.lineTo(PW - 24, SY - 2 * GAP + i * GAP); c.stroke(); }
    // scrolling barlines
    for (let b = -2; b < 8; b++) { const bx = 160 + b * 300 - (scroll % 300) + 300; if (bx < 24 || bx > PW - 24) continue;
      c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx, SY - 2 * GAP); c.lineTo(bx, SY + 2 * GAP); c.stroke(); }
    // fixed clef area: brace + 4/4 time signature, paper-coloured backing so notes pass under it
    const fade = c.createLinearGradient(24, 0, 174, 0); fade.addColorStop(0, "rgba(240,230,211,1)"); fade.addColorStop(0.62, "rgba(240,230,211,1)"); fade.addColorStop(1, "rgba(240,230,211,0)");
    c.restore();
    // notes
    const N = s.notes, nx = (n) => PX - (lt - n.t) * V;
    const drawn = N.filter(n => lt > n.t - 0.05);
    c.save(); c.beginPath(); c.rect(24, 50, PW - 48, PH - 50); c.clip();
    drawn.forEach((n, j) => {
      const a = clamp((lt - n.t + 0.05) / 0.05), land = spring(lt - n.t + 0.05, 0.5, 30);
      const x = nx(n), y = yOf(n.st) - (1 - land) * 40;
      if (x < 10) return;
      c.globalAlpha = c.globalAlpha;
      const up = n.up;
      c.fillStyle = ink; c.strokeStyle = ink;
      c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(-0.38);
      c.beginPath(); c.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
      if (n.k === "h") { c.lineWidth = 2.6; c.stroke(); } else c.fill();
      c.restore();
      const SL = 70, sx = up ? x + 11.6 : x - 11.6, sy0 = y + (up ? -2 : 2);
      let sy1 = y + (up ? -SL : SL);
      if (n.beamFrom !== undefined) { const m = N[n.beamFrom], my = yOf(m.st) + (up ? -SL : SL); sy1 = up ? Math.min(sy1, my) : Math.max(sy1, my); }
      if (n.beamTo !== undefined) { const m = N[n.beamTo], my = yOf(m.st) + (up ? -SL : SL); sy1 = up ? Math.min(sy1, my) : Math.max(sy1, my); }
      c.save(); c.globalAlpha *= a; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy0); c.lineTo(sx, sy1); c.stroke();
      if (n.beamTo !== undefined) {
        const m = N[n.beamTo], ba = clamp((lt - m.t + 0.03) / 0.05);
        if (ba > 0) { const sx2 = (up ? nx(m) + 11.6 : nx(m) - 11.6); c.globalAlpha *= ba; c.fillRect(Math.min(sx, sx2), sy1 - (up ? 0 : 7), Math.abs(sx2 - sx) + 2, 7); }
      } else if (n.k === "e" && n.beamFrom === undefined) {
        c.lineWidth = 2.4; c.beginPath(); c.moveTo(sx, sy1); c.quadraticCurveTo(sx + 14, sy1 + (up ? 18 : -18), sx + 10, sy1 + (up ? 34 : -34)); c.stroke();
      }
      c.restore();
      // lyric underlay
      const wi = s.notes.slice(0, n.i + 1).filter(q => q.beamFrom === undefined).length - 1;
      const w = n.beamFrom === undefined ? (P.words[wi] || "") : "";
      if (w) { c.save(); c.globalAlpha *= a; c.fillStyle = "rgba(43,34,25,.78)"; c.font = "italic 400 27px Serif"; c.textAlign = "center"; c.fillText(w, x, bot + 96); c.restore(); }
    });
    c.restore();
    // clef block on top of the scroll
    c.fillStyle = fade; c.fillRect(24, SY - 3 * GAP, 174, 3 * GAP + bot - SY + 112);
    c.strokeStyle = "rgba(43,34,25,.62)"; c.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(24, SY - 2 * GAP + i * GAP); c.lineTo(110, SY - 2 * GAP + i * GAP); c.stroke(); }
    c.lineWidth = 3; c.beginPath(); c.moveTo(26, SY - 2 * GAP); c.lineTo(26, SY + 2 * GAP); c.stroke();
    c.fillStyle = ink; c.font = "400 46px Serif"; c.textAlign = "center"; c.fillText("4", 70, SY - 4); c.fillText("4", 70, SY + 36);
    // amber playhead with a soft glow
    const pa = clamp((lt - 0.16) / 0.08);
    if (pa > 0) {
      const gl = c.createLinearGradient(PX - 30, 0, PX + 30, 0);
      gl.addColorStop(0, "rgba(255,154,60,0)"); gl.addColorStop(0.5, `rgba(255,154,60,${(0.18 * pa).toFixed(3)})`); gl.addColorStop(1, "rgba(255,154,60,0)");
      c.fillStyle = gl; c.fillRect(PX - 30, 64, 60, PH - 84);
      c.fillStyle = `rgba(255,154,60,${pa.toFixed(3)})`; c.fillRect(PX - 1.2, 66, 2.4, PH - 88);
      c.beginPath(); c.moveTo(PX - 8, 62); c.lineTo(PX + 8, 62); c.lineTo(PX, 72); c.closePath(); c.fill();
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  },
});
