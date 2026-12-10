// Piano Roll: a player-piano paper roll unspools upward out of the real keyboard; its punched note slots scroll up
// past a brass tracker bar, glowing as they pass and lighting the matching keys below.
FX.def("cs_piano-roll", {
  name: "Piano Roll", cat: "data",
  desc: "A player-piano paper roll unspools upward out of the upright's keyboard; punched note slots scroll up past a brass tracker bar, each one glowing as it passes and lighting the matching keys below, like a song read off paper.",
  use: "Rhythm, sequences, schedules or 'the pattern behind it' beats; music, timelines or any data that plays out over time.",
  needs: ["cut"],
  params: { label: "ROLL Nº 88  ·  96 BPM" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, -0.5], ["paper", 0.04, -19, -0.5], ["pv-tick", 0.3, -22, -0.6], ["pv-tick2", 0.42, -22, -0.5], ["pv-tick", 0.54, -22, -0.6], ["pv-tick2", 0.66, -22, -0.5], ["pv-chime", 0.74, -24, -0.5], ["pv-reverse", 0.96, -21, -0.5]],
  setup(L) {
    const r = rng(8812), COLS = 16, holes = [];
    for (let b = 0; b < 48; b++) {           // a little composed pattern: bass, chords, arpeggios, a melody line
      const y = b * 58, root = 3 + [0, 2, 4, 1, 3, 5, 2, 0][b % 8];
      if (b % 2 === 0) holes.push({ c: [0, 1, 2, 0][(b / 2) % 4], y, len: 96 });
      if (b % 4 === 1) [0, 2, 4].forEach(o => holes.push({ c: Math.min(COLS - 1, root + o), y, len: 50 }));
      else if (b % 4 === 3) [0, 2, 4].forEach((o, j) => holes.push({ c: Math.min(COLS - 1, root + o), y: y + j * 16, len: 22 }));
      holes.push({ c: Math.min(COLS - 1, 10 + Math.round(2.5 + 2.5 * Math.sin(b * 0.9))), y: y + 20, len: b % 3 === 0 ? 44 : 22 });
    }
    const pc = document.createElement("canvas"); pc.width = 180; pc.height = 64; const pg = pc.getContext("2d"), rr = rng(5);
    for (let i = 0; i < 260; i++) { pg.fillStyle = `rgba(120,90,60,${(rr() * 0.07).toFixed(3)})`; pg.fillRect(rr() * 180, rr() * 64, 1 + rr() * 6, 1); }
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:66px;top:1096px;padding:12px 22px;border-radius:999px;background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--shadow-sm);font:500 20px var(--mono);letter-spacing:.2em;color:var(--cream);white-space:nowrap";
    lab.innerHTML = `<span class="dot" style="width:9px;height:9px;margin-right:12px;vertical-align:2px"></span>${this.params.label}`;
    const oc = document.createElement("canvas"); oc.width = 300; oc.height = 620;
    return { holes, COLS, paperTex: pc, lab, oc, og: oc.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = L.cb;
    L.cut(true);
    const X0 = 64, X1 = 328, W = X1 - X0, BAR = 992, TOPMAX = 430;
    const up = oExpo(clamp(lt / 0.32)), dn = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const ext = up * (1 - dn);
    vis(s.lab, ext > 0.02);
    if (ext <= 0.002) return;
    const top = BAR - (BAR - TOPMAX) * ext;
    const scroll = lt * 420;
    const pad = 14, colW = (W - pad * 2) / s.COLS;
    // paper on an offscreen sheet (local coords: x - X0, y - top), perforations cut clean through
    const o = s.og, PH = BAR - top + 8; o.clearRect(0, 0, 300, 620);
    let gr = o.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, "rgba(214,198,170,.95)"); gr.addColorStop(0.1, "rgba(238,227,206,.95)"); gr.addColorStop(0.75, "rgba(246,237,222,.94)"); gr.addColorStop(1, "rgba(255,246,232,.95)");
    o.fillStyle = gr; o.fillRect(0, 0, W, PH);
    for (let y = -((scroll) % 64) - 64; y < PH; y += 64) o.drawImage(s.paperTex, -6, y, W + 12, 64);
    // printed details travelling with the paper: tempo rules, expression line, title strip at the leader
    o.strokeStyle = "rgba(140,106,72,.28)"; o.lineWidth = 1;
    for (let y = (-scroll % 116 + 116) % 116 + 30; y < PH; y += 116) { o.beginPath(); o.moveTo(10, y); o.lineTo(W - 10, y); o.stroke(); }
    o.strokeStyle = "rgba(140,106,72,.55)"; o.lineWidth = 1.6; o.beginPath();
    for (let y = 0; y <= PH; y += 8) { const ry = y + scroll; const x = W * 0.5 + Math.sin(ry * 0.011) * W * 0.32 + Math.sin(ry * 0.031) * 10; y ? o.lineTo(x, y) : o.moveTo(x, y); } o.stroke();
    const leadY = PH - 8 - (900 - scroll) - 110;
    if (leadY > -60 && leadY < PH) { o.fillStyle = "rgba(51,38,27,.85)"; o.font = "italic 400 26px Serif"; o.textAlign = "center"; o.fillText("Nocturne, Op. 9", W / 2, leadY); o.font = "500 13px Mono"; o.fillText("88-NOTE · STUDIO ROLLS", W / 2, leadY + 22); }
    // cut perforations (holes show the dark piano behind)
    o.globalCompositeOperation = "destination-out";
    const lit = new Array(s.COLS).fill(0), glows = [];
    s.holes.forEach(h => {
      const y = BAR + 30 + h.y - scroll - 900;
      if (y > BAR + 8 || y + h.len < top) return;
      const x = pad + h.c * colW + 2, w = colW - 4, ly = y - top;
      o.beginPath(); o.roundRect(x, ly, w, h.len, w / 2); o.fill();
      const crossing = y < BAR - 2 && y + h.len > BAR - 4;
      if (crossing) { lit[h.c] = 1; glows.push([x, ly, w, h.len]); }
    });
    o.globalCompositeOperation = "source-over";
    // hole edges: a hair of paper thickness (lit on the right)
    // curl shading at both edges + cylinder darkening near the spool
    gr = o.createLinearGradient(0, 0, 18, 0); gr.addColorStop(0, "rgba(60,36,16,.35)"); gr.addColorStop(1, "rgba(60,36,16,0)"); o.fillStyle = gr; o.globalCompositeOperation = "source-atop"; o.fillRect(0, 0, 18, PH);
    gr = o.createLinearGradient(0, 0, 0, 40); gr.addColorStop(0, "rgba(60,36,16,.45)"); gr.addColorStop(1, "rgba(60,36,16,0)"); o.fillStyle = gr; o.fillRect(0, 0, W, 40);
    o.globalCompositeOperation = "source-over";
    // shadow behind the paper, then the paper itself
    g.save(); g.filter = "blur(10px)"; g.fillStyle = "rgba(18,10,4,.45)"; g.fillRect(X0 - 12, top + 12, W + 4, BAR - top); g.restore();
    g.drawImage(s.oc, 0, 0, W, PH, X0, top, W, PH);
    // light through the perforations crossing the tracker bar: cream-gold glow with halation
    g.save(); g.beginPath(); g.rect(X0 - 30, BAR - 90, W + 60, 90); g.clip(); g.globalCompositeOperation = "screen";
    glows.forEach(([x, ly, w, hl]) => { g.shadowColor = "rgba(255,170,100,.9)"; g.shadowBlur = 22; g.fillStyle = "rgba(255,226,170,.95)";
      g.beginPath(); g.roundRect(X0 + x, top + ly, w, hl, w / 2); g.fill(); });
    g.restore();
    // spool at the top
    gr = g.createLinearGradient(0, top - 18, 0, top + 10); gr.addColorStop(0, "#3a2717"); gr.addColorStop(0.4, "#a37a4c"); gr.addColorStop(0.6, "#d7ae78"); gr.addColorStop(1, "#4a301a");
    g.fillStyle = gr; g.beginPath(); g.roundRect(X0 - 12, top - 18, W + 24, 28, 14); g.fill();
    g.fillStyle = "rgba(255,240,210,.5)"; g.fillRect(X0 - 4, top - 11, W + 8, 2);
    // brass tracker bar
    gr = g.createLinearGradient(0, BAR - 6, 0, BAR + 6); gr.addColorStop(0, "#6b4c2c"); gr.addColorStop(0.45, "#f3d9a6"); gr.addColorStop(1, "#7a5630");
    g.fillStyle = gr; g.fillRect(X0 - 16, BAR - 5, W + 32, 10);
    // the matching keys go down: a pressed-key shadow and a warm spill on the walnut
    lit.forEach((on, c) => { if (!on) return; const kx = 134 + c * (152 / s.COLS), kw = 152 / s.COLS;
      g.fillStyle = `rgba(30,18,8,${(0.5 * ext).toFixed(3)})`; g.fillRect(kx, 1002, kw - 1, 6); g.fillStyle = `rgba(255,236,200,${(0.55 * ext).toFixed(3)})`; g.fillRect(kx + 1, 1008, kw - 3, 34);
      g.save(); g.globalCompositeOperation = "screen";
      const rg = g.createRadialGradient(kx + kw / 2, 1030, 2, kx + kw / 2, 1030, 40); rg.addColorStop(0, `rgba(255,190,120,${(0.95 * ext).toFixed(3)})`); rg.addColorStop(1, "rgba(255,196,130,0)");
      g.fillStyle = rg; g.fillRect(kx - 40, 990, 90, 90); g.restore(); });
    const li = oQuint(clamp((lt - 0.2) / 0.25));
    fx(s.lab, li * (1 - dn), 0, `translateY(${((1 - li) * 12).toFixed(1)}px)`);
  },
});
