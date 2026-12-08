// Steam Rise: words curl up out from behind his head like steam off a cup of tea, wavering, softening and drifting away.
VFX.style({
  id: "lr-steam-rise", name: "Steam Rise", bg: "living-room", family: "person",
  fonts: ["Cormorant Garamond"],
  desc: "Each word rises from behind his head like steam off a hot drink, letters wavering on their own currents, then softening and drifting up the wall.",
  use: "Thoughts, daydreams, morning-coffee musings and slow, cosy voiceovers.",
  needs: ["cut"],
  render(c, S) {
    const out = LR.out(S);
    const H = S.head;
    const ox = H.cx, oy = H.y0 + H.h * 0.35;
    const size = 92;
    const life = 1.7;
    S.words.forEach((w, i) => {
      const age = S.lt - w.t0 + 0.12;
      if (age <= 0 || age > life) return;
      const t = age / life;
      const rise = U.outCubic(Math.min(1, age / 0.6)) * 230 + age * 110;
      const side = (i % 2 ? 1 : -1) * (40 + U.hash(i * 3.3) * 60);
      const x = ox + side * U.smooth(0, 0.5, t) + Math.sin(age * 2.2 + i) * 22;
      const y = oy - rise;
      const a = U.smooth(0, 0.12, t) * (1 - U.smooth(0.55, 1, t)) * out;
      c.save(); c.font = U.font(size, "Cormorant Garamond", w.emph ? 700 : 600, "italic");
      c.textBaseline = "alphabetic";
      const label = w.w; const tw = c.measureText(label).width;
      let lx = x - tw / 2;
      const blur = U.smooth(0.45, 1, t) * 8 + (1 - U.smooth(0, 0.15, t)) * 6;
      if (blur > 0.3) c.filter = `blur(${blur.toFixed(1)}px)`;
      c.globalAlpha = a;
      LR.shadow(c, 26, 0.55, 0, "30,16,6");
      for (let j = 0; j < label.length; j++) {
        const ch = label[j], cw = c.measureText(ch).width;
        const wv = Math.sin(age * 4 + j * 0.9 + i) * (4 + t * 14);
        c.fillStyle = w.emph ? "#ffd59a" : "#fff7ec";
        c.fillText(ch, lx, y + wv);
        lx += cw;
      }
      c.restore();
    });
    // faint wisps behind the head
    c.save(); c.globalCompositeOperation = "screen";
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = `rgba(255,240,220,${0.07 * out})`; c.lineWidth = 18 - k * 4; c.filter = "blur(8px)";
      c.beginPath();
      for (let s = 0; s <= 20; s++) { const yy = oy - s * 22, xx = ox + Math.sin(S.t * 1.3 + s * 0.4 + k * 2) * (10 + s * 2.2) + (k - 1) * 30; s ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
    }
    c.restore();
    S.person(c);
  },
});
