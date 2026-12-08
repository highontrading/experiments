// Tear Tabs: a photocopied street flyer taped up in front, headline printed on it, phone tabs that get torn off.
VFX.style({
  id: "prr-tear-tabs", name: "Tear Tabs", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Archivo Black", "Inter", "Caveat"],
  desc: "A white street flyer is taped up over the lower frame with a fringe of tear-off tabs; the line prints as its headline word by word, and when the line ends one of the tabs rips off and falls away.",
  use: "Offers, invites, 'link in bio' style lines and community call-outs.",
  needs: [], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt, out = PRR.out(S);
    const fw = 860, tabH = 190;
    const top = Math.max(S.head.y1 + 330, 860) + (1 - U.outBack(U.inv(0, 0.4, lt), 1.3)) * 1000;
    const fh = 1500 - top - tabH + 120;
    const x0 = 540 - fw / 2;
    c.save(); c.globalAlpha = out; c.translate(540, top); c.rotate(-0.02); c.translate(-540, -top);
    PRR.sheet(c, S, x0, top, fw, fh, { seed: 21, color: "#f8f6f0", jag: 1.5, wrinkle: 0.4, shadow: 0.5, sides: [1, 1, 0, 1] });
    // tabs
    const nT = 8, tw = fw / nT, lastWord = S.words[S.words.length - 1];
    const ripT = lastWord ? lastWord.t1 + 0.1 : 99;
    for (let i = 0; i < nT; i++) {
      if (i === 2) continue;                      // one already taken
      let dy = 0, rot = 0, a = 1;
      if (i === 5) { const p = U.inv(ripT, ripT + 0.7, lt); dy = U.inCubic(p) * 900; rot = p * 0.8; a = 1 - U.smooth(0.7, 1, p); }
      c.save(); c.globalAlpha = out * a; c.translate(x0 + i * tw + tw / 2, top + fh + dy); c.rotate(rot + (U.hash(i) - 0.5) * 0.03);
      c.shadowColor = "rgba(0,0,0,0.35)"; c.shadowBlur = 10; c.shadowOffsetY = 6;
      c.fillStyle = "#f8f6f0"; PRR.tornPath(c, -tw / 2 + 3, -2, tw - 6, tabH, i + 50, 1.2, 8, [0, 0, 1, 0]); c.fill(); c.shadowColor = "transparent";
      c.rotate(Math.PI / 2); c.fillStyle = "#222"; c.font = U.font(19, "Inter", 700); c.fillText("SAY IT LOUDER · 07", 16, 7);
      c.restore();
    }
    // perforation
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.setLineDash([5, 6]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 + 10, top + fh); c.lineTo(x0 + fw - 10, top + fh); c.stroke();
    for (let i = 1; i < nT; i++) { c.beginPath(); c.moveTo(x0 + i * tw, top + fh); c.lineTo(x0 + i * tw, top + fh + tabH - 10); c.stroke(); }
    c.setLineDash([]);
    // headline
    c.fillStyle = K.ink; c.font = U.font(36, "Caveat", 700); c.fillText("hey you —", x0 + 44, top + 62);
    const fontFn = s => U.font(s, "Archivo Black", 400);
    const fb = PRR.fitBox(c, PRR.up(S.words), fw - 88, fh - 120, fontFn, 140, 1.02, 30, 0.2);
    c.font = fontFn(fb.size);
    const y0 = top + 90 + fb.asc;
    fb.lines.forEach((ln, li) => ln.words.forEach(w => {
      if (!PRR.on(w, lt)) return;
      c.globalAlpha = out * U.clamp(PRR.k(w, lt, 0.08) * 1.4);
      c.fillStyle = w.emph ? K.red : K.ink; c.fillText(w.w, x0 + 44 + w.x, y0 + li * fb.lh);
    }));
    c.globalAlpha = out;
    // tape
    [[x0 + 30, top + 6, -0.5], [x0 + fw - 30, top + 6, 0.45]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = "rgba(240,236,220,0.8)"; c.fillRect(-60, -18, 120, 36); c.restore(); });
    c.restore();
    PRR.grain(c, S, 0.22);
  },
});
