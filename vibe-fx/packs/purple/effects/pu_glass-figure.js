// Glass Figure: a pearl scan line climbs his body and turns him into clear refractive glass that bends the backdrop.
FX.def("pu_glass-figure", {
  name: "Glass Figure", cat: "person",
  desc: "A pearl scan line climbs his body and turns him into clear crown glass: the violet backdrop and floor seam bend and magnify through his silhouette, with a rim light and a travelling specular glint.",
  use: "Transparency, clarity or 'see right through it' moments, and any beat that should feel crafted and precious.",
  needs: ["cut", "plate"],
  params: { label: "Crown glass · IOR 1.52" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -17], ["pv-glass", 0.24, -15, 0.15], ["pv-glow", 0.5, -21], ["pv-reverse", 0.92, -19]],
  setup(L) {
    const root = el("div", "abs", L.IB); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // the glass: refracted plate, masked by his silhouette (wrapper carries the vertical reveal mask)
    const reveal = el("div", "abs", root); reveal.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const rim = el("div", "abs", reveal); rim.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const mk = (blend, extra = "") => { const d = el("div", "abs", rim);
      d.style.cssText = `left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;mix-blend-mode:${blend};${extra}`;
      return d; };
    const refr = mk("normal");                                       // magnified, displaced backdrop
    const disp = [mk("screen", "opacity:.55"), mk("screen", "opacity:.5")];  // dispersion fringes (lilac / saffron)
    const shade = el("div", "person", rim);                          // his own shading, ghosted in as caustics
    shade.style.mixBlendMode = "screen";
    const shade2 = el("div", "person", rim); shade2.style.mixBlendMode = "soft-light";
    const spec = mk("screen");                                       // travelling glint
    // the flesh-and-cloth person above, revealed by the opposite mask
    const real = el("div", "person", root);
    // scan line
    const scan = el("div", "abs", root);
    scan.style.cssText = "left:140px;width:800px;height:2px;top:0;background:linear-gradient(90deg,transparent,rgba(245,241,250,.0) 18%,rgba(245,241,250,.95) 40%,#FFF 50%,rgba(245,241,250,.95) 60%,rgba(245,241,250,0) 82%,transparent);box-shadow:0 0 18px 3px rgba(185,168,242,.55);";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1468px;display:flex;align-items:center;gap:16px;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--bone);white-space:nowrap;";
    lab.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.8)"></span><span>Crown glass</span><span style="color:var(--faint)">/</span><span class="ior">IOR 1.00</span>`;
    return { root, reveal, rim, refr, disp, shade, shade2, spec, real, scan, lab, ior: lab.querySelector(".ior") };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head, [bx0, by0, bx1, by1] = k.body;
    // g: how far the glass has climbed (0 = none, 1 = full body), up from the feet, back down from the head at exit
    const up = ioCubic(clamp((k.lt - 0.02) / 0.4));
    const dn = k.out(0.3, ioCubic);
    const top = by0 - 40, bot = by1 + 30, span = bot - top;
    const g = up * (1 - dn);
    const lineY = dn > 0 ? lerp(top, bot, dn) : lerp(bot, top, up);   // exit: glass recedes top -> down
    const active = g > 0.001 || (up > 0 && dn < 1);
    L.video({ hide: true }); L.plate(true);
    const cu = L.cutUrl(k.ft); L.need(cu); L.need(L.plateUrl);
    const mask = `url("${cu}")`;
    // glass region is below the line while climbing, above-the-line-receding at exit
    const soft = 26;
    const gm = dn > 0
      ? `linear-gradient(to bottom, transparent ${(lineY - soft).toFixed(0)}px, #000 ${(lineY + soft).toFixed(0)}px)`
      : `linear-gradient(to bottom, transparent ${(lineY - soft).toFixed(0)}px, #000 ${(lineY + soft).toFixed(0)}px)`;
    const rm = dn > 0
      ? `linear-gradient(to bottom, #000 ${(lineY - soft).toFixed(0)}px, transparent ${(lineY + soft).toFixed(0)}px)`
      : `linear-gradient(to bottom, #000 ${(lineY - soft).toFixed(0)}px, transparent ${(lineY + soft).toFixed(0)}px)`;
    const full = up >= 1 && dn <= 0;
    s.reveal.style.webkitMaskImage = s.reveal.style.maskImage = full ? "none" : gm;
    s.real.style.webkitMaskImage = s.real.style.maskImage = full ? "linear-gradient(transparent,transparent)" : rm;
    vis(s.real, !full);
    L.person(s.real, k.ft);
    // refraction: the plate seen through him is magnified around his centre and drifts like a lens
    const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
    const breathe = Math.sin(k.lt * 3.2);
    const z = 1.3 + 0.04 * breathe;
    const dx = -40 + 18 * Math.sin(k.lt * 2.1), dy = -150 + 14 * breathe;
    const plateBg = (zz, ox, oy) => {
      const w = 1080 * zz, h = 1920 * zz;
      return { size: `${w.toFixed(1)}px ${h.toFixed(1)}px`, pos: `${(cx - cx * zz + ox).toFixed(1)}px ${(cy - cy * zz + oy).toFixed(1)}px` };
    };
    const P = plateBg(z, dx, dy);
    [s.refr, s.spec, ...s.disp].forEach(d => { d.style.webkitMaskImage = d.style.maskImage = mask; });
    s.refr.style.background = `url("${L.plateUrl}") ${P.pos} / ${P.size} no-repeat`;
    s.refr.style.filter = "brightness(1.12) saturate(1.1) contrast(1.12)";
    // dispersion fringes: two more refractions at slightly different indices, tinted lilac and saffron
    const P1 = plateBg(z + 0.035, dx - 10, dy), P2 = plateBg(z - 0.03, dx + 10, dy);
    s.disp[0].style.background = `linear-gradient(rgba(185,168,242,.55),rgba(185,168,242,.55)), url("${L.plateUrl}") ${P1.pos} / ${P1.size} no-repeat`;
    s.disp[0].style.backgroundBlendMode = "multiply";
    s.disp[1].style.background = `linear-gradient(rgba(255,181,71,.22),rgba(255,181,71,.22)), url("${L.plateUrl}") ${P2.pos} / ${P2.size} no-repeat`;
    s.disp[1].style.backgroundBlendMode = "multiply";
    s.disp[0].style.opacity = "0.42"; s.disp[1].style.opacity = "0.32";
    // his own folds and features as caustic shading
    L.person(s.shade, k.ft);
    s.shade.style.filter = "grayscale(1) contrast(2.6) brightness(.62)";
    s.shade.style.opacity = "0.2";
    L.person(s.shade2, k.ft);
    s.shade2.style.filter = "grayscale(1) contrast(1.3)";
    s.shade2.style.opacity = "0.4";
    // specular glint: a diagonal pearl band sweeping head to toe
    const sw = lerp(-500, 2300, ioSine(clamp((k.lt - 0.3) / 0.7)));
    s.spec.style.background = `linear-gradient(115deg, transparent ${sw - 260}px, rgba(245,241,250,.0) ${sw - 120}px, rgba(245,241,250,.55) ${sw}px, rgba(245,241,250,0) ${sw + 90}px, transparent ${sw + 200}px), linear-gradient(90deg, rgba(245,241,250,.16), rgba(245,241,250,0) 30%, rgba(245,241,250,0) 70%, rgba(245,241,250,.12))`;
    // rim light (fresnel) + violet-tinted contact shadow, via drop-shadows of the masked silhouette
    s.rim.style.filter = `drop-shadow(0 0 1px rgba(245,241,250,.95)) drop-shadow(0 0 5px rgba(185,168,242,.5)) drop-shadow(0 24px 30px rgba(8,4,28,.35))`;
    // scan line
    const scanOn = (up > 0 && up < 1) || (dn > 0 && dn < 1);
    vis(s.scan, scanOn);
    const sa = Math.sin(Math.PI * (dn > 0 ? dn : up));
    s.scan.style.transform = `translateY(${lineY.toFixed(1)}px)`;
    s.scan.style.opacity = (0.4 + 0.6 * sa).toFixed(3);
    L.cut(false);
    if (!active && k.lt > 0.5) { L.video({ hide: false }); L.plate(false); }
    // label
    const la = k.env(0.3, 0.18);
    txt(s.ior, `IOR ${(1 + 0.52 * g).toFixed(2)}`);
    fx(s.lab, la, 0, `translateY(${((1 - k.inn(0.4, oExpo)) * 18).toFixed(1)}px)`);
  },
});
