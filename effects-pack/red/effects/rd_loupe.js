// Loupe: a black-lacquer jeweller's loupe with a champagne bezel glides in on an arc, settles over his sunglasses
// and racks up to 3x magnification; a hairline leader names the detail. Then it lifts away.
FX.def("rd_loupe", {
  name: "Loupe", cat: "camera",
  desc: "A black-lacquer jeweller's loupe with a fine champagne bezel glides in, settles over his sunglasses and racks from 1x to 3x, the magnified detail crisp inside the glass while a hairline leader labels it.",
  use: "Product details, 'look closer' moments and craftsmanship beats: draw the eye to one small thing with a luxury object.",
  needs: ["head"],
  params: { label: "Acetate · 6 mm", spec: "Spec. 01" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-glass", 0.24, -15], ["pv-tick2", 0.36, -22], ["pv-shimmer", 0.42, -22], ["pv-swipe", 1.0, -21]],
  setup(L) {
    const R = 126;
    const shadow = el("div", "abs", L.IF);
    shadow.style.cssText = `left:${-R}px;top:${-R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;background:rgba(20,0,4,.55);filter:blur(22px);`;
    const lens = el("div", "abs", L.IF);
    lens.style.cssText = `left:${-R}px;top:${-R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;`;
    // barrel: the side of the loupe body, seen a touch off-axis
    const barrel = el("div", "abs", lens);
    barrel.style.cssText = `left:-14px;top:-14px;width:${2 * R + 28}px;height:${2 * R + 28}px;border-radius:50%;background:linear-gradient(135deg,#2a2224 0%,#0B0708 45%,#050304 100%);box-shadow:0 24px 50px rgba(20,0,4,.55),0 6px 14px rgba(20,0,4,.4);`;
    const bezel = el("div", "abs", lens);
    bezel.style.cssText = `left:-6px;top:-6px;width:${2 * R + 12}px;height:${2 * R + 12}px;border-radius:50%;background:conic-gradient(from 200deg,#8C6A3A,#F1E2BF,#B8955C,#6E5230,#E6CF9F,#9A7A48,#8C6A3A);`;
    // knurling on the barrel rim
    const knurl = el("div", "abs", lens);
    knurl.style.cssText = `left:-14px;top:-14px;width:${2 * R + 28}px;height:${2 * R + 28}px;border-radius:50%;background:repeating-conic-gradient(rgba(242,237,227,.10) 0deg 1.2deg, transparent 1.2deg 3deg);-webkit-mask:radial-gradient(circle, transparent ${R + 8}px, #000 ${R + 9}px);mask:radial-gradient(circle, transparent ${R + 8}px, #000 ${R + 9}px);`;
    const glass = el("div", "abs", lens);
    glass.style.cssText = `left:0;top:0;width:${2 * R}px;height:${2 * R}px;border-radius:50%;overflow:hidden;background:#3a0a10;`;
    const img = el("div", "abs", glass);
    img.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const optics = el("div", "abs", glass);
    optics.style.cssText = `left:0;top:0;width:100%;height:100%;border-radius:50%;
      background:radial-gradient(circle at 50% 50%, transparent 62%, rgba(20,0,4,.45) 92%, rgba(20,0,4,.8) 100%);`;
    const glint = el("div", "abs", glass);
    glint.style.cssText = `left:0;top:0;width:100%;height:100%;border-radius:50%;
      background:radial-gradient(120% 70% at 28% 10%, rgba(255,250,242,.38) 0%, rgba(255,250,242,.08) 34%, transparent 46%),
                 radial-gradient(60% 30% at 74% 92%, rgba(255,250,242,.12), transparent 70%);`;
    // leader + label
    const lead = el("div", "abs", L.OV);
    lead.style.cssText = "left:0;top:0;height:1px;background:rgba(242,237,227,.7);transform-origin:0 50%;";
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:396px;white-space:nowrap;";
    tag.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted)"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:12px;vertical-align:1px"></span>${this.params.spec}</div>
      <div class="mag" style="font:400 92px/1 var(--serif);color:var(--ivory);margin:10px 0 8px;letter-spacing:-.01em"></div>
      <div style="font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--ivory)">${this.params.label}</div>`;
    return { R, lens, shadow, img, glass, lead, tag, mag: tag.querySelector(".mag") };
  },
  frame(k, L, s) {
    const lt = k.lt, R = s.R;
    // the sunglasses, hand-tracked through the head turn (footage frame -> centre); offset by the live head track drift
    const KF = [[100, 600, 482], [112, 628, 482], [116, 635, 482], [122, 620, 474], [126, 588, 476], [130, 562, 480], [134, 542, 480], [138, 530, 480], [142, 522, 480], [146, 516, 480], [160, 512, 480]];
    let gx = KF[0][1], gy = KF[0][2];
    for (let i = 0; i < KF.length - 1; i++) { const [f0, x0, y0] = KF[i], [f1, x1, y1] = KF[i + 1];
      if (k.ft >= f0 && k.ft <= f1) { const q = (k.ft - f0) / (f1 - f0); gx = lerp(x0, x1, q); gy = lerp(y0, y1, q); } }
    if (k.ft > 160) { gx = KF[KF.length - 1][1]; gy = KF[KF.length - 1][2]; }
    // glide in on an arc from lower right, settle with a soft spring; lift away up-right on exit
    const a = spring(lt + 0.02, 0.8, 11);
    const ex = k.out(0.22, iCubic);
    const ang = lerp(0.95, 0, a);
    const x = gx + (1 - a) * 520 + ex * 420;
    const y = gy + (1 - a) * 760 - Math.sin(ang * 1.2) * 60 * (1 - a) - ex * 380;
    const rot = (1 - a) * -14 + ex * 8;
    const sc = lerp(1.12, 1, a) * (1 + ex * 0.06);
    fx(s.lens, clamp(a * 3) * (1 - ex), ex * 10, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`);
    fx(s.shadow, clamp(a * 3) * (1 - ex) * 0.9, 0, `translate(${(x + 26).toFixed(1)}px,${(y + 34).toFixed(1)}px) scale(${(sc * 1.02).toFixed(3)})`);
    s.shadow.style.filter = "blur(22px)";
    // magnification racks 1x -> 3x once it lands; a touch of focus breathing
    const z = lerp(1.0, 2.2, ioCubic(clamp((lt - 0.2) / 0.42)));
    L.frameEl(s.img);
    // what sits under the lens centre, magnified about that point (the glass counter-rotates so the image stays level)
    const ux = x, uy = y;
    s.img.style.transform = `translate(${(R - ux * z).toFixed(2)}px,${(R - uy * z).toFixed(2)}px) scale(${z.toFixed(4)})`;
    s.img.style.transformOrigin = "0 0";
    const fb = Math.max(0, Math.sin(clamp((lt - 0.2) / 0.42) * Math.PI)) * 1.4;
    s.img.style.filter = fb > 0.05 ? `blur(${fb.toFixed(2)}px)` : "none";
    s.glass.style.transform = `rotate(${(-rot).toFixed(2)}deg)`;
    // room falls back a little so the lens reads
    const e = k.env(0.26, 0.22, oCubic, ioCubic);
    L.video({ filter: `brightness(${(1 - 0.16 * e).toFixed(3)})` });
    // leader from lens edge to the label
    const la = clamp((lt - 0.34) / 0.3), lo = oExpo(la) * (1 - ex);
    const x0 = 72 + 300, y0 = 470;                         // end at the label
    const ex0 = x - R * 0.97, ey0 = y + 10;                  // lens edge
    const dx = x0 - ex0, dy = y0 - ey0, len = Math.hypot(dx, dy);
    s.lead.style.width = `${len.toFixed(1)}px`;
    s.lead.style.transform = `translate(${ex0.toFixed(1)}px,${ey0.toFixed(1)}px) rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2)}deg) scaleX(${lo.toFixed(3)})`;
    s.lead.style.opacity = (lo > 0.01 && len > 20 ? 1 : 0).toString();
    const ta = clamp((lt - 0.4) / 0.26);
    fx(s.tag, oCubic(ta) * (1 - ex), (1 - oCubic(ta)) * 5, `translateX(${((1 - oExpo(ta)) * -24).toFixed(1)}px)`);
    txt(s.mag, `${z.toFixed(1)}×`);
  },
});
