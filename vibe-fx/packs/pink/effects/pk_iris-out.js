// Iris Out: a classic silent-film iris closes on his face through a blush paper matte with a champagne ring,
// holds on the close-up with a small intertitle, then opens back to the full shot.
FX.def("pk_iris-out", {
  name: "Iris Out", cat: "frame",
  desc: "A silent-film iris closes on his face through a soft blush paper matte edged with a champagne ring and a warm lens falloff, holds on the face with a small serif intertitle, then irises back open to the full shot.",
  use: "Endings, punchlines, 'and that's the look' or any beat that wants an old-cinema spotlight on the face.",
  needs: ["head"],
  params: { title: "the close-up", slate: "REEL 02 · SCENE 10" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-reverse", 0.0, -18], ["pv-thump", 0.44, -16], ["pv-shimmer", 0.5, -24], ["pv-whoosh", 1.06, -20]],
  setup(L) {
    // blush paper matte with fibres and a deeper rose falloff toward the frame edges (built once)
    const m = document.createElement("canvas"); m.width = W; m.height = H;
    const g = m.getContext("2d");
    const bg = g.createRadialGradient(540, 470, 160, 540, 820, 1350);
    bg.addColorStop(0, "#F6D3D7"); bg.addColorStop(0.45, "#EBB4BC"); bg.addColorStop(1, "#C27584");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const r = rng(5531);
    for (let i = 0; i < 2600; i++) {
      const x = r() * W, y = r() * H, l = 4 + r() * 18, a = r() * 6.28;
      g.strokeStyle = r() > 0.5 ? `rgba(255,247,240,${(0.06 + r() * 0.1).toFixed(3)})` : `rgba(142,36,64,${(0.03 + r() * 0.05).toFixed(3)})`;
      g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const buf = document.createElement("canvas"); buf.width = W; buf.height = H;
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:0;width:1080px;text-align:center;";
    cap.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;gap:26px">
        <span style="width:120px;height:1px;background:linear-gradient(90deg,rgba(184,137,74,0),#B8894A)"></span>
        <span class="serif" style="font-size:110px;line-height:1;color:var(--wine)"><i>${this.params.title}</i></span>
        <span style="width:120px;height:1px;background:linear-gradient(90deg,#B8894A,rgba(184,137,74,0))"></span></div>
      <div style="margin-top:22px;font:500 22px var(--mono);letter-spacing:.26em;color:var(--muted)"><span style="color:var(--ember)">●</span>&nbsp;&nbsp;${this.params.slate}</div>`;
    return { m, buf, bg: buf.getContext("2d"), cap };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx, ht, hw, chin] = k.head;
    const cx = hx, cy = (ht + chin) / 2 + 6;
    const RH = 236, RF = 1500;
    const cl = ioCubic(clamp(lt / 0.46));
    const op = ioCubic(clamp((lt - (d - 0.42)) / 0.4));
    const breathe = 1 + 0.025 * Math.sin(clamp((lt - 0.46) / (d - 0.88)) * Math.PI);
    const rad = lerp(RF, RH * breathe, cl * (1 - op)) + op * 0;
    const R = op > 0 ? lerp(RH * breathe, RF, op) : rad;
    const vis = Math.max(cl * (1 - op), 0);
    L.hud("min");
    const g = s.bg;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    if (R < RF - 2) {
      g.drawImage(s.m, 0, 0);
      // cut the iris (soft 6px edge)
      g.globalCompositeOperation = "destination-out";
      const hole = g.createRadialGradient(cx, cy, Math.max(0, R - 5), cx, cy, R + 1);
      hole.addColorStop(0, "rgba(0,0,0,1)"); hole.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = hole; g.beginPath(); g.arc(cx, cy, R + 2, 0, 6.2832); g.fill();
      g.globalCompositeOperation = "source-over";
      // warm lens falloff just inside the edge
      const fall = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
      fall.addColorStop(0, "rgba(110,26,49,0)"); fall.addColorStop(1, "rgba(110,26,49,.26)");
      g.fillStyle = fall; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fill();
      // champagne ring + claret contact shadow on the matte
      g.shadowColor = "rgba(110,26,49,.35)"; g.shadowBlur = 24; g.shadowOffsetY = 6;
      g.strokeStyle = "#E2C18A"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R + 4, 0, 6.2832); g.stroke();
      g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
      g.strokeStyle = "rgba(184,137,74,.55)"; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R + 14, 0, 6.2832); g.stroke();
      // lens-barrel echoes: faint concentric hairlines that settle outward
      [56, 120, 210].forEach((dr, i) => {
        g.strokeStyle = `rgba(${i ? "142,36,64" : "184,137,74"},${(0.22 - i * 0.05) * vis})`; g.lineWidth = 1;
        g.beginPath(); g.arc(cx, cy, R + dr * (0.6 + 0.4 * vis), 0, 6.2832); g.stroke();
      });
      const c = L.cf; c.save(); c.globalAlpha = 1; c.drawImage(s.buf, 0, 0); c.restore();
    }
    // a hair of old-film exposure flicker while the iris is closed
    const fl = vis * 0.025 * Math.sin(k.F * 2.7) * Math.sin(k.F * 1.3);
    L.video({ filter: `brightness(${(1 + fl).toFixed(4)}) sepia(${(0.12 * vis).toFixed(3)}) saturate(${(1 - 0.08 * vis).toFixed(3)})` });
    // intertitle under the iris
    const tp = clamp((lt - 0.4) / 0.25), tq = 1 - clamp((lt - (d - 0.46)) / 0.14);
    s.cap.style.top = `${(cy + RH + 250).toFixed(1)}px`;
    fx(s.cap, oCubic(tp) * tq, (1 - oCubic(tp)) * 6, `translateY(${((1 - oCubic(tp)) * 20).toFixed(1)}px)`);
  },
});
