// Halo: a thin ivory halo descends and settles above his head with a soft float, a champagne highlight travels round it and a warm bloom wakes on the wall behind him.
FX.def("rd_halo", {
  name: "Halo", cat: "decor",
  desc: "A fine ivory halo floats down and settles just above his head, a quiet ring of light pulses out as it lands, a champagne highlight glides around the band and a warm bloom opens on the wall behind him.",
  use: "Saintly, 'innocent', clean-girl or angel jokes, and any wholesome beat: a halo that looks like a fashion film, not a sticker.",
  needs: ["cut", "head"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18], ["pv-chime", 0.22, -18], ["pv-shimmer", 0.3, -22], ["pv-pad", 0.05, -25], ["pv-reverse", 0.98, -24]],
  setup(L) {
    const bloom = el("div", "abs", L.IB);
    bloom.style.cssText = "left:-300px;top:-300px;width:600px;height:600px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,206,.34),rgba(255,214,196,.12) 45%,rgba(255,214,196,0) 100%);mix-blend-mode:screen;";
    const R = rng(515), motes = [...Array(5)].map(() => ({ a: Math.PI * (0.15 + R() * 0.7), r: 1, v: 26 + R() * 40, d: R() * 0.3, s: 2 + R() * 2.2 }));
    return { bloom, motes };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");   // the halo owns the space above his head
    const [hx, ht, hw] = k.head;
    const g = L.cf;
    const ex = k.out(0.24, iCubic);
    // descent with a soft spring, then a slow float
    const a = spring(k.lt, 0.62, 10);
    const bob = Math.sin(k.lt * 5.2) * 3 * clamp((k.lt - 0.35) / 0.3);
    const cx = hx + 4, cy = ht - 24 - (1 - a) * 150 + bob - ex * 70;
    const sc = (hw / 76) * (1 + (1 - clamp(a)) * 0.5 + ex * 0.15);
    const rx = 80 * sc, ry = 18 * sc;
    const tilt = (1 - clamp(a)) * -6 + Math.sin(k.lt * 3.1) * 1.2;
    const op = clamp(k.lt / 0.1) * (1 - ex);
    const lw = 3.2 * (1 - 0.5 * ex);
    const rot = tilt * Math.PI / 180;
    g.save();
    g.lineCap = "round";
    // back half (dimmer, finer)
    g.globalAlpha = 0.5 * op; g.strokeStyle = "#F2EDE3"; g.lineWidth = lw * 0.7;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, Math.PI, Math.PI * 2); g.stroke();
    // warm under-glow, very soft (no white-on-white glow)
    g.globalAlpha = 0.45 * op; g.strokeStyle = "rgba(230,207,159,.55)"; g.lineWidth = lw * 4; g.filter = "blur(6px)";
    g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); g.stroke(); g.filter = "none";
    // front half (bright)
    g.globalAlpha = op; g.strokeStyle = "#F7F3EA"; g.lineWidth = lw;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI); g.stroke();
    // champagne highlight travelling round the band
    const th = 0.4 + k.lt * 4.6;
    const fr = ((th % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), front = fr < Math.PI;
    g.globalAlpha = op * (front ? 1 : 0.5); g.strokeStyle = "#E6CF9F"; g.lineWidth = lw * 1.35;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, th - 0.32, th + 0.32); g.stroke();
    g.strokeStyle = "#FFF9EC"; g.lineWidth = lw * 0.7;
    g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, th - 0.1, th + 0.1); g.stroke();
    // landing ripple
    const rp = clamp((k.lt - 0.2) / 0.55);
    if (rp > 0 && rp < 1) {
      const e = oCubic(rp);
      g.globalAlpha = 0.7 * (1 - rp) * (1 - ex); g.strokeStyle = "#F2EDE3"; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(cx, cy, rx * (1 + 1.1 * e), ry * (1 + 1.1 * e), rot, 0, Math.PI * 2); g.stroke();
    }
    // a few motes of light drifting down off the ring
    s.motes.forEach(m => { const t = k.lt - 0.25 - m.d; if (t <= 0 || t > 0.8) return;
      const x = cx + Math.cos(m.a) * rx * m.r, y = cy + Math.sin(m.a) * ry * m.r + m.v * t;
      g.globalAlpha = Math.sin(t / 0.8 * Math.PI) * 0.85 * (1 - ex); g.fillStyle = "#F2EDE3";
      g.beginPath(); g.arc(x, y, m.s * (1 - t / 1.2), 0, Math.PI * 2); g.fill(); });
    g.restore();
    g.globalAlpha = 1;
    // warm bloom on the wall behind his head
    const ba = k.env(0.35, 0.26, oCubic);
    fx(s.bloom, ba, 0, `translate(${cx.toFixed(1)}px,${(ht + 40).toFixed(1)}px) scale(${(0.8 + 0.25 * ba).toFixed(3)})`);
    // the camera floats up a hair with it
    L.cam({ s: 1 + 0.02 * ioSine(clamp(k.lt / 0.8)) * (1 - k.out(0.3, ioCubic)) });
  },
});
