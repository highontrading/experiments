// Ice Cube: an ice cube with a word frozen inside drops and clinks into a crystal tumbler of amber drink on the sofa.
FX.def("ls_ice-cube", {
  name: "Ice Cube", cat: "decor",
  desc: "A heavy crystal tumbler of amber drink rises onto the sofa and an ice cube with a word frozen inside drops in with a clink and a splash, bobbing to the surface as ripples settle.",
  use: "Chill, 'cool down', 'on the rocks' or evening-ritual moments, and any single word that should land with a satisfying clink.",
  needs: [],
  params: { word: "chill" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop3", 0.0, -20, -0.5], ["pv-whoosh", 0.08, -24, -0.4], ["pv-glass", 0.27, -13, -0.5], ["bubble", 0.3, -22, -0.5], ["pv-tick2", 0.5, -24, -0.5], ["pv-swipe", 0.98, -21, -0.4]],
  setup(L) {
    // pre-render the cube (word frozen inside) once
    const C = 150, cv = document.createElement("canvas"); cv.width = cv.height = C + 40; const g = cv.getContext("2d");
    // real refraction: the glass and the whisky show the room behind them, flipped and magnified like a thick tumbler
    // (two clipped copies of the live frame), the whisky tinted by multiply + glow; the canvas draws cube and glass on top
    const mkClip = () => { const w = el("div", "abs", L.IF); w.style.cssText = "left:0;top:0;width:1080px;height:1920px;isolation:isolate;"; return w; };
    const gw = mkClip(), gi = el("div", "abs", gw);
    gi.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;filter:blur(1.6px) brightness(1.12) saturate(.8);";
    const lw = mkClip(); lw.style.background = "#F4E6CC";
    const li = el("div", "abs", lw);
    li.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;mix-blend-mode:soft-light;filter:blur(2px) grayscale(1) contrast(1.8);";
    const lt1 = el("div", "abs", lw); lt1.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:multiply;";
    const lt2 = el("div", "abs", lw); lt2.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    const own = el("canvas", "", L.IF); own.width = 1080; own.height = 1920; own.style.cssText = "position:absolute;left:0;top:0;";
    return { cube: cv, cg: g, built: false, word: this.params.word, gw, gi, lw, li, lt1, lt2, own };
  },
  buildCube(s) {
    // a 3/4-view cube: front face + top face + right face, rounded like real ice
    const g = s.cg, C = 128, D = 26, o = 20; g.clearRect(0, 0, 190, 190);
    g.lineJoin = "round";
    const poly = (pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
    const F = [[o, o + D], [o + C, o + D], [o + C, o + D + C], [o, o + D + C]];
    const T = [[o, o + D], [o + D, o], [o + D + C, o], [o + C, o + D]];
    const R = [[o + C, o + D], [o + D + C, o], [o + D + C, o + C], [o + C, o + D + C]];
    // right face (shadowed)
    poly(R); let gr = g.createLinearGradient(o + C, 0, o + C + D, 0); gr.addColorStop(0, "rgba(236,232,224,.34)"); gr.addColorStop(1, "rgba(206,200,190,.2)"); g.fillStyle = gr; g.fill();
    // top face (catches the lamp light)
    poly(T); gr = g.createLinearGradient(0, o, 0, o + D); gr.addColorStop(0, "rgba(255,252,246,.62)"); gr.addColorStop(1, "rgba(255,248,238,.36)"); g.fillStyle = gr; g.fill();
    // front face
    poly(F); gr = g.createLinearGradient(o, o + D, o + C, o + D + C);
    gr.addColorStop(0, "rgba(255,253,248,.5)"); gr.addColorStop(.45, "rgba(236,232,226,.14)"); gr.addColorStop(1, "rgba(255,250,242,.42)"); g.fillStyle = gr; g.fill();
    g.save(); poly(F); g.clip();
    gr = g.createRadialGradient(o + C * .5, o + D + C * .52, 6, o + C * .5, o + D + C * .52, C * .62);
    gr.addColorStop(0, "rgba(255,255,255,.6)"); gr.addColorStop(.6, "rgba(255,250,240,.16)"); gr.addColorStop(1, "rgba(255,250,240,0)");
    g.fillStyle = gr; g.fillRect(o, o + D, C, C);
    g.save(); g.lineWidth = 16; g.filter = "blur(6px)"; g.strokeStyle = "rgba(255,255,255,.45)"; poly(F); g.stroke(); g.restore();
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "italic 400 54px Serif";
    g.filter = "blur(2.2px)"; g.fillStyle = "rgba(43,34,25,.28)"; g.fillText(s.word, o + C / 2 + 3, o + D + C / 2 + 6);
    g.filter = "blur(0.6px)"; g.fillStyle = "rgba(36,26,18,.9)"; g.fillText(s.word, o + C / 2, o + D + C / 2 + 2); g.filter = "none";
    const r = rng(77);
    for (let i = 0; i < 22; i++) { const x = o + 10 + r() * (C - 20), y = o + D + 10 + r() * (C - 20), rad = 0.8 + r() * 2.6;
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
    g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(o + 16, o + D + 30); g.lineTo(o + 48, o + D + 50); g.lineTo(o + 58, o + D + 84); g.stroke();
    g.restore();
    // edges: bright bevels where faces meet
    g.lineWidth = 2.5; g.strokeStyle = "rgba(255,255,255,.85)";
    g.beginPath(); g.moveTo(o, o + D + C); g.lineTo(o, o + D); g.lineTo(o + C, o + D); g.lineTo(o + D + C, o); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = "rgba(255,255,255,.5)";
    g.beginPath(); g.moveTo(o + C, o + D); g.lineTo(o + C, o + D + C); g.moveTo(o, o + D); g.lineTo(o + D, o); g.lineTo(o + D + C, o); g.lineTo(o + D + C, o + C); g.stroke();
    g.lineWidth = 1; g.strokeStyle = "rgba(120,96,70,.35)"; poly(F); g.stroke();
    s.built = true;
  },
  frame(k, L, s) {
    if (!s.built) this.buildCube(s);
    const g = s.own.getContext("2d"), lt = k.lt, d = k.d;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.globalAlpha = 1; g.filter = "none";
    vis(s.gw, false); vis(s.lw, false);
    // glass arrives, exits
    const gin = spring(lt, 0.72, 15), gex = k.out(0.2, iCubic);
    const GY = (1 - gin) * 70 + gex * 90, GA = clamp(gin * 1.4) * (1 - gex);
    if (GA <= 0.001) return;
    const cx = 232, rimY = 1128 + GY, baseY = 1462 + GY, rxT = 150, rxB = 128, ryT = 26, ryB = 21;
    const surf0 = 1288 + GY;
    // cube trajectory: falls, splashes, bobs up to float
    const tHit = 0.26;
    let cy, rot, sub;
    if (lt < tHit) { const u = clamp((lt - 0.04) / (tHit - 0.04)); cy = lerp(720, surf0 + 10, u * u); rot = lerp(-34, -12, u); }
    else { const u = lt - tHit; cy = surf0 - 24 + 60 * Math.exp(-u * 6) * Math.sin(u * 13 + 0.6) - 4 * (1 - Math.exp(-u * 8)); rot = -12 + 9 * (1 - Math.exp(-u * 5)) + 3 * Math.exp(-u * 4) * Math.sin(u * 15); }
    cy += GY * 0 + (lt < tHit ? 0 : 0);
    const cubeOn = lt > 0.04;
    const hit = lt - tHit;
    // surface wobble from the plunge
    const wob = hit > 0 ? 7 * Math.exp(-hit * 5) * Math.sin(hit * 22) : 0;
    const surf = surf0 + (hit > 0 ? -5 * Math.exp(-hit * 4) : 0);
    const wallX = (y) => lerp(rxT, rxB, (y - rimY) / (baseY - rimY));   // tapered half-width at height y
    g.save(); g.globalAlpha = GA;
    // contact shadow on the velvet, falling away from the orange lamp (to the right/down)
    g.save(); g.filter = "blur(14px)"; g.fillStyle = "rgba(20,10,3,.55)"; g.beginPath(); g.ellipse(cx + 22, baseY + 6, rxB + 26, ryB + 8, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // body path helper
    const body = (inset) => { g.beginPath(); g.moveTo(cx - rxT + inset, rimY); g.lineTo(cx - rxB + inset, baseY);
      g.ellipse(cx, baseY, rxB - inset, ryB - inset * .2, 0, Math.PI, 0, true); g.lineTo(cx + rxT - inset, rimY);
      g.ellipse(cx, rimY, rxT - inset, ryT, 0, 0, Math.PI, true); g.closePath(); };
    // --- refraction layers (DOM, under the canvas)
    const ring = (yT, ryT_, xT, yB, ryB_, xB) => { const pts = [];
      for (let i = 0; i <= 24; i++) { const a = Math.PI + Math.PI * i / 24; pts.push([cx + Math.cos(a) * xT, yT + Math.sin(a) * ryT_]); }
      for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; pts.push([cx + Math.cos(a) * xB, yB + Math.sin(a) * ryB_]); }
      return "polygon(" + pts.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(",") + ")"; };
    const insetR = 12, liqB = baseY - 40;
    const wX = (y) => lerp(rxT, rxB, (y - rimY) / (baseY - rimY));
    vis(s.gw, true); vis(s.lw, true);
    L.frameEl(s.gi); L.frameEl(s.li);
    s.gw.style.clipPath = ring(rimY, ryT, rxT - insetR, liqB, ryB - 4, wX(liqB) - insetR);
    s.gw.style.opacity = (GA * 0.55).toFixed(3);
    s.gi.style.transformOrigin = `${cx}px ${((rimY + baseY) / 2).toFixed(1)}px`;
    s.gi.style.transform = "scale(-1.18, 1.06)";
    const sfY = surf0 + (lt > 0.26 ? -5 * Math.exp(-(lt - 0.26) * 4) : 0);
    s.lw.style.clipPath = ring(sfY, ryT - 6, wX(sfY) - insetR, liqB, ryB - 4, wX(liqB) - insetR);
    s.lw.style.opacity = GA.toFixed(3);
    s.li.style.transformOrigin = `${cx}px ${((sfY + liqB) / 2).toFixed(1)}px`;
    s.li.style.transform = "scale(-1.6, 1.25)";
    const lmx = cx, lmy = (sfY + liqB) / 2, lwid = wX(lmy) - insetR;
    s.lt1.style.background = `radial-gradient(${(lwid * 0.85).toFixed(0)}px ${((liqB - sfY) * 0.62).toFixed(0)}px at ${(lmx - 22).toFixed(0)}px ${(lmy + 24).toFixed(0)}px, #FFD796 0%, #F39A3A 26%, #B5520F 62%, #5A2406 88%, #2A1003 100%)`;
    const xl = cx - lwid, xr = cx + lwid;
    s.lt2.style.background = `radial-gradient(60px 22px at ${(cx - 70).toFixed(0)}px ${(sfY + 18).toFixed(0)}px, rgba(255,222,160,.75), rgba(255,222,160,0)),
      linear-gradient(90deg, rgba(0,0,0,0) ${(xl + 2).toFixed(0)}px, rgba(255,196,120,.5) ${(xl + 6).toFixed(0)}px, rgba(0,0,0,0) ${(xl + 22).toFixed(0)}px, rgba(0,0,0,0) ${(xr - 18).toFixed(0)}px, rgba(255,196,120,.32) ${(xr - 5).toFixed(0)}px, rgba(0,0,0,0) ${(xr - 1).toFixed(0)}px),
      radial-gradient(130px 70px at ${(cx - 20).toFixed(0)}px ${(liqB - 34).toFixed(0)}px, rgba(255,170,80,.5), rgba(255,170,80,0))`;
    // amber caustic thrown onto the velvet beside the glass base (lamp light through the whisky)
    g.save(); g.globalAlpha = GA * 0.85; g.globalCompositeOperation = "screen"; g.filter = "blur(10px)";
    const cg = g.createRadialGradient(cx + 120, baseY + 10, 4, cx + 120, baseY + 10, 90);
    cg.addColorStop(0, "rgba(255,150,60,.55)"); cg.addColorStop(1, "rgba(255,150,60,0)");
    g.fillStyle = cg; g.beginPath(); g.ellipse(cx + 120, baseY + 10, 95, 24, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // glass back: faint warm body + darker refraction of the velvet
    body(0); let gr = g.createLinearGradient(cx - rxT, 0, cx + rxT, 0);
    gr.addColorStop(0, "rgba(255,240,215,.16)"); gr.addColorStop(.12, "rgba(255,240,215,.03)"); gr.addColorStop(.88, "rgba(255,240,215,.03)"); gr.addColorStop(1, "rgba(255,240,215,.12)");
    g.fillStyle = gr; g.fill();
    // liquid volume
    const inset = 12, liqBot = baseY - 40;
    const lw = wallX(surf) - inset;
    g.save(); body(inset); g.clip();
    g.beginPath(); g.moveTo(cx - lw, surf); g.lineTo(cx - wallX(liqBot) + inset, liqBot);
    g.ellipse(cx, liqBot, wallX(liqBot) - inset, ryB - 4, 0, Math.PI, 0, true); g.lineTo(cx + lw, surf);
    g.ellipse(cx, surf + wob * 0.2, lw, ryT - 6, 0, 0, Math.PI, false); g.closePath();
    gr = g.createLinearGradient(0, surf, 0, liqBot);
    gr.addColorStop(0, "rgba(255,166,80,.10)"); gr.addColorStop(.6, "rgba(160,70,20,.12)"); gr.addColorStop(1, "rgba(70,28,6,.45)");
    g.fillStyle = gr; g.fill();
    // inner glow where lamp light passes through the whisky
    gr = g.createRadialGradient(cx - 40, liqBot - 50, 4, cx - 40, liqBot - 50, 140);
    gr.addColorStop(0, "rgba(255,206,130,.22)"); gr.addColorStop(1, "rgba(255,206,130,0)"); g.fillStyle = gr; g.fillRect(cx - rxT, surf, rxT * 2, liqBot - surf + 30);
    g.restore();
    // the cube (back of liquid drawn, cube, then the liquid's front tint over its submerged part)
    if (cubeOn) {
      g.save(); g.translate(cx + 6, cy); g.rotate(rot * Math.PI / 180);
      g.drawImage(s.cube, -97, -97);
      g.restore();
      g.save(); body(inset); g.clip();
      g.beginPath(); g.moveTo(cx - lw, surf); g.ellipse(cx, surf + wob * 0.2, lw, ryT - 6, 0, Math.PI, 0, true); g.lineTo(cx + rxT, liqBot + 30); g.lineTo(cx - rxT, liqBot + 30); g.closePath(); g.clip();
      // tint only the submerged part of the cube (a box around it), so the whisky keeps its own depth elsewhere
      g.save(); g.translate(cx + 6, cy); g.rotate(rot * Math.PI / 180); g.beginPath(); g.rect(-80, -80, 166, 166); g.restore(); g.clip();
      const tg = g.createLinearGradient(0, surf, 0, liqBot); tg.addColorStop(0, "rgba(232,128,44,.5)"); tg.addColorStop(1, "rgba(150,66,18,.62)");
      g.fillStyle = tg; g.fillRect(cx - rxT, surf - 30, rxT * 2, liqBot - surf + 60);
      g.restore(); g.globalAlpha = GA;
    }
    // surface: meniscus highlight and ripples
    g.save(); body(inset); g.clip();
    g.beginPath(); g.ellipse(cx, surf + wob * 0.2, lw, ryT - 6, 0, 0, Math.PI * 2);
    g.strokeStyle = "rgba(255,226,180,.75)"; g.lineWidth = 2; g.stroke();
    if (hit > 0) for (let i = 0; i < 3; i++) { const u = hit - i * 0.08; if (u <= 0) continue; const rp = clamp(u / 0.5);
      g.beginPath(); g.ellipse(cx + 6, surf, 30 + rp * (lw - 30), (30 + rp * (lw - 30)) * 0.17, 0, 0, Math.PI * 2);
      g.strokeStyle = `rgba(255,236,200,${(0.6 * (1 - rp)).toFixed(3)})`; g.lineWidth = 1.5; g.stroke(); }
    g.restore();
    // splash droplets (ballistic, deterministic)
    if (hit > 0 && hit < 0.5) { const r = rng(311);
      for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.0, v = 260 + r() * 340, u = hit;
        const x = cx + 6 + Math.cos(a) * v * u, y = surf - 6 + Math.sin(a) * v * u + 0.5 * 2600 * u * u;
        if (y > surf + 4) continue; const rad = 2 + r() * 3.5;
        g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fillStyle = `rgba(255,190,110,${(0.9 * (1 - hit / 0.5)).toFixed(3)})`; g.fill();
        g.beginPath(); g.arc(x - rad * .3, y - rad * .3, rad * .35, 0, Math.PI * 2); g.fillStyle = "rgba(255,248,230,.8)"; g.fill(); } }
    // glass front: thick base, rim, wall highlights
    g.beginPath(); g.ellipse(cx, baseY - 20, rxB - 4, ryB - 2, 0, 0, Math.PI * 2); g.strokeStyle = "rgba(255,236,205,.35)"; g.lineWidth = 2; g.stroke();
    gr = g.createLinearGradient(0, baseY - 40, 0, baseY + ryB);
    gr.addColorStop(0, "rgba(255,190,110,.18)"); gr.addColorStop(1, "rgba(255,236,205,.28)");
    g.beginPath(); g.moveTo(cx - wallX(baseY - 40), baseY - 40); g.lineTo(cx - rxB, baseY); g.ellipse(cx, baseY, rxB, ryB, 0, Math.PI, 0, true);
    g.lineTo(cx + wallX(baseY - 40), baseY - 40); g.closePath(); g.fillStyle = gr; g.fill();
    // facet cuts on the base
    for (let i = 0; i < 9; i++) { const xx = cx - rxB + 22 + i * ((rxB * 2 - 44) / 8); g.beginPath(); g.moveTo(xx, baseY - 34); g.lineTo(xx + (xx - cx) * 0.04, baseY + ryB * 0.7 * Math.sqrt(Math.max(0, 1 - ((xx - cx) / rxB) ** 2)));
      g.strokeStyle = "rgba(255,240,220,.07)"; g.lineWidth = 1.5; g.stroke(); }
    // walls
    // thick walls: a soft bright edge with a darker inner refraction line, not a drawn outline
    [[-1, .5], [1, .32]].forEach(([sd, a]) => {
      g.save(); g.filter = "blur(1.2px)"; g.lineWidth = 7; g.strokeStyle = `rgba(255,240,220,${(a * 0.35).toFixed(3)})`;
      g.beginPath(); g.moveTo(cx + sd * (rxT - 4), rimY); g.lineTo(cx + sd * (rxB - 4), baseY); g.stroke(); g.restore();
      g.lineWidth = 1.6; g.strokeStyle = `rgba(255,244,228,${a.toFixed(3)})`;
      g.beginPath(); g.moveTo(cx + sd * rxT, rimY); g.lineTo(cx + sd * rxB, baseY); g.stroke();
      g.lineWidth = 1.2; g.strokeStyle = "rgba(30,16,6,.35)";
      g.beginPath(); g.moveTo(cx + sd * (rxT - 10), rimY + 8); g.lineTo(cx + sd * (rxB - 10), baseY - 30); g.stroke(); });
    g.beginPath(); g.ellipse(cx, baseY, rxB, ryB, 0, 0, Math.PI); g.stroke();
    // rim: back arc fainter, front arc bright
    g.beginPath(); g.ellipse(cx, rimY, rxT, ryT, 0, Math.PI, Math.PI * 2); g.strokeStyle = "rgba(255,240,220,.4)"; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.ellipse(cx, rimY, rxT, ryT, 0, 0, Math.PI); g.strokeStyle = "rgba(255,248,236,.85)"; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.ellipse(cx, rimY + 5, rxT - 6, ryT - 3, 0, 0.15, Math.PI - 0.15); g.strokeStyle = "rgba(255,248,236,.25)"; g.lineWidth = 1.5; g.stroke();
    // vertical specular streaks (lamp on the left)
    gr = g.createLinearGradient(cx - rxT + 14, 0, cx - rxT + 50, 0);
    gr.addColorStop(0, "rgba(255,250,240,0)"); gr.addColorStop(.5, "rgba(255,250,240,.55)"); gr.addColorStop(1, "rgba(255,250,240,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx - rxT + 14, rimY + 22); g.lineTo(cx - rxT + 50, rimY + 22); g.lineTo(cx - rxB + 48, baseY - 26); g.lineTo(cx - rxB + 14, baseY - 26); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,250,240,.22)"; g.beginPath(); g.moveTo(cx + rxT - 30, rimY + 30); g.lineTo(cx + rxT - 20, rimY + 30); g.lineTo(cx + rxB - 18, baseY - 40); g.lineTo(cx + rxB - 26, baseY - 40); g.closePath(); g.fill();
    g.restore();
  },
});
