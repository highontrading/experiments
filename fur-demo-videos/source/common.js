// shared bootstrap + helpers for all three films
(function () {
  const css = `
  @font-face{font-family:"Libre Baskerville";src:url("../fonts/LibreBaskerville[wght].ttf");font-weight:400 700;font-style:normal}
  @font-face{font-family:"Libre Baskerville";src:url("../fonts/LibreBaskerville-Italic[wght].ttf");font-weight:400 700;font-style:italic}
  @font-face{font-family:"Cormorant Garamond";src:url("../fonts/CormorantGaramond[wght].ttf");font-weight:300 700;font-style:normal}
  @font-face{font-family:"Cormorant Garamond";src:url("../fonts/CormorantGaramond-Italic[wght].ttf");font-weight:300 700;font-style:italic}
  @font-face{font-family:"Noto Serif Tibetan";src:url("../fonts/NotoSerifTibetan[wght].ttf");font-weight:100 900}
  html,body{margin:0;background:#000;overflow:hidden} canvas{display:block}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  window.boot = async (w, h, setup) => {
    E.init(w, h);
    const fams = ['400 20px "Libre Baskerville"', 'italic 400 20px "Libre Baskerville"', '500 20px "Cormorant Garamond"', 'italic 500 20px "Cormorant Garamond"', '400 20px "Noto Serif Tibetan"'];
    await Promise.all(fams.map((f) => document.fonts.load(f, 'Aaབཀྲ')));
    await document.fonts.ready;
    E.img = await E.loadImg('logo.png');
    if (setup) await setup();
    window.READY = true;
  };

  // small caps label
  window.label = (ctx, s, x, y, t, t0, o = {}) => E.rtext(ctx, s.toUpperCase(), x, y, t, t0, { size: 21, font: E.F.body, track: 7, color: o.color ?? E.C.goldSoft, ...o });

  // programme chapter title block (lower-left) + stat (lower-right)
  window.chapter = (ctx, t, t0, out, o) => {
    const W = E.W, H = E.H, dark = !!o.dark;
    const fg = dark ? E.C.maroon : '#FFF8EC', sub = dark ? '#5A4A48' : 'rgba(255,244,228,0.9)', acc = dark ? E.C.goldDeep : E.C.gold;
    if (!dark && o.scrim !== false) {
      const sg = ctx.createLinearGradient(0, H * 0.45, 0, H);
      sg.addColorStop(0, 'rgba(25,8,12,0)'); sg.addColorStop(1, `rgba(25,8,12,${0.7 * E.win(t, t0 - 0.8, out + 0.8, 0.8, 0.8)})`);
      ctx.fillStyle = sg; ctx.fillRect(0, H * 0.45, W, H * 0.55);
    }
    const X = 150, Y = H * 0.73;
    E.rtext(ctx, o.idx, X, Y - 118, t, t0, { size: 22, track: 6, color: acc, align: 'left', out, font: E.F.body });
    const lp = E.prog(t, t0 + 0.15, t0 + 1.1) * (1 - E.prog(t, out, out + 0.6));
    ctx.save(); ctx.strokeStyle = acc; ctx.lineWidth = 1.4; ctx.globalAlpha = lp; ctx.beginPath(); ctx.moveTo(X + 52, Y - 126); ctx.lineTo(X + 52 + 120 * E.outCubic(lp), Y - 126); ctx.stroke(); ctx.restore();
    E.rtext(ctx, o.title, X - 4, Y, t, t0 + 0.2, { size: o.titleSize ?? 112, font: E.F.disp, weight: 500, color: fg, align: 'left', out, shadow: dark ? 0 : 0.35 });
    E.rtext(ctx, o.sub, X, Y + 62, t, t0 + 0.55, { size: 28, font: E.F.body, italic: true, color: sub, align: 'left', out, shadow: dark ? 0 : 0.3 });
    if (o.stat) {
      E.rtext(ctx, o.stat, W - 150, Y - 6, t, t0 + 0.9, { size: o.statSize ?? 140, font: E.F.disp, weight: 500, color: acc, align: 'right', out, shadow: dark ? 0 : 0.3 });
      E.rtext(ctx, o.statLabel.toUpperCase(), W - 150, Y + 56, t, t0 + 1.1, { size: 19, track: 6, color: dark ? '#6A5A55' : 'rgba(255,240,220,0.85)', align: 'right', out });
    }
  };

  // ripple field (WISCOMP)
  window.ripples = (ctx, t, srcs, col, a = 1) => {
    ctx.save(); ctx.lineWidth = 1.3;
    srcs.forEach(([x, y, ph], k) => {
      for (let i = 0; i < 9; i++) {
        const r = ((t * 46 + i * 85 + ph * 60) % 765);
        const al = a * Math.pow(1 - r / 765, 1.6) * E.smooth(r / 60);
        ctx.strokeStyle = E.rgba(col, al * 0.75); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
      }
      const g = ctx.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, E.rgba('#FFE7A8', a * 0.9)); g.addColorStop(1, E.rgba('#FFE7A8', 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 6.283); ctx.fill();
    });
    ctx.restore();
  };

  // Nalanda-style arches line art
  window.archesSet = (cx, cy, n, aw, ah, gap) => {
    const set = []; const total = n * aw + (n - 1) * gap; let x = cx - total / 2;
    set.push([[cx - total / 2 - 60, cy + 24], [cx + total / 2 + 60, cy + 24]]);
    set.push([[cx - total / 2 - 30, cy + 44], [cx + total / 2 + 30, cy + 44]]);
    for (let i = 0; i < n; i++) {
      const l = x, r = x + aw, sp = cy - ah + aw / 2;
      set.push([[l, cy]].concat([[l, sp]]).concat(E.arcPts(l + aw / 2, sp, aw / 2, Math.PI, Math.PI * 2, 30)).concat([[r, cy]]));
      const l2 = l + 14, r2 = r - 14; const sp2 = sp + 6;
      set.push([[l2, cy]].concat([[l2, sp2]]).concat(E.arcPts(l + aw / 2, sp2, aw / 2 - 14, Math.PI, Math.PI * 2, 30)).concat([[r2, cy]]));
      // brick courses
      for (let b = 1; b < 5; b++) { const yy = cy - b * (ah - aw / 2) / 5; set.push([[l - gap / 2 + 4, yy], [l - 4, yy]]); }
      x += aw + gap;
    }
    return set;
  };

  // projector beam (Films)
  window.beam = (ctx, t, x0, y0, x1, y1, w1, a) => {
    const fl = 0.85 + 0.15 * E.noise1(t * 9, 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(14px)';
    for (let k = 0; k < 3; k++) {
      const ww = w1 * (1 - k * 0.25);
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, `rgba(255,236,190,${0.32 * a * fl})`); g.addColorStop(1, `rgba(255,214,150,${0.05 * a * fl})`);
      const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0);
      ctx.lineTo(x1 + Math.cos(ang) * ww, y1 + Math.sin(ang) * ww); ctx.lineTo(x1 - Math.cos(ang) * ww, y1 - Math.sin(ang) * ww); ctx.closePath(); ctx.fill();
    }
    ctx.filter = 'none'; const g = ctx.createRadialGradient(x0, y0, 0, x0, y0, 90); g.addColorStop(0, `rgba(255,248,225,${a})`); g.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x0, y0, 90, 0, 6.283); ctx.fill();
    ctx.restore();
  };

  // Shared end card
  window.endCard = (ctx, t, t0, o = {}) => {
    const W = E.W, H = E.H;
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.75);
    g.addColorStop(0, '#FFFBF4'); g.addColorStop(1, '#F3E3D3'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const R = Math.min(W, H) * (o.mandalaR ?? 0.62);
    ctx.save(); ctx.translate(W / 2, H * (o.my ?? 0.45)); ctx.rotate(t * 0.02); ctx.translate(-W / 2, -H * (o.my ?? 0.45));
    ctx.strokeStyle = E.rgba(E.C.goldDeep, 0.14); ctx.lineWidth = 1.2;
    E.drawSet(ctx, E.mandalaSet(W / 2, H * (o.my ?? 0.45), R, 24), E.prog(t, t0 - 1.5, t0 + 4), 0.6); ctx.restore();
    E.motes(ctx, t, { n: 40, seed: 31, col: E.C.goldDeep, a: 0.35, size: 0.9, speed: 0.6 });
  };
})();
