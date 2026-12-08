// Wheat Paste: fly-posters slapped onto the wall around him, wet glue sheen, wrinkles, torn old layers.
VFX.style({
  id: "prr-wheatpaste", name: "Wheat Paste", bg: "rouge-red", family: "layout", collection: "poster",
  fonts: ["Anton", "Inter"],
  desc: "The line is split over four fly-posters that slap onto the wall around him one after another, wet with paste, wrinkled and layered over torn scraps, until the wall is a finished street poster.",
  use: "Announcements, drops and event promos that should feel pasted up overnight.",
  needs: ["cut"], assets: PRR.ALL,
  render(c, S) {
    const K = PRR.C, lt = S.lt;
    const fontFn = s => U.font(s, "Anton", 400);
    const words = PRR.up(S.words);
    const n = Math.min(4, words.length);
    const groups = PRR.split(words, n);
    const hx0 = S.head.x0, hx1 = S.head.x1, by = S.head.y1 + 70;
    // sheet slots: two above the shoulders flanking the head, two tall ones beside the body
    const slots = [
      { x: 40, y: 250, w: Math.max(380, hx0 + 70 - 40), h: Math.max(300, by - 250), r: -0.035 },
      { x: hx1 - 60, y: 290, w: Math.max(380, 1040 - (hx1 - 60)), h: Math.max(300, by - 290), r: 0.03 },
      { x: 26, y: by + 10, w: Math.max(250, S.body.x0 + 40 - 26), h: 520, r: 0.025 },
      { x: S.body.x1 - 40, y: by + 40, w: Math.max(250, 1054 - (S.body.x1 - 40)), h: 520, r: -0.03 },
    ];
    const colors = [[K.bone, K.ink], [K.acid, K.ink], [K.ink, K.bone], [K.bone, K.tomato]];
    const L = U.layer("prr-wp"), g = L.c;
    // old torn scraps underneath
    for (let i = 0; i < 6; i++) {
      g.save(); g.globalAlpha = 0.5; g.translate(80 + i * 190, 300 + U.hash(i * 3 + 1) * 900); g.rotate((U.hash(i * 7) - 0.5) * 0.4);
      PRR.sheet(g, S, -110, -150, 220, 300, { seed: i + 40, color: "#c9b48f", jag: 10, shadow: 0.15, wrinkle: 0.9 });
      g.restore();
    }
    groups.forEach((grp, gi) => {
      const sl = slots[gi], t0 = grp[0].t0, kk = U.inv(t0 - 0.08, t0 + 0.1, lt);
      if (kk <= 0) return;
      const [paper, ink] = colors[(gi + S.seed) % 4];
      const pad = 30, fb = PRR.fitBox(c, grp, sl.w - pad * 2, sl.h - pad * 2 - 40, fontFn, 230, 1.08, 40, 0.22);
      const slap = 1 + 0.07 * (1 - U.outCubic(kk));
      g.save(); g.translate(sl.x + sl.w / 2, sl.y + sl.h / 2); g.rotate(sl.r); g.scale(slap, slap); g.translate(-sl.w / 2, -sl.h / 2);
      PRR.sheet(g, S, 0, 0, sl.w, sl.h, { seed: gi + 3 + S.seed * 5, color: paper, jag: 3, wrinkle: 0.75, shadow: 0.4 });
      g.fillStyle = ink; g.font = U.font(17, "Inter", 800); g.letterSpacing = "4px";
      g.fillText(`NO.${String(gi + 1).padStart(2, "0")}`, pad, pad + 10); g.textAlign = "right"; g.fillText("POST NO BILLS", sl.w - pad, sl.h - pad + 6); g.textAlign = "left"; g.letterSpacing = "0px";
      g.font = fontFn(fb.size);
      const blockH = fb.asc + (fb.lines.length - 1) * fb.lh, yy = (sl.h - blockH) / 2 + fb.asc;
      fb.lines.forEach((ln, li) => ln.words.forEach(w => {
        if (!PRR.on(w, lt)) return;
        g.globalAlpha = U.clamp(PRR.k(w, lt, 0.08) * 1.3);
        g.fillText(w.w, pad + w.x, yy + li * fb.lh);
      }));
      g.globalAlpha = 1;
      const wet = 1 - U.inv(t0, t0 + 1.5, lt);
      if (wet > 0) { const gr = g.createLinearGradient(0, 0, sl.w, sl.h); gr.addColorStop(0.25, "rgba(255,255,255,0)"); gr.addColorStop(0.45, `rgba(255,255,255,${0.3 * wet})`); gr.addColorStop(0.6, "rgba(255,255,255,0)"); g.globalCompositeOperation = "source-atop"; g.fillStyle = gr; g.fillRect(0, 0, sl.w, sl.h); }
      g.restore();
    });
    PRR.erode(g, S, 77, 1, 0.6, 0.3);
    PRR.light(g, S, 0.35);
    PRR.personShadow(g, S, 30, 16, 20, 0.5);
    c.save(); c.globalAlpha = PRR.out(S); c.drawImage(L.cv, 0, 0); c.restore();
    S.person(c);
    PRR.grain(c, S, 0.22);
  },
});
