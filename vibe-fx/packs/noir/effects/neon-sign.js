// Neon Sign: an ember neon script flickers to life on the concrete wall behind him, spilling warm light; he stands in front of it.
FX.def("neon-sign", {
  name: "Neon Sign", cat: "text",
  desc: "Glass tubes on the wall behind the speaker stutter on letter by letter into a hot ember neon script, washing the concrete and their shoulders in warm light, then buzz off.",
  use: "Mood, nightlife or brand-name moments: any word that should feel like a place.",
  needs: ["cut", "head"],
  params: { left: "after", right: "dark" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.06, -18, -0.3], ["pv-tick2", 0.12, -20, -0.2], ["pv-click", 0.2, -19, 0.2], ["pv-glow", 0.24, -15], ["pv-tick", 0.6, -22, 0.4], ["pv-click", 1.04, -19]],
  setup(L) {
    const spill = el("div", "abs", L.IF);
    spill.style.cssText = "left:0;top:0;width:1080px;height:1100px;mix-blend-mode:screen;pointer-events:none;" +
      "background:radial-gradient(60% 34% at 50% 26%, rgba(255,90,31,.34), rgba(255,90,31,.10) 55%, transparent 80%)";
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:80px;top:1470px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;display:flex;align-items:center;gap:14px";
    tag.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--ember);box-shadow:0 0 16px var(--ember)"></span><span style="color:var(--ivory)">NEON</span><span>· 12 KV · HAND-BENT GLASS</span>`;
    return { spill, tag, P: this.params };
  },
  frame(k, L, s) {
    L.hud("min");
    L.cut(true);
    const c = L.cb, P = s.P;
    const hx = 538, base = 432;
    // fit both words around his head
    c.font = "400 220px Hand";
    const wl = c.measureText(P.left).width, wr = c.measureText(P.right).width;
    const fs = Math.min(230, 230 * 370 / wl, 230 * 320 / wr);
    c.font = `400 ${fs.toFixed(1)}px Hand`;
    const gap = 84;
    // per-letter layout
    const letters = [];
    let x = hx - gap - c.measureText(P.left).width;
    for (const ch of P.left) { letters.push([ch, x]); x += c.measureText(ch).width; }
    x = hx + gap;
    for (const ch of P.right) { letters.push([ch, x]); x += c.measureText(ch).width; }
    // intensity per letter: stuttering ignition, a late buzz, flicker-off exit
    const hash = (a, b) => { const r = rng(a * 7919 + b * 104729 + 17); r(); return r(); };
    const exitP = clamp((k.lt - (k.d - 0.2)) / 0.2);
    const I = letters.map((_, i) => {
      const on = 0.05 + i * 0.032 + hash(i, 3) * 0.05;
      let v;
      if (k.lt < on) v = 0;
      else if (k.lt < on + 0.16) v = hash(i, k.F) > 0.42 ? 0.55 + 0.45 * hash(i + 50, k.F) : 0.04;
      else v = 1;
      if (i === letters.length - 2 && k.lt > 0.56 && k.lt < 0.66) v = hash(i, k.F) > 0.5 ? 0.25 : 0.9;   // a buzzing tube
      v *= 0.94 + 0.06 * Math.sin(k.lt * 90 + i);                                                       // mains hum
      if (exitP > 0) v *= exitP < 0.7 ? (hash(i + 9, k.F) > 0.35 + exitP * 0.5 ? 1 : 0.15) : 0;
      return clamp(v);
    });
    const env = k.env(0.08, 0.06);
    const avg = I.reduce((a, b) => a + b, 0) / I.length;
    // wall wash behind the tubes
    c.save();
    c.globalAlpha = 0.55 * avg * env;
    const g = c.createRadialGradient(hx, base - 70, 20, hx, base - 70, 620);
    g.addColorStop(0, "rgba(255,90,31,.55)"); g.addColorStop(0.45, "rgba(255,90,31,.16)"); g.addColorStop(1, "rgba(255,90,31,0)");
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1100);
    c.restore();
    c.save();
    c.textBaseline = "alphabetic";
    // unlit glass tubes (always there while the sign is up)
    c.globalAlpha = env;
    c.lineJoin = "round";
    letters.forEach(([ch, lx]) => { c.fillStyle = "rgba(255,214,196,.13)"; c.fillText(ch, lx, base);
      c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1.2; c.strokeText(ch, lx, base); });
    // lit passes
    letters.forEach(([ch, lx], i) => {
      const v = I[i] * env; if (v < 0.01) return;
      c.globalAlpha = v;
      c.shadowColor = "rgba(255,90,31,1)";
      c.shadowBlur = 80; c.fillStyle = "rgba(255,90,31,.85)"; c.fillText(ch, lx, base);      // halo
      c.shadowBlur = 0; c.fillStyle = "#FFD3BD"; c.fillText(ch, lx, base);                   // white-hot core
      c.shadowBlur = 22; c.shadowColor = "rgba(255,90,31,1)";
      c.strokeStyle = "#FF5A1F"; c.lineWidth = 7.5; c.strokeText(ch, lx, base);              // coloured glass rim
      c.shadowBlur = 0; c.globalAlpha = v * 0.6; c.strokeStyle = "#FF8A55"; c.lineWidth = 2.5; c.strokeText(ch, lx, base);
    });
    c.restore();
    // light spill on him (screen blend), tag
    s.spill.style.opacity = (0.9 * avg * env).toFixed(3);
    const ta = k.env(0.25, 0.18, oExpo);
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 14).toFixed(1)}px)`);
  },
});
