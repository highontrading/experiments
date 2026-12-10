// Throne Rise: a tall carved walnut throne back with turned finial posts rises from behind the chair (occluded by him
// and the chair), lands with a heavy settle, then sinks away again.
FX.def("sc_throne", {
  name: "Throne Rise", cat: "person",
  desc: "A tall carved walnut throne back with turned finial posts and a small copper medallion rises from behind his chair, tucked behind him, lands with a heavy settle and turns the studio chair into a throne, then sinks away.",
  use: "Boss moves, 'king of the niche', confidence or tongue-in-cheek status moments.",
  needs: ["cut"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -20], ["pv-whoosh", 0.04, -18], ["pv-thump", 0.34, -12], ["pv-chime", 0.42, -19], ["pv-reverse", 0.92, -19]],
  setup(L) {
    const Wd = 480, Ht = 1150;
    const cv = document.createElement("canvas"); cv.width = Wd * 2; cv.height = Ht * 2;
    const g = cv.getContext("2d"); g.scale(2, 2);
    // wood texture
    const wood = document.createElement("canvas"); wood.width = Wd; wood.height = Ht;
    const w = wood.getContext("2d"), r = rng(77);
    const base = w.createLinearGradient(0, 0, Wd, 0);
    base.addColorStop(0, "#7A4A2C"); base.addColorStop(.45, "#6A3E24"); base.addColorStop(1, "#4A2A17");
    w.fillStyle = base; w.fillRect(0, 0, Wd, Ht);
    for (let i = 0; i < 150; i++) {
      const x0 = r() * Wd, amp = 2 + r() * 8, fr = 0.004 + r() * 0.01, ph = r() * 6;
      w.strokeStyle = r() < .5 ? `rgba(40,20,10,${(0.08 + r() * 0.18).toFixed(3)})` : `rgba(190,130,85,${(0.05 + r() * 0.1).toFixed(3)})`;
      w.lineWidth = 0.6 + r() * 1.8; w.beginPath();
      for (let y = 0; y <= Ht; y += 8) { const x = x0 + Math.sin(y * fr + ph) * amp + Math.sin(y * 0.031 + ph * 2) * 1.5; y ? w.lineTo(x, y) : w.moveTo(x, y); }
      w.stroke();
    }
    const pat = g.createPattern(wood, "no-repeat");
    const crest = (g, ins) => { const l = 40 + ins, rr = Wd - 40 - ins, top = 26 + ins * 1.4, sh = 210 + ins * .3, b = Ht - ins;
      g.beginPath(); g.moveTo(l, b); g.lineTo(l, sh);
      g.bezierCurveTo(l, sh - 70, Wd / 2 - 110, sh - 60, Wd / 2 - 40, top + 40);
      g.quadraticCurveTo(Wd / 2, top - 6, Wd / 2 + 40, top + 40);
      g.bezierCurveTo(Wd / 2 + 110, sh - 60, rr, sh - 70, rr, sh); g.lineTo(rr, b); g.closePath(); };
    // posts
    const post = (x) => { const pg = g.createLinearGradient(x - 24, 0, x + 24, 0);
      pg.addColorStop(0, "#9A643E"); pg.addColorStop(.35, "#7A4A2C"); pg.addColorStop(1, "#3E2313");
      g.fillStyle = pg; g.fillRect(x - 22, 150, 44, Ht - 150);
      g.fillStyle = pat; g.globalAlpha = .35; g.fillRect(x - 22, 150, 44, Ht - 150); g.globalAlpha = 1;
      // turned rings
      [150, 190, 560, Ht - 40].forEach(y => { g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, 30, 9, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "rgba(30,15,8,.45)"; g.lineWidth = 1.2; g.stroke(); });
      const fg = g.createRadialGradient(x - 10, 108, 4, x, 118, 34); fg.addColorStop(0, "#B57C52"); fg.addColorStop(.5, "#7A4A2C"); fg.addColorStop(1, "#3E2313");
      g.fillStyle = fg; g.beginPath(); g.arc(x, 118, 30, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x - 8, 92); g.quadraticCurveTo(x, 50, x + 8, 92); g.fill(); };
    // panel
    g.save(); crest(g, 0); g.fillStyle = pat; g.fill(); g.restore();
    g.save(); crest(g, 0); g.lineWidth = 3; g.strokeStyle = "rgba(220,170,125,.45)"; g.stroke(); g.restore();
    // carved recess
    g.save(); crest(g, 40); g.clip();
    g.fillStyle = "rgba(30,14,6,.28)"; g.fillRect(0, 0, Wd, Ht);
    g.fillStyle = pat; g.globalAlpha = .55; g.fillRect(0, 0, Wd, Ht); g.globalAlpha = 1;
    g.shadowColor = "rgba(20,8,2,.75)"; g.shadowBlur = 16; g.shadowOffsetX = 7; g.shadowOffsetY = 7;
    g.lineWidth = 16; g.strokeStyle = "rgba(20,8,2,.9)"; crest(g, 40); g.stroke();
    g.restore();
    g.save(); crest(g, 40); g.lineWidth = 2; g.strokeStyle = "rgba(225,175,130,.5)"; g.stroke(); g.restore();
    // vertical flutes in the recess
    for (let i = 0; i < 5; i++) { const x = Wd / 2 - 120 + i * 60; const fg2 = g.createLinearGradient(x - 9, 0, x + 9, 0);
      fg2.addColorStop(0, "rgba(20,8,2,.5)"); fg2.addColorStop(.5, "rgba(20,8,2,.05)"); fg2.addColorStop(1, "rgba(220,170,125,.28)");
      g.fillStyle = fg2; g.beginPath(); g.roundRect ? g.roundRect(x - 9, 330, 18, 520, 9) : g.rect(x - 9, 330, 18, 520); g.fill(); }
    // copper medallion
    const mg = g.createRadialGradient(Wd / 2 - 6, 158, 2, Wd / 2, 164, 26); mg.addColorStop(0, "#E2A777"); mg.addColorStop(.55, "#B8703F"); mg.addColorStop(1, "#6E4126");
    g.fillStyle = mg; g.beginPath(); g.arc(Wd / 2, 164, 24, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(255,230,200,.6)"; g.lineWidth = 1.5; g.beginPath(); g.arc(Wd / 2, 164, 17, 0, Math.PI * 2); g.stroke();
    post(22); post(Wd - 22);
    g.save(); crest(g, -24); g.rect(0, 0, 0, 0); g.clip();
    const lg = g.createLinearGradient(0, 0, Wd, 0); lg.addColorStop(0, "rgba(255,225,190,.16)"); lg.addColorStop(.4, "rgba(255,225,190,0)"); lg.addColorStop(1, "rgba(15,6,2,.28)");
    g.fillStyle = lg; g.fillRect(0, 0, Wd, Ht);
    const bg2 = g.createLinearGradient(0, Ht - 260, 0, Ht); bg2.addColorStop(0, "rgba(15,6,2,0)"); bg2.addColorStop(1, "rgba(15,6,2,.35)");
    g.fillStyle = bg2; g.fillRect(0, 0, Wd, Ht); g.restore();
    // DOM
    const clip = el("div", "abs", L.IB);
    clip.style.cssText = `left:0;top:0;width:1080px;height:1484px;overflow:hidden;`;
    const sh = el("div", "abs", clip);
    sh.style.cssText = `left:0;top:0;width:${Wd}px;height:${Ht}px;`;
    const shc = el("canvas", "", sh); shc.width = Wd * 2; shc.height = Ht * 2; shc.style.cssText = `width:${Wd}px;height:${Ht}px;filter:brightness(0) blur(22px);opacity:.22`;
    shc.getContext("2d").drawImage(cv, 0, 0);
    const fs = el("div", "abs", L.IB);
    fs.style.cssText = "left:0;top:0;width:620px;height:70px;border-radius:50%;background:radial-gradient(closest-side,rgba(38,56,70,.32),rgba(38,56,70,0));";
    const box = el("div", "abs", clip);
    box.style.cssText = `left:0;top:0;width:${Wd}px;height:${Ht}px;`;
    cv.style.cssText = `width:${Wd}px;height:${Ht}px;`; box.appendChild(cv);
    return { clip, box, sh, fs, Wd, Ht };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const X = k.head[0] + 50 - s.Wd / 2, Y = 330;
    const rise = spring(lt - 0.02, 0.74, 11), sink = ioCubic(clamp((lt - (d - 0.3)) / 0.3));
    const off = (1 - rise) * 1150 + sink * 1160;
    s.box.style.opacity = s.sh.style.opacity = (1 - clamp((sink - 0.75) / 0.2)).toFixed(3);
    s.box.style.transform = `translate(${X.toFixed(1)}px,${(Y + off).toFixed(1)}px)`;
    s.sh.style.transform = `translate(${(X + 40).toFixed(1)}px,${(Y + off + 24).toFixed(1)}px)`;
    fx(s.fs, clamp(1 - off / 500), 0, `translate(${(X + s.Wd / 2 - 310).toFixed(1)}px,1448px)`);
    // a hint of push-in while enthroned
    const hold = clamp(rise) * (1 - sink);
    L.cam({ s: 1 + 0.025 * hold });
    L.video({ filter: `contrast(${(1 + 0.04 * hold).toFixed(3)})` });
  },
});
