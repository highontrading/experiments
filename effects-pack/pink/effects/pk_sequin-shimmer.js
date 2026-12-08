// Sequin Shimmer: the blush backdrop turns into a wall of sequins; a diagonal wave flips them so they catch the light, with star glints on the crest.
FX.def("pk_sequin-shimmer", {
  name: "Sequin Shimmer", cat: "decor",
  desc: "The blush paper behind him turns into a wall of thousands of tiny rose sequins; a diagonal wave rolls across it, tilting each disc so it catches champagne light, with fine star glints sparkling on the crest, then the wall settles back to paper.",
  use: "Party looks, glam reveals, 'main character' energy, launches or any moment that should sparkle without glitter overload.",
  needs: ["cut"],
  params: { label: "8,200 SEQUINS" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-shimmer", 0.0, -16], ["pv-whoosh", 0.08, -22, -0.4], ["sparkle", 0.3, -22, 0.2], ["pv-shimmer", 0.55, -20, 0.4], ["pv-reverse", 0.98, -23]],
  setup(L) {
    const P = this.params;
    // sprite atlas: 24 brightness levels of one sequin (domed disc, rim, centre hole)
    const R = 9, SZ = 22, NL = 24;
    const atlas = document.createElement("canvas"); atlas.width = SZ * NL; atlas.height = SZ;
    const a = atlas.getContext("2d");
    const C0 = [178, 86, 104], C1 = [230, 163, 172], C2 = [252, 228, 196], C3 = [255, 252, 244];
    const col = (b) => b < 0.5 ? mix(C0, C1, b / 0.5) : b < 0.82 ? mix(C1, C2, (b - 0.5) / 0.32) : mix(C2, C3, (b - 0.82) / 0.18);
    const rgb = (c, al = 1) => `rgba(${c.map(v => Math.round(v)).join(",")},${al})`;
    for (let i = 0; i < NL; i++) {
      const b = i / (NL - 1), cx = i * SZ + SZ / 2, cy = SZ / 2, c = col(b);
      const g = a.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, R);
      g.addColorStop(0, rgb(mix(c, C3, 0.45 * b + 0.1))); g.addColorStop(0.55, rgb(c)); g.addColorStop(1, rgb(mix(c, C0, 0.35)));
      a.fillStyle = g; a.beginPath(); a.arc(cx, cy, R, 0, 6.283); a.fill();
      a.strokeStyle = rgb(mix(c, [110, 26, 49], 0.35), 0.8); a.lineWidth = 1; a.stroke();
      a.fillStyle = rgb(mix(c, [110, 26, 49], 0.45), 0.9); a.beginPath(); a.arc(cx, cy - 4.5, 1.6, 0, 6.283); a.fill();
    }
    // hex-packed grid over the wall (stops at the paper sweep)
    const r = rng(909), seq = [];
    for (let row = 0, y = 4; y < 1510; row++, y += 13.5) for (let x = (row % 2) * 8 - 6; x < 1090; x += 16)
      seq.push({ x, y, n: r(), d: x * 0.55 - y * 0.83 });
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "right:122px;top:1536px;font:500 22px var(--mono);letter-spacing:.22em;color:var(--wine);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ember);margin-right:14px;vertical-align:2px"></span>${P.label}`;
    return { atlas, seq, NL, SZ, lab };
  },
  frame(k, L, s) {
    const lt = k.lt, g = L.cb;
    L.cut(true);
    const fin = oCubic(clamp(lt / 0.22)), ex = k.out(0.22, ioCubic);
    const al = fin * (1 - ex);
    // the reveal itself rides a soft diagonal front; the shimmer wave follows it
    const rev = lerp(-1500, 700, oCubic(clamp(lt / 0.34)));
    const wv = lerp(-1450, 760, ioSine(clamp((lt - 0.1) / 0.85)));
    const W2 = 170;
    g.save();
    for (const q of s.seq) {
      const vis = clamp((rev - q.d) / 260 + 1) * al;   // reveal mask
      if (vis <= 0.01) continue;
      const fade = q.y > 1460 ? clamp((1510 - q.y) / 50) : 1;
      const dd = (q.d - wv) / W2;
      const crest = Math.exp(-dd * dd);
      const ripple = 0.5 + 0.5 * Math.sin(q.d * 0.045 - lt * 16 + q.n * 2);
      const tilt = 1 - 0.5 * crest;                    // discs turn edge-on in the wave
      let b = 0.32 + q.n * 0.16 + 0.07 * ripple * (1 - crest) + 0.62 * crest * (0.6 + 0.4 * q.n);
      b += (1 - q.y / 1500) * 0.08;
      const li = Math.max(0, Math.min(s.NL - 1, Math.round(b * (s.NL - 1))));
      g.globalAlpha = vis * fade;
      const h = s.SZ * tilt;
      g.drawImage(s.atlas, li * s.SZ, 0, s.SZ, s.SZ, q.x - s.SZ / 2, q.y - h / 2, s.SZ, h);
    }
    // star glints on the crest
    g.globalCompositeOperation = "screen";
    for (const q of s.seq) {
      if (q.n < 0.985) continue;
      const dd = (q.d - wv) / W2;
      const c = Math.exp(-dd * dd * 3) * al;
      if (c < 0.05) continue;
      const len = 10 + 26 * c, rot = q.n * 40 + lt * 60;
      g.save(); g.translate(q.x, q.y); g.rotate(rot * Math.PI / 180); g.globalAlpha = c;
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, len);
      gr.addColorStop(0, "rgba(255,250,236,1)"); gr.addColorStop(1, "rgba(255,226,180,0)");
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(-len, 0); g.lineTo(0, -1.6); g.lineTo(len, 0); g.lineTo(0, 1.6); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, -len * 0.8); g.lineTo(-1.4, 0); g.lineTo(0, len * 0.8); g.lineTo(1.4, 0); g.closePath(); g.fill();
      g.beginPath(); g.arc(0, 0, 3.2, 0, 6.283); g.fill();
      g.restore();
    }
    g.restore();
    const lp = oExpo(clamp((lt - 0.25) / 0.4));
    fx(s.lab, lp * (1 - ex), 0, `translateX(${((1 - lp) * 24).toFixed(1)}px)`);
  },
});
