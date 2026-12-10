// Tip Jar: a smoked-glass card with a real glass jar springs in; brass coins drop in one after another, spinning,
// clinking and settling into a little pile while the serif total counts up.
FX.def("cs_tip-jar", {
  name: "Tip Jar", cat: "ui",
  desc: "A smoked-glass card with a lit glass jar springs in beside him; brass coins tumble in one after another, spinning, clinking and settling into a pile behind the glass while the serif total counts up.",
  use: "Tips, donations, support-the-creator asks, earnings and any 'it all adds up' moment.",
  needs: [],
  params: { currency: "$", label: "TIP JAR · THE STUDIO" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -18], ["coin", 0.32, -19, 0.3], ["coin", 0.41, -20, 0.35], ["coin", 0.48, -19, 0.3], ["coin", 0.55, -20, 0.35], ["coin", 0.62, -19, 0.3], ["coin", 0.69, -20, 0.35], ["coin", 0.75, -19, 0.3], ["coin", 0.82, -19, 0.35], ["coin", 0.9, -18, 0.3], ["pv-chime", 0.96, -21, 0.3], ["pv-reverse", 1.1, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:600px;top:400px;width:400px;height:560px;border-radius:30px;transform-origin:50% 100%;";
    card.innerHTML = `
      <div style="position:absolute;left:30px;top:26px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap">${P.label}</div>
      <div style="position:absolute;left:30px;top:418px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">TOTAL</div>
      <div class="tot" style="position:absolute;left:28px;top:446px;font:400 92px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;font-variant-numeric:tabular-nums"></div>
      <div class="add" style="position:absolute;right:30px;top:470px;font:500 28px var(--mono);letter-spacing:.06em;color:#F06A40"></div>`;
    const cv = el("canvas", "", card); cv.width = 400; cv.height = 520; cv.style.top = "-120px";
    return { card, cv, g: cv.getContext("2d"), tot: card.querySelector(".tot"), add: card.querySelector(".add") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const live = lt < d + 0.08; vis(s.card, live);
    if (!live) return;
    const sp = spring(lt, 0.6, 16), out = ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.card, clamp(lt / 0.07) * (1 - out), 0, `translateY(${((1 - sp) * 80 + out * 50).toFixed(1)}px) scale(${(0.92 + 0.08 * sp - out * 0.04).toFixed(4)})`);
    const g = s.g; g.clearRect(0, 0, 400, 520);
    // jar geometry (canvas coords; canvas top = card top - 120)
    const cx = 200, top = 210, bot = 500, rw = 112, ry = 18, body = rw + 6;
    // back of the jar
    g.save();
    g.beginPath(); g.ellipse(cx, bot, body, ry + 4, 0, 0, Math.PI * 2); g.fillStyle = "rgba(10,5,2,.45)"; g.filter = "blur(6px)"; g.fill(); g.filter = "none";
    const back = g.createLinearGradient(cx - body, 0, cx + body, 0);
    back.addColorStop(0, "rgba(255,240,220,.10)"); back.addColorStop(0.5, "rgba(255,240,220,.03)"); back.addColorStop(1, "rgba(255,240,220,.12)");
    g.fillStyle = back; g.beginPath(); g.moveTo(cx - rw, top); g.lineTo(cx - body, top + 30); g.lineTo(cx - body, bot); g.ellipse(cx, bot, body, ry, 0, Math.PI, 0, true);
    g.lineTo(cx + body, top + 30); g.lineTo(cx + rw, top); g.closePath(); g.fill();
    g.restore();
    // coins: [release, x, rest y, value, spin speed]
    const C = [[0.03, 170, 478, 2, 17], [0.12, 228, 476, 1, 21], [0.19, 140, 472, 5, 15], [0.26, 262, 470, 0.5, 23], [0.33, 200, 466, 2, 19], [0.4, 160, 458, 1, 16], [0.47, 236, 456, 2, 18], [0.54, 196, 448, 5, 20], [0.62, 214, 440, 1, 14]];
    const G = 12000, Y0 = -30;
    let total = 0, last = null;
    C.forEach(([tr, x, yr, val, w], i) => {
      const t = lt - tr; if (t < 0) return;
      const tf = Math.sqrt(2 * (yr - Y0) / G);
      let y, flat, alpha = 1;
      if (t < tf) { y = Y0 + 0.5 * G * t * t; flat = Math.abs(Math.cos(t * w)); }
      else { const tb = t - tf; const bh = tb < 0.12 ? Math.sin(tb / 0.12 * Math.PI) * 16 : 0; y = yr - bh; flat = lerp(Math.abs(Math.cos(tf * w)), 0.32, clamp(tb / 0.1));
        total += val; if (!last || tr > last.tr) last = { tr, val, tb }; }
      const xx = x + Math.sin(i * 2.1) * 10 * clamp(1 - t / tf);
      const rx = 26, r2 = Math.max(3, rx * Math.max(flat, 0.08));
      g.save(); g.globalAlpha = alpha;
      // edge (thickness)
      g.fillStyle = "#7A5526"; g.beginPath(); g.ellipse(xx, y + 4, rx, r2, 0, 0, Math.PI * 2); g.fill();
      const face = g.createLinearGradient(xx - rx, y - r2, xx + rx, y + r2);
      face.addColorStop(0, "#9C7238"); face.addColorStop(0.45, "#E3C08A"); face.addColorStop(0.7, "#FFF0D2"); face.addColorStop(1, "#B98B4E");
      g.fillStyle = face; g.beginPath(); g.ellipse(xx, y, rx, r2, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(110,75,30,.7)"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(xx, y, rx * 0.74, r2 * 0.74, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    });
    // front glass: rim, body edges and window-side highlight
    g.save();
    g.strokeStyle = "rgba(255,244,228,.55)"; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(cx, top, rw, ry * 0.8, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,244,228,.3)"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(cx, top + 8, rw - 2, ry * 0.8, 0, 0.1, Math.PI - 0.1); g.stroke();
    g.strokeStyle = "rgba(255,244,228,.4)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - rw + 2, top + 10); g.quadraticCurveTo(cx - body, top + 20, cx - body, top + 40); g.lineTo(cx - body, bot); g.stroke();
    g.beginPath(); g.moveTo(cx + rw - 2, top + 10); g.quadraticCurveTo(cx + body, top + 20, cx + body, top + 40); g.lineTo(cx + body, bot); g.stroke();
    g.beginPath(); g.ellipse(cx, bot, body, ry, 0, 0, Math.PI); g.stroke();
    const hl = g.createLinearGradient(cx + body - 40, 0, cx + body - 8, 0);
    hl.addColorStop(0, "rgba(255,248,236,0)"); hl.addColorStop(0.6, "rgba(255,248,236,.45)"); hl.addColorStop(1, "rgba(255,248,236,0)");
    g.fillStyle = hl; g.fillRect(cx + body - 40, top + 44, 32, bot - top - 64);
    g.fillStyle = "rgba(255,248,236,.18)"; g.fillRect(cx - body + 12, top + 60, 8, bot - top - 110);
    // paper tag on string
    g.strokeStyle = "rgba(200,167,122,.8)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - rw + 6, top + 26); g.quadraticCurveTo(cx - 70, top + 70, cx - 52, top + 96); g.stroke();
    g.translate(cx - 52, top + 96); g.rotate(-0.12 + Math.sin(lt * 4) * 0.03);
    g.shadowColor = "rgba(24,12,4,.45)"; g.shadowBlur = 8; g.shadowOffsetX = -3; g.shadowOffsetY = 4;
    g.fillStyle = "#F4EBDD"; g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.lineTo(34, 54); g.lineTo(-34, 54); g.closePath(); g.fill();
    g.shadowColor = "transparent"; g.fillStyle = "#2A1D13"; g.font = "italic 400 34px Serif"; g.textAlign = "center"; g.fillText("tips", 0, 38);
    g.restore();
    // total counts up toward each landed coin
    let shown = total;
    if (last && last.tb < 0.16) shown = total - last.val * (1 - oCubic(last.tb / 0.16));
    txt(s.tot, P.currency + shown.toFixed(2));
    if (last) { txt(s.add, `+${P.currency}${last.val.toFixed(2)}`); const a = spring(last.tb, 0.5, 20); fx(s.add, clamp(a) * (1 - clamp((last.tb - 0.3) / 0.2)), 0, `translateY(${((1 - a) * 12).toFixed(1)}px)`); }
    else fx(s.add, 0);
  },
});
