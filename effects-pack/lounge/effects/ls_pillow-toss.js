// Pillow Toss: an ochre velvet cushion is lobbed off the sofa straight at the lens, tumbling and growing until it
// smacks the glass and fills the frame (the cut: the shot punches in to a close-up under it, then eases back out), then it bounces away and drops out
// of frame while the camera rocks from the hit. Cushion drawn on canvas: piped edge, tufted button, velvet sheen.
FX.def("ls_pillow-toss", {
  name: "Pillow Toss", cat: "frame",
  desc: "An ochre velvet cushion is lobbed off the sofa right at the camera, tumbling closer until it thumps flat against the lens and hides a cut to a close-up, then bounces back and tumbles out of frame as the shot rocks from the hit.",
  use: "A playful hard cut between takes or topics, hiding a jump cut, a 'whatever' moment, or a comic interruption.",
  needs: [],
  params: { punch: 1.32 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.02, -16, -0.4], ["pv-whip", 0.22, -18, 0], ["pv-thump", 0.33, -9, 0], ["paper", 0.34, -20, 0], ["pv-swipe", 0.46, -19, 0.3], ["pv-thump", 0.82, -22, 0.4]],
  setup(L) {
    // velvet tile with a fine nap
    const vt = document.createElement("canvas"); vt.width = vt.height = 256; const g = vt.getContext("2d"), r = rng(616);
    g.fillStyle = "#A6721E"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 9000; i++) { const x = r() * 256, y = r() * 256, l = 2 + r() * 5, a = 0.4 + r() * 0.4;
      g.strokeStyle = r() < 0.5 ? `rgba(255,220,150,${(0.05 + r() * 0.07).toFixed(3)})` : `rgba(60,34,8,${(0.06 + r() * 0.08).toFixed(3)})`;
      g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    const cv = el("canvas", "", L.TOP); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    return { vt, cv };
  },
  drawPillow(c, vt, S, hitFlat) {
    // unit cushion 400x400 centred at 0,0 with puffed sides and pointed corners
    const h = 200, pinch = 26 * (1 - hitFlat * 0.6), ear = 14;
    const path = new Path2D();
    path.moveTo(-h - ear, -h - ear);
    path.quadraticCurveTo(0, -h + pinch, h + ear, -h - ear);
    path.quadraticCurveTo(h - pinch, 0, h + ear, h + ear);
    path.quadraticCurveTo(0, h - pinch, -h - ear, h + ear);
    path.quadraticCurveTo(-h + pinch, 0, -h - ear, -h - ear);
    path.closePath();
    c.save();
    c.fillStyle = c.createPattern(vt, "repeat"); c.fill(path);
    c.clip(path);
    // volume: lit from the upper-left (mushroom lamp), puffed centre, darker rim
    const vg = c.createRadialGradient(-50, -60, 10, 0, 0, 232);
    vg.addColorStop(0, "rgba(255,230,170,.42)"); vg.addColorStop(0.35, "rgba(255,200,120,.05)"); vg.addColorStop(0.7, "rgba(60,32,6,.42)"); vg.addColorStop(1, "rgba(30,14,2,.85)");
    c.fillStyle = vg; c.fillRect(-260, -260, 520, 520);
    // tuft creases radiating from the button
    c.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2 + [0, .12, -.08, .15, .05, -.12, .1, -.05][i], L1 = [150, 80, 132, 96, 164, 70, 140, 88][i];
      c.filter = "blur(9px)"; c.strokeStyle = "rgba(50,26,4,.32)"; c.lineWidth = 16;
      c.beginPath(); c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.quadraticCurveTo(Math.cos(a + 0.25) * L1 * 0.5, Math.sin(a + 0.25) * L1 * 0.5, Math.cos(a) * L1, Math.sin(a) * L1); c.stroke();
      c.filter = "blur(5px)"; c.strokeStyle = "rgba(255,226,170,.16)"; c.lineWidth = 8;
      c.beginPath(); c.moveTo(Math.cos(a - 0.2) * 22, Math.sin(a - 0.2) * 22 - 6); c.quadraticCurveTo(Math.cos(a) * L1 * 0.5, Math.sin(a) * L1 * 0.5 - 8, Math.cos(a - 0.08) * L1, Math.sin(a - 0.08) * L1 - 8); c.stroke(); }
    c.filter = "blur(14px)"; c.fillStyle = "rgba(40,20,3,.35)"; c.beginPath(); c.arc(4, 6, 34, 0, Math.PI * 2); c.fill();
    c.filter = "none";
    c.restore();
    // piping along the edge
    c.save(); c.strokeStyle = "rgba(90,52,12,.9)"; c.lineWidth = 9; c.stroke(path);
    c.strokeStyle = "rgba(255,214,140,.35)"; c.lineWidth = 2.5; c.translate(-1.5, -2); c.stroke(path); c.restore();
    // covered button
    const bg = c.createRadialGradient(-5, -6, 2, 0, 0, 20);
    bg.addColorStop(0, "#E2AE55"); bg.addColorStop(0.7, "#8E5F1C"); bg.addColorStop(1, "#5A3A10");
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(255,226,170,.4)"; c.lineWidth = 1.5; c.beginPath(); c.arc(-1, -1, 12, Math.PI, Math.PI * 1.6); c.stroke();
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const c = s.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    if (lt >= d) return;
    const HIT = 0.33;
    let x, y, sc, rot, blur = 0, flat = 0;
    if (lt < HIT) {                        // lobbed from the sofa seat on the left, arcing toward the lens
      const p = clamp(lt / HIT), e = iCubic(p) * 0.65 + iQuad(p) * 0.35;
      x = lerp(150, 540, oCubic(p)); y = lerp(1400, 960, oCubic(p)) - Math.sin(Math.PI * p) * 160 * (1 - p);
      sc = lerp(0.32, 5.6, e); rot = lerp(-40, 8, oCubic(p)); blur = clamp((sc - 2) / 3.6) * 7;
    } else {                               // squashed flat on the lens, then bounces back and drops out bottom-right
      const q = lt - HIT;
      flat = Math.exp(-q * 22);
      const b = clamp(q / 0.5), be = oCubic(b);
      x = lerp(540, 900, be); y = lerp(960, 2500, iQuad(b));
      sc = lerp(5.6, 1.1, oExpo(clamp(q / 0.32))); rot = lerp(8, 70, be);
      blur = clamp((sc - 2) / 3.6) * 7;
    }
    // shadow cast on the scene by the approaching cushion
    if (lt < HIT + 0.1) {
      const sa = clamp((sc - 1) / 4) * 0.45 * (lt < HIT ? 1 : 1 - (lt - HIT) / 0.1);
      c.fillStyle = `rgba(20,10,3,${sa.toFixed(3)})`; c.fillRect(0, 0, 1080, 1920);
    }
    c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.scale(sc * (1 + flat * 0.12), sc * (1 + flat * 0.12));
    if (blur > 0.3) c.filter = `blur(${(blur / Math.max(1, sc * 0.35)).toFixed(2)}px)`;
    // drop shadow
    c.save(); c.translate(14, 22); c.fillStyle = "rgba(20,10,3,.35)"; c.filter = "blur(18px)";
    c.beginPath(); c.roundRect(-200, -200, 400, 400, 60); c.fill(); c.restore();
    this.drawPillow(c, s.vt, sc, flat);
    c.restore(); c.filter = "none";
    // the cut: while the cushion covers the lens the shot hard-cuts to a punched-in close-up, which then eases back
    // out to the wide by t1, with a recoil from the hit
    const P = this.params;
    if (lt > HIT - 0.01) { const q = lt - HIT, amp = Math.exp(-Math.max(0, q) * 7);
      const punch = 1 + (P.punch - 1) * (1 - ioCubic(clamp((q - 0.12) / (d - HIT - 0.14))));
      L.cam({ s: punch * (1 + 0.03 * amp), y: Math.sin(q * 34) * 10 * amp, x: Math.sin(q * 27 + 1) * 6 * amp, r: Math.sin(q * 30) * 0.5 * amp }); }
    // dust puffed off the velvet on impact
    if (lt > HIT && lt < HIT + 0.5) {
      const q = lt - HIT, r = rng(99);
      for (let i = 0; i < 40; i++) {
        const a = r() * Math.PI * 2, v = 200 + r() * 600, px = 540 + Math.cos(a) * v * oCubic(clamp(q / 0.5)), py = 960 + Math.sin(a) * v * oCubic(clamp(q / 0.5)) + q * q * 300;
        const al = (1 - q / 0.5) * (0.25 + r() * 0.5), rr = 1.5 + r() * 3;
        const gg = c.createRadialGradient(px, py, 0, px, py, rr * 3);
        gg.addColorStop(0, `rgba(255,232,190,${al.toFixed(3)})`); gg.addColorStop(1, "rgba(255,232,190,0)");
        c.fillStyle = gg; c.fillRect(px - rr * 3, py - rr * 3, rr * 6, rr * 6);
      }
    }
  },
});
