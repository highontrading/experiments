// Cosmic Window: the studio goes almost black and the words become windows cut into it, each one
// opening onto a drifting nebula full of stars, with a glowing inner rim; he stands in front.
VFX.style({
  id: "pvi-cosmic-window", name: "Cosmic Window", bg: "violet", collection: "poster", family: "inverse",
  fonts: ["Anton", "Space Mono"],
  desc: "The studio falls to near-black and the words are cut out of it as windows onto a drifting pink-and-indigo nebula full of stars, each glowing at its rim, while he stands in front of the giant cut-outs.",
  use: "Mind-expanding, cosmic and 'see the bigger picture' lines.",
  needs: ["cut"], assets: PVI.A("nebula.jpg", "grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), neb = S.img(PVI.T + "nebula.jpg");
    const k0 = U.outCubic(U.inv(0, 0.35, S.lt));
    c.save(); c.fillStyle = `rgba(6,3,18,${0.86 * k0})`; c.fillRect(0, 0, 1080, 1920); c.restore();
    const F = s => U.font(s, "Anton", 400);
    const G = PVI.stack(c, S.words, { id: "csw", font: F, maxW: 1010, maxH: 1150, maxSize: 400, lh: 0.88, top: 300, gap: 0.12, upper: true, capH: 0.74 });
    const L = U.layer("pvi-csw"), lc = L.c;
    lc.textBaseline = "alphabetic"; lc.fillStyle = "#000";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.35, 0.04); if (k <= 0) return;
      const e = U.outCubic(k);
      lc.font = F(w.size);
      // window opens: clip grows from the centre line of the word
      lc.save(); lc.beginPath(); lc.rect(w.x - 10, w.base - w.size * 0.37 - w.size * 0.45 * e, w.width + 20, w.size * 0.9 * e); lc.clip();
      lc.fillText(w.t, w.x, w.base); lc.restore();
    });
    // rim glow (outside) for depth, then the nebula inside
    c.save(); c.globalAlpha = out; c.filter = "blur(18px)"; c.globalCompositeOperation = "screen";
    c.drawImage(L.cv, 0, 0); c.restore();
    lc.globalCompositeOperation = "source-in";
    if (neb) { lc.filter = "brightness(1.9) saturate(1.4) contrast(1.1)"; lc.drawImage(neb, -200 + Math.sin(S.t * 0.12) * 60, 120 + Math.cos(S.t * 0.1) * 40, 1500, 1500); lc.filter = "none"; }
    // emphasis windows look into a warmer, brighter part of space
    lc.globalCompositeOperation = "source-atop";
    G.all.forEach(w => { if (!w.emph) return; lc.fillStyle = "rgba(255,150,60,0.35)"; lc.fillRect(w.x - 10, w.base - w.size, w.width + 20, w.size * 1.2); });
    lc.globalCompositeOperation = "source-over";
    c.save(); c.globalAlpha = out; c.drawImage(L.cv, 0, 0);
    // inner rim light
    c.globalCompositeOperation = "screen"; c.globalAlpha = 0.25 * out; c.drawImage(L.cv, -3, -3);
    c.restore();
    // twinkles inside windows
    c.save(); c.fillStyle = "#fff";
    G.all.forEach((w, i) => { if (PVI.k(w, S.lt, 0.35) < 1) return; for (let j = 0; j < 3; j++) { const ph = (S.t * 0.7 + U.hash(i * 5 + j)) % 1, tw = Math.sin(Math.PI * U.clamp(ph * 3)); if (tw <= 0) continue; c.globalAlpha = out * tw; PVI.sparkleStart(c, w.x + U.hash(i * 3 + j * 7) * w.width, w.base - U.hash(i + j * 11) * w.size * 0.7, 18 * tw); } });
    c.restore();
    S.person(c);
    c.save(); c.globalAlpha = 0.6 * out * k0; c.fillStyle = C.lav; c.font = U.font(20, "Space Mono", 700); c.letterSpacing = "4px"; c.textAlign = "center";
    c.fillText("WINDOWS  ON  DEEP  SPACE", 540, 1478); c.restore();
    PVI.grain(c, S, 0.12);
  },
});
