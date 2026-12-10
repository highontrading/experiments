// Split Diopter: a split-field lens. The left of the frame holds him full-length, the right is a pin-sharp
// extreme close-up of his face, joined by the soft, slightly smeared seam of the half-lens.
FX.def("pu_split-diopter", {
  name: "Split Diopter", cat: "camera",
  desc: "A split-field lens slides across the shot: he stays sharp full-length on the left while the right half racks into a crisp extreme close-up of his face, joined by a soft optical seam.",
  use: "Two-things-at-once beats: the look and the detail, the wide and the face, or any 'look closer' moment.",
  needs: ["head"],
  params: { near: "0.4 M", far: "4.2 M" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -15, 0.4], ["pv-glass", 0.2, -19, 0.3], ["pv-click", 0.34, -17, 0.3], ["pv-reverse", 0.92, -19, 0.3]],
  setup(L) {
    const pan = el("div", "abs", L.OV);
    pan.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const ecu = el("div", "abs", pan);
    ecu.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;background-size:100% 100%;";
    const shade = el("div", "abs", pan);
    shade.style.cssText = "inset:0;background:radial-gradient(70% 55% at 78% 42%, transparent 50%, rgba(13,10,28,.45) 100%);";
    // seam: two blurred bands + a faint light line (the edge of the half-lens)
    const bands = [[44, 4], [18, 9]].map(([w, b]) => { const d = el("div", "abs", L.OV);
      d.style.cssText = `inset:0;backdrop-filter:blur(${b}px);-webkit-backdrop-filter:blur(${b}px);`; d.dataset.w = w; return d; });
    const line = el("div", "abs", L.OV);
    line.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>
      <linearGradient id="sd-ln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5F1FA" stop-opacity="0"/>
      <stop offset=".3" stop-color="#F5F1FA" stop-opacity=".55"/><stop offset=".7" stop-color="#B9A8F2" stop-opacity=".5"/><stop offset="1" stop-color="#B9A8F2" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" y1="0" x2="0" y2="1920" stroke="url(#sd-ln)" stroke-width="1.5"/></svg>`;
    const lineEl = line.querySelector("line");
    // labels
    const mk = (html) => { const d = el("div", "abs", L.OV); d.style.cssText = "white-space:nowrap;"; d.innerHTML = html; return d; };
    const far = mk(`<div class="label" style="color:var(--bone);font-size:21px">Far field</div>
      <div style="font:500 44px var(--sans);letter-spacing:-.01em;color:var(--ivory);margin-top:6px">4.2<span style="font:500 22px var(--mono);letter-spacing:.14em;color:var(--muted);margin-left:8px">M</span></div>`);
    const near = mk(`<div class="label" style="color:var(--bone);font-size:21px;text-align:right">Near field</div>
      <div style="font:500 44px var(--sans);letter-spacing:-.01em;color:var(--ivory);margin-top:6px;text-align:right"><span class="dot" style="margin-right:14px;vertical-align:middle"></span>0.4<span style="font:500 22px var(--mono);letter-spacing:.14em;color:var(--muted);margin-left:8px">M</span></div>`);
    const chip = mk(`<div class="pill" style="padding:12px 22px;gap:12px;background:rgba(22,16,52,.62);box-shadow:var(--shadow-sm)">
      <svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11" fill="none" stroke="#F5F1FA" stroke-width="1.6"/><path d="M13 2 A11 11 0 0 1 13 24 Z" fill="#F5F1FA"/></svg>
      <span style="font:500 21px var(--mono);letter-spacing:.18em;color:var(--ivory)">+2 DIOPTER</span></div>`);
    // corner brackets on the close-up
    const br = mk(`<svg width="200" height="200" viewBox="0 0 200 200"><g fill="none" stroke="#F5F1FA" stroke-width="1" stroke-opacity=".85">
      <path d="M2 40 V2 H40 M160 2 H198 V40 M198 160 V198 H160 M40 198 H2 V160"/></g></svg>`);
    return { pan, ecu, shade, bands, line, lineEl, far, near, chip, br };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const inn = spring(lt, 0.86, 13);                 // seam slides in
    const ex = k.out(0.22, ioCubic);
    const e = Math.min(1, inn) * (1 - ex);            // 0..1 open amount
    const focus = oCubic(clamp((lt - 0.16) / 0.2));  // near half racks sharp
    // move him into the left half
    L.cam({ x: -205 * e, ox: 540, oy: 960 });
    const sx = lerp(1130, 612, e), tilt = 46;           // seam centre x, top/bottom lean
    const xt = sx + tilt, xb = sx - tilt;
    const poly = (a, b) => `polygon(${(xt + a).toFixed(1)}px 0, ${(xt + b).toFixed(1)}px 0, ${(xb + b).toFixed(1)}px 1920px, ${(xb + a).toFixed(1)}px 1920px)`;
    s.pan.style.clipPath = poly(0, 1200);
    // extreme close-up, tracked on his face, with a slow push
    const [hx, ht, hw, chin] = k.head;
    const hy = (ht + chin) / 2 + 6;
    const Z = 2.75 + 0.18 * oCubic(clamp(lt / 1.1));
    const tx = 836 - Z * hx + (1 - e) * 120, ty = 820 - Z * hy;
    L.frameEl(s.ecu);
    s.ecu.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${Z.toFixed(4)})`;
    s.ecu.style.filter = `blur(${((1 - focus) * 9).toFixed(2)}px) contrast(1.06) saturate(1.04)`;
    vis(s.pan, e > 0.002); vis(s.line, e > 0.02);
    s.bands.forEach(b => { vis(b, e > 0.002); const w = +b.dataset.w; b.style.clipPath = poly(-w, w); });
    s.lineEl.setAttribute("x1", xt); s.lineEl.setAttribute("x2", xb);
    // labels
    const la = Math.min(k.inn(0.3, oCubic), 1 - k.out(0.16));
    const ly = (1 - k.inn(0.36, oExpo)) * 24;
    fx(s.far, la * clamp((lt - 0.08) / 0.2), 0, `translate(72px, ${(1372 + ly).toFixed(1)}px)`);
    fx(s.near, la * focus * e, 0, `translate(${(1008 - 220 + (1 - e) * 200).toFixed(1)}px, ${(408 + ly).toFixed(1)}px)`);
    s.near.style.width = "220px";
    const cy = 1240;
    const cx = lerp(xt, xb, cy / 1920);
    fx(s.chip, la * e * clamp((lt - 0.12) / 0.16), 0, `translate(${(cx - 128).toFixed(1)}px, ${(cy + ly).toFixed(1)}px)`);
    // brackets lock on the near face
    const bs = lerp(1.35, 1, oExpo(clamp((lt - 0.3) / 0.3)));
    fx(s.br, la * focus * 0.9 * e * e, 0, `translate(${(836 - 100 * 2.2 * bs).toFixed(1)}px, ${(800 - 100 * 2.3 * bs).toFixed(1)}px) scale(${(2.2 * bs).toFixed(3)}, ${(2.3 * bs).toFixed(3)})`);
    s.br.style.transformOrigin = "0 0";
  },
});
