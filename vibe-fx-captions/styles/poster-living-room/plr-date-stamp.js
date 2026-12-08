// Date Stamp: a disposable-camera look; each word fires a flash and burns in as a big orange LED date-stamp, with light leaks and grain.
VFX.style({
  id: "plr-date-stamp", name: "Date Stamp", bg: "living-room", collection: "poster", family: "reveal",
  fonts: ["VT323"],
  desc: "The shot turns into a cheap disposable-camera photo with hard flash, warm light leaks and heavy grain; every word pops with a flash and burns in as a giant glowing orange date-stamp readout across the frame.",
  use: "Throwbacks, party moments, 'core memory' lines and casual weekend energy.",
  needs: [],
  assets: PLR.A("grain.jpg"),
  render(c, S) {
    const P = PLR, out = P.out(S);
    const ms = U.layer("plr-measure", 8, 8).c;
    const L = P.memo("ds" + P.segKey(S), () => P.stack(ms, S.words, {
      target: 6, fill: true, maxW: 900, maxH: 820, maxSize: 260, lh: 0.86, gap: 0.3,
      txt: w => P.bare(w.w).toUpperCase(), font: (s) => U.font(s, "VT323", 400), ls: (s) => s * 0.04,
    }));
    // flash-photo grade
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.filter = "contrast(1.25) saturate(1.15)"; c.globalAlpha = 0.6; c.drawImage(S.footage, 0, 0); c.restore();
    P.vignette(c, 0.55);
    // drifting light leaks
    const lk = 0.5 + 0.5 * Math.sin(S.t * 0.7);
    P.glow(c, -60 + lk * 80, 500 + lk * 200, 700, "255,90,30", 0.45);
    P.glow(c, 1150, 1500 - lk * 300, 600, "255,170,60", 0.35);
    // flash on each word
    let fl = 0; S.words.forEach(w => { fl = Math.max(fl, U.pulse(S.lt, w.t0 - 0.03, 0.18)); });
    if (fl > 0) { c.save(); c.globalCompositeOperation = "screen"; c.fillStyle = `rgba(255,252,240,${0.35 * fl})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
    // LED date stamp
    const top = 360 + (820 - L.height) * 0.5;
    let k = 0;
    const D = U.layer("plr-ds").c;
    L.lines.forEach(ln => {
      const lx = 1010 - ln.width;   // right-aligned like a date imprint
      ln.items.forEach(it => {
        const w = it.w; k++;
        const p = U.inv(w.t0 - 0.03, w.t0 + 0.05, S.lt); if (p <= 0) return;
        D.font = it.f; D.letterSpacing = it.ls + "px"; D.fillStyle = w.emph ? "#ffe066" : "#ff9a2e";
        D.globalAlpha = 0.6 + 0.4 * p;
        D.fillText(it.t, lx + it.x, top + ln.y); D.letterSpacing = "0px";
      });
    });
    D.globalAlpha = 1;
    D.font = U.font(56, "VT323", 400); D.fillStyle = "#ff9a2e"; D.textAlign = "right"; D.fillText("'26 12 08", 1010, 1470); D.textAlign = "left";
    // burn in: halation glow + bloom
    c.save(); c.globalCompositeOperation = "screen"; c.filter = "blur(18px)"; c.globalAlpha = out * 0.9; c.drawImage(D.canvas, 0, 0); c.filter = "blur(5px)"; c.drawImage(D.canvas, 0, 0); c.filter = "none"; c.globalAlpha = out; c.drawImage(D.canvas, 0, 0); c.restore();
    P.grain(c, S, 0.22);
  },
});
