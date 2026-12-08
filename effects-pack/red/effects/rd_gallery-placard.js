// Gallery Placard: a museum wall label slides onto the wall beside him under a picture light, and a champagne "sold" dot is pressed onto it.
FX.def("rd_gallery-placard", {
  name: "Gallery Placard", cat: "ui",
  desc: "An ivory museum wall label glides onto the red wall beside him under a soft picture light, its lines set like a real exhibition caption, and a champagne collector's dot is pressed onto the corner: he is now the artwork.",
  use: "Outfit credits, product details, names and titles: present a look, a piece or a person as if it hung in a gallery.",
  needs: [],
  params: { artist: "The Man in Red", year: "2026", medium: "Cotton, wool,|steel chain", lot: "Room 4 · Nº 09" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.5], ["pv-click", 0.2, -19, -0.5], ["pv-pop", 0.56, -18, -0.5], ["pv-reverse", 0.98, -23, -0.5]],
  setup(L) {
    const P = this.params;
    // picture light: a warm pool on the wall above the label
    const pool = el("div", "abs", L.IB);
    pool.style.cssText = "left:-100px;top:960px;width:620px;height:720px;background:radial-gradient(50% 50% at 50% 46%,rgba(255,214,196,.30),rgba(255,214,196,.11) 45%,rgba(255,214,196,0) 72%);mix-blend-mode:screen;";
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:66px;top:1238px;width:292px;height:336px;transform-origin:0 50%;";
    card.innerHTML = `
      <div class="sh" style="position:absolute;inset:0;border-radius:3px;background:rgba(20,0,4,.55);filter:blur(16px);transform:translate(10px,16px)"></div>
      <div style="position:absolute;inset:0;border-radius:3px;background:linear-gradient(180deg,#F6F1E8,#EDE6D9);box-shadow:inset 0 0 0 1px rgba(11,7,8,.06),inset 0 -2px 0 rgba(11,7,8,.08);"></div>
      <div class="in" style="position:absolute;left:28px;top:30px;right:24px;color:var(--ink);">
        <div style="font:500 20px/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:rgba(11,7,8,.55)" class="l0">${P.lot}</div>
        <div style="margin-top:22px;font:400 44px/1.0 var(--serif);letter-spacing:-.01em" class="l1"><i>${P.artist}</i></div>
        <div style="margin-top:12px;font:600 22px/1 var(--sans);letter-spacing:.01em" class="l2">${P.year}</div>
        <div style="margin-top:22px;width:34px;height:1px;background:rgba(11,7,8,.5)" class="l3"></div>
        <div style="margin-top:20px;font:400 22px/1.35 var(--sans);color:rgba(11,7,8,.78)" class="l4">${P.medium.split("|").join("<br>")}</div>
        <div style="margin-top:12px;font:400 20px/1.35 var(--sans);font-style:italic;color:rgba(11,7,8,.55)" class="l5">On loan from the artist</div>
      </div>
      <div class="dot" style="position:absolute;right:22px;bottom:22px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F7E8C6,#E6CF9F 55%,#C9A46A);box-shadow:0 2px 3px rgba(20,0,4,.35);"></div>
      <div class="pins" style="position:absolute;left:0;top:0;width:100%;height:100%">
        <i style="position:absolute;left:12px;top:12px;width:5px;height:5px;border-radius:50%;background:rgba(11,7,8,.22)"></i>
        <i style="position:absolute;right:12px;top:12px;width:5px;height:5px;border-radius:50%;background:rgba(11,7,8,.22)"></i></div>`;
    const lines = [...card.querySelectorAll(".in > div")];
    return { pool, card, lines, dot: card.querySelector(".dot"), sh: card.querySelector(".sh") };
  },
  frame(k, L, s) {
    // card slides in from the left edge and settles with a hint of swing
    const a = spring(k.lt, 0.78, 15);
    const ex = k.out(0.2, iCubic);
    const x = (1 - a) * -360 - ex * 40;
    const sw = (1 - clamp(a)) * -6 + Math.exp(-6 * k.lt) * Math.sin(k.lt * 16) * 0.8 * clamp(k.lt / 0.15);
    fx(s.card, clamp(k.lt / 0.08) * (1 - ex), ex * 8, `translateX(${x.toFixed(1)}px) rotate(${sw.toFixed(2)}deg) perspective(900px) rotateY(${((1 - clamp(a)) * 18).toFixed(2)}deg)`);
    // lines of the caption print in one after another
    s.lines.forEach((ln, i) => { const p = clamp((k.lt - 0.12 - i * 0.045) / 0.24);
      fx(ln, oCubic(p), (1 - oCubic(p)) * 3, `translateY(${((1 - oExpo(p)) * 10).toFixed(1)}px)`); });
    // the collector's dot is pressed on
    const dp = k.lt - 0.56, dsc = dp < 0 ? 0 : 1 + (spring(dp, 0.45, 22) - 1) * 1;
    fx(s.dot, dp < 0 ? 0 : clamp(dp / 0.05), 0, `scale(${(dp < 0 ? 0 : (0.2 + 0.8 * dsc) * (dp < 0.06 ? 1.25 - 0.25 * dp / 0.06 : 1)).toFixed(3)})`);
    // picture light warms up
    const la = k.env(0.3, 0.22, oCubic);
    fx(s.pool, la);
    // camera drifts a touch toward the label, as if a visitor leans in
    const lean = ioSine(clamp(k.lt / 0.9)) * (1 - k.out(0.32, ioCubic));
    L.cam({ s: 1 + 0.02 * lean, x: 8 * lean });
  },
});
