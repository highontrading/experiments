// Lava Lamp: hot wax blobs rise and merge behind him like a giant lava lamp, swelling with the
// voice; the words themselves are poured in the same gooey wax and fuse with the passing blobs.
VFX.style({
  id: "pvi-lava-lamp", name: "Lava Lamp", bg: "violet", collection: "poster", family: "voice",
  fonts: ["Gluten"],
  desc: "Glowing tangerine-to-pink wax blobs rise and merge behind him like a giant lava lamp and swell with the voice; the words are poured in the same gooey wax, blobbing into shape and fusing with blobs that drift past.",
  use: "Chill, groovy, late-night lines; music, mood and vibe content.",
  needs: ["cut"], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S), amp = S.amp();
    const k0 = U.outCubic(U.inv(0, 0.4, S.lt));
    // dark glass
    c.save(); c.globalAlpha = 0.7 * k0; const bg = c.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, "#12072e"); bg.addColorStop(1, "#3a0f4a"); c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920); c.restore();
    // half-res wax field: blurred blobs + words, then hard threshold
    const W2 = 540, H2 = 960;
    const B = U.layer("pvi-lava-b", W2, H2), bc = B.c;
    bc.fillStyle = "#000"; bc.fillRect(0, 0, W2, H2);
    bc.filter = "blur(9px)"; bc.fillStyle = "#fff";
    for (let i = 0; i < 9; i++) {
      const sp = 0.03 + U.hash(i * 3.1) * 0.05, ph = (U.hash(i) + S.t * sp) % 1;
      const x = 60 + U.hash(i * 7.7) * 420 + Math.sin(S.t * 0.5 + i) * 30, y = H2 + 80 - ph * (H2 + 160);
      const r = (24 + U.hash(i * 5.3) * 34) * (1 + amp * 0.35) * (0.8 + 0.4 * Math.sin(Math.PI * ph));
      bc.beginPath(); bc.ellipse(x, y, r, r * (1.1 + 0.2 * Math.sin(S.t + i)), 0, 0, Math.PI * 2); bc.fill();
    }
    const F = s => U.font(s, "Gluten", 800);
    const G = PVI.stack(c, S.words, { id: "lava", font: F, maxW: 940, maxH: 900, maxSize: 240, lh: 0.9, top: Math.max(340, S.head.y1 + 40), gap: 0.2, capH: 0.72 });
    bc.filter = "none";
    const thresh = (key, srcCv, grad) => {
      const T = U.layer(key, W2, H2), tc = T.c;
      tc.filter = "contrast(28)"; tc.drawImage(srcCv, 0, 0); tc.filter = "none";
      tc.globalCompositeOperation = "multiply"; tc.fillStyle = grad(tc); tc.fillRect(0, 0, W2, H2);
      return T.cv;
    };
    const blobs = thresh("pvi-lava-t", B.cv, tc => { const g = tc.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, "#ffd84a"); g.addColorStop(0.45, C.tang); g.addColorStop(0.8, C.pink); g.addColorStop(1, "#c03cff"); return g; });
    // words: their own wax pass (gooey edges, readable)
    const Wl = U.layer("pvi-lava-w", W2, H2), wc = Wl.c;
    wc.fillStyle = "#000"; wc.fillRect(0, 0, W2, H2); wc.filter = "blur(3px)"; wc.fillStyle = "#fff"; wc.strokeStyle = "#fff"; wc.lineJoin = "round"; wc.textBaseline = "alphabetic";
    G.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.45, 0.05); if (k <= 0) return;
      wc.font = F(w.size / 2); wc.lineWidth = w.size * 0.03;
      wc.save(); wc.translate((w.x + w.width / 2) / 2, w.base / 2); const s = U.lerp(0.4, 1, U.outElastic(k)); wc.scale(s, U.lerp(1.6, 1, U.outElastic(k)));
      wc.fillText(w.w, -w.width / 4, (1 - k) * 30); wc.strokeText(w.w, -w.width / 4, (1 - k) * 30); wc.restore();
    });
    wc.filter = "none";
    const wax = thresh("pvi-lava-wt", Wl.cv, tc => { const g = tc.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, "#fff3a0"); g.addColorStop(0.5, "#ffc2e6"); g.addColorStop(1, "#ff9a62"); return g; });
    c.save(); c.globalAlpha = out; c.globalCompositeOperation = "screen"; c.imageSmoothingQuality = "high";
    c.filter = "blur(1px)"; c.drawImage(blobs, 0, 0, 1080, 1920);
    c.filter = "blur(30px)"; c.globalAlpha = 0.45 * out; c.drawImage(blobs, 0, 0, 1080, 1920);
    c.restore();
    // glass highlight
    c.save(); c.globalAlpha = 0.12 * k0; const hg = c.createLinearGradient(0, 0, 1080, 0); hg.addColorStop(0.05, "rgba(255,255,255,0)"); hg.addColorStop(0.12, "rgba(255,255,255,1)"); hg.addColorStop(0.2, "rgba(255,255,255,0)"); c.fillStyle = hg; c.fillRect(0, 0, 1080, 1920); c.restore();
    c.save(); c.globalAlpha = 0.5; c.filter = "blur(14px) brightness(0)"; c.drawImage(S.personCanvas, 0, 0); c.restore();
    S.person(c);
    PVI.lumaToAlpha(wax);
    c.save(); c.globalAlpha = out; c.filter = "drop-shadow(0 10px 12px rgba(70,10,60,0.55))"; c.drawImage(wax, 0, 0, 1080, 1920);
    c.restore();
    PVI.grain(c, S, 0.12);
  },
});
