// UFO Beam: a chrome saucer hovers over his head and drops a cone of mint tractor-beam light;
// each word is beamed up from the floor through the cone and parks in a glowing stack.
VFX.style({
  id: "pvi-ufo-beam", name: "UFO Beam", bg: "violet", collection: "poster", family: "kinetic",
  fonts: ["Bungee", "Space Mono"],
  desc: "A chrome flying saucer hovers above his head and drops a hazy mint tractor beam over him; every word is beamed up from the floor through the light and parks in a glowing stack inside the cone.",
  use: "Surprise reveals, 'out of this world' claims and sci-fi flavoured hooks.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const k0 = U.outCubic(U.inv(0, 0.5, S.lt));
    const ux = S.head.cx + Math.sin(S.t * 0.9) * 14, uy = 352 + Math.sin(S.t * 1.7) * 8;
    const floor = S.map(540, 1560)[1];
    // darken the room, the beam is the light source
    c.save(); c.fillStyle = `rgba(8,4,26,${0.45 * k0})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    // beam cone
    const bw0 = 110, bw1 = 470;
    const beam = (alpha) => {
      c.beginPath(); c.moveTo(ux - bw0, uy + 30); c.lineTo(ux + bw0, uy + 30); c.lineTo(ux + bw1, floor); c.lineTo(ux - bw1, floor); c.closePath();
      const g = c.createLinearGradient(0, uy, 0, floor); g.addColorStop(0, `rgba(190,255,230,${0.55 * alpha})`); g.addColorStop(0.6, `rgba(94,242,194,${0.22 * alpha})`); g.addColorStop(1, `rgba(94,242,194,${0.32 * alpha})`);
      c.fillStyle = g; c.fill();
    };
    c.save(); c.globalCompositeOperation = "screen"; c.filter = "blur(6px)"; beam(k0 * (0.85 + 0.15 * Math.sin(S.t * 9))); c.restore();
    // floor pool
    c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.7 * k0; c.translate(ux, floor); c.scale(1, 0.16);
    const fg = c.createRadialGradient(0, 0, 10, 0, 0, bw1 * 1.1); fg.addColorStop(0, "rgba(160,255,220,0.9)"); fg.addColorStop(1, "rgba(94,242,194,0)"); c.fillStyle = fg; c.fillRect(-600, -600, 1200, 1200); c.restore();
    // light him from above in mint
    c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.25 * k0; c.filter = "sepia(1) hue-rotate(110deg) saturate(3)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    // rising dust motes
    c.save(); c.fillStyle = "#dfffee";
    for (let i = 0; i < 60; i++) { const f = (U.hash(i) + S.t * (0.08 + U.hash(i * 2) * 0.1)) % 1; const y = floor - f * (floor - uy); const span = U.lerp(bw0, bw1, (y - uy) / (floor - uy)); const x = ux + (U.hash(i * 3) - 0.5) * 2 * span * 0.9; c.globalAlpha = k0 * 0.7 * Math.sin(Math.PI * f); c.fillRect(x, y, 3, 3); }
    c.restore();
    // words: stack inside the cone
    const F = s => U.font(s, "Bungee", 400);
    const G = PVI.stack(c, S.words, { id: "ufo", font: F, maxW: 700, maxH: 680, maxSize: 150, lh: 1.0, top: 760, gap: 0.3, upper: true, capH: 0.72, cx: ux });
    c.save(); c.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.45, 0.1); if (k <= 0) return;
      const e = U.outCubic(k), y = U.lerp(floor - 20, w.base, e), sx = U.lerp(0.25, 1, e);
      c.save(); c.globalAlpha = out * U.clamp(k * 2); c.translate(w.x + w.width / 2, y); c.scale(sx, U.lerp(1.8, 1, e)); c.font = F(w.size);
      c.shadowColor = w.emph ? C.acid : C.mint; c.shadowBlur = 30;
      c.fillStyle = w.emph ? C.acid : "#f2fff9"; c.fillText(w.t, -w.width / 2, 0);
      c.shadowBlur = 0; c.globalAlpha *= 0.5; c.fillStyle = "#1b4d44"; c.fillRect(-w.width / 2, -w.size * 0.35, w.width, 3);
      c.restore();
    });
    c.restore();
    // saucer
    c.save(); c.globalAlpha = k0; c.translate(ux, uy - (1 - k0) * 200); c.rotate(Math.sin(S.t * 1.1) * 0.04);
    const sg = c.createLinearGradient(0, -40, 0, 40); sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.45, "#a9a3c9"); sg.addColorStop(0.55, "#3b3466"); sg.addColorStop(1, "#c9c2ee");
    c.shadowColor = "rgba(120,255,210,0.8)"; c.shadowBlur = 40;
    c.beginPath(); c.ellipse(0, 10, 190, 44, 0, 0, Math.PI * 2); c.fillStyle = sg; c.fill(); c.shadowBlur = 0;
    const dg = c.createLinearGradient(0, -70, 0, 0); dg.addColorStop(0, "rgba(220,255,245,0.95)"); dg.addColorStop(1, "rgba(94,242,194,0.5)");
    c.beginPath(); c.ellipse(0, -8, 82, 62, 0, Math.PI, Math.PI * 2); c.fillStyle = dg; c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.ellipse(-26, -40, 22, 10, -0.4, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI + S.t * 2; const lx = Math.cos(a) * 160; c.globalAlpha = k0 * (0.4 + 0.6 * ((Math.floor(S.t * 6) + i) % 3 === 0)); c.fillStyle = i % 2 ? C.acid : C.pink; c.beginPath(); c.arc(lx, 20 + Math.sin(a) * 8, 8, 0, Math.PI * 2); c.fill(); }
    c.restore();
    PVI.grain(c, S, 0.12);
  },
});
