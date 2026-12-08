// Chameleon: a camouflage front climbs up his body and the room behind him (the empty plate) shows through his
// silhouette with a glassy refraction ripple and a warm shimmering rim, until he is almost gone; then his colour
// flows back down from the head.
FX.def("cs_chameleon", {
  name: "Chameleon", cat: "person",
  desc: "A band of scaly chameleon skin climbs up his body and he takes on the shelves and piano behind him: the room bends through his silhouette like rippled glass, held together by a warm rim of window light, until he is a man-shaped shimmer in the chair; then his colour flows back down from the head.",
  use: "Blending in, 'nobody noticed me', stealth, adaptability or any line about disappearing into the background.",
  needs: ["cut", "plate"],
  params: { amount: 0.9 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.02, -17], ["pv-glow", 0.2, -20, -0.2], ["pv-pad", 0.36, -24], ["pv-reverse", 0.66, -19, 0.2], ["pv-shimmer", 0.82, -21, 0.2]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const A = document.createElement("canvas"); A.width = 1080; A.height = 1920;
    const B = document.createElement("canvas"); B.width = 1080; B.height = 1920;
    const plate = new Image(); plate.src = L.plateUrl;
    const cuts = {};
    const f0 = Math.floor((L.item.t0 - 0.1) * 24), f1 = Math.ceil((L.item.t1 + 0.2) * 24);
    for (let f = f0; f <= f1; f++) { const im = new Image(); im.src = L.cutUrl(f); cuts[f] = im; }
    return { cv, g: cv.getContext("2d"), A, a: A.getContext("2d"), B, b: B.getContext("2d"), plate, cuts };
  },
  frame(k, L, s) {
    s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.clearRect(0, 0, 1080, 1920);
    if (k.lt >= k.d) return;
    L.need(L.plateUrl); L.need(L.cutUrl(k.ft));
    let cut = s.cuts[k.ft];
    if (!cut) { cut = new Image(); cut.src = L.cutUrl(k.ft); s.cuts[k.ft] = cut; }
    const ok = (im) => im.complete && im.naturalWidth > 0;
    const draw = () => this.paint(k, s, cut);
    if (ok(cut) && ok(s.plate)) draw();
    else Promise.all([cut.decode(), s.plate.decode()]).then(draw).catch(() => {});
  },
  paint(k, s, cut) {
    const lt = k.lt, d = k.d, g = s.g, a = s.a, b = s.b;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const AMT = this.params.amount;
    if (!s.C) { s.C = document.createElement("canvas"); s.C.width = 1080; s.C.height = 1920; }
    if (!s.hex) {   // chameleon-skin cells (scaly hex lattice), drawn once
      const H = document.createElement("canvas"); H.width = 1080; H.height = 1920; const h = H.getContext("2d"), r = rng(5);
      const R = 11, dx = R * Math.sqrt(3), dy = R * 1.5;
      for (let row = 0, y = 0; y < 1940; row++, y += dy) for (let x = (row % 2) * dx / 2; x < 1100; x += dx) {
        h.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 6 + i * Math.PI / 3; h.lineTo(x + Math.cos(an) * (R - 1.2), y + Math.sin(an) * (R - 1.2)); }
        h.closePath(); const v = r();
        h.fillStyle = v < 0.5 ? `rgba(200,167,122,${(0.35 + r() * 0.3).toFixed(2)})` : `rgba(244,235,221,${(0.3 + r() * 0.35).toFixed(2)})`; h.fill();
        h.strokeStyle = "rgba(90,60,30,.55)"; h.lineWidth = 1.2; h.stroke(); }
      s.hex = H;
    }
    const c = s.C.getContext("2d");
    // fronts: camouflage climbs from the feet to above the head, later colour flows back down from the head
    const up = ioCubic(clamp((lt - 0.02) / 0.3));
    const down = ioCubic(clamp((lt - 0.68) / (d - 0.06 - 0.68)));
    const yTop = 640, yBot = 1680, band = 60;
    const fin = lerp(yBot + band, yTop - band, up);
    const fout = lerp(yTop - band, yBot + band, down);
    const cloakAt = (y) => ioSine(clamp((y - fin) / band + 0.5)) * ioSine(clamp((y - fout) / band + 0.5));
    const Y0 = yTop - band * 2, Y1 = yBot + band * 2, N = (y) => clamp((y - Y0) / (Y1 - Y0));
    const frontAt = (y) => Math.max(up < 1 ? Math.exp(-Math.pow((y - fin) / 34, 2)) : 0, down > 0 && down < 1 ? Math.exp(-Math.pow((y - fout) / 34, 2)) : 0);
    const gradMask = (ctx, fn, steps = 40) => { const gr = ctx.createLinearGradient(0, Y0, 0, Y1);
      for (let i = 0; i <= steps; i++) { const y = lerp(Y0, Y1, i / steps); gr.addColorStop(N(y), `rgba(0,0,0,${clamp(fn(y)).toFixed(4)})`); }
      ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); ctx.globalCompositeOperation = "source-over"; };
    // chair region kept as real footage (the matte includes the chair back/seat; the plate chair sits elsewhere)
    const chair = (ctx) => { ctx.save(); ctx.filter = "blur(10px)"; ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000"; ctx.beginPath();
      [[240, 930], [338, 925], [346, 1150], [400, 1240], [520, 1292], [660, 1302], [670, 1420], [240, 1420]].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.fill(); ctx.restore(); };
    // 1) refracted room: plate magnified around his body and rippled, softened so the second chair doesn't read
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, 1080, 1920);
    const M = 1.045, ox = 560, oy = 1120;
    const strip = 16;
    for (let y = 600; y < 1720; y += strip) {
      const off = Math.sin(y * 0.024 + lt * 8) * 7 + Math.sin(y * 0.009 - lt * 4) * 4;
      const sy = oy + (y - oy) / M;
      b.drawImage(s.plate, 0, sy, 1080, strip / M, ox - ox * M + off, y, 1080 * M, strip);
    }
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.clearRect(0, 0, 1080, 1920);
    a.drawImage(cut, 0, 0, 1080, 1920);
    a.globalCompositeOperation = "source-in"; a.filter = "blur(2.5px)"; a.drawImage(s.B, 0, 0); a.filter = "none";
    // his form stays readable: faint interior luminance (tee highlights, sunglasses) + soft-light modelling
    a.globalCompositeOperation = "source-atop";
    a.globalAlpha = 0.12; a.drawImage(cut, 0, 0, 1080, 1920);
    a.globalCompositeOperation = "soft-light"; a.globalAlpha = 0.45; a.drawImage(cut, 0, 0, 1080, 1920);
    a.globalAlpha = 1; a.globalCompositeOperation = "source-over";
    chair(a);
    gradMask(a, (y) => AMT * cloakAt(y));
    g.drawImage(s.A, 0, 0);
    // 2) chameleon-skin band riding each front (scaly cells inside his outline)
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, 1080, 1920);
    c.drawImage(cut, 0, 0, 1080, 1920);
    c.globalCompositeOperation = "source-in"; c.drawImage(s.hex, 0, Math.round(lt * 30) % 19);
    c.globalCompositeOperation = "source-over";
    chair(c);
    gradMask(c, (y) => 0.85 * frontAt(y), 60);
    g.drawImage(s.C, 0, 0);
    // 3) warm rim: thin all round, stronger on the window (right) edge
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, 1080, 1920);
    c.filter = "blur(1.2px)"; c.drawImage(cut, 0, 0, 1080, 1920); c.filter = "none";
    c.globalCompositeOperation = "source-in"; c.fillStyle = "rgb(255,236,204)"; c.fillRect(0, 0, 1080, 1920);
    c.globalCompositeOperation = "destination-out";
    c.globalAlpha = 0.6; c.drawImage(cut, 1.5, 1.5, 1080, 1920);
    c.globalAlpha = 1; c.drawImage(cut, -2.5, 1.5, 1080, 1920);
    c.globalCompositeOperation = "source-over";
    chair(c);
    gradMask(c, (y) => 0.95 * Math.max(cloakAt(y), frontAt(y)));
    g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.65; g.drawImage(s.C, 0, 0);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  },
});
