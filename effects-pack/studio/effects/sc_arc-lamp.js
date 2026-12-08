// Arc Lamp: a slim graphite arc floor lamp draws itself up from a weighted base behind the chair, the dome shade swings in
// over his head, clicks on and pools warm light on him, then switches off and retracts.
FX.def("sc_arc-lamp", {
  name: "Arc Lamp", cat: "decor",
  desc: "A slim graphite arc floor lamp draws itself up from a marble base behind the chair and curves over his head; the dome shade settles, clicks on, and a soft warm pool of light falls over him and the floor, then it switches off and retracts.",
  use: "Interiors, mood, 'set the scene' or cosy lifestyle moments: add a designer light source that changes the feel of the shot.",
  needs: ["cut", "head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, 0.5], ["pv-tick", 0.36, -22, 0.2], ["pv-click", 0.5, -13, 0.1], ["pv-glow", 0.52, -18, 0], ["pv-click", 0.94, -18, 0.1], ["pv-reverse", 0.98, -22, 0.4]],
  setup(L) {
    const A = new Path2D(), pts = [];
    const B = [905, 1486], P1 = [905, 820], C1 = [905, 330], C2 = [740, 312], E = [652, 352];
    // sample the arc for length
    const segs = [[B, P1, null, null], [P1, C1, C2, E]];
    pts.push(B);
    for (let i = 1; i <= 20; i++) pts.push([B[0], lerp(B[1], P1[1], i / 20)]);
    for (let i = 1; i <= 60; i++) { const t = i / 60, u = 1 - t;
      pts.push([u * u * u * P1[0] + 3 * u * u * t * C1[0] + 3 * u * t * t * C2[0] + t * t * t * E[0], u * u * u * P1[1] + 3 * u * u * t * C1[1] + 3 * u * t * t * C2[1] + t * t * t * E[1]]); }
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    A.moveTo(B[0], B[1]); A.lineTo(P1[0], P1[1]); A.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], E[0], E[1]);
    const lt = el("div", "abs", L.IF);
    lt.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    lt.innerHTML = `<div class="dk" style="position:absolute;inset:0;background:radial-gradient(ellipse 520px 760px at 640px 980px,rgba(40,56,70,0) 0%,rgba(40,56,70,.34) 100%);mix-blend-mode:multiply"></div>
      <div class="wm" style="position:absolute;inset:0;background:radial-gradient(ellipse 330px 560px at 650px 820px,rgba(255,212,160,.5) 0%,rgba(255,210,160,.2) 55%,rgba(255,214,166,0) 100%),radial-gradient(ellipse 360px 70px at 640px 1590px,rgba(255,222,184,.36),rgba(255,222,184,0));mix-blend-mode:screen"></div>
      <div class="cone" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,232,198,.34),rgba(255,232,198,0) 72%);clip-path:polygon(574px 462px,730px 462px,990px 1600px,310px 1600px);mix-blend-mode:screen;filter:blur(18px)"></div>`;
    return { A, len, E, B, lt, dk: lt.querySelector(".dk"), wm: lt.querySelector(".wm"), cone: lt.querySelector(".cone") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = L.cb;
    L.cut(true);
    const grow = ioCubic(clamp(lt / 0.36)), shrink = ioCubic(clamp((lt - (d - 0.2)) / 0.22));
    const vis = grow * (1 - shrink);
    const ON = 0.5, OFF = d - 0.26;
    let light = clamp((lt - ON) / 0.05) * (1 - clamp((lt - OFF) / 0.06));
    if (lt > ON + 0.05 && lt < ON + 0.1) light *= 0.72;                 // a single filament flicker as it strikes
    // base: marble disc behind the chair with a soft contact shadow
    const ba = clamp(lt / 0.1) * (1 - clamp((lt - (d - 0.06)) / 0.1));
    if (ba > 0) {
      c.save(); c.globalAlpha = ba;
      const [bx, by] = s.B;
      const sg = c.createRadialGradient(bx + 20, by + 16, 4, bx + 20, by + 16, 110); sg.addColorStop(0, "rgba(30,44,56,.38)"); sg.addColorStop(1, "rgba(30,44,56,0)");
      c.fillStyle = sg; c.beginPath(); c.ellipse(bx + 22, by + 16, 120, 24, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#1F2830"; c.beginPath(); c.ellipse(bx, by + 8, 64, 15, 0, 0, Math.PI * 2); c.fill();
      c.fillRect(bx - 64, by - 4, 128, 12);
      const tg = c.createLinearGradient(bx - 64, 0, bx + 64, 0); tg.addColorStop(0, "#5B6B77"); tg.addColorStop(0.45, "#3A4752"); tg.addColorStop(1, "#202A33");
      c.fillStyle = tg; c.beginPath(); c.ellipse(bx, by - 4, 64, 15, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    // the arc draws up from the base and retracts back into it
    if (vis > 0.001) {
      c.save();
      c.lineCap = "round"; c.setLineDash([s.len * vis, s.len + 10]);
      c.shadowColor = "rgba(30,44,56,.28)"; c.shadowBlur = 10; c.shadowOffsetX = 8; c.shadowOffsetY = 6;
      c.strokeStyle = "#27323C"; c.lineWidth = 7; c.stroke(s.A);
      c.shadowColor = "transparent"; c.strokeStyle = "rgba(200,214,222,.55)"; c.lineWidth = 1.6; c.translate(-1.6, -1); c.stroke(s.A);
      c.restore();
    }
    // shade: drops on its cord once the arc arrives, swings to rest
    const sh = clamp((lt - 0.3) / 0.08) * (1 - clamp((lt - (d - 0.24)) / 0.08));
    if (sh > 0) {
      const sw = spring(lt - 0.3, 0.32, 16), ang = (1 - sw) * 0.22 * Math.cos((lt - 0.3) * 30) * (lt < 0.8 ? 1 : 0);
      const [ex, ey] = s.E;
      c.save(); c.globalAlpha = sh; c.translate(ex, ey); c.rotate(ang);
      c.strokeStyle = "#27323C"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 44 * sw); c.stroke();
      c.translate(0, 44 * sw);
      // light spill under the rim
      if (light > 0) {
        const g = c.createRadialGradient(0, 64, 4, 0, 64, 120); g.addColorStop(0, `rgba(255,238,212,${(0.9 * light).toFixed(3)})`); g.addColorStop(1, "rgba(255,238,212,0)");
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 70, 130, 60, 0, 0, Math.PI * 2); c.fill();
      }
      // dome
      const dg = c.createLinearGradient(-80, 0, 80, 0); dg.addColorStop(0, "#56656F"); dg.addColorStop(0.35, "#2E3943"); dg.addColorStop(1, "#151C23");
      c.fillStyle = dg; c.beginPath(); c.moveTo(-82, 64); c.bezierCurveTo(-80, 6, -30, 0, 0, 0); c.bezierCurveTo(30, 0, 80, 6, 82, 64); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.ellipse(-36, 22, 20, 7, -0.6, 0, Math.PI * 2); c.fill();
      // inner rim: copper (lit: warm white)
      c.fillStyle = light > 0 ? `rgba(255,${Math.round(lerp(190, 236, light))},${Math.round(lerp(140, 205, light))},1)` : "#B8703F";
      c.beginPath(); c.ellipse(0, 64, 82, 11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#1B232C"; c.fillRect(-10, -4, 20, 8);
      c.restore();
    }
    // the light itself (DOM blend layers in front of him)
    s.wm.style.opacity = light.toFixed(3); s.cone.style.opacity = (light * 0.9).toFixed(3); s.dk.style.opacity = (light * 0.85).toFixed(3);
  },
});
