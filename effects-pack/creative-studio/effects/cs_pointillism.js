// Pointillism: he dissolves into Seurat-style dots of warm colour over a soft underpainting; the dots jostle,
// settle and shrink back into the photograph. A small gallery plaque (with a vermilion "sold" dot) names the study.
FX.def("cs_pointillism", {
  name: "Pointillism", cat: "person",
  desc: "He dissolves into thousands of Seurat-style dabs of warm colour over a soft underpainting; the dots jostle like wet paint, settle into place and melt back into the photograph while a gallery plaque with a red 'sold' dot names the study.",
  use: "Art, craft or 'see the bigger picture' beats: any moment that should turn the person into a painting for a second.",
  needs: ["cut"],
  params: { title: "Man with Coffee, Laughing", credit: "AFTER SEURAT · OIL, 1886" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -16, -0.1], ["pv-glass", 0.05, -22, 0.2], ["pv-tick", 0.22, -21, -0.4], ["pv-pop2", 0.3, -22, -0.4], ["pv-reverse", 0.82, -19, 0.1]],
  setup(L) {
    const P = this.params, SP = 8;
    const NX = Math.ceil(1080 / SP) + 1, NY = Math.ceil(1920 / SP) + 1;
    const sm = document.createElement("canvas"); sm.width = NX; sm.height = NY;
    const smx = sm.getContext("2d", { willReadFrequently: true });
    const G = document.createElement("canvas"); G.width = 540; G.height = 960;
    const gx = G.getContext("2d");
    // per-dot constants (deterministic)
    const r = rng(9021), N = NX * NY, J = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) { J[i * 6] = r(); J[i * 6 + 1] = r(); J[i * 6 + 2] = r() * 6.283; J[i * 6 + 3] = r(); J[i * 6 + 4] = r(); J[i * 6 + 5] = r(); }
    // gallery plaque
    const pl = el("div", "abs paper", L.OV);
    pl.style.cssText = `left:72px;top:1376px;width:470px;padding:22px 28px 20px;border-radius:4px;color:var(--ink);
      background:linear-gradient(180deg,#F7EFE2,#EDE1CD);box-shadow:0 18px 40px rgba(24,12,4,.5),0 3px 8px rgba(24,12,4,.35),inset 0 1px 0 rgba(255,255,255,.6);`;
    pl.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
        <div style="font:italic 400 40px/1.05 var(--serif);letter-spacing:-.01em">${P.title}</div>
        <span style="flex:none;margin-top:8px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 62% 35%,#F2875F,#E4572E 55%,#B53C1C);box-shadow:0 2px 4px rgba(24,12,4,.35)"></span></div>
      <div style="margin-top:12px;height:1px;background:rgba(23,17,12,.18)"></div>
      <div style="margin-top:10px;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(23,17,12,.66)">${P.credit}</div>`;
    return { SP, NX, NY, sm, smx, G, gx, J, imgs: new Map(), pl };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, F = k.F, SP = s.SP;
    // phases
    const inP = clamp(lt / 0.26), outP = clamp((lt - (d - 0.34)) / 0.34);
    const ground = oCubic(clamp(lt / 0.22)) * (1 - ioCubic(clamp((lt - (d - 0.3)) / 0.3)));
    // jostle amplitude: swells with the entry, damps down (settle) before the exit
    const jost = Math.sin(Math.PI * clamp(lt / 0.62)) * (1 - outP) + 0.0;
    L.cam({ s: 1 + 0.025 * Math.sin(Math.PI * clamp(lt / d)) });
    // plaque
    const pa = oQuint(clamp((lt - 0.16) / 0.3)), po = iCubic(clamp((lt - (d - 0.2)) / 0.18));
    fx(s.pl, pa * (1 - po), 0, `translateY(${((1 - pa) * 34 + po * 14).toFixed(1)}px) rotate(${((1 - pa) * -1.5).toFixed(2)}deg)`);

    const url = L.cutUrl(k.ft); L.need(url);
    let im = s.imgs.get(url);
    if (!im) { im = new Image(); im.src = url; s.imgs.set(url, im); if (s.imgs.size > 10) s.imgs.delete(s.imgs.keys().next().value); }
    s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      const c = L.cf, NX = s.NX, NY = s.NY, J = s.J;
      // underpainting: his silhouette softened and washed toward cream canvas
      if (ground > 0.01) {
        const g = s.gx; g.globalCompositeOperation = "source-over"; g.filter = "none"; g.clearRect(0, 0, 540, 960);
        g.drawImage(im, 0, 0, 540, 960);
        g.filter = "blur(5px) saturate(.9) contrast(.92)"; g.drawImage(im, 0, 0, 540, 960); g.filter = "none";
        g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(236,222,198,.22)"; g.fillRect(0, 0, 540, 960);
        g.globalCompositeOperation = "source-over";
        c.globalAlpha = ground; c.drawImage(s.G, 0, 0, 1080, 1920); c.globalAlpha = 1;
      }
      // sample colours
      const m = s.smx; m.imageSmoothingQuality = "high"; m.clearRect(0, 0, NX, NY); m.drawImage(im, 0, 0, NX * SP, NY * SP, 0, 0, NX, NY);
      const D = m.getImageData(0, 0, NX, NY).data;
      const t = k.t;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const q = (j * NX + i), a = D[q * 4 + 3] / 255;
        if (a < 0.4) continue;
        const r0 = J[q * 6], r1 = J[q * 6 + 1], ph = J[q * 6 + 2], r3 = J[q * 6 + 3], r4 = J[q * 6 + 4], r5 = J[q * 6 + 5];
        // stagger: dots arrive top-down-ish with randomness, leave in reverse randomness
        const ap = clamp((inP - (r0 * 0.55 + (j / NY) * 0.2)) / 0.3);
        const lp = clamp((outP - r1 * 0.5) / 0.5);
        const sz = spring(ap * 0.42, 0.5, 16) * (1 - oCubic(lp));
        if (sz < 0.04) continue;
        let R = D[q * 4], Gc = D[q * 4 + 1], B = D[q * 4 + 2];
        // divisionist push: more chroma, warm-shifted lights, occasional complementary dab in the shadows
        const lum = 0.3 * R + 0.59 * Gc + 0.11 * B;
        const sat = 1.35;
        R = lum + (R - lum) * sat + 10 * (r3 - 0.5) * 2; Gc = lum + (Gc - lum) * sat + 8 * (r4 - 0.5); B = lum + (B - lum) * sat - 6;
        if (r5 < 0.12 && lum < 120) { R = R * 0.55 + 47 * 0.45; Gc = Gc * 0.55 + 91 * 0.45; B = B * 0.55 + 94 * 0.45; }        // teal shadow dab
        else if (r5 > 0.9 && lum > 140) { R = R * 0.6 + 232 * 0.4; Gc = Gc * 0.6 + 150 * 0.4; B = B * 0.6 + 80 * 0.4; }       // ochre light dab
        const amp = 5 * jost * (0.5 + r3);
        const x = i * SP + (j % 2 ? SP / 2 : 0) + (r1 - 0.5) * 4 + Math.sin(t * (9 + r4 * 6) + ph) * amp;
        const y = j * SP + (r0 - 0.5) * 4 + Math.cos(t * (8 + r3 * 7) + ph * 1.3) * amp;
        const rad = (2.7 + r4 * 1.9) * sz * (0.75 + 0.25 * a);
        c.fillStyle = `rgb(${clamp(R, 0, 255) | 0},${clamp(Gc, 0, 255) | 0},${clamp(B, 0, 255) | 0})`;
        c.beginPath(); c.ellipse(x, y, rad * 1.18, rad * 0.86, ph, 0, 6.283); c.fill();
      }
    };
    if (inP <= 0 && ground <= 0) return;
    if (im.complete && im.naturalWidth) draw(); else im.decode().then(draw).catch(() => {});
  },
});
