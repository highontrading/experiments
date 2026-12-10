// Wax Drip Type: a glossy ivory serif word sags like warm candle wax; drips run down from its letters and swell into beads.
FX.def("rd_wax-drip", {
  name: "Wax Drip Type", cat: "text",
  desc: "A glossy ivory serif word lands in front of him, then softens like warm candle wax: its letters sag and thick drips run down from them, swelling into beads before the whole word slides away.",
  use: "Sensual, slow or 'melting' moments, fragrance and candle drops, anything hot: one word that literally melts on screen.",
  needs: [],
  params: { word: "Molten", label: "Hot wax" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -15], ["pv-shimmer", 0.06, -22], ["pv-pad", 0.22, -22], ["bubble", 0.62, -26, -0.2], ["bubble", 0.8, -27, 0.25], ["pv-reverse", 1.02, -21]],
  setup(L) {
    const OC = document.createElement("canvas"); OC.width = 1080; OC.height = 520;   // the word (region y 860..1380)
    const WC = document.createElement("canvas"); WC.width = 1080; WC.height = 1000;  // the wax composite (region y 860..1860)
    const cap = el("div", "abs", L.IF);
    cap.style.cssText = "left:96px;top:980px;font:500 22px/1 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;display:flex;align-items:center;gap:16px";
    cap.innerHTML = `<span style="display:inline-block;width:44px;height:1px;background:var(--champagne)"></span>${this.params.label}`;
    return { OC, WC, oc: OC.getContext("2d"), wc: WC.getContext("2d"), cap, bottom: null, drips: null };
  },
  frame(k, L, s) {
    const Y0 = 860, BASE = 1250 - Y0;   // baseline inside the word canvas
    const word = this.params.word;
    const oc = s.oc, wc = s.wc;
    const font = "italic 400 300px Serif";
    // ---- the word, with a glossy top edge (drawn every frame, deterministic)
    oc.clearRect(0, 0, 1080, 520);
    oc.font = font; oc.textAlign = "center"; oc.textBaseline = "alphabetic";
    oc.globalCompositeOperation = "source-over";
    oc.fillStyle = "#FFFDF8"; oc.fillText(word, 540, BASE);
    oc.globalCompositeOperation = "source-atop";
    const g = oc.createLinearGradient(0, BASE - 210, 0, BASE + 20);
    g.addColorStop(0, "#F7F2E8"); g.addColorStop(0.55, "#EDE5D6"); g.addColorStop(1, "#D3C5AE");
    oc.fillStyle = g; oc.fillText(word, 540, BASE + 5);          // offset copy leaves a bright gloss lip on top edges
    // a soft specular sweep across the wax
    const sx = lerp(-200, 1280, ioSine(clamp((k.lt - 0.08) / 0.9)));
    const sg = oc.createLinearGradient(sx - 160, 0, sx + 160, 0);
    sg.addColorStop(0, "rgba(255,253,247,0)"); sg.addColorStop(0.5, "rgba(255,253,247,.55)"); sg.addColorStop(1, "rgba(255,253,247,0)");
    oc.fillStyle = sg; oc.fillRect(0, 0, 1080, 520);
    oc.globalCompositeOperation = "source-over";
    // ---- bottom edge per column (cached once the font is ready; pure function of the font)
    if (!s.bottom && document.fonts.check(font)) {
      const im = oc.getImageData(0, 0, 1080, 520).data, b = new Int16Array(1080).fill(-1);
      for (let x = 0; x < 1080; x++) for (let y = BASE + 40; y > BASE - 120; y--) if (im[(y * 1080 + x) * 4 + 3] > 160) { b[x] = y; break; }
      s.bottom = b;
      // drip sites: thick strokes resting on the baseline (run length >= 14 px)
      const runs = []; let st = -1;
      for (let x = 0; x <= 1080; x++) { const on = x < 1080 && b[x] >= BASE - 14; if (on && st < 0) st = x; if (!on && st >= 0) { if (x - st >= 12) runs.push([st, x]); st = -1; } }
      const r = rng(4242), sites = [];
      runs.forEach(([a, c]) => { if (c - a > 44) { sites.push(Math.round(a + (c - a) * 0.3), Math.round(a + (c - a) * 0.72)); } else sites.push(Math.round((a + c) / 2)); });
      // keep a deliberate, uneven handful: long runs and short beads alternate
      const lens = [330, 70, 210, 120, 380, 45, 260, 95, 170, 300, 60, 140];
      const drips = [];
      sites.forEach((x, i) => { if (drips.length && x - drips[drips.length - 1].x < 46) return;
        drips.push({ x, len: 0, w: 0, del: 0, dur: 0 }); });
      const keep = drips.filter((d, i) => i % 3 !== 1 || i === 4);
      keep.forEach((d, i) => { d.len = lens[i % lens.length] * (0.9 + r() * 0.2); d.w = 9 + d.len / 26 + r() * 3;
        d.del = 0.18 + r() * 0.22 + (d.len < 100 ? 0.12 : 0); d.dur = 0.5 + d.len / 900 + r() * 0.15; });
      s.drips = keep;
    }
    const enter = k.inn(0.24, oExpo), ex = k.out(0.22, iCubic);
    const melt = ioSine(clamp((k.lt - 0.16) / 0.85));
    // ---- composite the wax: sagging word + drips
    wc.clearRect(0, 0, 1080, 1000);
    const cut = BASE - 70;
    const sag = (x) => melt * (6 + 22 * (0.5 + 0.5 * Math.sin(x * 0.021 + 1.3) * Math.sin(x * 0.0067 + 0.4)));
    if (s.drips) {
      s.drips.forEach((d) => {
        const q = clamp((k.lt - d.del) / d.dur);
        if (q <= 0) return;
        // wax: slow to let go, runs, then thickens and slows near the end
        const grow = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2.4) / 2;
        const y0 = s.bottom[d.x] + sag(d.x) * (s.bottom[d.x] - cut) / 70 - 6;
        const len = d.len * grow;
        const w = d.w * (0.7 + 0.3 * clamp(q * 3));
        const r = w * (0.62 + 0.22 * clamp(q * 1.6));        // bead swells
        const x = d.x, yb = y0 + 10 + len;
        // body path: fillet neck -> tube -> bead
        wc.beginPath();
        wc.moveTo(x - w * 0.9, y0 - 14);
        wc.bezierCurveTo(x - w * 0.55, y0 - 4, x - w * 0.5, y0 + 6, x - w * 0.5, y0 + 22);
        wc.quadraticCurveTo(x - w * 0.36, (y0 + yb) / 2, x - w * 0.44, yb);
        wc.arc(x, yb, r, Math.PI, 0, true);
        wc.quadraticCurveTo(x + w * 0.36, (y0 + yb) / 2, x + w * 0.5, y0 + 22);
        wc.bezierCurveTo(x + w * 0.5, y0 + 6, x + w * 0.55, y0 - 4, x + w * 0.9, y0 - 14);
        wc.closePath();
        const dg = wc.createLinearGradient(x - r, 0, x + r, 0);
        dg.addColorStop(0, "#C2B197"); dg.addColorStop(0.3, "#F3EDE1"); dg.addColorStop(0.55, "#DED2BE"); dg.addColorStop(1, "#B09E82");
        wc.fillStyle = dg; wc.fill();
        // specular streak + bead glint
        wc.fillStyle = "rgba(255,255,252,.75)";
        wc.beginPath(); wc.ellipse(x - r * 0.32, yb - r * 0.25, r * 0.16, r * 0.3, -0.25, 0, Math.PI * 2); wc.fill();
        if (len > 30) { wc.fillStyle = "rgba(255,255,252,.45)"; wc.fillRect(x - w * 0.3, y0 + 18, Math.max(1.5, w * 0.12), Math.max(0, len - 18 - r)); }
      });
    }
    wc.drawImage(s.OC, 0, 0, 1080, cut, 0, 0, 1080, cut);
    for (let x = 0; x < 1080; x += 2) {
      const h = 520 - cut;
      wc.drawImage(s.OC, x, cut, 2, h, x, cut, 2, h * (1 + sag(x) / 70));
    }
    // ---- place it (front of him), with a warm contact shadow
    const op = enter * (1 - ex);
    if (op > 0.002) {
      const cf = L.cf;
      cf.save();
      cf.globalAlpha = op;
      const bl = (1 - enter) * 14 + ex * 10;
      const dy = (1 - enter) * 34 + ex * 90;
      cf.filter = bl > 0.1 ? `blur(${bl.toFixed(2)}px)` : "none";
      cf.shadowColor = "rgba(20,0,4,.55)"; cf.shadowBlur = 30; cf.shadowOffsetY = 16;
      const sc = 1 + (1 - enter) * 0.04;
      cf.translate(540, Y0 + BASE); cf.scale(sc, sc + ex * 0.08); cf.translate(-540, -(Y0 + BASE));
      cf.drawImage(s.WC, 0, Y0 + dy);
      cf.restore();
    }
    const ca = k.env(0.3, 0.18, oExpo);
    fx(s.cap, ca, 0, `translateX(${((1 - ca) * -24).toFixed(1)}px)`);
  },
});
