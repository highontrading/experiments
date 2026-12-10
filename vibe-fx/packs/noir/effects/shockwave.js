// Shockwave: a refractive pressure ring bursts out of the speaker's glasses, bending the whole frame as it passes.
FX.def("shockwave", {
  name: "Shockwave", cat: "decor",
  desc: "Energy gathers at the speaker's glasses, then a refractive pressure ring bursts outward and bends the entire frame like glass, with a white-hot core flash, a rim of light, an ember echo and a camera kick.",
  use: "Drops, reveals and 'boom' moments: any beat that should physically hit the viewer.",
  needs: ["head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-reverse", 0.0, -20], ["pv-thump", 0.14, -9], ["bass-drop", 0.14, -16], ["pv-whoosh", 0.16, -16], ["pv-glass", 0.2, -20], ["pv-thump", 0.44, -18], ["pv-thump", 0.7, -23]],
  setup(L) {
    // radial displacement map: a ripple train around radius 0.78 of the map (R = outward x, G = outward y)
    const N = 512, c = document.createElement("canvas"); c.width = c.height = N;
    const g = c.getContext("2d"), im = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = (x + 0.5) / N * 2 - 1, dy = (y + 0.5) / N * 2 - 1, r = Math.hypot(dx, dy) + 1e-6;
      const w = 0.055, u = (r - 0.78) / w, u2 = (r - 0.62) / (w * 1.3);
      let d = -u * Math.exp(-u * u / 2) * 1.65 + -u2 * Math.exp(-u2 * u2 / 2) * 0.55;
      d *= clamp((1 - r) / 0.12);                    // fade to neutral at the map edge
      const i = (y * N + x) * 4;
      const sg = d < 0 ? -1 : 1, a = clamp(Math.abs(d));   // direction in RGB, strength in alpha (so rings can overlap)
      im.data[i] = 128 + 127 * dx / r * sg; im.data[i + 1] = 128 + 127 * dy / r * sg;
      im.data[i + 2] = 128; im.data[i + 3] = Math.round(255 * a);
    }
    g.putImageData(im, 0, 0);
    const url = c.toDataURL("image/png");
    // edge mask: no displacement at the frame borders (nothing outside the frame to refract in)
    const e = document.createElement("canvas"); e.width = 108; e.height = 192;
    const eg = e.getContext("2d"), ei = eg.createImageData(108, 192);
    for (let y = 0; y < 192; y++) for (let x = 0; x < 108; x++) {
      const m = Math.min(x + 0.5, 108 - x - 0.5, y + 0.5, 192 - y - 0.5), a = ioSine(clamp((m - 2) / 12));
      const i = (y * 108 + x) * 4; ei.data[i] = ei.data[i + 1] = ei.data[i + 2] = 255; ei.data[i + 3] = Math.round(255 * a); }
    eg.putImageData(ei, 0, 0);
    const edge = e.toDataURL("image/png");
    const defs = el("div", "abs", L.OV);
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="sw-disp" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-color="rgb(128,128,128)" result="flat"/>
        ${[0, 1, 2].map(i => `<feImage href="${url}" x="0" y="0" width="10" height="10" preserveAspectRatio="none" result="im${i}"/>
        <feComponentTransfer in="im${i}" result="ring${i}"><feFuncA type="linear" slope="0" intercept="0"/></feComponentTransfer>`).join("")}
        <feMerge result="rings"><feMergeNode in="ring0"/><feMergeNode in="ring1"/><feMergeNode in="ring2"/></feMerge>
        <feImage href="${edge}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" result="edge"/>
        <feComposite in="rings" in2="edge" operator="in" result="ringsM"/>
        <feMerge result="map"><feMergeNode in="flat"/><feMergeNode in="ringsM"/></feMerge>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="dR"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="dG"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="dB"/>
        <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cR"/>
        <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cG"/>
        <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cB"/>
        <feComposite in="cR" in2="cG" operator="arithmetic" k2="1" k3="1" result="cRG"/>
        <feComposite in="cRG" in2="cB" operator="arithmetic" k2="1" k3="1"/>
      </filter></defs></svg>`;
    const fim = [...defs.querySelectorAll("feImage")].slice(0, 3), fa = [...defs.querySelectorAll("feFuncA")], dmap = [...defs.querySelectorAll("feDisplacementMap")];
    // light: core flash + gathering glow
    const core = el("div", "abs", L.IF);
    core.style.cssText = "left:0;top:0;width:600px;height:600px;margin:-300px 0 0 -300px;border-radius:50%;background:radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,248,236,.75) 14%, rgba(242,237,227,.18) 38%, rgba(242,237,227,0) 68%);mix-blend-mode:screen;";
    const wash = el("div", "abs", L.OV);
    wash.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#F2EDE3;mix-blend-mode:soft-light;";
    return { url, edge, fim, fa, dmap, core, wash };
  },
  frame(k, L, s) {
    L.need(s.url); L.need(s.edge);
    const [hx, ht, hw, chin] = k.head, cx = hx, cy = (ht + chin) / 2 + 8;
    const B = 0.14, B2 = 0.44, B3 = 0.7;
    const wave = (t0, dur, maxR, A) => { const p = clamp((k.lt - t0) / dur), on = k.lt > t0 && p < 1;
      return { p, r: maxR * oCubic(p), on, amp: on ? A * Math.pow(1 - p, 1.3) * clamp((k.lt - t0) / 0.04) : 0 }; };
    const WV = [wave(B, 0.8, 1500, 115), wave(B2, 0.62, 1000, 65), wave(B3, 0.45, 650, 38)];
    const amax = Math.max(...WV.map(w => w.amp));
    if (amax > 0.3) {
      WV.forEach((w, i) => {
        const size = 2 * Math.max(w.r, 4) / 0.78;
        s.fim[i].setAttribute("x", (cx - size / 2).toFixed(1)); s.fim[i].setAttribute("y", (cy - size / 2).toFixed(1));
        s.fim[i].setAttribute("width", size.toFixed(1)); s.fim[i].setAttribute("height", size.toFixed(1));
        s.fa[i].setAttribute("slope", (w.amp / amax).toFixed(4));
      });
      // slightly different strength per colour channel = chromatic fringing on the refraction
      s.dmap[0].setAttribute("scale", (amax * 1.035).toFixed(2));
      s.dmap[1].setAttribute("scale", amax.toFixed(2));
      s.dmap[2].setAttribute("scale", (amax * 0.965).toFixed(2));
      L.video({ filter: "url(#sw-disp)" });
    }
    const [w1, w2, w3] = WV;
    // rim light on each wavefront + ember echo just behind the first
    const g = L.cf;
    const rim = (r, a, col, wpx) => { if (r < 2 || a <= 0.003) return;
      const gr = g.createRadialGradient(cx, cy, Math.max(0, r - wpx), cx, cy, r + wpx);
      gr.addColorStop(0, col + "0)"); gr.addColorStop(0.55, col + a.toFixed(3) + ")"); gr.addColorStop(0.7, col + (a * 0.6).toFixed(3) + ")"); gr.addColorStop(1, col + "0)");
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r + wpx, 0, Math.PI * 2); g.fill(); };
    g.globalCompositeOperation = "screen";
    if (w1.on) { rim(w1.r * 1.02, 0.2 * Math.pow(1 - w1.p, 1.5), "rgba(242,237,227,", 14 + 30 * w1.p);
      rim(w1.r * 0.9, 0.16 * Math.pow(1 - w1.p, 1.6), "rgba(255,90,31,", 10 + 24 * w1.p); }
    if (w2.on) rim(w2.r * 1.02, 0.12 * Math.pow(1 - w2.p, 1.5), "rgba(242,237,227,", 12 + 24 * w2.p);
    if (w3.on) rim(w3.r * 1.02, 0.08 * Math.pow(1 - w3.p, 1.5), "rgba(242,237,227,", 10 + 20 * w3.p);
    g.globalCompositeOperation = "source-over";
    // gathering glow (implode) then the white-hot core flash
    const gather = clamp(k.lt / B), flash = k.lt < B ? 0 : Math.exp(-(k.lt - B) * 9);
    const coreS = k.lt < B ? lerp(0.5, 0.12, ioCubic(gather)) : 0.25 + 1.6 * oExpo(clamp((k.lt - B) / 0.4));
    const coreA = k.lt < B ? 0.35 + 0.5 * iCubic(gather) : flash;
    s.core.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${coreS.toFixed(3)})`;
    s.core.style.opacity = (coreA * (1 - k.out(0.15))).toFixed(3);
    s.wash.style.opacity = (k.lt < B ? 0 : 0.55 * Math.exp(-(k.lt - B) * 14)).toFixed(3);
    // camera: pull back on the gather, kick forward on the hit, damped shake, back to rest
    const h = k.lt - B, h2 = k.lt - B2;
    // never below 1.0 (no frame edges): a base push-in plus a decaying kick
    const kick = 0.018 * k.env(0.14, 0.2, ioCubic, ioCubic) + (h > 0 ? 0.05 * Math.exp(-h * 6.5) * (0.75 + 0.25 * Math.cos(h * 24)) : 0);
    const sh = h > 0 ? Math.exp(-h * 10) : 0, sh2 = h2 > 0 ? 0.4 * Math.exp(-h2 * 12) : 0;
    const rest = 1 - k.out(0.2, ioCubic);
    L.cam({ s: 1 + kick * rest, x: (sh * 9 * Math.sin(h * 70) + sh2 * 6 * Math.sin(h2 * 80)) * rest,
      y: (sh * 7 * Math.cos(h * 57) + sh2 * 4 * Math.cos(h2 * 66)) * rest, r: sh * 0.5 * Math.sin(h * 45) * rest, ox: cx, oy: cy });
    L.cam({ blur: h > 0 ? 3.5 * Math.exp(-h * 16) : 0 });
  },
});
