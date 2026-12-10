// Tarot Card: the shot pulls back and becomes a tarot card lying on an oxblood table: ivory card stock, gilt rules,
// a numeral at the top, a title banner at the bottom, and engraved rays turning slowly behind him.
FX.def("rd_tarot-card", {
  name: "Tarot Card", cat: "frame",
  desc: "The shot pulls back into a tarot card on a dark oxblood table: ivory card stock with gilt rules, a Roman numeral above, a title banner below, and fine engraved rays slowly turning behind him, finished by a foil glint.",
  use: "Destiny, archetype and 'which one are you' moments: introduces a person as a character with one title.",
  needs: ["cut", "head"],
  params: { numeral: "I", title: "The Magician" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-glass", 0.18, -18], ["pv-shimmer", 0.32, -20], ["pv-chime", 0.62, -21], ["pv-reverse", 0.92, -20]],
  setup(L) {
    const P = this.params;
    // card in world coordinates: the whole frame, inset; the camera shrinks the world to card size
    const X0 = 10, Y0 = 14, CW = 1060, CH = 1898;
    const card = el("div", "abs", L.IF);
    card.style.cssText = `left:${X0}px;top:${Y0}px;width:${CW}px;height:${CH}px;border-radius:34px;`;
    const table = el("div", "abs", card);   // the table surface: a huge spread shadow outside the card
    table.style.cssText = "inset:0;border-radius:34px;box-shadow:0 0 0 2600px #1B0509;";
    const drop = el("div", "abs", card);
    drop.style.cssText = "inset:0;border-radius:34px;box-shadow:0 60px 120px rgba(0,0,0,.65),0 16px 40px rgba(20,0,4,.6);";
    const stock = el("div", "abs", card);   // ivory card stock border
    stock.style.cssText = "inset:0;border-radius:34px;border:30px solid #EFE8DA;box-shadow:inset 0 0 0 1px rgba(11,7,8,.25);";
    const gilt = el("div", "abs", card);
    gilt.style.cssText = "left:44px;top:44px;right:44px;bottom:44px;border:3px solid #C9A46A;border-radius:14px;box-shadow:inset 0 0 0 9px rgba(0,0,0,0),inset 0 0 0 10px rgba(201,164,106,.7);";
    const star = (x, y, r) => `<svg width="${r * 2}" height="${r * 2}" viewBox="-10 -10 20 20" style="position:absolute;left:${x - r}px;top:${y - r}px"><path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2Z" fill="#E6CF9F"/></svg>`;
    const corners = el("div", "abs", card);
    corners.style.cssText = "inset:0;";
    corners.innerHTML = star(78, 78, 16) + star(CW - 78, 78, 16) + star(78, CH - 78, 16) + star(CW - 78, CH - 78, 16);
    // numeral plate (top) and title banner (bottom), ivory stock with ink type
    const top = el("div", "abs", card);
    top.style.cssText = "left:50%;top:22px;width:220px;height:118px;margin-left:-110px;border-radius:0 0 110px 110px;background:#EFE8DA;display:flex;align-items:center;justify-content:center;" +
      `font:400 84px/1 var(--serif);color:#0B0708;box-shadow:0 10px 30px rgba(20,0,4,.35);`;
    top.innerHTML = `<span style="margin-top:-8px">${P.numeral}</span>`;
    const ban = el("div", "abs", card);
    ban.style.cssText = `left:30px;right:30px;bottom:30px;height:176px;background:#EFE8DA;border-top:3px solid #C9A46A;overflow:hidden;`;
    ban.innerHTML = `<div class="tt" style="position:absolute;left:0;right:0;top:34px;text-align:center;font:400 92px/1 var(--serif);color:#0B0708;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap">${P.title}</div>
      <div style="position:absolute;left:50%;top:140px;width:160px;margin-left:-80px;height:2px;background:#C9A46A"></div>
      <div class="gl" style="position:absolute;top:-40px;width:180px;height:260px;background:linear-gradient(90deg,rgba(255,250,235,0),rgba(255,246,222,.85),rgba(255,250,235,0));transform:skewX(-20deg);mix-blend-mode:screen"></div>`;
    return { card, top, ban, tt: ban.querySelector(".tt"), gl: ban.querySelector(".gl"), corners };
  },
  frame(k, L, s) {
    L.cut(true);
    const S = 0.66, OX = 540, OY = 990;
    const zin = oExpo(clamp(k.lt / 0.42)), zout = ioCubic(clamp((k.t - (k.t1 - 0.3)) / 0.3));
    const z = zin * (1 - zout);
    const sc = lerp(1, S, z);
    const settle = (1 - spring(k.lt, 0.55, 11)) * -3;   // the card lands with a small rotation
    L.cam({ s: sc, ox: OX, oy: OY, r: settle * (1 - zout) });
    const a = Math.min(oCubic(clamp(k.lt / 0.22)), 1 - iCubic(clamp((k.t - (k.t1 - 0.22)) / 0.2)));
    fx(s.card, a, 0);
    // plate and banner slide in from the card edges
    const tp = clamp((k.lt - 0.14) / 0.34), bp = clamp((k.lt - 0.2) / 0.36);
    s.top.style.transform = `translateY(${((1 - oExpo(tp)) * -140).toFixed(1)}px)`;
    s.ban.style.transform = `translateY(${((1 - oExpo(bp)) * 210).toFixed(1)}px)`;
    s.tt.style.letterSpacing = `${lerp(0.02, 0.1, ioSine(k.p)).toFixed(4)}em`;
    const gp = clamp((k.lt - 0.6) / 0.4);
    s.gl.style.left = `${lerp(-260, 1100, ioCubic(gp)).toFixed(1)}px`;
    s.gl.style.opacity = (gp > 0 && gp < 1 ? 1 : 0).toFixed(2);
    s.corners.style.opacity = oCubic(clamp((k.lt - 0.3) / 0.3)).toFixed(3);
    // engraved rays behind him (world space, behind the cut-out)
    const g = L.cb, [hx, ht, hw, hc] = k.head, cx = hx, cy = (ht + hc) / 2;
    const ra = oCubic(clamp((k.lt - 0.12) / 0.4)) * a;
    if (ra > 0.003) {
      g.save(); g.translate(cx, cy); g.rotate(k.lt * 0.12 + 0.2);
      const N = 64;
      for (let i = 0; i < N; i++) {
        const an = (i / N) * Math.PI * 2, long = i % 2 === 0;
        const r1 = 210, r2 = (long ? 1500 : 760) * oExpo(clamp((k.lt - 0.1 - (i % 8) * 0.012) / 0.5));
        g.strokeStyle = `rgba(242,237,227,${(long ? 0.2 : 0.12) * ra})`; g.lineWidth = long ? 2 : 1.4;
        g.beginPath(); g.moveTo(Math.cos(an) * r1, Math.sin(an) * r1); g.lineTo(Math.cos(an) * r2, Math.sin(an) * r2); g.stroke();
      }
      g.rotate(-(k.lt * 0.12 + 0.2));
      g.strokeStyle = `rgba(230,207,159,${0.55 * ra})`; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, 190, 0, Math.PI * 2 * oCubic(clamp((k.lt - 0.15) / 0.45))); g.stroke();
      g.strokeStyle = `rgba(242,237,227,${0.22 * ra})`; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 0, 206, 0, Math.PI * 2); g.stroke();
      g.restore();
      // a few engraved stars on the wall
      const r = rng(55);
      for (let i = 0; i < 14; i++) {
        const x = 60 + r() * 960, y = 160 + r() * 1300, sz = 6 + r() * 10, ph = r() * 6.28;
        if (Math.abs(x - cx) < 330 && y > 300) continue;
        const tw = 0.55 + 0.45 * Math.sin(k.lt * 7 + ph);
        g.save(); g.translate(x, y); g.fillStyle = `rgba(242,237,227,${0.6 * ra * tw})`;
        g.beginPath(); g.moveTo(0, -sz); g.lineTo(sz * 0.2, -sz * 0.2); g.lineTo(sz, 0); g.lineTo(sz * 0.2, sz * 0.2); g.lineTo(0, sz);
        g.lineTo(-sz * 0.2, sz * 0.2); g.lineTo(-sz, 0); g.lineTo(-sz * 0.2, -sz * 0.2); g.closePath(); g.fill(); g.restore();
      }
    }
    L.video({ filter: `contrast(${(1 + 0.06 * a).toFixed(3)})` });
  },
});
