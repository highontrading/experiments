// Lace Frame: a cream lace border (scallops, cut-work flowers, tulle mesh, eyelets) grows in from the corners around the frame.
FX.def("pk_lace-frame", {
  name: "Lace Frame", cat: "frame",
  desc: "Cream lace medallions bloom in the four corners and a scalloped lace border with cut-work flowers, tulle mesh and eyelet holes stitches itself along every edge, lifted off the pink by a soft claret shadow and a champagne hairline, then lifts away.",
  use: "Romantic, bridal, vintage and soft-luxury moments: whenever the whole frame should feel trimmed and precious.",
  needs: [],
  params: { tag: "CALAIS LACE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -19], ["pv-pop", 0.04, -22, -0.5], ["pv-pop2", 0.07, -22, 0.5], ["paper", 0.14, -21], ["pv-glow", 0.3, -21], ["pv-chime", 0.56, -22], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const CREAM = "#FFF7F0", H = 132, P = 96;
    const strip = (len) => {
      const c = document.createElement("canvas"); c.width = len; c.height = H;
      const g = c.getContext("2d");
      g.fillStyle = CREAM; g.strokeStyle = CREAM;
      // tulle mesh
      g.save(); g.beginPath(); g.rect(0, 88, len, 30); g.clip(); g.lineWidth = 1.7;
      for (let x = -40; x < len + 40; x += 13) { g.beginPath(); g.moveTo(x, 88); g.lineTo(x + 30, 118); g.stroke(); g.beginPath(); g.moveTo(x + 30, 88); g.lineTo(x, 118); g.stroke(); }
      g.restore();
      // inner braid band
      g.fillRect(0, 116, len, 16);
      g.fillRect(0, 86, len, 4);
      // scallop medallions + picots
      for (let x0 = -P; x0 < len + P; x0 += P) {
        const cx = x0 + P / 2;
        g.beginPath(); g.arc(cx, 50, 46, 0, Math.PI * 2); g.fill();
        for (let a = 200; a <= 340; a += 14) { const r = a * Math.PI / 180; g.beginPath(); g.arc(cx + Math.cos(r) * 50, 50 + Math.sin(r) * 50, 3.2, 0, Math.PI * 2); g.fill(); }
        // little connector between scallops
        g.beginPath(); g.arc(x0 + P, 70, 7, 0, Math.PI * 2); g.fill();
      }
      // cut-work: holes punched through the medallions
      g.globalCompositeOperation = "destination-out";
      for (let x0 = -P; x0 < len + P; x0 += P) {
        const cx = x0 + P / 2, cy = 50;
        g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 39, 0, Math.PI * 2); g.stroke();      // outline ring
        for (let i = 0; i < 6; i++) {                                                     // six petals
          const a = i / 6 * Math.PI * 2 - Math.PI / 2;
          g.save(); g.translate(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19); g.rotate(a + Math.PI / 2);
          g.beginPath(); g.ellipse(0, 0, 6.5, 12, 0, 0, Math.PI * 2); g.fill(); g.restore();
        }
        g.beginPath(); g.arc(cx, cy, 5.5, 0, Math.PI * 2); g.fill();                     // centre eyelet
        for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * 33, cy + Math.sin(a) * 33, 2.2, 0, Math.PI * 2); g.fill(); }
      }
      for (let x = 8; x < len; x += 17) { g.beginPath(); g.arc(x, 124, 3.3, 0, Math.PI * 2); g.fill(); }  // eyelet row
      g.globalCompositeOperation = "source-over";
      // fine embroidered stitch line inside the braid
      g.strokeStyle = "rgba(201,112,127,.45)"; g.lineWidth = 1; g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(0, 117.5); g.lineTo(len, 117.5); g.stroke(); g.setLineDash([]);
      // flip: straight braid on the frame edge, scallops facing into the picture
      const f = document.createElement("canvas"); f.width = len; f.height = H;
      const fg = f.getContext("2d"); fg.translate(0, H); fg.scale(1, -1); fg.drawImage(c, 0, 0);
      return f;
    };
    // corner medallion: a small doily
    const medal = (() => {
      const R = 120, c = document.createElement("canvas"); c.width = c.height = R * 2 + 20; const g = c.getContext("2d");
      const o = R + 10; g.translate(o, o); g.fillStyle = CREAM;
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18), 19, 0, Math.PI * 2); g.fill(); }
      g.beginPath(); g.arc(0, 0, R - 18, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 36; i++) { const a = (i + 0.5) / 36 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * (R + 1), Math.sin(a) * (R + 1), 3, 0, Math.PI * 2); g.fill(); }
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18), 7, 0, Math.PI * 2); g.fill(); }
      g.lineWidth = 3; [R - 40, 58, 30].forEach(r => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -44, 9, 13, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
      for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 70, Math.sin(a) * 70, 3, 0, Math.PI * 2); g.fill(); }
      g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 19, Math.sin(a) * 19, 4, 0, Math.PI * 2); g.fill(); }
      return c;
    })();
    const sH = strip(1080), sV = strip(1920);
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    // champagne hairline sits behind him (IB + cut), so he stands inside the frame
    const hair = el("div", "abs", L.IB);
    hair.style.cssText = "left:150px;top:150px;width:780px;height:1620px;border:2px solid #E2C18A;box-shadow:inset 0 0 0 10px transparent, inset 0 0 0 11px rgba(184,137,74,.55);";
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:178px;top:1536px;font:500 21px var(--mono);letter-spacing:.22em;color:var(--ink);white-space:nowrap;";
    tag.innerHTML = `<span class="dot" style="width:9px;height:9px;margin-right:12px;vertical-align:2px;box-shadow:none"></span>${this.params.tag}`;
    return { sH, sV, medal, cv, ctx: cv.getContext("2d"), tag, hair };
  },
  frame(k, L, s) {
    const lt = k.lt, g = s.ctx, Hb = 132;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const ex = k.out(0.2, iCubic);
    const grow = oCubic(clamp((lt - 0.08) / 0.5));        // edges stitch from the corners to the middles
    const slide = (1 - oExpo(clamp((lt - 0.05) / 0.4))) * 60 + ex * 70;
    g.globalAlpha = 1 - ex;
    g.save();
    g.shadowColor = "rgba(110,26,49,.34)"; g.shadowBlur = 12; g.shadowOffsetY = 5;
    // [strip, rotation, tx, ty, length, outward normal]
    const sides = [
      [s.sH, 0, 0, 0, 1080, [0, -1]],
      [s.sH, Math.PI, 1080, 1920, 1080, [0, 1]],
      [s.sV, -Math.PI / 2, 0, 1920, 1920, [-1, 0]],
      [s.sV, Math.PI / 2, 1080, 0, 1920, [1, 0]],
    ];
    sides.forEach(([img, rot, tx, ty, len, nv]) => {
      g.save();
      g.translate(tx + nv[0] * slide, ty + nv[1] * slide); g.rotate(rot);
      const half = len / 2, vis = 120 + (half - 120) * grow;
      g.beginPath(); g.rect(0, 0, vis, Hb); g.rect(len - vis, 0, vis, Hb); g.clip();
      g.drawImage(img, 0, 0, len, Hb, 0, 0, len, Hb);
      g.restore();
    });
    // corner medallions spring in first
    const M = s.medal, mr = M.width / 2;
    [[64, 64], [1016, 64], [64, 1856], [1016, 1856]].forEach(([x, y], i) => {
      const sp = spring(lt - i * 0.03, 0.55, 15);
      if (sp <= 0.001) return;
      g.save(); g.translate(x + (x < 540 ? -1 : 1) * slide * 0.7, y + (y < 960 ? -1 : 1) * slide * 0.7);
      g.rotate((1 - sp) * -1.2 + lt * 0.25); g.scale(sp, sp);
      g.drawImage(M, -mr, -mr); g.restore();
    });
    g.restore();
    // champagne hairline just inside the lace
    const hl = oCubic(clamp((lt - 0.3) / 0.35)) * (1 - ex);
    L.cut(true);
    s.hair.style.opacity = hl.toFixed(3);
    g.globalAlpha = 1;
    const ta = clamp((lt - 0.4) / 0.3);
    fx(s.tag, oCubic(ta) * (1 - ex), (1 - ta) * 5, `translateY(${((1 - oExpo(ta)) * 16).toFixed(1)}px)`);
  },
});
